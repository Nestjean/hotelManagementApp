<?php
// src/Repository/ReservationRepository.php

namespace App\Repository;

use App\Entity\Reservation;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;
use DateTimeInterface;
use Psr\Log\LoggerInterface;

class ReservationRepository extends ServiceEntityRepository
{
    private LoggerInterface $logger;

    public function __construct(
        ManagerRegistry $registry,
        LoggerInterface $logger
    ) {
        parent::__construct($registry, Reservation::class);
        $this->logger = $logger;
    }

    /**
     * Vérifie si une chambre est disponible (pas de réservation chevauchante).
     * Retourne true si disponible.
     */
    public function isChambreAvailable(int $chambreId, \DateTimeInterface $dateDebut, \DateTimeInterface $dateFin): bool
    {
        $qb = $this->createQueryBuilder('r')
            ->select('COUNT(r.id)')
            ->andWhere('r.chambre = :chambre')
            ->andWhere('r.statut IN (:statuts)') // Seulement les réservations CONFIRMÉES
            // On cherche les réservations qui **chevauchent** la période demandée :
            // Une réservation chevauche si :
            // - Elle commence avant la fin de la période demandée ET
            // - Elle se termine après le début de la période demandée
            ->andWhere('r.dateDebut < :dateFin AND r.dateFin > :dateDebut')
            ->setParameter('chambre', $chambreId)
            ->setParameter('dateDebut', $dateDebut)
            ->setParameter('dateFin', $dateFin)
            ->setParameter('statuts', ['confirmée']); // SEULEMENT les réservations confirmées

        $count = (int) $qb->getQuery()->getSingleScalarResult();
        
        // Log pour débogage
        if ($count > 0) {
            $this->logger->info("❌ Chambre NON disponible - réservations chevauchantes trouvées", [
                'chambre_id' => $chambreId,
                'date_debut' => $dateDebut->format('Y-m-d'),
                'date_fin' => $dateFin->format('Y-m-d'),
                'reservations_chevauchent' => $count
            ]);
        } else {
            $this->logger->info("✅ Chambre disponible - aucune réservation chevauchante", [
                'chambre_id' => $chambreId,
                'date_debut' => $dateDebut->format('Y-m-d'),
                'date_fin' => $dateFin->format('Y-m-d')
            ]);
        }
        
        return $count === 0;
    }

    /**
     * Retourne les ids des chambres réservées sur une période donnée.
     * Utile pour filtrer la disponibilité au niveau d'un hôtel.
     * Renvoie array d'int ids.
     */
    public function findReservedChambreIds(\DateTimeInterface $dateDebut, \DateTimeInterface $dateFin): array
    {
        $qb = $this->createQueryBuilder('r')
            ->select('IDENTITY(r.chambre) as chambreId')
            ->andWhere('r.statut IN (:statuts)') // Seulement les réservations CONFIRMÉES
            ->andWhere('r.dateDebut < :dateFin AND r.dateFin > :dateDebut')
            ->setParameter('dateDebut', $dateDebut)
            ->setParameter('dateFin', $dateFin)
            ->setParameter('statuts', ['confirmée']); // SEULEMENT les réservations confirmées

        $rows = $qb->getQuery()->getResult();
        
        $this->logger->info("📊 Chambres réservées trouvées", [
            'date_debut' => $dateDebut->format('Y-m-d'),
            'date_fin' => $dateFin->format('Y-m-d'),
            'nombre_chambres_reservees' => count($rows)
        ]);
        
        return array_map(fn($r) => (int) $r['chambreId'], $rows);
    }

    /**
     * Méthode de débogage : liste toutes les réservations d'une chambre
     */
    public function debugChambreReservations(int $chambreId): array
    {
        $qb = $this->createQueryBuilder('r')
            ->select('r.id, r.dateDebut, r.dateFin, r.statut')
            ->andWhere('r.chambre = :chambre')
            ->setParameter('chambre', $chambreId)
            ->orderBy('r.dateDebut', 'ASC');

        $reservations = $qb->getQuery()->getResult();
        
        $this->logger->info("📋 TOUTES les réservations pour la chambre (débogage)", [
            'chambre_id' => $chambreId,
            'nombre_reservations' => count($reservations),
            'reservations' => $reservations
        ]);
        
        return $reservations;
    }

