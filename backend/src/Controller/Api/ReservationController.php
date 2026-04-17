<?php
// src/Controller/Api/ReservationController.php

namespace App\Controller\Api;

use App\Repository\ChambreRepository;
use App\Repository\ReservationRepository;
use App\Entity\Reservation;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\HttpFoundation\Response;

/**
 * Endpoints publics pour disponibilité et création de réservations
 */
#[Route('/api')]
class ReservationController extends AbstractController
{
    private ChambreRepository $chambreRepo;
    private ReservationRepository $reservationRepo;
    private EntityManagerInterface $em;

    public function __construct(
        ChambreRepository $chambreRepo,
        ReservationRepository $reservationRepo,
        EntityManagerInterface $em
    ) {
        $this->chambreRepo = $chambreRepo;
        $this->reservationRepo = $reservationRepo;
        $this->em = $em;
    }

    /**
     * GET /api/chambres/disponibilite?hotelId=...&dateArrivee=YYYY-MM-DD&dateDepart=YYYY-MM-DD
     * Alias: /api/reservations/disponibilite
     */
    #[Route('/chambres/disponibilite', name: 'api_chambres_disponibilite', methods: ['GET'])]
    #[Route('/reservations/disponibilite', name: 'api_reservations_disponibilite', methods: ['GET'])]
    public function disponibilite(Request $request): JsonResponse
    {
        try {
            $hotelId = $request->query->getInt('hotelId');
            $dateA = $request->query->get('dateArrivee');
            $dateD = $request->query->get('dateDepart');

            if (!$dateA || !$dateD) {
                return new JsonResponse(['success' => false, 'error' => 'Paramètres dateArrivee et dateDepart requis'], Response::HTTP_BAD_REQUEST);
            }

            $dateDebut = new \DateTimeImmutable($dateA);
            $dateFin = new \DateTimeImmutable($dateD);
            if ($dateFin <= $dateDebut) {
                return new JsonResponse(['success' => false, 'error' => 'dateDepart doit être postérieure à dateArrivee'], Response::HTTP_BAD_REQUEST);
            }

            // Si hotelId fourni, on filtre sur les chambres de l'hôtel
            $chambres = [];
            if ($hotelId) {
                $chambres = $this->chambreRepo->findBy(['hotel' => $hotelId]);
            } else {
                $chambres = $this->chambreRepo->findAll();
            }

            $available = [];
            foreach ($chambres as $ch) {
                $isAvailable = $this->reservationRepo->isChambreAvailable($ch->getId(), $dateDebut, $dateFin);
                if ($isAvailable) {
                    $nights = max(1, $dateDebut->diff($dateFin)->days);
                    $prixParNuit = (float)$ch->getPrixBase();
                    $montant = round($prixParNuit * $nights, 2);

                    $available[] = [
                        'id' => $ch->getId(),
                        'numero' => $ch->getNumero(),
                        'etage' => $ch->getEtage(),
                        'typeChambre' => $ch->getTypeChambre(),
                        'prixParNuit' => $prixParNuit,
                        'montantEstime' => $montant,
                        'capacite' => $ch->getCapacite(),
                        'description' => $ch->getDescription(),
                        'photoPrincipale' => $ch->getPhotoPrincipale()?->getUrlPhoto() ?? null,
                        'hotel' => $ch->getHotel() ? ['id' => $ch->getHotel()->getId(), 'nom' => $ch->getHotel()->getNom()] : null
                    ];
                }
            }

            return new JsonResponse(['success' => true, 'data' => $available, 'total' => count($available)]);
        } catch (\Exception $e) {
            return new JsonResponse(['success' => false, 'error' => 'Erreur: '.$e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * POST /api/reservations
     * Payload attendu:
     * { "chambre_id": 1, "dateDebut": "YYYY-MM-DD", "dateFin": "YYYY-MM-DD", "nombreAdultes": 2, "nombreEnfants": 0, "client_id": 1 (optionnel) }
     */
    #[Route('/reservations', name: 'api_reservations_create', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        try {
            $data = json_decode($request->getContent(), true);
            if (!is_array($data)) {
                return new JsonResponse(['success' => false, 'error' => 'Payload JSON invalide'], Response::HTTP_BAD_REQUEST);
            }

            $required = ['chambre_id', 'dateDebut', 'dateFin'];
            foreach ($required as $f) {
                if (empty($data[$f])) {
                    return new JsonResponse(['success' => false, 'error' => "Le champ $f est requis"], Response::HTTP_BAD_REQUEST);
                }
            }

            $chambre = $this->chambreRepo->find($data['chambre_id']);
            if (!$chambre) {
                return new JsonResponse(['success' => false, 'error' => 'Chambre non trouvée'], Response::HTTP_BAD_REQUEST);
            }

            $dateDebut = new \DateTimeImmutable($data['dateDebut']);
            $dateFin = new \DateTimeImmutable($data['dateFin']);
            if ($dateFin <= $dateDebut) {
                return new JsonResponse(['success' => false, 'error' => 'dateFin doit être après dateDebut'], Response::HTTP_BAD_REQUEST);
            }

            // disponibilité
            $available = $this->reservationRepo->isChambreAvailable($chambre->getId(), $dateDebut, $dateFin);
            if (!$available) {
                return new JsonResponse(['success' => false, 'error' => 'Chambre non disponible pour ces dates'], Response::HTTP_CONFLICT);
            }

            $nights = max(1, $dateDebut->diff($dateFin)->days);
            $montant = round((float)$chambre->getPrixBase() * $nights, 2);

            $reservation = new Reservation();
            $reservation->setChambre($chambre);
            $reservation->setDateDebut($dateDebut);
            $reservation->setDateFin($dateFin);
            $reservation->setNombreAdultes((int)($data['nombreAdultes'] ?? 1));
            $reservation->setNombreEnfants((int)($data['nombreEnfants'] ?? 0));
            $reservation->setMontantTotal(number_format($montant, 2, '.', ''));
            $reservation->setStatut('en_attente');

            // si client_id fourni, lier si trouvé
            if (!empty($data['client_id'])) {
                $client = $this->em->getRepository(\App\Entity\Client::class)->find($data['client_id']);
                if ($client) $reservation->setClient($client);
            }

            $this->em->persist($reservation);
            $this->em->flush();

            return new JsonResponse([
                'success' => true,
                'message' => 'Réservation créée',
                'data' => [
                    'id' => $reservation->getId(),
                    'statut' => $reservation->getStatut(),
                    'montantTotal' => $reservation->getMontantTotal()
                ]
            ], Response::HTTP_CREATED);

        } catch (\Exception $e) {
            return new JsonResponse(['success' => false, 'error' => 'Erreur: '.$e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
