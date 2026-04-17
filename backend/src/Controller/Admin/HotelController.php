<?php
// src/Controller/Admin/HotelController.php
// Contrôleur pour gérer les hôtels (list, show, create, update, delete, stats)
// Améliorations :
// - méthode utilitaire hotelToArray() pour sérialiser un Hotel de façon cohérente
// - create() et update() renvoient désormais la représentation complète de l'hôtel
// - gestion CORS flexible via l'origine de la requête
// - logs sur les erreurs

namespace App\Controller\Admin;

use App\Entity\Hotel;
use App\Repository\HotelRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/admin/hotels')]
class HotelController extends AbstractController
{
    private LoggerInterface $logger;
    private string $defaultCorsOrigin = 'http://localhost:3000';

    public function __construct(LoggerInterface $logger)
    {
        $this->logger = $logger;
    }

    // Méthode utilitaire pour appliquer les headers CORS (prend Request pour l'Origin)
    private function allowCors(JsonResponse $response, Request $request): JsonResponse
    {
        $origin = $request->headers->get('Origin') ?: $this->defaultCorsOrigin;
        $response->headers->set('Access-Control-Allow-Origin', $origin);
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        $response->headers->set('Access-Control-Allow-Credentials', 'true');
        return $response;
    }

    // Méthode utilitaire pour convertir un objet Hotel en tableau (cohérent avec list)
    private function hotelToArray(Hotel $hotel): array
    {
        // Défensif : vérifier l'existence des méthodes et valeurs null
        $dateCreation = null;
        if (method_exists($hotel, 'getDateCreation') && $hotel->getDateCreation() !== null) {
            $dateCreation = $hotel->getDateCreation()->format('Y-m-d H:i:s');
        }

        $note = null;
        if (method_exists($hotel, 'getNoteMoyenne')) {
            $note = $hotel->getNoteMoyenne();
            if ($note === null) $note = '0.00';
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

    #[Route('', name: 'admin_hotels_list', methods: ['GET','OPTIONS'])]
    public function list(Request $request, HotelRepository $hotelRepository): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->allowCors(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $hotels = $hotelRepository->findAll();
            $data = [];
            foreach ($hotels as $hotel) {
                $data[] = $this->hotelToArray($hotel);
            }

            $response = new JsonResponse([
                'success' => true,
                'data' => $data,
                'total' => count($data)
            ], Response::HTTP_OK);
        } catch (\Throwable $e) {
            $this->logger->error('Error fetching hotels: '.$e->getMessage(), ['exception' => $e]);
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors de la récupération des hôtels',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->allowCors($response, $request);
    }

    #[Route('/{id}', name: 'admin_hotels_show', methods: ['GET','OPTIONS'])]
    public function show(Request $request, Hotel $hotel): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->allowCors(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $data = $this->hotelToArray($hotel);
            $response = new JsonResponse(['success' => true, 'data' => $data], Response::HTTP_OK);
        } catch (\Throwable $e) {
            $this->logger->error('Error fetching hotel: '.$e->getMessage(), ['exception' => $e]);
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors de la récupération de l\'hôtel',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->allowCors($response, $request);
    }

    #[Route('', name: 'admin_hotels_create', methods: ['POST','OPTIONS'])]
    public function create(Request $request, EntityManagerInterface $em, ValidatorInterface $validator): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->allowCors(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $data = json_decode($request->getContent(), true);
            if (!is_array($data)) {
                return $this->allowCors(new JsonResponse(['success' => false, 'error' => 'Données JSON invalides'], Response::HTTP_BAD_REQUEST), $request);
            }

            $hotel = new Hotel();
            $hotel->setNom($data['nom'] ?? '');
            $hotel->setAdresse($data['adresse'] ?? '');
            $hotel->setVille($data['ville'] ?? '');
            $hotel->setPays($data['pays'] ?? '');
            $hotel->setTelephone($data['telephone'] ?? null);
            $hotel->setEmail($data['email'] ?? null);
            $hotel->setDescription($data['description'] ?? null);
            $hotel->setEtoiles((int)($data['etoiles'] ?? 3));
            if (isset($data['noteMoyenne'])) $hotel->setNoteMoyenne((string)$data['noteMoyenne']);

            // Optionnel : set date creation si tu veux override
            if (method_exists($hotel, 'setDateCreation') && empty($data['dateCreation'])) {
                // laisse la valeur par défaut (Doctrine peut set via lifecycle ou DB default)
            }

            $errors = $validator->validate($hotel);
            if (count($errors) > 0) {
                $msgs = [];
                foreach ($errors as $err) $msgs[] = $err->getPropertyPath().': '.$err->getMessage();
                return $this->allowCors(new JsonResponse(['success'=>false,'error'=>'Validation failed','details'=>$msgs], Response::HTTP_BAD_REQUEST), $request);
            }

            $em->persist($hotel);
            $em->flush();

            // ---- IMPORTANT : renvoyer l'objet complet (et non seulement id/nom) pour que frontend l'affiche immédiatement
            $response = new JsonResponse(['success' => true, 'data' => $this->hotelToArray($hotel)], Response::HTTP_CREATED);
        } catch (\Throwable $e) {
            $this->logger->error('Error creating hotel: '.$e->getMessage(), ['exception' => $e]);
            $response = new JsonResponse(['success'=>false,'error'=>'Erreur lors de la création','message'=>$e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->allowCors($response, $request);
    }

    #[Route('/{id}', name: 'admin_hotels_update', methods: ['PUT','OPTIONS'])]
    public function update(Request $request, Hotel $hotel, EntityManagerInterface $em, ValidatorInterface $validator): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->allowCors(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $data = json_decode($request->getContent(), true);
            if (!is_array($data)) $data = [];

            if (isset($data['nom'])) $hotel->setNom($data['nom']);
            if (isset($data['adresse'])) $hotel->setAdresse($data['adresse']);
            if (isset($data['ville'])) $hotel->setVille($data['ville']);
            if (isset($data['pays'])) $hotel->setPays($data['pays']);
            if (isset($data['telephone'])) $hotel->setTelephone($data['telephone']);
            if (isset($data['email'])) $hotel->setEmail($data['email']);
            if (isset($data['description'])) $hotel->setDescription($data['description']);
            if (isset($data['etoiles'])) $hotel->setEtoiles((int)$data['etoiles']);
            if (isset($data['noteMoyenne'])) $hotel->setNoteMoyenne((string)$data['noteMoyenne']);

            $errors = $validator->validate($hotel);
            if (count($errors) > 0) {
                $msgs = [];
                foreach ($errors as $err) $msgs[] = $err->getPropertyPath().': '.$err->getMessage();
                return $this->allowCors(new JsonResponse(['success'=>false,'error'=>'Validation failed','details'=>$msgs], Response::HTTP_BAD_REQUEST), $request);
            }

            $em->flush();

            // ---- IMPORTANT : renvoyer l'objet complet mis à jour
            $response = new JsonResponse(['success' => true, 'data' => $this->hotelToArray($hotel)], Response::HTTP_OK);
        } catch (\Throwable $e) {
            $this->logger->error('Error updating hotel: '.$e->getMessage(), ['exception' => $e]);
            $response = new JsonResponse(['success'=>false,'error'=>'Erreur lors de la mise à jour','message'=>$e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->allowCors($response, $request);
    }

    #[Route('/{id}', name: 'admin_hotels_delete', methods: ['DELETE','OPTIONS'])]
    public function delete(Request $request, Hotel $hotel, EntityManagerInterface $em): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->allowCors(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $em->remove($hotel);
            $em->flush();
            $response = new JsonResponse(['success'=>true,'message'=>'Hôtel supprimé'], Response::HTTP_OK);
        } catch (\Throwable $e) {
            $this->logger->error('Error deleting hotel: '.$e->getMessage(), ['exception' => $e]);
            $response = new JsonResponse(['success'=>false,'error'=>'Erreur lors de la suppression','message'=>$e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->allowCors($response, $request);
    }

    #[Route('/{id}/stats', name: 'admin_hotels_stats', methods: ['GET','OPTIONS'])]
    public function stats(Request $request, Hotel $hotel): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            return $this->allowCors(new JsonResponse([], Response::HTTP_OK), $request);
        }

        try {
            $totalChambres = 0;
            if (method_exists($hotel, 'getChambres')) {
                $ch = $hotel->getChambres();
                $totalChambres = (is_countable($ch) ? count($ch) : (method_exists($ch, 'count') ? $ch->count() : 0));
            }

            $totalEmployes = 0;
            if (method_exists($hotel, 'getEmployes')) {
                $e = $hotel->getEmployes();
                $totalEmployes = (is_countable($e) ? count($e) : (method_exists($e, 'count') ? $e->count() : 0));
            }

            $totalAvis = 0;
            if (method_exists($hotel, 'getAvis')) {
                $a = $hotel->getAvis();
                $totalAvis = (is_countable($a) ? count($a) : (method_exists($a, 'count') ? $a->count() : 0));
            }

            $stats = [
                'totalChambres' => $totalChambres,
                'totalEmployes' => $totalEmployes,
                'totalAvis' => $totalAvis,
                'noteMoyenne' => $hotel->getNoteMoyenne(),
                'etoiles' => $hotel->getEtoiles()
            ];
            $response = new JsonResponse(['success'=>true,'data'=>$stats], Response::HTTP_OK);
        } catch (\Throwable $e) {
            $this->logger->error('Error fetching stats: '.$e->getMessage(), ['exception' => $e]);
            $response = new JsonResponse(['success'=>false,'error'=>'Erreur lors de la récupération des stats','message'=>$e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        return $this->allowCors($response, $request);
    }
}