    /**
     * Compte les réservations créées aujourd'hui
     */
    public function countReservationsToday(): int
    {
        $today = new \DateTime('today');
        $tomorrow = new \DateTime('tomorrow');

        return $this->createQueryBuilder('r')
            ->select('COUNT(r.id)')
            ->where('r.dateCreation >= :today')
            ->andWhere('r.dateCreation < :tomorrow')
            ->setParameter('today', $today)
            ->setParameter('tomorrow', $tomorrow)
            ->getQuery()
            ->getSingleScalarResult();
    }

    /**
     * Taux d'occupation mensuel (simulation)
     */
    public function getTauxOccupationMensuel(): float
    {
        try {
            // Logique simplifiée : nombre de réservations ce mois / nombre total de chambres * 100
            $startOfMonth = new \DateTime('first day of this month');
            $endOfMonth = new \DateTime('last day of this month');

            $reservationsCount = $this->createQueryBuilder('r')
                ->select('COUNT(r.id)')
                ->where('r.dateDebut >= :startOfMonth')
                ->andWhere('r.dateDebut <= :endOfMonth')
                ->setParameter('startOfMonth', $startOfMonth)
                ->setParameter('endOfMonth', $endOfMonth)
                ->getQuery()
                ->getSingleScalarResult();

            // Supposons 50 chambres au total
            $totalChambres = 50;
            $taux = ($reservationsCount / $totalChambres) * 100;
            
            return min(100, max(0, round($taux, 2)));
        } catch (\Exception $e) {
            // Retourner une valeur par défaut en cas d'erreur
            return 75.5;
        }
    }

    /**
     * Revenus mensuels (simulation)
     */
    public function getRevenusMensuels(): float
    {
        try {
            $startOfMonth = new \DateTime('first day of this month');
            $endOfMonth = new \DateTime('last day of this month');

            $revenus = $this->createQueryBuilder('r')
                ->select('SUM(r.montantTotal)')
                ->where('r.dateCreation >= :startOfMonth')
                ->andWhere('r.dateCreation <= :endOfMonth')
                ->setParameter('startOfMonth', $startOfMonth)
                ->setParameter('endOfMonth', $endOfMonth)
                ->getQuery()
                ->getSingleScalarResult();

            return $revenus ? (float) $revenus : 0;
        } catch (\Exception $e) {
            // Retourner une valeur par défaut en cas d'erreur
            return 24500.00;
        }
    }

    /**
     * Compte les réservations en cours (aujourd'hui dans la période de réservation)
     */
    public function countReservationsEnCours(): int
    {
        $today = new \DateTime('today');

        return $this->createQueryBuilder('r')
            ->select('COUNT(r.id)')
            ->where('r.dateDebut <= :today')
            ->andWhere('r.dateFin >= :today')
            ->andWhere('r.statut IN (:statuts)')
            ->setParameter('today', $today)
            ->setParameter('statuts', ['confirmée', 'en cours'])
            ->getQuery()
            ->getSingleScalarResult();
    }

    /**
     * Compte les nouveaux clients de cette semaine (via réservations)
     */
    public function countNewClientsThisWeek(): int
    {
        $startOfWeek = new \DateTime('monday this week');
        $endOfWeek = new \DateTime('sunday this week 23:59:59');

        return $this->createQueryBuilder('r')
            ->select('COUNT(DISTINCT r.client)')
            ->where('r.dateCreation >= :startOfWeek')
            ->andWhere('r.dateCreation <= :endOfWeek')
            ->setParameter('startOfWeek', $startOfWeek)
            ->setParameter('endOfWeek', $endOfWeek)
            ->getQuery()
            ->getSingleScalarResult();
    }

    /**
     * Compte le nombre total de réservations
     */
    public function countTotalReservations(): int
    {
        return (int) $this->createQueryBuilder('r')
            ->select('COUNT(r.id)')
            ->getQuery()
            ->getSingleScalarResult();
    }

    // Méthodes de base
    public function save(Reservation $entity, bool $flush = false): void
    {
        $this->getEntityManager()->persist($entity);

        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function remove(Reservation $entity, bool $flush = false): void
    {
        $this->getEntityManager()->remove($entity);

        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }
}