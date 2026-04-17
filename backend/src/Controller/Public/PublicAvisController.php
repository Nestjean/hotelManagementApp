<?php
// src/Controller/Public/PublicAvisController.php

namespace App\Controller\Public;

use App\Entity\Avis;
use App\Entity\Hotel;
use App\Entity\Client;
use App\Repository\AvisRepository;
use App\Repository\HotelRepository;
use App\Repository\ClientRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/public/hotels/{hotelId}/avis')]
class PublicAvisController extends AbstractController
{
    private LoggerInterface $logger;
    private string $corsOrigin = 'http://localhost:3000';

    public function __construct(LoggerInterface $logger)
    {
        $this->logger = $logger;
    }

    private function createCorsResponse(): JsonResponse
    {
        $response = new JsonResponse([], Response::HTTP_OK);
        $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        return $response;
    }

    private function createSuccessResponse($data): JsonResponse
    {
        $response = new JsonResponse([
            'success' => true,
            'data' => $data
        ]);
        $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
        return $response;
    }

    private function createErrorResponse(string $message, int $statusCode): JsonResponse
    {
        $response = new JsonResponse([
            'success' => false,
            'error' => $message
        ], $statusCode);
        $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
        return $response;
    }

    private function avisToArray(Avis $avis): array
    {
        $client = $avis->getClient();
        $compte = $client->getCompte();
        
        return [
            'id' => $avis->getId(),
            'note' => $avis->getNote(),
            'commentaire' => $avis->getCommentaire(),
            'dateAvis' => $avis->getDateAvis()->format('Y-m-d\TH:i:s'),
            'statutModeration' => $avis->getStatutModeration(),
            'client' => [
                'id' => $client->getId(),
                'nom' => $client->getNom(),
                'prenom' => $client->getPrenom(),
                'email' => $compte ? $compte->getEmail() : 'Email non disponible'
            ],
            'hotel' => [
                'id' => $avis->getHotel()->getId(),
                'nom' => $avis->getHotel()->getNom()
            ]
        ];
    }

    /**
     * Liste publique des avis d'un hôtel (sans authentification)
     */
    #[Route('', name: 'public_avis_list', methods: ['GET', 'OPTIONS'])]
    public function list(
        Request $request, 
        int $hotelId, 
        AvisRepository $avisRepository,
        HotelRepository $hotelRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->createCorsResponse();
        }

        try {
            $this->logger->info('📋 Récupération publique des avis de l\'hôtel', ['hotelId' => $hotelId]);
            
            // Vérifier que l'hôtel existe
            $hotel = $hotelRepository->find($hotelId);
            if (!$hotel) {
                return $this->createErrorResponse('Hôtel non trouvé', Response::HTTP_NOT_FOUND);
            }

            // Récupérer uniquement les avis approuvés
            $avis = $avisRepository->findBy([
                'hotel' => $hotel,
                'statutModeration' => 'approuve'
            ], ['dateAvis' => 'DESC']);

            $data = array_map([$this, 'avisToArray'], $avis);
            $this->logger->info('✅ Liste des avis récupérée', ['count' => count($data)]);
            
            return $this->createSuccessResponse($data);
            
        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur récupération avis publics: ' . $e->getMessage());
            return $this->createErrorResponse('Erreur lors de la récupération des avis', Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Ajouter un nouvel avis (nécessite authentification client)
     */
    #[Route('', name: 'public_avis_create', methods: ['POST', 'OPTIONS'])]
    public function create(
        Request $request,
        int $hotelId,
        EntityManagerInterface $entityManager,
        HotelRepository $hotelRepository,
        ClientRepository $clientRepository,
        Security $security,
        ValidatorInterface $validator
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->createCorsResponse();
        }

        try {
            $this->logger->info('📝 Création d\'un nouvel avis', ['hotelId' => $hotelId]);

            // Vérifier l'authentification
            $user = $security->getUser();
            
            if (!$user) {
                return $this->createErrorResponse('Authentification requise. Veuillez vous connecter.', Response::HTTP_UNAUTHORIZED);
            }

            // Vérifier que l'utilisateur est un client
            $compteUtilisateur = $entityManager->getRepository(\App\Entity\CompteUtilisateur::class)->findOneBy(['email' => $user->getUserIdentifier()]);
            
            if (!$compteUtilisateur) {
                return $this->createErrorResponse('Utilisateur non trouvé', Response::HTTP_NOT_FOUND);
            }

            $client = $compteUtilisateur->getClient();
            if (!$client) {
                return $this->createErrorResponse('Accès réservé aux clients', Response::HTTP_FORBIDDEN);
            }

            // Vérifier que l'hôtel existe
            $hotel = $hotelRepository->find($hotelId);
            if (!$hotel) {
                return $this->createErrorResponse('Hôtel non trouvé', Response::HTTP_NOT_FOUND);
            }

            // Récupérer les données
            $data = json_decode($request->getContent(), true);
            
            if (!$data) {
                return $this->createErrorResponse('Données invalides', Response::HTTP_BAD_REQUEST);
            }

            // Validation des données
            $note = $data['note'] ?? null;
            $commentaire = $data['commentaire'] ?? '';

            if ($note === null || $note < 1 || $note > 5) {
                return $this->createErrorResponse('La note doit être comprise entre 1 et 5', Response::HTTP_BAD_REQUEST);
            }

            if (empty(trim($commentaire))) {
                return $this->createErrorResponse('Le commentaire est requis', Response::HTTP_BAD_REQUEST);
            }

            // Vérifier si l'utilisateur a déjà posté un avis pour cet hôtel
            $existingAvis = $entityManager->getRepository(Avis::class)->findOneBy([
                'client' => $client,
                'hotel' => $hotel
            ]);

            if ($existingAvis) {
                return $this->createErrorResponse('Vous avez déjà posté un avis pour cet hôtel', Response::HTTP_BAD_REQUEST);
            }

            // Créer le nouvel avis
            $avis = new Avis();
            $avis->setNote($note);
            $avis->setCommentaire(trim($commentaire));
            $avis->setClient($client);
            $avis->setHotel($hotel);
            $avis->setStatutModeration('en_attente'); // Mettre en attente de modération

            // Valider l'entité
            $errors = $validator->validate($avis);
            if (count($errors) > 0) {
                $errorMessages = [];
                foreach ($errors as $error) {
                    $errorMessages[] = $error->getMessage();
                }
                return $this->createErrorResponse(implode(', ', $errorMessages), Response::HTTP_BAD_REQUEST);
            }

            // Sauvegarder
            $entityManager->persist($avis);
            $entityManager->flush();

            $this->logger->info('✅ Avis créé avec succès', [
                'id' => $avis->getId(),
                'client' => $compteUtilisateur->getEmail(),
                'hotel' => $hotel->getNom()
            ]);

            return $this->createSuccessResponse($this->avisToArray($avis));

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur création avis: ' . $e->getMessage());
            return $this->createErrorResponse('Erreur lors de la création de l\'avis: ' . $e->getMessage(), Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}