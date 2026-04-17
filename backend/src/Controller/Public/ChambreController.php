<?php
// src/Controller/Public/ChambreController.php

namespace App\Controller\Public;

use App\Entity\Chambre;
use App\Entity\Hotel;
use App\Repository\ChambreRepository;
use App\Repository\HotelRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/public/hotels')]
class ChambreController extends AbstractController
{
    private string $corsOrigin = 'http://localhost:3000';
    private LoggerInterface $logger;
    private string $appUrl;

    public function __construct(LoggerInterface $logger, string $appUrl = 'http://localhost:8000')
    {
        $this->logger = $logger;
        $this->appUrl = $appUrl;
    }

    #[Route('/{hotelId}/chambres', name: 'public_chambres_list', methods: ['GET', 'OPTIONS'])]
    public function listByHotel(
        int $hotelId, 
        Request $request, 
        HotelRepository $hotelRepository,
        ChambreRepository $chambreRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->createCorsResponse();
        }

        $this->logger->info("🔄 Récupération publique des chambres pour l'hôtel {hotelId}", ['hotelId' => $hotelId]);

        $hotel = $hotelRepository->find($hotelId);
        
        if (!$hotel) {
            $this->logger->error("❌ Hôtel {hotelId} non trouvé", ['hotelId' => $hotelId]);
            return $this->createErrorResponse('Aucun hôtel trouvé', Response::HTTP_NOT_FOUND);
        }

        $chambres = $chambreRepository->findBy(['hotel' => $hotel], ['prixBase' => 'ASC']);

        $data = array_map(function(Chambre $chambre) {
            return $this->serializeChambre($chambre);
        }, $chambres);

        $this->logger->info("✅ {count} chambres publiques trouvées pour l'hôtel {hotelId} (nom: {hotelNom})", [
            'count' => count($data), 
            'hotelId' => $hotel->getId(),
            'hotelNom' => $hotel->getNom()
        ]);

