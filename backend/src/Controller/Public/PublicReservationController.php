<?php
// backend/src/Controller/Public/PublicReservationController.php

namespace App\Controller\Public;

use App\Entity\Reservation;
use App\Service\DisponibiliteService;
use App\Repository\ChambreRepository;
use App\Repository\ClientRepository;
use App\Repository\CompteUtilisateurRepository;
use App\Repository\ReservationRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/public')]
class PublicReservationController extends AbstractController
{
    private LoggerInterface $logger;
    private EntityManagerInterface $entityManager;
    private ValidatorInterface $validator;

    public function __construct(
        LoggerInterface $logger,
        EntityManagerInterface $entityManager,
        ValidatorInterface $validator
    ) {
        $this->logger = $logger;
        $this->entityManager = $entityManager;
        $this->validator = $validator;
    }

    private function addCorsHeaders(JsonResponse $response, Request $request): JsonResponse
    {
        $origin = $request->headers->get('Origin') ?: 'http://localhost:3000';
        $response->headers->set('Access-Control-Allow-Origin', $origin);
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        $response->headers->set('Access-Control-Allow-Credentials', 'true');
        return $response;
    }

    /**
     * Vérifie la disponibilité des chambres - VERSION OPTIMISÉE POUR LE BATCH
     */
    #[Route('/disponibilite', name: 'public_disponibilite_check', methods: ['GET', 'OPTIONS'])]
    public function checkDisponibilite(
        Request $request,
        DisponibiliteService $disponibiliteService,
        ChambreRepository $chambreRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->addCorsHeaders(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $hotelId = $request->query->get('hotelId');
            $chambreId = $request->query->get('chambreId');
            $chambreIds = $request->query->get('chambreIds'); // NOUVEAU: Support multiple chambres
            $dateArrivee = $request->query->get('dateArrivee');
            $dateDepart = $request->query->get('dateDepart');

            // Validation des paramètres
            if (!$dateArrivee || !$dateDepart) {
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'Les dates d\'arrivée et de départ sont obligatoires.'], Response::HTTP_BAD_REQUEST),
                    $request
                );
            }

            $dateDebut = new \DateTime($dateArrivee);
            $dateFin = new \DateTime($dateDepart);

            if ($dateDebut >= $dateFin) {
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'La date d\'arrivée doit être avant la date de départ.'], Response::HTTP_BAD_REQUEST),
                    $request
                );
            }

            // NOUVEAU: Vérification batch pour plusieurs chambres
            if ($chambreIds) {
                $chambreIdsArray = explode(',', $chambreIds);
                $results = [];
                
                foreach ($chambreIdsArray as $id) {
                    $disponible = $disponibiliteService->checkDisponibiliteChambre((int)$id, $dateDebut, $dateFin);
                    $results[(int)$id] = $disponible;
                }
                
                return $this->addCorsHeaders(
                    new JsonResponse([
                        'success' => true,
                        'disponibilites' => $results,
                        'type' => 'batch'
                    ], Response::HTTP_OK),
                    $request
                );
            }

            // Si on a un hotelId, on vérifie les chambres disponibles pour cet hôtel
            if ($hotelId) {
                $chambresDisponibles = $disponibiliteService->findChambresDisponibles($hotelId, $dateDebut, $dateFin);
                $data = array_map(function($chambre) use ($disponibiliteService, $dateDebut, $dateFin) {
                    $prixTotal = $disponibiliteService->calculerPrixTotal(
                        (float) $chambre->getPrixBase(),
                        $dateDebut,
                        $dateFin
                    );

                    return [
                        'id' => $chambre->getId(),
                        'numero' => $chambre->getNumero(),
                        'type_chambre' => $chambre->getTypeChambre(),
                        'prix_base' => $chambre->getPrixBase(),
                        'prix_total' => $prixTotal,
                        'capacite' => $chambre->getCapacite(),
                        'description' => $chambre->getDescription(),
                        'nuits' => $dateDebut->diff($dateFin)->days
                    ];
                }, $chambresDisponibles);

                return $this->addCorsHeaders(
                    new JsonResponse([
                        'success' => true, 
                        'data' => $data,
                        'disponible' => count($data) > 0,
                        'type' => 'hotel'
                    ], Response::HTTP_OK),
                    $request
                );
            }

            // Si on a une chambreId, on vérifie la disponibilité de cette chambre
            if ($chambreId) {
                $disponible = $disponibiliteService->checkDisponibiliteChambre($chambreId, $dateDebut, $dateFin);
                $chambre = $chambreRepository->find($chambreId);
                
                // CORRECTION : Structure de réponse COHÉRENTE
                $responseData = [
                    'success' => true,
                    'disponible' => $disponible,
                    'chambre' => $chambre ? [
                        'id' => $chambre->getId(),
                        'numero' => $chambre->getNumero(),
                        'type_chambre' => $chambre->getTypeChambre(),
                        'prix_base' => $chambre->getPrixBase(),
                        'capacite' => $chambre->getCapacite(),
                        'description' => $chambre->getDescription()
                    ] : null,
                    'type' => 'single'
                ];

                $this->logger->info("📤 Réponse disponibilité envoyée", $responseData);

                return $this->addCorsHeaders(
                    new JsonResponse($responseData, Response::HTTP_OK),
                    $request
                );
            }

            return $this->addCorsHeaders(
                new JsonResponse([
                    'success' => false, 
                    'error' => 'Il faut fournir soit un hotelId, un chambreId ou une liste de chambreIds.'
                ], Response::HTTP_BAD_REQUEST),
                $request
            );

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur vérification disponibilité: ' . $e->getMessage());
            return $this->addCorsHeaders(
                new JsonResponse([
                    'success' => false, 
                    'error' => 'Erreur lors de la vérification de disponibilité.',
                    'disponible' => false
                ], Response::HTTP_INTERNAL_SERVER_ERROR),
                $request
            );
        }
    }

    /**
     * Crée une nouvelle réservation - VERSION CORRIGÉE
     */
    #[Route('/reservations', name: 'public_reservation_create', methods: ['POST', 'OPTIONS'])]
    public function createReservation(
        Request $request,
        DisponibiliteService $disponibiliteService,
        ChambreRepository $chambreRepository,
        ClientRepository $clientRepository,
        CompteUtilisateurRepository $compteUtilisateurRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->addCorsHeaders(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $data = json_decode($request->getContent(), true);
            
            // LOG pour déboguer
            $this->logger->info('📥 Données reçues pour réservation:', $data ?? []);

            // CORRECTION : Validation des données obligatoires - VERSION CORRIGÉE
            $requiredFields = ['chambreId', 'emailClient', 'dateArrivee', 'dateDepart', 'nombreAdultes', 'nombreEnfants'];
            foreach ($requiredFields as $field) {
                if (!isset($data[$field]) || $data[$field] === '') {
                    $this->logger->error('❌ Champ manquant: ' . $field);
                    return $this->addCorsHeaders(
                        new JsonResponse(['success' => false, 'error' => "Le champ $field est obligatoire."], Response::HTTP_BAD_REQUEST),
                        $request
                    );
                }
            }

            $chambreId = $data['chambreId'];
            $emailClient = $data['emailClient'];
            $dateArrivee = new \DateTime($data['dateArrivee']);
            $dateDepart = new \DateTime($data['dateDepart']);
            $nombreAdultes = (int) $data['nombreAdultes'];
            $nombreEnfants = (int) $data['nombreEnfants'];

            $this->logger->info('🔍 Recherche chambre ID: ' . $chambreId);

            // Récupération de la chambre
            $chambre = $chambreRepository->find($chambreId);
            if (!$chambre) {
                $this->logger->error('❌ Chambre non trouvée ID: ' . $chambreId);
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'Chambre non trouvée.'], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            $this->logger->info('✅ Chambre trouvée: ' . $chambre->getNumero());

            // Vérification de la disponibilité
            if (!$disponibiliteService->checkDisponibiliteChambre($chambreId, $dateArrivee, $dateDepart)) {
                $this->logger->error('❌ Chambre non disponible pour les dates sélectionnées');
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'La chambre n\'est plus disponible pour les dates sélectionnées.'], Response::HTTP_CONFLICT),
                    $request
                );
            }

            $this->logger->info('✅ Chambre disponible pour les dates');

            // Récupération ou création du client via son email
            $compteUtilisateur = $compteUtilisateurRepository->findOneBy(['email' => $emailClient]);
            
            if (!$compteUtilisateur) {
                $this->logger->error('❌ Aucun compte trouvé avec cet email: ' . $emailClient);
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'Aucun compte trouvé avec cet email. Veuillez vous inscrire d\'abord.'], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            $client = $compteUtilisateur->getClient();
            if (!$client) {
                $this->logger->error('❌ Profil client non trouvé pour email: ' . $emailClient);
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'Profil client non trouvé.'], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            $this->logger->info('✅ Client trouvé: ' . $client->getNomComplet());

            // Calcul du montant total
            $prixTotal = $disponibiliteService->calculerPrixTotal(
                (float) $chambre->getPrixBase(),
                $dateArrivee,
                $dateDepart
            );

            $this->logger->info('💰 Prix total calculé: ' . $prixTotal);

            // Création de la réservation
            $reservation = new Reservation();
            $reservation->setChambre($chambre);
            $reservation->setClient($client);
            $reservation->setDateDebut($dateArrivee);
            $reservation->setDateFin($dateDepart);
            $reservation->setNombreAdultes($nombreAdultes);
            $reservation->setNombreEnfants($nombreEnfants);
            $reservation->setMontantTotal((string) $prixTotal);
            $reservation->setStatut('confirmée');

            // Validation de l'entité
            $errors = $this->validator->validate($reservation);
            if (count($errors) > 0) {
                $errorsString = (string) $errors;
                $this->logger->error('❌ Erreurs de validation: ' . $errorsString);
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => $errorsString], Response::HTTP_BAD_REQUEST),
                    $request
                );
            }

            // Sauvegarde
            $this->entityManager->persist($reservation);
            $this->entityManager->flush();

            $this->logger->info('✅ Réservation créée', [
                'id' => $reservation->getId(),
                'client' => $client->getNomComplet(),
                'chambre' => $chambre->getNumero(),
                'dates' => $dateArrivee->format('Y-m-d') . ' to ' . $dateDepart->format('Y-m-d')
            ]);

            return $this->addCorsHeaders(
                new JsonResponse([
                    'success' => true,
                    'message' => 'Réservation créée avec succès',
                    'data' => [
                        'id' => $reservation->getId(),
                        'chambre' => [
                            'id' => $chambre->getId(),
                            'numero' => $chambre->getNumero(),
                            'type' => $chambre->getTypeChambre()
                        ],
                        'client' => [
                            'id' => $client->getId(),
                            'nomComplet' => $client->getNomComplet(),
                            'email' => $compteUtilisateur->getEmail()
                        ],
                        'dates' => [
                            'arrivee' => $reservation->getDateDebut()->format('Y-m-d'),
                            'depart' => $reservation->getDateFin()->format('Y-m-d'),
                            'nuits' => $reservation->getNuitees()
                        ],
                        'details' => [
                            'adultes' => $reservation->getNombreAdultes(),
                            'enfants' => $reservation->getNombreEnfants(),
                            'montantTotal' => $reservation->getMontantTotal(),
                            'statut' => $reservation->getStatut()
                        ]
                    ]
                ], Response::HTTP_CREATED),
                $request
            );

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur création réservation: ' . $e->getMessage());
            $this->logger->error('❌ Stack trace: ' . $e->getTraceAsString());
            return $this->addCorsHeaders(
                new JsonResponse(['success' => false, 'error' => 'Erreur lors de la création de la réservation.'], Response::HTTP_INTERNAL_SERVER_ERROR),
                $request
            );
        }
    }

    /**
     * NOUVEAU : Récupère une réservation spécifique
     */
    #[Route('/reservations/{id}', name: 'public_reservation_show', methods: ['GET', 'OPTIONS'])]
    public function showReservation(
        int $id,
        Request $request,
        ReservationRepository $reservationRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->addCorsHeaders(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $reservation = $reservationRepository->find($id);
            
            if (!$reservation) {
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'Réservation non trouvée.'], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            $chambre = $reservation->getChambre();
            $client = $reservation->getClient();

            $data = [
                'id' => $reservation->getId(),
                'chambre' => [
                    'id' => $chambre->getId(),
                    'numero' => $chambre->getNumero(),
                    'type' => $chambre->getTypeChambre(),
                    'prix_base' => $chambre->getPrixBase(),
                    'description' => $chambre->getDescription()
                ],
                'dates' => [
                    'arrivee' => $reservation->getDateDebut()->format('Y-m-d'),
                    'depart' => $reservation->getDateFin()->format('Y-m-d'),
                    'nuits' => $reservation->getNuitees()
                ],
                'details' => [
                    'adultes' => $reservation->getNombreAdultes(),
                    'enfants' => $reservation->getNombreEnfants(),
                    'montantTotal' => $reservation->getMontantTotal(),
                    'statut' => $reservation->getStatut()
                ],
                'dateCreation' => $reservation->getDateCreation()->format('Y-m-d H:i:s')
            ];

            return $this->addCorsHeaders(
                new JsonResponse(['success' => true, 'data' => $data], Response::HTTP_OK),
                $request
            );

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur récupération réservation: ' . $e->getMessage());
            return $this->addCorsHeaders(
                new JsonResponse(['success' => false, 'error' => 'Erreur lors de la récupération de la réservation.'], Response::HTTP_INTERNAL_SERVER_ERROR),
                $request
            );
        }
    }

    /**
     * NOUVEAU : Met à jour une réservation
     */
    #[Route('/reservations/{id}', name: 'public_reservation_update', methods: ['PUT', 'OPTIONS'])]
    public function updateReservation(
        int $id,
        Request $request,
        DisponibiliteService $disponibiliteService,
        ReservationRepository $reservationRepository,
        ChambreRepository $chambreRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->addCorsHeaders(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $data = json_decode($request->getContent(), true);
            $this->logger->info('📥 Données de mise à jour réservation:', $data ?? []);

            // Récupérer la réservation
            $reservation = $reservationRepository->find($id);
            if (!$reservation) {
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'Réservation non trouvée.'], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            // Vérifier que la réservation peut être modifiée
            if (!$this->canModifyReservation($reservation)) {
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'Cette réservation ne peut pas être modifiée.'], Response::HTTP_BAD_REQUEST),
                    $request
                );
            }

            // Vérifier la disponibilité si les dates changent
            if (isset($data['dateArrivee']) && isset($data['dateDepart'])) {
                $chambreId = $data['chambreId'] ?? $reservation->getChambre()->getId();
                $dateArrivee = new \DateTime($data['dateArrivee']);
                $dateDepart = new \DateTime($data['dateDepart']);

                // Vérifier que les nouvelles dates sont valides
                if ($dateArrivee >= $dateDepart) {
                    return $this->addCorsHeaders(
                        new JsonResponse(['success' => false, 'error' => 'La date d\'arrivée doit être avant la date de départ.'], Response::HTTP_BAD_REQUEST),
                        $request
                    );
                }

                // Vérifier la disponibilité (en excluant la réservation actuelle)
                if (!$this->isChambreAvailableForUpdate($chambreId, $dateArrivee, $dateDepart, $reservation)) {
                    return $this->addCorsHeaders(
                        new JsonResponse(['success' => false, 'error' => 'La chambre n\'est pas disponible pour les nouvelles dates sélectionnées.'], Response::HTTP_CONFLICT),
                        $request
                    );
                }

                $reservation->setDateDebut($dateArrivee);
                $reservation->setDateFin($dateDepart);
            }

            // Mettre à jour le nombre de personnes
            if (isset($data['nombreAdultes'])) {
                $reservation->setNombreAdultes((int) $data['nombreAdultes']);
            }

            if (isset($data['nombreEnfants'])) {
                $reservation->setNombreEnfants((int) $data['nombreEnfants']);
            }

            // Recalculer le montant total si les dates ou la chambre changent
            if (isset($data['dateArrivee']) || isset($data['dateDepart']) || isset($data['chambreId'])) {
                $chambre = isset($data['chambreId']) ? 
                    $chambreRepository->find($data['chambreId']) : 
                    $reservation->getChambre();
                
                if ($chambre) {
                    $prixTotal = $disponibiliteService->calculerPrixTotal(
                        (float) $chambre->getPrixBase(),
                        $reservation->getDateDebut(),
                        $reservation->getDateFin()
                    );
                    $reservation->setMontantTotal((string) $prixTotal);
                    
                    if (isset($data['chambreId'])) {
                        $reservation->setChambre($chambre);
                    }
                }
            }

            // Validation
            $errors = $this->validator->validate($reservation);
            if (count($errors) > 0) {
                $errorsString = (string) $errors;
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => $errorsString], Response::HTTP_BAD_REQUEST),
                    $request
                );
            }

            // Sauvegarde
            $this->entityManager->flush();

            $this->logger->info('✅ Réservation mise à jour', ['id' => $reservation->getId()]);

            return $this->addCorsHeaders(
                new JsonResponse([
                    'success' => true,
                    'message' => 'Réservation modifiée avec succès',
                    'data' => [
                        'id' => $reservation->getId(),
                        'chambre' => [
                            'id' => $reservation->getChambre()->getId(),
                            'numero' => $reservation->getChambre()->getNumero(),
                            'type' => $reservation->getChambre()->getTypeChambre()
                        ],
                        'dates' => [
                            'arrivee' => $reservation->getDateDebut()->format('Y-m-d'),
                            'depart' => $reservation->getDateFin()->format('Y-m-d'),
                            'nuits' => $reservation->getNuitees()
                        ],
                        'details' => [
                            'adultes' => $reservation->getNombreAdultes(),
                            'enfants' => $reservation->getNombreEnfants(),
                            'montantTotal' => $reservation->getMontantTotal(),
                            'statut' => $reservation->getStatut()
                        ]
                    ]
                ], Response::HTTP_OK),
                $request
            );

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur modification réservation: ' . $e->getMessage());
            return $this->addCorsHeaders(
                new JsonResponse(['success' => false, 'error' => 'Erreur lors de la modification de la réservation.'], Response::HTTP_INTERNAL_SERVER_ERROR),
                $request
            );
        }
    }

    /**
     * NOUVEAU : Annule une réservation
     */
    #[Route('/reservations/{id}', name: 'public_reservation_delete', methods: ['DELETE', 'OPTIONS'])]
    public function deleteReservation(
        int $id,
        Request $request,
        ReservationRepository $reservationRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->addCorsHeaders(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $reservation = $reservationRepository->find($id);
            
            if (!$reservation) {
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'Réservation non trouvée.'], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            // Vérifier que la réservation peut être annulée
            if (!$this->canCancelReservation($reservation)) {
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'Cette réservation ne peut pas être annulée.'], Response::HTTP_BAD_REQUEST),
                    $request
                );
            }

            // Marquer comme annulée au lieu de supprimer
            $reservation->setStatut('annulée');
            $this->entityManager->flush();

            $this->logger->info('✅ Réservation annulée', ['id' => $id]);

            return $this->addCorsHeaders(
                new JsonResponse([
                    'success' => true,
                    'message' => 'Réservation annulée avec succès'
                ], Response::HTTP_OK),
                $request
            );

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur annulation réservation: ' . $e->getMessage());
            return $this->addCorsHeaders(
                new JsonResponse(['success' => false, 'error' => 'Erreur lors de l\'annulation de la réservation.'], Response::HTTP_INTERNAL_SERVER_ERROR),
                $request
            );
        }
    }

    /**
     * Récupère les réservations d'un client - VERSION AMÉLIORÉE
     */
    #[Route('/clients/{email}/reservations', name: 'public_client_reservations', methods: ['GET', 'OPTIONS'])]
    public function getClientReservations(
        string $email,
        Request $request,
        CompteUtilisateurRepository $compteUtilisateurRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->addCorsHeaders(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $compteUtilisateur = $compteUtilisateurRepository->findOneBy(['email' => $email]);
            
            if (!$compteUtilisateur) {
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'Client non trouvé.'], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            $client = $compteUtilisateur->getClient();
            if (!$client) {
                return $this->addCorsHeaders(
                    new JsonResponse(['success' => false, 'error' => 'Profil client non trouvé.'], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            $reservations = $client->getReservations();
            $data = [];

            foreach ($reservations as $reservation) {
                $chambre = $reservation->getChambre();
                $data[] = [
                    'id' => $reservation->getId(),
                    'chambre' => [
                        'id' => $chambre->getId(),
                        'numero' => $chambre->getNumero(),
                        'type' => $chambre->getTypeChambre(),
                        'prix_base' => $chambre->getPrixBase(),
                        'description' => $chambre->getDescription()
                    ],
                    'dates' => [
                        'arrivee' => $reservation->getDateDebut()->format('Y-m-d'),
                        'depart' => $reservation->getDateFin()->format('Y-m-d'),
                        'nuits' => $reservation->getNuitees()
                    ],
                    'details' => [
                        'adultes' => $reservation->getNombreAdultes(),
                        'enfants' => $reservation->getNombreEnfants(),
                        'montantTotal' => $reservation->getMontantTotal(),
                        'statut' => $reservation->getStatut()
                    ],
                    'dateCreation' => $reservation->getDateCreation()->format('Y-m-d H:i:s')
                ];
            }

            return $this->addCorsHeaders(
                new JsonResponse([
                    'success' => true, 
                    'data' => $data,
                    'count' => count($data)
                ], Response::HTTP_OK),
                $request
            );

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur récupération réservations client: ' . $e->getMessage());
            return $this->addCorsHeaders(
                new JsonResponse(['success' => false, 'error' => 'Erreur lors de la récupération des réservations.'], Response::HTTP_INTERNAL_SERVER_ERROR),
                $request
            );
        }
    }

    /**
     * NOUVEAU : Vérifie si une réservation peut être modifiée
     */
    private function canModifyReservation(Reservation $reservation): bool
    {
        $today = new \DateTime();
        $arrivee = $reservation->getDateDebut();

        // Ne peut pas modifier une réservation passée ou annulée
        if ($reservation->getStatut() === 'annulée' || $reservation->getStatut() === 'terminée') {
            return false;
        }

        // Ne peut pas modifier une réservation qui commence dans moins de 24h
        $diffTime = $arrivee->getTimestamp() - $today->getTimestamp();
        $diffHours = $diffTime / (3600);

        return $diffHours >= 24;
    }

    /**
     * NOUVEAU : Vérifie si une réservation peut être annulée
     */
    private function canCancelReservation(Reservation $reservation): bool
    {
        $today = new \DateTime();
        $arrivee = $reservation->getDateDebut();

        // Ne peut pas annuler une réservation déjà annulée ou terminée
        if ($reservation->getStatut() === 'annulée' || $reservation->getStatut() === 'terminée') {
            return false;
        }

        // Peut annuler jusqu'à 24h avant l'arrivée
        $diffTime = $arrivee->getTimestamp() - $today->getTimestamp();
        $diffHours = $diffTime / (3600);

        return $diffHours >= 24;
    }

    /**
     * NOUVEAU : Vérifie la disponibilité pour une mise à jour (en excluant la réservation actuelle)
     */
    private function isChambreAvailableForUpdate(int $chambreId, \DateTimeInterface $dateDebut, \DateTimeInterface $dateFin, Reservation $currentReservation): bool
    {
        $qb = $this->entityManager->createQueryBuilder();
        $qb->select('COUNT(r.id)')
            ->from(Reservation::class, 'r')
            ->andWhere('r.chambre = :chambre')
            ->andWhere('r.statut IN (:statuts)')
            ->andWhere('r.id != :currentReservationId')
            ->andWhere('r.dateDebut < :dateFin AND r.dateFin > :dateDebut')
            ->setParameter('chambre', $chambreId)
            ->setParameter('dateDebut', $dateDebut)
            ->setParameter('dateFin', $dateFin)
            ->setParameter('statuts', ['confirmée', 'en cours'])
            ->setParameter('currentReservationId', $currentReservation->getId());

        $count = (int) $qb->getQuery()->getSingleScalarResult();
        
        return $count === 0;
    }
}