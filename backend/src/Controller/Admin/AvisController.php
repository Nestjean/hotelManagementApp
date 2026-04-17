<?php
// src/Controller/Admin/AvisController.php

namespace App\Controller\Admin;

use App\Entity\Avis;
use App\Repository\AvisRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/admin/avis')]
class AvisController extends AbstractController
{
    private LoggerInterface $logger;
    private string $defaultCorsOrigin = 'http://localhost:3000';

    public function __construct(LoggerInterface $logger)
    {
        $this->logger = $logger;
    }

    private function allowCors(JsonResponse $response, Request $request): JsonResponse
    {
        $origin = $request->headers->get('Origin') ?: $this->defaultCorsOrigin;
        $response->headers->set('Access-Control-Allow-Origin', $origin);
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        $response->headers->set('Access-Control-Allow-Credentials', 'true');
        return $response;
    }

    private function avisToArray(Avis $avis): array
    {
        $client = $avis->getClient();
        $hotel = $avis->getHotel();
        
        return [
            'id' => $avis->getId(),
            'note' => $avis->getNote(),
            'commentaire' => $avis->getCommentaire(),
            'dateAvis' => $avis->getDateAvis()->format('Y-m-d\TH:i:s'),
            'statutModeration' => $avis->getStatutModeration(),
            'client' => [
                'id' => $client ? $client->getId() : null,
                'nom' => $client ? $client->getNom() : 'Client inconnu',
                'prenom' => $client ? $client->getPrenom() : '',
                'email' => $client && $client->getCompte() ? $client->getCompte()->getEmail() : 'Email non disponible'
            ],
            'hotel' => [
                'id' => $hotel ? $hotel->getId() : null,
                'nom' => $hotel ? $hotel->getNom() : 'Hôtel inconnu'
            ]
        ];
    }

    /**
     * Liste tous les avis pour l'administration
     */
    #[Route('', name: 'admin_avis_list', methods: ['GET', 'OPTIONS'])]
    public function list(Request $request, AvisRepository $avisRepository): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->allowCors(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $this->logger->info('📋 Récupération de la liste des avis pour l\'admin');

            // Récupérer tous les avis avec les relations
            $avis = $avisRepository->createQueryBuilder('a')
                ->leftJoin('a.client', 'c')
                ->addSelect('c')
                ->leftJoin('a.hotel', 'h')
                ->addSelect('h')
                ->leftJoin('c.compte', 'compte')
                ->addSelect('compte')
                ->orderBy('a.dateAvis', 'DESC')
                ->getQuery()
                ->getResult();

            $data = array_map([$this, 'avisToArray'], $avis);

            $response = new JsonResponse([
                'success' => true,
                'data' => $data,
                'total' => count($data)
            ], Response::HTTP_OK);

            $this->logger->info('✅ Liste des avis récupérée', ['count' => count($data)]);

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur récupération avis admin: ' . $e->getMessage());
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors de la récupération des avis',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->allowCors($response, $request);
    }

    /**
     * Filtrer les avis par statut
     */
    #[Route('/filter/{status}', name: 'admin_avis_filter', methods: ['GET', 'OPTIONS'])]
    public function filterByStatus(Request $request, string $status, AvisRepository $avisRepository): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->allowCors(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $this->logger->info('🔍 Filtrage des avis par statut', ['status' => $status]);

            $validStatuses = ['en_attente', 'approuve', 'rejete', 'all'];
            if (!in_array($status, $validStatuses)) {
                return $this->allowCors(new JsonResponse([
                    'success' => false,
                    'error' => 'Statut de modération invalide'
                ], Response::HTTP_BAD_REQUEST), $request);
            }

            if ($status === 'all') {
                $avis = $avisRepository->findAll();
            } else {
                $avis = $avisRepository->findBy(['statutModeration' => $status]);
            }

            // Charger les relations
            $avisWithRelations = [];
            foreach ($avis as $a) {
                $a->getClient()->getNom(); // Force le chargement
                $a->getHotel()->getNom(); // Force le chargement
                $avisWithRelations[] = $a;
            }

            $data = array_map([$this, 'avisToArray'], $avisWithRelations);

            $response = new JsonResponse([
                'success' => true,
                'data' => $data,
                'total' => count($data)
            ], Response::HTTP_OK);

            $this->logger->info('✅ Avis filtrés récupérés', ['status' => $status, 'count' => count($data)]);

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur filtrage avis: ' . $e->getMessage());
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors du filtrage des avis',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->allowCors($response, $request);
    }

