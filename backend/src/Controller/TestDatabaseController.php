<?php
// src/Controller/TestDatabaseController.php

namespace App\Controller;

use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;

class TestDatabaseController extends AbstractController
{
    #[Route('/test-db', name: 'test_db')]
    public function testDatabase(EntityManagerInterface $em): JsonResponse
    {
        try {
            // Test de connexion simple
            $connection = $em->getConnection();
            $connection->connect();
            
            // Test de requête SQL
            $stmt = $connection->prepare('SELECT version() as postgres_version, current_database() as db_name');
            $result = $stmt->executeQuery();
            $dbInfo = $result->fetchAssociative();
            
            return new JsonResponse([
                'status' => 'success',
                'message' => 'Connexion à la base de données réussie!',
                'database' => [
                    'name' => $dbInfo['db_name'],
                    'postgres_version' => $dbInfo['postgres_version'],
                    'connected' => $connection->isConnected()
                ]
            ]);
            
        } catch (\Exception $e) {
            return new JsonResponse([
                'status' => 'error',
                'message' => 'Erreur de connexion à la base de données',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}