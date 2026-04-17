<?php
// src/Controller/Admin/DashboardController.php

namespace App\Controller\Admin;

use App\Repository\ReservationRepository;
use App\Repository\ClientRepository;
use App\Repository\HotelRepository;
use App\Repository\ChambreRepository;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/admin')]
class DashboardController extends AbstractController
{
    private LoggerInterface $logger;
    // On peut configurer cette origine via .env si besoin
    private string $defaultCorsOrigin = 'http://localhost:3000';

    public function __construct(LoggerInterface $logger)
    {
        $this->logger = $logger;
    }

    /**
     * Endpoint /api/admin/dashboard
     * Méthodes GET et OPTIONS (pour CORS preflight)
     */
    #[Route('/dashboard', name: 'admin_dashboard', methods: ['GET', 'OPTIONS'])]
    public function dashboard(
        Request $request,
        ReservationRepository $reservationRepository,
        ClientRepository $clientRepository,
        HotelRepository $hotelRepository,
        ChambreRepository $chambreRepository
    ): JsonResponse {
        // Gestion CORS : prendre l'Origin de la requête si présent (plus flexible que hardcode)
        $origin = $request->headers->get('Origin') ?: $this->defaultCorsOrigin;

        // Répondre immédiatement aux requêtes OPTIONS (CORS preflight)
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', $origin);
            $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            $response->headers->set('Access-Control-Allow-Credentials', 'true');
            return $response;
        }

        try {
            // On encapsule chaque appel dans getSafeCount pour éviter qu'une erreur casse tout
            $stats = [
                'reservations_aujourdhui' => $this->getSafeCount(fn() => $reservationRepository->countReservationsToday(), 0),
                'taux_occupation' => $this->getSafeCount(fn() => $reservationRepository->getTauxOccupationMensuel(), 0),
                'revenus_mois' => $this->getSafeCount(fn() => $reservationRepository->getRevenusMensuels(), 0.0),
                'nouveaux_clients' => $this->getSafeCount(fn() => $clientRepository->countNewClientsThisWeek(), 0),
                'total_hotels' => $this->getSafeCount(fn() => $hotelRepository->count([]), 0),
                'total_chambres' => $this->getSafeCount(fn() => $chambreRepository->count([]), 0),
                'total_clients' => $this->getSafeCount(fn() => $clientRepository->count([]), 0),
                'reservations_en_cours' => $this->getSafeCount(fn() => $reservationRepository->countReservationsEnCours(), 0),
                'total_reservations' => $this->getSafeCount(fn() => $reservationRepository->countTotalReservations(), 0)
            ];

            $response = new JsonResponse(['success' => true, 'data' => $stats], Response::HTTP_OK);
        } catch (\Throwable $e) {
            // Log complet pour débug en dev
            $this->logger->error('Dashboard general error: '.$e->getMessage(), ['exception' => $e]);

            // Données fallback
            $stats = array_fill_keys(array_keys($stats ?? []), 0);

            $response = new JsonResponse([
                'success' => true,
                'data' => $stats,
                'warning' => 'Certaines données sont simulées en raison d\'une erreur technique',
                'error_debug' => $e->getMessage() // utile en dev ; retire en prod
            ], Response::HTTP_OK);
        }

        // CORS headers finaux
        $response->headers->set('Access-Control-Allow-Origin', $origin);
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
        $response->headers->set('Access-Control-Allow-Credentials', 'true');

        return $response;
    }

    /**
     * Exécute une fonction de comptage en toute sécurité avec valeur de fallback
     */
    private function getSafeCount(callable $countFunction, $defaultValue = 0)
    {
        try {
            $result = $countFunction();
            // Normaliser le résultat pour éviter surprises (ex: null)
            if ($result === null) return $defaultValue;
            return $result;
        } catch (\Throwable $e) {
            // On log l'erreur et on renvoie la valeur par défaut
            $this->logger->warning('Dashboard count error: '.$e->getMessage(), ['exception' => $e]);
            return $defaultValue;
        }
    }
}