    /**
     * Mettre à jour le statut d'un avis
     */
    #[Route('/{id}', name: 'admin_avis_update', methods: ['PUT', 'OPTIONS'])]
    public function update(
        Request $request, 
        Avis $avis, 
        EntityManagerInterface $entityManager,
        ValidatorInterface $validator
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->allowCors(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $this->logger->info('📝 Mise à jour du statut d\'un avis', ['id' => $avis->getId()]);

            $data = json_decode($request->getContent(), true);
            
            if (!is_array($data)) {
                return $this->allowCors(new JsonResponse([
                    'success' => false,
                    'error' => 'Données JSON invalides'
                ], Response::HTTP_BAD_REQUEST), $request);
            }

            // Mise à jour du statut de modération
            if (isset($data['statutModeration'])) {
                $validStatuses = ['en_attente', 'approuve', 'rejete'];
                if (!in_array($data['statutModeration'], $validStatuses)) {
                    return $this->allowCors(new JsonResponse([
                        'success' => false,
                        'error' => 'Statut de modération invalide'
                    ], Response::HTTP_BAD_REQUEST), $request);
                }
                $avis->setStatutModeration($data['statutModeration']);
            }

            // Validation
            $errors = $validator->validate($avis);
            if (count($errors) > 0) {
                $errorMessages = [];
                foreach ($errors as $error) {
                    $errorMessages[] = $error->getPropertyPath() . ': ' . $error->getMessage();
                }
                return $this->allowCors(new JsonResponse([
                    'success' => false,
                    'error' => 'Validation failed',
                    'details' => $errorMessages
                ], Response::HTTP_BAD_REQUEST), $request);
            }

            $entityManager->flush();

            $response = new JsonResponse([
                'success' => true,
                'message' => 'Avis mis à jour avec succès',
                'data' => $this->avisToArray($avis)
            ], Response::HTTP_OK);

            $this->logger->info('✅ Avis mis à jour', ['id' => $avis->getId()]);

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur mise à jour avis: ' . $e->getMessage());
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors de la mise à jour de l\'avis',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->allowCors($response, $request);
    }

    /**
     * Supprimer un avis
     */
    #[Route('/{id}', name: 'admin_avis_delete', methods: ['DELETE', 'OPTIONS'])]
    public function delete(
        Request $request, 
        Avis $avis, 
        EntityManagerInterface $entityManager
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->allowCors(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $this->logger->info('🗑️ Suppression d\'un avis', ['id' => $avis->getId()]);

            $entityManager->remove($avis);
            $entityManager->flush();

            $response = new JsonResponse([
                'success' => true,
                'message' => 'Avis supprimé avec succès'
            ], Response::HTTP_OK);

            $this->logger->info('✅ Avis supprimé', ['id' => $avis->getId()]);

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur suppression avis: ' . $e->getMessage());
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors de la suppression de l\'avis',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->allowCors($response, $request);
    }

    /**
     * Détails d'un avis
     */
    #[Route('/{id}', name: 'admin_avis_show', methods: ['GET', 'OPTIONS'])]
    public function show(Request $request, Avis $avis): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->allowCors(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $this->logger->info('📋 Récupération des détails d\'un avis', ['id' => $avis->getId()]);

            // Charger les relations
            $avis->getClient()->getNom();
            $avis->getHotel()->getNom();

            $response = new JsonResponse([
                'success' => true,
                'data' => $this->avisToArray($avis)
            ], Response::HTTP_OK);

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur récupération détail avis: ' . $e->getMessage());
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors de la récupération de l\'avis',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->allowCors($response, $request);
    }
}