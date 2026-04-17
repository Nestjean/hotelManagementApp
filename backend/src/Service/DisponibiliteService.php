<?php
// backend/src/Service/DisponibiliteService.php

namespace App\Service;

use App\Repository\ReservationRepository;
use App\Repository\ChambreRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;

class DisponibiliteService
{
    private ReservationRepository $reservationRepository;
    private ChambreRepository $chambreRepository;
    private LoggerInterface $logger;

    public function __construct(
        ReservationRepository $reservationRepository,
        ChambreRepository $chambreRepository,
        LoggerInterface $logger
    ) {
        $this->reservationRepository = $reservationRepository;
        $this->chambreRepository = $chambreRepository;
        $this->logger = $logger;
    }

    /**
     * Vérifie si une chambre est disponible pour une période donnée
     */
    public function checkDisponibiliteChambre(int $chambreId, \DateTimeInterface $dateDebut, \DateTimeInterface $dateFin): bool
    {
        $this->logger->info("🔍 Vérification disponibilité chambre", [
            'chambre_id' => $chambreId,
            'date_debut' => $dateDebut->format('Y-m-d'),
            'date_fin' => $dateFin->format('Y-m-d')
        ]);

        // DEBUG: Voir TOUTES les réservations existantes pour cette chambre
        $this->reservationRepository->debugChambreReservations($chambreId);

        $disponible = $this->reservationRepository->isChambreAvailable($chambreId, $dateDebut, $dateFin);

        $this->logger->info($disponible ? "✅ Chambre disponible" : "❌ Chambre non disponible", [
            'chambre_id' => $chambreId
        ]);

        return $disponible;
    }

    /**
     * Trouve les chambres disponibles pour un hôtel et une période
     */
    public function findChambresDisponibles(int $hotelId, \DateTimeInterface $dateDebut, \DateTimeInterface $dateFin): array
    {
        $this->logger->info("🔍 Recherche chambres disponibles", [
            'hotel_id' => $hotelId,
            'date_debut' => $dateDebut->format('Y-m-d'),
            'date_fin' => $dateFin->format('Y-m-d')
        ]);

        // Récupérer toutes les chambres de l'hôtel
        $chambres = $this->chambreRepository->findBy(['hotel' => $hotelId]);
        $chambresDisponibles = [];

        foreach ($chambres as $chambre) {
            if ($this->checkDisponibiliteChambre($chambre->getId(), $dateDebut, $dateFin)) {
                $chambresDisponibles[] = $chambre;
            }
        }

        $this->logger->info("✅ {count} chambres disponibles trouvées", [
            'count' => count($chambresDisponibles)
        ]);

        return $chambresDisponibles;
    }

    /**
     * Calcule le prix total pour une réservation
     */
    public function calculerPrixTotal(float $prixBase, \DateTimeInterface $dateDebut, \DateTimeInterface $dateFin): float
    {
        $interval = $dateDebut->diff($dateFin);
        $nuits = $interval->days;
        
        return $prixBase * $nuits;
    }
}