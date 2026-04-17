<?php
// src/Controller/Public/PublicHotelController.php
namespace App\Controller\Public;

use App\Repository\HotelRepository;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/public/hotels')]
class PublicHotelController extends AbstractController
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

    private function hotelToArray($hotel): array
    {
        $dateCreation = null;
        if (method_exists($hotel, 'getDateCreation') && $hotel->getDateCreation() !== null) {
            $dateCreation = $hotel->getDateCreation()->format('Y-m-d H:i:s');
        }

        $note = '0.00';
        if (method_exists($hotel, 'getNoteMoyenne') && $hotel->getNoteMoyenne() !== null) {
            $note = $hotel->getNoteMoyenne();
        }

        return [
            'id' => $hotel->getId(),
            'nom' => $hotel->getNom() ?? '',
            'adresse' => $hotel->getAdresse() ?? '',
            'ville' => $hotel->getVille() ?? '',
            'pays' => $hotel->getPays() ?? '',
            'telephone' => $hotel->getTelephone() ?? null,
            'email' => $hotel->getEmail() ?? null,
            'description' => $hotel->getDescription() ?? null,
            'etoiles' => $hotel->getEtoiles() ?? 0,
            'noteMoyenne' => (string)$note,
            'dateCreation' => $dateCreation
        ];
    }

    /**
     * Liste publique des hôtels (sans authentification)
     */
    #[Route('', name: 'public_hotels_list', methods: ['GET', 'OPTIONS'])]
    public function list(Request $request, HotelRepository $hotelRepository): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->createCorsResponse();
        }

        try {
            $this->logger->info('📋 Récupération publique de la liste des hôtels');
            
            $hotels = $hotelRepository->findAll();
            
            // Si aucun hôtel trouvé, retourner un tableau vide au lieu d'une erreur
            if (empty($hotels)) {
                $this->logger->info('ℹ️ Aucun hôtel trouvé dans la base de données');
                return $this->createSuccessResponse([]);
            }

            $data = array_map(fn($h) => $this->hotelToArray($h), $hotels);
            $this->logger->info('✅ Liste des hôtels récupérée', ['count' => count($data)]);
            
            return $this->createSuccessResponse($data);
            
        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur récupération hôtels publics: ' . $e->getMessage());
            return $this->createErrorResponse('Erreur lors de la récupération des hôtels', Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Détails publics d'un hôtel (sans authentification)
     */
    #[Route('/{id}', name: 'public_hotels_show', methods: ['GET', 'OPTIONS'])]
    public function show(Request $request, int $id, HotelRepository $hotelRepository): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->createCorsResponse();
        }

        try {
            $this->logger->info('📋 Récupération publique de l\'hôtel', ['id' => $id]);
            
            $hotel = $hotelRepository->find($id);
            
            if (!$hotel) {
                $this->logger->warning('⚠️ Hôtel non trouvé', ['id' => $id]);
                return $this->createErrorResponse('Hôtel non trouvé', Response::HTTP_NOT_FOUND);
            }

            $data = $this->hotelToArray($hotel);
            $this->logger->info('✅ Hôtel récupéré', ['id' => $id, 'nom' => $hotel->getNom()]);
            
            return $this->createSuccessResponse($data);
            
        } catch (\Throwable $e) {
            $this->logger->error('❌ Erreur récupération hôtel public: ' . $e->getMessage());
            return $this->createErrorResponse('Erreur lors de la récupération de l\'hôtel', Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}