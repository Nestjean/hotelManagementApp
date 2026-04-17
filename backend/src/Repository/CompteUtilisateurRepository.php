<?php
// src/Repository/CompteUtilisateurRepository.php

namespace App\Repository;

use App\Entity\CompteUtilisateur;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * Repository pour l'entité CompteUtilisateur
 * Étend ServiceEntityRepository pour fournir des méthodes de requête personnalisées
 * 
 * @method CompteUtilisateur|null find($id, $lockMode = null, $lockVersion = null)
 * @method CompteUtilisateur|null findOneBy(array $criteria, array $orderBy = null)
 * @method CompteUtilisateur[]    findAll()
 * @method CompteUtilisateur[]    findBy(array $criteria, array $orderBy = null, $limit = null, $offset = null)
 */
class CompteUtilisateurRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, CompteUtilisateur::class);
    }

    // ==================== MÉTHODES DE RECHERCHE PERSONNALISÉES ====================

    /**
     * Trouve un utilisateur par email avec vérification du statut actif
     * 
     * @param string $email L'email de l'utilisateur à rechercher
     * @return CompteUtilisateur|null L'utilisateur trouvé ou null
     */
    public function findActiveByEmail(string $email): ?CompteUtilisateur
    {
        return $this->createQueryBuilder('c')
            ->andWhere('c.email = :email')
            ->andWhere('c.statutCompte = :statut')
            ->setParameter('email', $email)
            ->setParameter('statut', 'actif')
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * Trouve tous les utilisateurs par type (admin, employe, client)
     * 
     * @param string $type Le type d'utilisateur à filtrer
     * @return CompteUtilisateur[] Tableau des utilisateurs du type spécifié
     */
    public function findByType(string $type): array
    {
        return $this->createQueryBuilder('c')
            ->andWhere('c.typeUtilisateur = :type')
            ->setParameter('type', $type)
            ->orderBy('c.dateCreation', 'DESC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Trouve tous les utilisateurs par statut de compte
     * 
     * @param string $statut Le statut à filtrer (actif, inactif, suspendu)
     * @return CompteUtilisateur[] Tableau des utilisateurs avec le statut spécifié
     */
    public function findByStatut(string $statut): array
    {
        return $this->createQueryBuilder('c')
            ->andWhere('c.statutCompte = :statut')
            ->setParameter('statut', $statut)
            ->orderBy('c.dateCreation', 'DESC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Trouve les utilisateurs n'ayant pas été connectés depuis une date donnée
     * Utile pour le nettoyage des comptes inactifs
     * 
     * @param \DateTimeInterface $date La date limite
     * @return CompteUtilisateur[] Tableau des utilisateurs inactifs depuis cette date
     */
    public function findInactifsDepuis(\DateTimeInterface $date): array
    {
        return $this->createQueryBuilder('c')
            ->andWhere('c.derniereConnexion < :date OR c.derniereConnexion IS NULL')
            ->andWhere('c.statutCompte = :statut')
            ->setParameter('date', $date)
            ->setParameter('statut', 'actif')
            ->orderBy('c.derniereConnexion', 'ASC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Trouve les administrateurs actifs
     * 
     * @return CompteUtilisateur[] Tableau des administrateurs actifs
     */
    public function findAdministrateursActifs(): array
    {
        return $this->createQueryBuilder('c')
            ->andWhere('c.typeUtilisateur = :type')
            ->andWhere('c.statutCompte = :statut')
            ->setParameter('type', 'admin')
            ->setParameter('statut', 'actif')
            ->orderBy('c.dateCreation', 'DESC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Compte le nombre d'utilisateurs par type et statut
     * 
     * @param string|null $type Type d'utilisateur (optionnel)
     * @param string|null $statut Statut du compte (optionnel)
     * @return int Le nombre d'utilisateurs correspondant aux critères
     */
    public function countUtilisateurs(?string $type = null, ?string $statut = null): int
    {
        $qb = $this->createQueryBuilder('c')
            ->select('COUNT(c.id)');

        if ($type !== null) {
            $qb->andWhere('c.typeUtilisateur = :type')
               ->setParameter('type', $type);
        }

        if ($statut !== null) {
            $qb->andWhere('c.statutCompte = :statut')
               ->setParameter('statut', $statut);
        }

        return (int) $qb->getQuery()->getSingleScalarResult();
    }

    /**
     * Recherche des utilisateurs par terme dans l'email
     * 
     * @param string $searchTerm Le terme de recherche
     * @return CompteUtilisateur[] Tableau des utilisateurs correspondants
     */
    public function searchByEmail(string $searchTerm): array
    {
        return $this->createQueryBuilder('c')
            ->andWhere('c.email LIKE :searchTerm')
            ->setParameter('searchTerm', '%' . $searchTerm . '%')
            ->orderBy('c.email', 'ASC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Trouve les utilisateurs créés dans une période donnée
     * 
     * @param \DateTimeInterface $startDate Date de début
     * @param \DateTimeInterface $endDate Date de fin
     * @return CompteUtilisateur[] Tableau des utilisateurs créés dans l'intervalle
     */
    public function findInscritsEntre(\DateTimeInterface $startDate, \DateTimeInterface $endDate): array
    {
        return $this->createQueryBuilder('c')
            ->andWhere('c.dateCreation BETWEEN :startDate AND :endDate')
            ->setParameter('startDate', $startDate)
            ->setParameter('endDate', $endDate)
            ->orderBy('c.dateCreation', 'DESC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Met à jour le statut de plusieurs comptes en lot
     * 
     * @param array $ids Tableau des IDs des comptes à mettre à jour
     * @param string $nouveauStatut Le nouveau statut à appliquer
     * @return int Nombre de comptes mis à jour
     */
    public function updateStatutComptes(array $ids, string $nouveauStatut): int
    {
        return $this->createQueryBuilder('c')
            ->update()
            ->set('c.statutCompte', ':statut')
            ->where('c.id IN (:ids)')
            ->setParameter('statut', $nouveauStatut)
            ->setParameter('ids', $ids)
            ->getQuery()
            ->execute();
    }

    /**
     * Trouve les comptes sans connexion récente (pour envoi de notifications)
     * 
     * @param int $joursInactivite Nombre de jours d'inactivité
     * @return CompteUtilisateur[] Tableau des utilisateurs inactifs
     */
    public function findComptesInactifs(int $joursInactivite = 30): array
    {
        $dateLimite = new \DateTime();
        $dateLimite->modify("-$joursInactivite days");

        return $this->createQueryBuilder('c')
            ->andWhere('c.derniereConnexion < :dateLimite OR c.derniereConnexion IS NULL')
            ->andWhere('c.statutCompte = :statut')
            ->setParameter('dateLimite', $dateLimite)
            ->setParameter('statut', 'actif')
            ->getQuery()
            ->getResult();
    }

    // ==================== MÉTHODES POUR LES STATISTIQUES ====================

    /**
     * Récupère les statistiques d'utilisation des comptes
     * 
     * @return array Tableau contenant les statistiques
     */
    public function getStatistiquesUtilisation(): array
    {
        $conn = $this->getEntityManager()->getConnection();

        $sql = "
            SELECT 
                COUNT(*) as total_comptes,
                SUM(CASE WHEN statut_compte = 'actif' THEN 1 ELSE 0 END) as comptes_actifs,
                SUM(CASE WHEN statut_compte = 'inactif' THEN 1 ELSE 0 END) as comptes_inactifs,
                SUM(CASE WHEN type_utilisateur = 'admin' THEN 1 ELSE 0 END) as total_admins,
                SUM(CASE WHEN type_utilisateur = 'employe' THEN 1 ELSE 0 END) as total_employes,
                SUM(CASE WHEN type_utilisateur = 'client' THEN 1 ELSE 0 END) as total_clients,
                AVG(CASE WHEN derniere_connexion IS NOT NULL THEN 1 ELSE 0 END) as taux_connexion
            FROM compte_utilisateur
        ";

        $stmt = $conn->prepare($sql);
        $result = $stmt->executeQuery();

        return $result->fetchAssociative();
    }

    /**
     * Récupère l'évolution des inscriptions par mois
     * 
     * @param int $nombreMois Nombre de mois à inclure (par défaut 12)
     * @return array Tableau des inscriptions par mois
     */
    public function getEvolutionInscriptions(int $nombreMois = 12): array
    {
        $conn = $this->getEntityManager()->getConnection();

        $sql = "
            SELECT 
                DATE_FORMAT(date_creation, '%Y-%m') as mois,
                COUNT(*) as nombre_inscriptions
            FROM compte_utilisateur
            WHERE date_creation >= DATE_SUB(NOW(), INTERVAL :mois MONTH)
            GROUP BY mois
            ORDER BY mois ASC
        ";

        $stmt = $conn->prepare($sql);
        $stmt->bindValue('mois', $nombreMois);
        $result = $stmt->executeQuery();

        return $result->fetchAllAssociative();
    }

    //    /**
    //     * @return CompteUtilisateur[] Returns an array of CompteUtilisateur objects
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

    //    public function findOneBySomeField($value): ?CompteUtilisateur
    //    {
    //        return $this->createQueryBuilder('c')
    //            ->andWhere('c.exampleField = :val')
    //            ->setParameter('val', $value)
    //            ->getQuery()
    //            ->getOneOrNullResult()
    //        ;
    //    }
}