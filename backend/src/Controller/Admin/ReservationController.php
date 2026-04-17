<?php
// src/Controller/Admin/ReservationController.php

namespace App\Controller\Admin;

use App\Repository\ReservationRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\HttpFoundation\Request;
use App\Entity\Reservation;
use Symfony\Component\HttpFoundation\Response;

#[Route('/api/admin')]
class ReservationController extends AbstractController
{
    private ReservationRepository $reservationRepo;
    private EntityManagerInterface $em;

    public function __construct(ReservationRepository $reservationRepo, EntityManagerInterface $em)
    {
        $this->reservationRepo = $reservationRepo;
        $this->em = $em;
    }

    #[Route('/reservations', name: 'admin_reservations_list', methods: ['GET', 'OPTIONS'])]
    public function list(Request $request): JsonResponse
    {
        // Gérer les requêtes OPTIONS pour CORS
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $reservations = $this->reservationRepo->findAll();

        $data = array_map(function(Reservation $r) {
            return [
                'id' => $r->getId(),
                'chambre' => [
                    'id' => $r->getChambre()->getId(),
                    'numero' => $r->getChambre()->getNumero()
                ],
                'dateDebut' => $r->getDateDebut()->format('Y-m-d'),
                'dateFin' => $r->getDateFin()->format('Y-m-d'),
                'statut' => $r->getStatut(),
                'montantTotal' => $r->getMontantTotal(),
                'client' => $r->getClient() ? [
                    'id' => $r->getClient()->getId(), 
                    'nom' => $r->getClient()->getNom(),
                    'prenom' => $r->getClient()->getPrenom()
                ] : null,
                'dateCreation' => $r->getDateCreation()?->format('Y-m-d H:i:s')
            ];
        }, $reservations);

        $response = new JsonResponse(['success' => true, 'data' => $data]);
        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
        return $response;
    }

    #[Route('/reservations/{id}', name: 'admin_reservation_show', methods: ['GET', 'OPTIONS'])]
    public function show(Request $request, int $id): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $r = $this->reservationRepo->find($id);
        if (!$r) {
            $response = new JsonResponse(['success' => false, 'error' => 'Reservation non trouvée'], Response::HTTP_NOT_FOUND);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            return $response;
        }

        $data = [
            'id' => $r->getId(),
            'chambre' => [
                'id' => $r->getChambre()->getId(), 
                'numero' => $r->getChambre()->getNumero()
            ],
            'dateDebut' => $r->getDateDebut()->format('Y-m-d'),
            'dateFin' => $r->getDateFin()->format('Y-m-d'),
            'statut' => $r->getStatut(),
            'montantTotal' => $r->getMontantTotal(),
            'client' => $r->getClient() ? [
                'id' => $r->getClient()->getId(),
                'nom' => $r->getClient()->getNom(),
                'prenom' => $r->getClient()->getPrenom()
            ] : null,
            'dateCreation' => $r->getDateCreation()?->format('Y-m-d H:i:s')
        ];
        
        $response = new JsonResponse(['success' => true, 'data' => $data]);
        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
        return $response;
    }

    #[Route('/reservations/{id}', name: 'admin_reservation_update', methods: ['PUT', 'OPTIONS'])]
    public function update(Request $request, int $id): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            $response->headers->set('Access-Control-Allow-Methods', 'PUT, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $r = $this->reservationRepo->find($id);
        if (!$r) {
            $response = new JsonResponse(['success' => false, 'error' => 'Reservation non trouvée'], Response::HTTP_NOT_FOUND);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            return $response;
        }

        $data = json_decode($request->getContent(), true);
        if (isset($data['statut'])) $r->setStatut($data['statut']);

        $this->em->flush();
        
        $response = new JsonResponse([
            'success' => true, 
            'message' => 'Mise à jour effectuée', 
            'data' => [
                'id' => $r->getId(), 
                'statut' => $r->getStatut()
            ]
        ]);
        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
        return $response;
    }

    #[Route('/reservations/{id}', name: 'admin_reservation_delete', methods: ['DELETE', 'OPTIONS'])]
    public function delete(Request $request, int $id): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            $response->headers->set('Access-Control-Allow-Methods', 'DELETE, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $this->denyAccessUnlessGranted('ROLE_ADMIN');
        $r = $this->reservationRepo->find($id);
        if (!$r) {
            $response = new JsonResponse(['success' => false, 'error' => 'Reservation non trouvée'], Response::HTTP_NOT_FOUND);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            return $response;
        }

        $this->em->remove($r);
        $this->em->flush();
        
        $response = new JsonResponse(['success' => true, 'message' => 'Réservation supprimée']);
        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
        return $response;
    }
}