        return $this->createSuccessResponse($data);
    }

    #[Route('/{hotelId}/chambres/{roomId}', name: 'public_chambre_show', methods: ['GET', 'OPTIONS'])]
    public function show(
        int $hotelId,
        int $roomId,
        Request $request,
        HotelRepository $hotelRepository,
        ChambreRepository $chambreRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->createCorsResponse();
        }

        $this->logger->info("🔄 Récupération publique de la chambre {roomId} de l'hôtel {hotelId}", [
            'hotelId' => $hotelId,
            'roomId' => $roomId
        ]);

        $hotel = $hotelRepository->find($hotelId);
        
        if (!$hotel) {
            $this->logger->error("❌ Hôtel {hotelId} non trouvé", ['hotelId' => $hotelId]);
            return $this->createErrorResponse('Aucun hôtel trouvé', Response::HTTP_NOT_FOUND);
        }

        $chambre = $chambreRepository->findOneBy(['id' => $roomId, 'hotel' => $hotel]);
        if (!$chambre) {
            $this->logger->error("❌ Chambre {roomId} non trouvée dans l'hôtel {hotelId}", [
                'roomId' => $roomId,
                'hotelId' => $hotelId
            ]);
            return $this->createErrorResponse('Chambre non trouvée', Response::HTTP_NOT_FOUND);
        }

        $this->logger->info("✅ Chambre publique {roomId} trouvée", ['roomId' => $roomId]);

        return $this->createSuccessResponse($this->serializeChambre($chambre, true));
    }

    #[Route('/{hotelId}/chambres/disponibles', name: 'public_chambres_disponibles', methods: ['GET', 'OPTIONS'])]
    public function getAvailableRooms(
        int $hotelId,
        Request $request,
        HotelRepository $hotelRepository,
        ChambreRepository $chambreRepository,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->createCorsResponse();
        }

        $dateArrivee = $request->query->get('dateArrivee');
        $dateDepart = $request->query->get('dateDepart');

        $this->logger->info("📅 Recherche de chambres disponibles pour l'hôtel {hotelId} du {dateArrivee} au {dateDepart}", [
            'hotelId' => $hotelId,
            'dateArrivee' => $dateArrivee,
            'dateDepart' => $dateDepart
        ]);

        // Validation des dates
        if (!$dateArrivee || !$dateDepart) {
            return $this->createErrorResponse('Les dates d\'arrivée et de départ sont requises', Response::HTTP_BAD_REQUEST);
        }

        try {
            $dateArriveeObj = new \DateTime($dateArrivee);
            $dateDepartObj = new \DateTime($dateDepart);
            
            if ($dateArriveeObj >= $dateDepartObj) {
                return $this->createErrorResponse('La date d\'arrivée doit être avant la date de départ', Response::HTTP_BAD_REQUEST);
            }
        } catch (\Exception $e) {
            return $this->createErrorResponse('Format de date invalide', Response::HTTP_BAD_REQUEST);
        }

        $hotel = $hotelRepository->find($hotelId);
        if (!$hotel) {
            return $this->createErrorResponse('Hôtel non trouvé', Response::HTTP_NOT_FOUND);
        }

        // Récupérer toutes les chambres de l'hôtel
        $chambres = $chambreRepository->findBy(['hotel' => $hotel], ['prixBase' => 'ASC']);

        // Pour le moment, retourner toutes les chambres (disponibilité simulée)
        // Dans une vraie implémentation, vous vérifieriez les réservations existantes
        $chambresDisponibles = array_filter($chambres, function(Chambre $chambre) use ($dateArriveeObj, $dateDepartObj, $entityManager) {
            // Simulation de disponibilité - à remplacer par la vraie logique
            return $this->checkDisponibilite($chambre, $dateArriveeObj, $dateDepartObj, $entityManager);
        });

        $data = array_map(function(Chambre $chambre) {
            return $this->serializeChambre($chambre);
        }, $chambresDisponibles);

        $this->logger->info("✅ {count} chambres disponibles trouvées pour l'hôtel {hotelId}", [
            'count' => count($data),
            'hotelId' => $hotelId
        ]);

        return $this->createSuccessResponse($data);
    }

    private function checkDisponibilite(Chambre $chambre, \DateTime $dateArrivee, \DateTime $dateDepart, EntityManagerInterface $entityManager): bool
    {
        // Logique simplifiée de vérification de disponibilité
        // Dans une vraie implémentation, vérifier les réservations existantes
        
        $sql = "
            SELECT COUNT(r.id) 
            FROM reservation r 
            WHERE r.chambre_id = :chambreId 
            AND (
                (r.date_arrivee <= :dateDepart AND r.date_depart >= :dateArrivee)
                OR r.statut IN ('confirmée', 'en cours')
            )
        ";
        
        try {
            $connection = $entityManager->getConnection();
            $stmt = $connection->prepare($sql);
            $result = $stmt->executeQuery([
                'chambreId' => $chambre->getId(),
                'dateArrivee' => $dateArrivee->format('Y-m-d'),
                'dateDepart' => $dateDepart->format('Y-m-d')
            ]);
            
            $reservationsCount = $result->fetchOne();
            
            return $reservationsCount === 0;
        } catch (\Exception $e) {
            $this->logger->error("❌ Erreur vérification disponibilité chambre {chambreId}: {error}", [
                'chambreId' => $chambre->getId(),
                'error' => $e->getMessage()
            ]);
            
            // En cas d'erreur, considérer la chambre comme disponible
            return true;
        }
    }

    private function serializeChambre(Chambre $chambre, bool $detailed = false): array
    {
        $imagePrincipale = $this->getImagePrincipale($chambre);
        
        $this->logger->debug("📸 Image principale pour la chambre {chambreId}: {url}", [
            'chambreId' => $chambre->getId(),
            'url' => $imagePrincipale
        ]);

        $data = [
            'id' => $chambre->getId(),
            'numero' => $chambre->getNumero(),
            'etage' => $chambre->getEtage(),
            'type_chambre' => $chambre->getTypeChambre(),
            'prix_base' => $chambre->getPrixBase(),
            'capacite' => $chambre->getCapacite(),
            'description' => $chambre->getDescription(),
            'disponible' => true,
            'image_principale' => $imagePrincipale,
            'equipements' => $this->getEquipements($chambre),
        ];

        if ($detailed) {
            $data['images'] = $this->getAllImages($chambre);
            $data['equipements_detailed'] = $this->getEquipementsDetailed($chambre);
        }

        return $data;
    }

    private function getImagePrincipale(Chambre $chambre): ?string
    {
        if ($chambre->getPhotos()->count() === 0) {
            $default = $this->getDefaultImageByType($chambre->getTypeChambre());
            $this->logger->debug("📷 Aucune photo pour la chambre {chambreId}, utilisation de l'image par défaut", [
                'chambreId' => $chambre->getId(),
                'default' => $default
            ]);
            return $default;
        }

        // Chercher la photo principale
        foreach ($chambre->getPhotos() as $photo) {
            if ($photo->isEstPrincipale()) {
                $url = $photo->getFullUrl();
                $this->logger->debug("📷 Photo principale trouvée pour la chambre {chambreId}: {url}", [
                    'chambreId' => $chambre->getId(),
                    'url' => $url
                ]);
                return $url ?: $this->getDefaultImageByType($chambre->getTypeChambre());
            }
        }

        // Si pas de photo principale, prendre la première
        $firstPhoto = $chambre->getPhotos()->first();
        if ($firstPhoto) {
            $url = $firstPhoto->getFullUrl();
            $this->logger->debug("📷 Première photo pour la chambre {chambreId}: {url}", [
                'chambreId' => $chambre->getId(),
                'url' => $url
            ]);
            return $url ?: $this->getDefaultImageByType($chambre->getTypeChambre());
        }

        $default = $this->getDefaultImageByType($chambre->getTypeChambre());
        $this->logger->debug("📷 Aucune photo disponible pour la chambre {chambreId}, utilisation de l'image par défaut", [
            'chambreId' => $chambre->getId(),
            'default' => $default
        ]);
        return $default;
    }

    private function getAllImages(Chambre $chambre): array
    {
        $images = [];
        
        foreach ($chambre->getPhotos() as $photo) {
            $url = $photo->getFullUrl();
            $images[] = [
                'url' => $url ?: $this->getDefaultImageByType($chambre->getTypeChambre()),
                'legende' => $photo->getLegende() ?: 'Photo de la chambre',
                'est_principale' => $photo->isEstPrincipale()
            ];
            
            $this->logger->debug("📷 Photo pour la chambre {chambreId}: {url}", [
                'chambreId' => $chambre->getId(),
                'url' => $url
            ]);
        }

        // Si pas de photos, utiliser des images par défaut
        if (empty($images)) {
            $defaultImage = $this->getDefaultImageByType($chambre->getTypeChambre());
            $images = [
                [
                    'url' => $defaultImage,
                    'legende' => 'Chambre ' . $chambre->getTypeChambre(),
                    'est_principale' => true
                ]
            ];
            
            $this->logger->debug("📷 Aucune photo, utilisation de l'image par défaut pour la chambre {chambreId}: {url}", [
                'chambreId' => $chambre->getId(),
                'url' => $defaultImage
            ]);
        }

        return $images;
    }

    private function getDefaultImageByType(string $typeChambre): string
    {
        $defaultImages = [
            'simple' => 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80',
            'double' => 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80',
            'suite' => 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=600&q=80',
            'familiale' => 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=600&q=80',
            'luxe' => 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=600&q=80',
            'affaires' => 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80'
        ];

        return $defaultImages[strtolower($typeChambre)] ?? 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80';
    }

    private function getEquipements(Chambre $chambre): array
    {
        $equipements = [];
        
        if (method_exists($chambre, 'getEquipements')) {
            foreach ($chambre->getEquipements() as $equipement) {
                if (method_exists($equipement, 'getLibelle')) {
                    $equipements[] = $equipement->getLibelle();
                }
            }
        }

        if (empty($equipements)) {
            $equipements = ['WiFi gratuit', 'Climatisation', 'Salle de bain privée', 'TV écran plat'];
        }

        return $equipements;
    }

    private function getEquipementsDetailed(Chambre $chambre): array
    {
        $equipements = [];
        
        if (method_exists($chambre, 'getEquipements')) {
            foreach ($chambre->getEquipements() as $equipement) {
                $equipements[] = [
                    'nom' => method_exists($equipement, 'getLibelle') ? $equipement->getLibelle() : 'Équipement',
                    'description' => method_exists($equipement, 'getDescription') ? $equipement->getDescription() : '',
                    'categorie' => method_exists($equipement, 'getCategorie') ? $equipement->getCategorie() : ''
                ];
            }
        }

        return $equipements;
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