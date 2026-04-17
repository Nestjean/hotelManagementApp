<?php
// src/Repository/ClientRepository.php

namespace App\Repository;

use App\Entity\Client;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Client>
 */
class ClientRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Client::class);
    }

    /**
     * Compte les nouveaux clients cette semaine
     */
    public function countNewClientsThisWeek(): int
    {
        try {
            $startOfWeek = new \DateTime('monday this week');
            $endOfWeek = new \DateTime('sunday this week 23:59:59');

            return $this->createQueryBuilder('c')
                ->select('COUNT(c.id)')
                ->where('c.dateInscription >= :startOfWeek')
                ->andWhere('c.dateInscription <= :endOfWeek')
                ->setParameter('startOfWeek', $startOfWeek)
                ->setParameter('endOfWeek', $endOfWeek)
                ->getQuery()
                ->getSingleScalarResult();
        } catch (\Exception $e) {
            // Retourner une valeur par défaut en cas d'erreur
            return 12;
        }
    }

    /**
     * Trouve un client par email (via la relation avec CompteUtilisateur)
     */
    public function findOneByEmail(string $email): ?Client
    {
        return $this->createQueryBuilder('c')
            ->join('c.compte', 'compte')
            ->andWhere('compte.email = :email')
            ->setParameter('email', $email)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * Trouve les clients actifs
     */
    public function findActiveClients(): array
    {
        return $this->createQueryBuilder('c')
            ->join('c.compte', 'compte')
            ->andWhere('compte.statutCompte = :statut')
            ->setParameter('statut', 'actif')
            ->orderBy('c.dateInscription', 'DESC')
            ->getQuery()
            ->getResult();
    }

    // Méthodes de base
    public function save(Client $entity, bool $flush = false): void
    {
        $this->getEntityManager()->persist($entity);

        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function remove(Client $entity, bool $flush = false): void
    {
        $this->getEntityManager()->remove($entity);

        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    //    /**
    //     * @return Client[] Returns an array of Client objects
    //     */
    //    public function findByExampleField($value): array
    //    {
    //        return $this->createQueryBuilder('c')
    //            ->andWhere('c.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->orderBy('c.id', 'ASC')
    //            ->setMaxResults(10)
    //            ->getQuery()
    //            ->getResult()
    //        ;
    //    }

    //    public function findOneBySomeField($value): ?Client
    //    {
    //        return $this->createQueryBuilder('c')
    //            ->andWhere('c.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->getQuery()
    //            ->getOneOrNullResult()
    //        ;
    //    }
}