<?php
// src/Controller/Admin/StatistiqueController.php

namespace App\Controller\Admin;

use App\Repository\ClientRepository;
use App\Repository\ChambreRepository;
use App\Repository\HotelRepository;
use App\Repository\ReservationRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/admin/statistiques')]
class StatistiqueController extends AbstractController
{
    private string $corsOrigin = 'http://localhost:3000';

    public function __construct(
        private LoggerInterface $logger
    ) {}

    #[Route('', name: 'admin_statistiques', methods: ['GET', 'OPTIONS'])]
    public function getStatistiques(
        Request $request,
        ClientRepository $clientRepository,
        ChambreRepository $chambreRepository,
        HotelRepository $hotelRepository,
        ReservationRepository $reservationRepository,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        // Gérer les requêtes OPTIONS pour CORS
        if ($request->getMethod() === 'OPTIONS') {
            return $this->createCorsResponse();
        }

        try {
            $this->logger->info('📊 Chargement des statistiques administratives');

            // Récupérer les données de base (comme dans Dashboard)
            $totalClients = $clientRepository->count([]);
            $totalChambres = $chambreRepository->count([]);
            $totalHotels = $hotelRepository->count([]);
            $totalReservations = $reservationRepository->count([]);

            // Données comme dans Dashboard
            $reservationsAujourdhui = $reservationRepository->countReservationsToday();
            $tauxOccupation = $reservationRepository->getTauxOccupationMensuel();
            $revenusMois = $reservationRepository->getRevenusMensuels();
            $nouveauxClients = $clientRepository->countNewClientsThisWeek();
            $reservationsEnCours = $reservationRepository->countReservationsEnCours();

            // Évolution des réservations par mois (12 derniers mois)
            $evolutionReservations = $this->getEvolutionReservations($reservationRepository);
            
            // Revenus par mois
            $revenusParMois = $this->getRevenusParMois($reservationRepository);
            
            // Top hôtels par réservations
            $topHotels = $this->getTopHotels($hotelRepository);
            
            // Répartition des types de chambres
            $repartitionChambres = $this->getRepartitionChambres($chambreRepository);

            // Statistiques par statut de réservation
            $statsParStatut = $this->getStatsParStatut($reservationRepository);

            $data = [
                // Données principales comme dans Dashboard
                'reservations_aujourdhui' => $reservationsAujourdhui,
                'taux_occupation' => $tauxOccupation,
                'revenus_mois' => $revenusMois,
                'nouveaux_clients' => $nouveauxClients,
                'total_hotels' => $totalHotels,
                'total_chambres' => $totalChambres,
                'total_clients' => $totalClients,
                'reservations_en_cours' => $reservationsEnCours,
                'total_reservations' => $totalReservations,

                // Données pour les graphiques
                'evolutions' => [
                    'reservations' => $evolutionReservations,
                    'revenus' => $revenusParMois,
                ],
                'repartitions' => [
                    'chambres' => $repartitionChambres,
                    'statutsReservations' => $statsParStatut,
                ],
                'classements' => [
                    'topHotels' => $topHotels,
                ]
            ];

            $this->logger->info('✅ Statistiques chargées avec succès', [
                'clients' => $totalClients,
                'chambres' => $totalChambres,
                'hotels' => $totalHotels,
                'reservations' => $totalReservations
            ]);

            return $this->createSuccessResponse($data);

        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur chargement statistiques: ' . $e->getMessage());
            
            // Retourner des données par défaut en cas d'erreur
            $defaultData = $this->getDefaultStats();
            return $this->createSuccessResponse($defaultData);
        }
    }

