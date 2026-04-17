<?php
// src/Controller/Public/PublicPaiementController.php

namespace App\Controller\Public;

use App\Entity\Paiement;
use App\Entity\Reservation;
use App\Repository\PaiementRepository;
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
class PublicPaiementController extends AbstractController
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
     * Simule un paiement et enregistre les informations
     */
    #[Route('/paiement/simuler', name: 'public_paiement_simuler', methods: ['POST', 'OPTIONS'])]
    public function simulerPaiement(
        Request $request,
        ReservationRepository $reservationRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->addCorsHeaders(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $data = json_decode($request->getContent(), true);
            
            $this->logger->info('💰 Simulation de paiement reçue:', $data ?? []);

            // Validation des données obligatoires
            $requiredFields = ['reservationId', 'montant', 'modePaiement'];
            foreach ($requiredFields as $field) {
                if (!isset($data[$field]) || $data[$field] === '') {
                    $this->logger->error('❌ Champ manquant pour paiement: ' . $field);
                    return $this->addCorsHeaders(
                        new JsonResponse([
                            'success' => false, 
                            'error' => "Le champ $field est obligatoire."
                        ], Response::HTTP_BAD_REQUEST),
                        $request
                    );
                }
            }

            $reservationId = $data['reservationId'];
            $montant = $data['montant'];
            $modePaiement = $data['modePaiement'];

            // Récupérer la réservation
            $reservation = $reservationRepository->find($reservationId);
            if (!$reservation) {
                $this->logger->error('❌ Réservation non trouvée ID: ' . $reservationId);
                return $this->addCorsHeaders(
                    new JsonResponse([
                        'success' => false, 
                        'error' => 'Réservation non trouvée.'
                    ], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            // Vérifier si un paiement existe déjà pour cette réservation
            $existingPaiement = $reservation->getPaiement();
            if ($existingPaiement) {
                $this->logger->error('❌ Paiement existe déjà pour réservation ID: ' . $reservationId);
                return $this->addCorsHeaders(
                    new JsonResponse([
                        'success' => false, 
                        'error' => 'Un paiement existe déjà pour cette réservation.'
                    ], Response::HTTP_CONFLICT),
                    $request
                );
            }

            // Vérifier que le montant correspond
            if ((float)$montant !== (float)$reservation->getMontantTotal()) {
                $this->logger->error('❌ Montant incorrect', [
                    'montant_paye' => $montant,
                    'montant_attendu' => $reservation->getMontantTotal()
                ]);
                return $this->addCorsHeaders(
                    new JsonResponse([
                        'success' => false, 
                        'error' => 'Le montant du paiement ne correspond pas au montant de la réservation.'
                    ], Response::HTTP_BAD_REQUEST),
                    $request
                );
            }

            // Simuler le traitement du paiement (80% de succès, 20% d'échec)
            $success = rand(1, 100) <= 80;
            $statut = $success ? 'reussi' : 'echoue';

            $this->logger->info('🎰 Simulation paiement:', [
                'reservation_id' => $reservationId,
                'montant' => $montant,
                'mode_paiement' => $modePaiement,
                'statut_simule' => $statut
            ]);

            // Créer l'entité Paiement
            $paiement = new Paiement();
            $paiement->setMontant($montant);
            $paiement->setModePaiement($modePaiement);
            $paiement->setStatut($statut);
            $paiement->setReservation($reservation);

            // Validation
            $errors = $this->validator->validate($paiement);
            if (count($errors) > 0) {
                $errorsString = (string) $errors;
                $this->logger->error('❌ Erreurs validation paiement: ' . $errorsString);
                return $this->addCorsHeaders(
                    new JsonResponse([
                        'success' => false, 
                        'error' => $errorsString
                    ], Response::HTTP_BAD_REQUEST),
                    $request
                );
            }

            // Mettre à jour le statut de la réservation
            if ($success) {
                $reservation->setStatut('confirmée');
            } else {
                $reservation->setStatut('echec_paiement');
            }

            // Sauvegarder
            $this->entityManager->persist($paiement);
            $this->entityManager->flush();

            $this->logger->info('✅ Paiement simulé et enregistré', [
                'id' => $paiement->getId(),
                'reservation_id' => $reservationId,
                'statut' => $statut,
                'montant' => $montant
            ]);

            // Préparer la réponse
            $responseData = [
                'success' => $success,
                'statut' => $statut,
                'message' => $success ? 
                    'Paiement réussi ! Votre réservation est confirmée.' : 
                    'Échec du paiement. Veuillez réessayer avec un autre moyen de paiement.',
                'data' => [
                    'paiement' => [
                        'id' => $paiement->getId(),
                        'montant' => $paiement->getMontant(),
                        'modePaiement' => $paiement->getModePaiement(),
                        'statut' => $paiement->getStatut(),
                        'datePaiement' => $paiement->getDatePaiement()->format('Y-m-d H:i:s')
                    ],
                    'reservation' => [
                        'id' => $reservation->getId(),
                        'statut' => $reservation->getStatut(),
                        'reference' => 'RES-' . str_pad($reservation->getId(), 6, '0', STR_PAD_LEFT)
                    ]
                ]
            ];

            return $this->addCorsHeaders(
                new JsonResponse($responseData, Response::HTTP_OK),
                $request
            );

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur simulation paiement: ' . $e->getMessage());
            $this->logger->error('❌ Stack trace: ' . $e->getTraceAsString());
            return $this->addCorsHeaders(
                new JsonResponse([
                    'success' => false, 
                    'error' => 'Erreur lors du traitement du paiement.'
                ], Response::HTTP_INTERNAL_SERVER_ERROR),
                $request
            );
        }
    }

    /**
     * Récupère les informations d'un paiement
     */
    #[Route('/paiement/{id}', name: 'public_paiement_show', methods: ['GET', 'OPTIONS'])]
    public function getPaiement(
        int $id,
        Request $request,
        PaiementRepository $paiementRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->addCorsHeaders(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $paiement = $paiementRepository->find($id);
            
            if (!$paiement) {
                return $this->addCorsHeaders(
                    new JsonResponse([
                        'success' => false, 
                        'error' => 'Paiement non trouvé.'
                    ], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            $reservation = $paiement->getReservation();
            $chambre = $reservation->getChambre();

            $data = [
                'id' => $paiement->getId(),
                'montant' => $paiement->getMontant(),
                'modePaiement' => $paiement->getModePaiement(),
                'statut' => $paiement->getStatut(),
                'datePaiement' => $paiement->getDatePaiement()->format('Y-m-d H:i:s'),
                'reservation' => [
                    'id' => $reservation->getId(),
                    'reference' => 'RES-' . str_pad($reservation->getId(), 6, '0', STR_PAD_LEFT),
                    'statut' => $reservation->getStatut(),
                    'dates' => [
                        'arrivee' => $reservation->getDateDebut()->format('Y-m-d'),
                        'depart' => $reservation->getDateFin()->format('Y-m-d'),
                        'nuits' => $reservation->getNuitees()
                    ],
                    'chambre' => [
                        'id' => $chambre->getId(),
                        'numero' => $chambre->getNumero(),
                        'type' => $chambre->getTypeChambre()
                    ]
                ]
            ];

            return $this->addCorsHeaders(
                new JsonResponse([
                    'success' => true, 
                    'data' => $data
                ], Response::HTTP_OK),
                $request
            );

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur récupération paiement: ' . $e->getMessage());
            return $this->addCorsHeaders(
                new JsonResponse([
                    'success' => false, 
                    'error' => 'Erreur lors de la récupération du paiement.'
                ], Response::HTTP_INTERNAL_SERVER_ERROR),
                $request
            );
        }
    }

    /**
     * Récupère le paiement d'une réservation
     */
    #[Route('/reservations/{id}/paiement', name: 'public_reservation_paiement', methods: ['GET', 'OPTIONS'])]
    public function getPaiementByReservation(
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
                    new JsonResponse([
                        'success' => false, 
                        'error' => 'Réservation non trouvée.'
                    ], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            $paiement = $reservation->getPaiement();
            
            if (!$paiement) {
                return $this->addCorsHeaders(
                    new JsonResponse([
                        'success' => false, 
                        'error' => 'Aucun paiement trouvé pour cette réservation.'
                    ], Response::HTTP_NOT_FOUND),
                    $request
                );
            }

            $data = [
                'id' => $paiement->getId(),
                'montant' => $paiement->getMontant(),
                'modePaiement' => $paiement->getModePaiement(),
                'statut' => $paiement->getStatut(),
                'datePaiement' => $paiement->getDatePaiement()->format('Y-m-d H:i:s')
            ];

            return $this->addCorsHeaders(
                new JsonResponse([
                    'success' => true, 
                    'data' => $data
                ], Response::HTTP_OK),
                $request
            );

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur récupération paiement réservation: ' . $e->getMessage());
            return $this->addCorsHeaders(
                new JsonResponse([
                    'success' => false, 
                    'error' => 'Erreur lors de la récupération du paiement.'
                ], Response::HTTP_INTERNAL_SERVER_ERROR),
                $request
            );
        }
    }
}