<?php
// src/Repository/HotelRepository.php

namespace App\Repository;

use App\Entity\Hotel;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class HotelRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Hotel::class);
    }

    /**
     * Trouve tous les hôtels (avec relations si besoin)
     * @return Hotel[]
     */
    public function findAllWithRelations(): array
    {
        return $this->createQueryBuilder('h')
            ->leftJoin('h.chambres', 'c')
            ->addSelect('c')
            ->leftJoin('h.employes', 'e')
            ->addSelect('e')
            ->distinct() // évite doublons quand plusieurs collections sont jointes
            ->orderBy('h.nom', 'ASC')
            ->getQuery()
            ->getResult();
    }

    public function findWithRelations(int $id): ?Hotel
    {
        return $this->createQueryBuilder('h')
            ->leftJoin('h.chambres', 'c')
            ->addSelect('c')
            ->leftJoin('h.employes', 'e')
            ->addSelect('e')
            ->andWhere('h.id = :id')
            ->setParameter('id', $id)
            ->getQuery()
            ->getOneOrNullResult();
    }

    public function findByVille(string $ville): array
    {
        return $this->createQueryBuilder('h')
            ->andWhere('h.ville = :ville')
            ->setParameter('ville', $ville)
            ->orderBy('h.nom', 'ASC')
            ->getQuery()
            ->getResult();
    }

    public function countHotels(): int
    {
        return (int) $this->createQueryBuilder('h')
            ->select('COUNT(h.id)')
            ->getQuery()
            ->getSingleScalarResult();
    }
}
