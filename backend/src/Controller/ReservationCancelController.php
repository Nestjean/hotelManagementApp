<?php
// backend/src/Controller/ReservationCancelController.php

namespace App\Controller;

use App\Entity\Reservation;
use App\Repository\ReservationRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class ReservationCancelController extends AbstractController
{
    private EntityManagerInterface $entityManager;
    private ReservationRepository $reservationRepository;

    public function __construct(
        EntityManagerInterface $entityManager,
        ReservationRepository $reservationRepository
    ) {
        $this->entityManager = $entityManager;
        $this->reservationRepository = $reservationRepository;
    }

    /**
     * @Route("/api/public/reservations/{id}/cancel-new", 
     *        name="api_public_reservations_cancel_new", 
     *        methods={"DELETE"})
     */
    public function cancelNewReservation(int $id): JsonResponse
    {
        try {
            // Log d'entrée
            error_log("[API] 📤 Annulation réservation nouvellement créée ID: " . $id);

            // Récupérer la réservation
            $reservation = $this->reservationRepository->find($id);
            
            if (!$reservation) {
                error_log("[API] ❌ Réservation non trouvée ID: " . $id);
                return new JsonResponse([
                    'success' => false,
                    'error' => 'Réservation non trouvée'
                ], Response::HTTP_NOT_FOUND);
            }

            // CORRECTION ICI : Utiliser getDateCreation() au lieu de getCreatedAt()
            // Vérifier que la réservation est récente (créée il y a moins de 5 minutes)
            $now = new \DateTime();
            $dateCreation = $reservation->getDateCreation();
            $diff = $now->getTimestamp() - $dateCreation->getTimestamp();
            
            if ($diff > 300) { // 5 minutes = 300 secondes
                error_log("[API] ⚠️ Réservation trop ancienne pour annulation immédiate ID: " . $id);
                return new JsonResponse([
                    'success' => false,
                    'error' => 'Cette réservation ne peut plus être annulée via cette méthode'
                ], Response::HTTP_BAD_REQUEST);
            }

            // Vérifier le statut (doit être 'en_attente' ou 'nouvelle')
            $statut = $reservation->getStatut();
            if (!in_array($statut, ['en_attente', 'nouvelle', 'pending', 'draft'])) {
                error_log("[API] ⚠️ Statut non annulable: " . $statut . " ID: " . $id);
                return new JsonResponse([
                    'success' => false,
                    'error' => 'Cette réservation ne peut pas être annulée'
                ], Response::HTTP_BAD_REQUEST);
            }

            // Marquer comme annulée
            $reservation->setStatut('annulee');
            $reservation->setDateAnnulation(new \DateTime());
            $reservation->setRaisonAnnulation('Annulation par l\'utilisateur lors du processus de réservation');

            $this->entityManager->persist($reservation);
            $this->entityManager->flush();

            error_log("[API] ✅ Réservation annulée avec succès ID: " . $id);

            return new JsonResponse([
                'success' => true,
                'message' => 'Réservation annulée avec succès',
                'reservation' => [
                    'id' => $reservation->getId(),
                    'statut' => $reservation->getStatut()
                ]
            ]);

        } catch (\Exception $e) {
            error_log("[API] ❌ Erreur lors de l'annulation: " . $e->getMessage());
            
            return new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors de l\'annulation de la réservation',
                'details' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * @Route("/api/public/reservations/{id}/quick-check", 
     *        name="api_public_reservations_quick_check", 
     *        methods={"GET"})
     */
    public function quickCheckReservation(int $id): JsonResponse
    {
        try {
            $reservation = $this->reservationRepository->find($id);
            
            if (!$reservation) {
                return new JsonResponse([
                    'exists' => false,
                    'status' => 'not_found'
                ]);
            }

            // CORRECTION ICI : Utiliser getDateCreation() au lieu de getCreatedAt()
            return new JsonResponse([
                'exists' => true,
                'status' => $reservation->getStatut(),
                'date_creation' => $reservation->getDateCreation()->format('Y-m-d H:i:s'),
                'date_debut' => $reservation->getDateDebut()->format('Y-m-d'),
                'date_fin' => $reservation->getDateFin()->format('Y-m-d'),
                'room_id' => $reservation->getChambre()->getId()
            ]);

        } catch (\Exception $e) {
            return new JsonResponse([
                'exists' => false,
                'error' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * @Route("/api/public/reservations/check-duplicate", 
     *        name="api_public_reservations_check_duplicate", 
     *        methods={"GET"})
     */
    public function checkDuplicateReservation(Request $request): JsonResponse
    {
        try {
            $chambreId = $request->query->get('chambreId');
            $dateArrivee = $request->query->get('dateArrivee');
            $dateDepart = $request->query->get('dateDepart');
            $email = $request->query->get('email');

            if (!$chambreId || !$dateArrivee || !$dateDepart || !$email) {
                return new JsonResponse([
                    'exists' => false,
                    'error' => 'Paramètres manquants'
                ], Response::HTTP_BAD_REQUEST);
            }

            // Convertir les dates
            $dateDebut = new \DateTime($dateArrivee);
            $dateFin = new \DateTime($dateDepart);

            // Chercher une réservation similaire créée récemment
            $qb = $this->reservationRepository->createQueryBuilder('r')
                ->leftJoin('r.client', 'c')
                ->andWhere('r.chambre = :chambreId')
                ->andWhere('r.dateDebut = :dateDebut')
                ->andWhere('r.dateFin = :dateFin')
                ->andWhere('c.email = :email')
                ->andWhere('r.dateCreation >= :recentTime')
                ->setParameter('chambreId', $chambreId)
                ->setParameter('dateDebut', $dateDebut)
                ->setParameter('dateFin', $dateFin)
                ->setParameter('email', $email)
                ->setParameter('recentTime', (new \DateTime())->modify('-10 minutes'))
                ->setMaxResults(1);

            $reservation = $qb->getQuery()->getOneOrNullResult();

            if ($reservation) {
                return new JsonResponse([
                    'exists' => true,
                    'reservation' => [
                        'id' => $reservation->getId(),
                        'status' => $reservation->getStatut(),
                        'date_creation' => $reservation->getDateCreation()->format('Y-m-d H:i:s')
                    ]
                ]);
            }

            return new JsonResponse([
                'exists' => false
            ]);

        } catch (\Exception $e) {
            return new JsonResponse([
                'exists' => false,
                'error' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}