    /**
     * Récupère l'évolution des réservations sur les 12 derniers mois
     */
    private function getEvolutionReservations(ReservationRepository $reservationRepository): array
    {
        try {
            $conn = $reservationRepository->getEntityManager()->getConnection();
            
            $sql = "
                SELECT 
                    DATE_FORMAT(date_creation, '%Y-%m') as mois,
                    COUNT(*) as nombre_reservations
                FROM reservation
                WHERE date_creation >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
                GROUP BY mois
                ORDER BY mois ASC
            ";

            $stmt = $conn->prepare($sql);
            $result = $stmt->executeQuery();
            $data = $result->fetchAllAssociative();

            // Formater les données pour le graphique
            $evolution = [];
            foreach ($data as $row) {
                $evolution[] = [
                    'mois' => $row['mois'],
                    'reservations' => (int) $row['nombre_reservations']
                ];
            }

            return $evolution;
        } catch (\Throwable $e) {
            $this->logger->error('Erreur récupération évolution réservations: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Récupère les revenus par mois sur les 12 derniers mois
     */
    private function getRevenusParMois(ReservationRepository $reservationRepository): array
    {
        try {
            $conn = $reservationRepository->getEntityManager()->getConnection();
            
            $sql = "
                SELECT 
                    DATE_FORMAT(date_creation, '%Y-%m') as mois,
                    COALESCE(SUM(montant_total), 0) as revenus
                FROM reservation
                WHERE date_creation >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
                GROUP BY mois
                ORDER BY mois ASC
            ";

            $stmt = $conn->prepare($sql);
            $result = $stmt->executeQuery();
            $data = $result->fetchAllAssociative();

            $revenus = [];
            foreach ($data as $row) {
                $revenus[] = [
                    'mois' => $row['mois'],
                    'revenus' => (float) $row['revenus']
                ];
            }

            return $revenus;
        } catch (\Throwable $e) {
            $this->logger->error('Erreur récupération revenus par mois: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Récupère le top des hôtels par nombre de réservations
     */
    private function getTopHotels(HotelRepository $hotelRepository): array
    {
        try {
            $hotels = $hotelRepository->findAllWithRelations();
            $topHotels = [];

            foreach ($hotels as $hotel) {
                $reservationsCount = 0;
                foreach ($hotel->getChambres() as $chambre) {
                    $reservationsCount += $chambre->getReservations()->count();
                }

                $topHotels[] = [
                    'id' => $hotel->getId(),
                    'nom' => $hotel->getNom(),
                    'ville' => $hotel->getVille(),
                    'reservations' => $reservationsCount,
                    'noteMoyenne' => $hotel->getNoteMoyenne() ?? '0.00',
                    'etoiles' => $hotel->getEtoiles() ?? 0
                ];
            }

            // Trier par nombre de réservations (décroissant)
            usort($topHotels, function($a, $b) {
                return $b['reservations'] - $a['reservations'];
            });

            // Retourner les 5 premiers
            return array_slice($topHotels, 0, 5);
        } catch (\Throwable $e) {
            $this->logger->error('Erreur récupération top hôtels: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Récupère la répartition des types de chambres
     */
    private function getRepartitionChambres(ChambreRepository $chambreRepository): array
    {
        try {
            $conn = $chambreRepository->getEntityManager()->getConnection();
            
            $sql = "
                SELECT 
                    type_chambre,
                    COUNT(*) as nombre
                FROM chambre
                GROUP BY type_chambre
                ORDER BY nombre DESC
            ";

            $stmt = $conn->prepare($sql);
            $result = $stmt->executeQuery();
            $data = $result->fetchAllAssociative();

            $repartition = [];
            foreach ($data as $row) {
                $repartition[] = [
                    'type' => $row['type_chambre'],
                    'nombre' => (int) $row['nombre']
                ];
            }

            return $repartition;
        } catch (\Throwable $e) {
            $this->logger->error('Erreur récupération répartition chambres: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Récupère les statistiques par statut de réservation
     */
    private function getStatsParStatut(ReservationRepository $reservationRepository): array
    {
        try {
            $conn = $reservationRepository->getEntityManager()->getConnection();
            
            $sql = "
                SELECT 
                    statut,
                    COUNT(*) as nombre
                FROM reservation
                GROUP BY statut
            ";

            $stmt = $conn->prepare($sql);
            $result = $stmt->executeQuery();
            $data = $result->fetchAllAssociative();

            $stats = [];
            foreach ($data as $row) {
                $stats[] = [
                    'statut' => $row['statut'],
                    'nombre' => (int) $row['nombre']
                ];
            }

            return $stats;
        } catch (\Throwable $e) {
            $this->logger->error('Erreur récupération stats par statut: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Données par défaut en cas d'erreur
     */
    private function getDefaultStats(): array
    {
        return [
            'reservations_aujourdhui' => 0,
            'taux_occupation' => 0,
            'revenus_mois' => 0,
            'nouveaux_clients' => 0,
            'total_hotels' => 0,
            'total_chambres' => 0,
            'total_clients' => 0,
            'reservations_en_cours' => 0,
            'total_reservations' => 0,
            'evolutions' => [
                'reservations' => [],
                'revenus' => []
            ],
            'repartitions' => [
                'chambres' => [],
                'statutsReservations' => []
            ],
            'classements' => [
                'topHotels' => []
            ]
        ];
    }

    private function createCorsResponse(): JsonResponse
    {
        $response = new JsonResponse([], Response::HTTP_OK);
        $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
        $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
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
}