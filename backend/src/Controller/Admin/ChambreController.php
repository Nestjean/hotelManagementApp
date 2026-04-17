<?php
// src/Controller/Admin/ChambreController.php

namespace App\Controller\Admin;

use App\Entity\Chambre;
use App\Repository\ChambreRepository;
use App\Repository\HotelRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/admin/chambres')]
class ChambreController extends AbstractController
{
    private string $corsOrigin = 'http://localhost:3000';

    // NOUVELLE MÉTHODE : Récupérer les chambres d'un hôtel spécifique
    #[Route('/hotels/{hotelId}', name: 'admin_hotel_chambres_list', methods: ['GET', 'OPTIONS'])]
    public function listByHotel(
        int $hotelId,
        Request $request,
        ChambreRepository $chambreRepository,
        HotelRepository $hotelRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        try {
            // Vérifier que l'hôtel existe
            $hotel = $hotelRepository->find($hotelId);
            if (!$hotel) {
                $response = new JsonResponse([
                    'success' => false,
                    'error' => 'Hôtel non trouvé'
                ], Response::HTTP_NOT_FOUND);
                $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
                return $response;
            }

            // Récupérer les chambres de l'hôtel
            $chambres = $chambreRepository->findBy(['hotel' => $hotel]);

            $data = array_map(function(Chambre $chambre) {
                // Récupérer les photos de la chambre
                $photos = [];
                if (method_exists($chambre, 'getPhotos')) {
                    foreach ($chambre->getPhotos() as $photo) {
                        $photos[] = [
                            'id' => $photo->getId(),
                            'urlPhoto' => $photo->getUrlPhoto(),
                            'legende' => $photo->getLegende(),
                            'estPrincipale' => $photo->isEstPrincipale()
                        ];
                    }
                }

                // Récupérer l'image principale (première photo ou null)
                $imagePrincipale = null;
                if (!empty($photos)) {
                    $photoPrincipale = current(array_filter($photos, function($photo) {
                        return $photo['estPrincipale'];
                    }));
                    if ($photoPrincipale) {
                        $imagePrincipale = $photoPrincipale['urlPhoto'];
                    } else {
                        $imagePrincipale = $photos[0]['urlPhoto'];
                    }
                }

                return [
                    'id' => $chambre->getId(),
                    'id_chambre' => $chambre->getId(),
                    'numero' => $chambre->getNumero(),
                    'etage' => $chambre->getEtage(),
                    'type_chambre' => $chambre->getTypeChambre(),
                    'typeChambre' => $chambre->getTypeChambre(),
                    'prix_base' => $chambre->getPrixBase(),
                    'prixBase' => $chambre->getPrixBase(),
                    'capacite' => $chambre->getCapacite(),
                    'description' => $chambre->getDescription(),
                    'disponible' => true,
                    'hotel_id' => $chambre->getHotel()?->getId(),
                    'image_principale' => $imagePrincipale,
                    'photos' => $photos,
                    'equipements' => []
                ];
            }, $chambres);

            $response = new JsonResponse([
                'success' => true,
                'data' => $data,
                'total' => count($data)
            ]);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $response;

        } catch (\Exception $e) {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors du chargement des chambres',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $response;
        }
    }

    #[Route('', name: 'admin_chambres_list', methods: ['GET', 'OPTIONS'])]
    public function list(Request $request, ChambreRepository $chambreRepository): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $chambres = $chambreRepository->findAll();

        $data = array_map(function(Chambre $chambre) {
            return [
                'id' => $chambre->getId(),
                'numero' => $chambre->getNumero(),
                'etage' => $chambre->getEtage(),
                'type_chambre' => $chambre->getTypeChambre(),
                'prix_base' => $chambre->getPrixBase(),
                'capacite' => $chambre->getCapacite(),
                'description' => $chambre->getDescription(),
                'disponible' => true,
                'hotel_id' => $chambre->getHotel()?->getId(),
                'hotel' => $chambre->getHotel() ? [
                    'id_hotel' => $chambre->getHotel()->getId(),
                    'nom' => $chambre->getHotel()->getNom()
                ] : null
            ];
        }, $chambres);

        $response = new JsonResponse([
            'success' => true,
            'data' => $data
        ]);
        $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
        return $response;
    }

    // ✅ NOUVELLE ROUTE : Récupérer une chambre spécifique par ID (AJOUTÉE)
    #[Route('/{id}', name: 'admin_chambres_show', methods: ['GET', 'OPTIONS'])]
    public function show(
        int $id,
        Request $request,
        ChambreRepository $chambreRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        try {
            $chambre = $chambreRepository->find($id);
            
            if (!$chambre) {
                $response = new JsonResponse([
                    'success' => false,
                    'error' => 'Chambre non trouvée'
                ], Response::HTTP_NOT_FOUND);
                $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
                return $response;
            }

            // Récupérer les photos de la chambre
            $photos = [];
            if (method_exists($chambre, 'getPhotos')) {
                foreach ($chambre->getPhotos() as $photo) {
                    $photos[] = [
                        'id' => $photo->getId(),
                        'urlPhoto' => $photo->getUrlPhoto(),
                        'legende' => $photo->getLegende(),
                        'estPrincipale' => $photo->isEstPrincipale()
                    ];
                }
            }

            // Récupérer l'image principale
            $imagePrincipale = null;
            if (!empty($photos)) {
                $photoPrincipale = current(array_filter($photos, function($photo) {
                    return $photo['estPrincipale'];
                }));
                if ($photoPrincipale) {
                    $imagePrincipale = $photoPrincipale['urlPhoto'];
                } else {
                    $imagePrincipale = $photos[0]['urlPhoto'];
                }
            }

            $data = [
                'id' => $chambre->getId(),
                'id_chambre' => $chambre->getId(),
                'numero' => $chambre->getNumero(),
                'etage' => $chambre->getEtage(),
                'type_chambre' => $chambre->getTypeChambre(),
                'typeChambre' => $chambre->getTypeChambre(),
                'prix_base' => $chambre->getPrixBase(),
                'prixBase' => $chambre->getPrixBase(),
                'capacite' => $chambre->getCapacite(),
                'description' => $chambre->getDescription(),
                'disponible' => true,
                'hotel_id' => $chambre->getHotel()?->getId(),
                'image_principale' => $imagePrincipale,
                'photos' => $photos,
                'equipements' => [],
                'hotel' => $chambre->getHotel() ? [
                    'id_hotel' => $chambre->getHotel()->getId(),
                    'nom' => $chambre->getHotel()->getNom()
                ] : null
            ];

            $response = new JsonResponse([
                'success' => true,
                'data' => $data
            ]);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $response;

        } catch (\Exception $e) {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors du chargement de la chambre',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $response;
        }
    }

    // ✅ NOUVELLE MÉTHODE : Récupérer les photos d'une chambre spécifique
    #[Route('/{id}/photos', name: 'admin_chambres_photos_list', methods: ['GET', 'OPTIONS'])]
    public function listPhotos(
        int $id,
        Request $request,
        ChambreRepository $chambreRepository
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        try {
            $chambre = $chambreRepository->find($id);
            
            if (!$chambre) {
                $response = new JsonResponse([
                    'success' => false,
                    'error' => 'Chambre non trouvée'
                ], Response::HTTP_NOT_FOUND);
                $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
                return $response;
            }

            // Récupérer les photos de la chambre
            $photos = [];
            if (method_exists($chambre, 'getPhotos')) {
                foreach ($chambre->getPhotos() as $photo) {
                    $photos[] = [
                        'id' => $photo->getId(),
                        'urlPhoto' => $photo->getUrlPhoto(),
                        'legende' => $photo->getLegende(),
                        'estPrincipale' => $photo->isEstPrincipale()
                    ];
                }
            }

            $response = new JsonResponse([
                'success' => true,
                'data' => $photos
            ]);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $response;

        } catch (\Exception $e) {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors du chargement des photos',
                'message' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $response;
        }
    }

    #[Route('', name: 'admin_chambres_create', methods: ['POST', 'OPTIONS'])]
    public function create(
        Request $request,
        EntityManagerInterface $entityManager,
        HotelRepository $hotelRepository,
        ValidatorInterface $validator,
        LoggerInterface $logger = null
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            $response->headers->set('Access-Control-Allow-Methods', 'POST, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            $resp = new JsonResponse([
                'success' => false,
                'error' => 'Payload JSON invalide'
            ], Response::HTTP_BAD_REQUEST);
            $resp->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $resp;
        }

        // Logging pour debug
        if ($logger) {
            $logger->debug('ChambreController::create payload reçu', $data);
        }

        $chambre = new Chambre();

        // numéro (obligatoire)
        if (isset($data['numero'])) {
            $chambre->setNumero((string) $data['numero']);
        } else {
            $resp = new JsonResponse([
                'success' => false,
                'error' => 'Le numéro est requis'
            ], Response::HTTP_BAD_REQUEST);
            $resp->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $resp;
        }

        // étage (optionnel, défaut 0)
        $etage = isset($data['etage']) ? (int) $data['etage'] : 0;
        $chambre->setEtage($etage);

        // type_chambre
        $type = $data['type_chambre'] ?? 'standard';
        $chambre->setTypeChambre((string) $type);

        // prix_base
        $prixFloat = (float) ($data['prix_base'] ?? 0.0);
        $prixStr = number_format($prixFloat, 2, '.', '');
        $chambre->setPrixBase($prixStr);

        // capacite (optionnel, défaut 1)
        $capacite = isset($data['capacite']) ? (int) $data['capacite'] : 1;
        $chambre->setCapacite($capacite);

        // description
        $chambre->setDescription(isset($data['description']) ? (string) $data['description'] : null);

        // hotel (relation)
        if (isset($data['hotel_id'])) {
            $hotel = $hotelRepository->find((int) $data['hotel_id']);
            if ($hotel) {
                $chambre->setHotel($hotel);
            } else {
                $resp = new JsonResponse([
                    'success' => false,
                    'error' => 'Hôtel introuvable'
                ], Response::HTTP_BAD_REQUEST);
                $resp->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
                return $resp;
            }
        } else {
            $resp = new JsonResponse([
                'success' => false,
                'error' => 'hotel_id requis'
            ], Response::HTTP_BAD_REQUEST);
            $resp->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $resp;
        }

        // Validation
        $errors = $validator->validate($chambre);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[] = $error->getPropertyPath() . ': ' . $error->getMessage();
            }
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Validation failed',
                'details' => $errorMessages
            ], Response::HTTP_BAD_REQUEST);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $response;
        }

        // Persist
        try {
            $entityManager->persist($chambre);
            $entityManager->flush();
            
            if ($logger) {
                $logger->debug('Chambre créée avec succès', [
                    'id' => $chambre->getId(),
                    'type_chambre' => $chambre->getTypeChambre(),
                    'prix_base' => $chambre->getPrixBase()
                ]);
            }
        } catch (\Throwable $e) {
            if ($logger) {
                $logger->error('Erreur persistance chambre', ['exception' => $e]);
            }
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors de la création',
                'details' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $response;
        }

        $result = [
            'id' => $chambre->getId(),
            'numero' => $chambre->getNumero(),
            'etage' => $chambre->getEtage(),
            'type_chambre' => $chambre->getTypeChambre(),
            'prix_base' => $chambre->getPrixBase(),
            'capacite' => $chambre->getCapacite(),
            'description' => $chambre->getDescription(),
            'disponible' => true,
            'hotel_id' => $chambre->getHotel()->getId(),
            'hotel' => [
                'id_hotel' => $chambre->getHotel()->getId(),
                'nom' => $chambre->getHotel()->getNom()
            ]
        ];

        $response = new JsonResponse([
            'success' => true,
            'data' => $result
        ], Response::HTTP_CREATED);
        $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
        return $response;
    }

    #[Route('/{id}', name: 'admin_chambres_update', methods: ['PUT', 'OPTIONS'])]
    public function update(
        int $id,
        Request $request,
        EntityManagerInterface $entityManager,
        ChambreRepository $chambreRepository,
        HotelRepository $hotelRepository,
        ValidatorInterface $validator,
        LoggerInterface $logger = null
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            $response->headers->set('Access-Control-Allow-Methods', 'PUT, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            $resp = new JsonResponse([
                'success' => false,
                'error' => 'Payload JSON invalide'
            ], Response::HTTP_BAD_REQUEST);
            $resp->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $resp;
        }

        $chambre = $chambreRepository->find($id);
        if (!$chambre) {
            $resp = new JsonResponse([
                'success' => false,
                'error' => 'Chambre non trouvée'
            ], Response::HTTP_NOT_FOUND);
            $resp->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $resp;
        }

        // Mise à jour des champs
        if (isset($data['numero'])) {
            $chambre->setNumero((string) $data['numero']);
        }
        if (isset($data['etage'])) {
            $chambre->setEtage((int) $data['etage']);
        }
        if (isset($data['type_chambre'])) {
            $chambre->setTypeChambre((string) $data['type_chambre']);
        }
        if (isset($data['prix_base'])) {
            $prixFloat = (float) $data['prix_base'];
            $prixStr = number_format($prixFloat, 2, '.', '');
            $chambre->setPrixBase($prixStr);
        }
        if (isset($data['capacite'])) {
            $chambre->setCapacite((int) $data['capacite']);
        }
        if (isset($data['description'])) {
            $chambre->setDescription((string) $data['description']);
        }
        if (isset($data['hotel_id'])) {
            $hotel = $hotelRepository->find((int) $data['hotel_id']);
            if ($hotel) {
                $chambre->setHotel($hotel);
            }
        }

        // Validation
        $errors = $validator->validate($chambre);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[] = $error->getPropertyPath() . ': ' . $error->getMessage();
            }
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Validation failed',
                'details' => $errorMessages
            ], Response::HTTP_BAD_REQUEST);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $response;
        }

        try {
            $entityManager->flush();
            
            if ($logger) {
                $logger->debug('Chambre modifiée avec succès', [
                    'id' => $chambre->getId(),
                    'type_chambre' => $chambre->getTypeChambre(),
                    'prix_base' => $chambre->getPrixBase()
                ]);
            }
        } catch (\Throwable $e) {
            if ($logger) {
                $logger->error('Erreur modification chambre', ['exception' => $e]);
            }
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors de la modification',
                'details' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $response;
        }

        $result = [
            'id' => $chambre->getId(),
            'numero' => $chambre->getNumero(),
            'etage' => $chambre->getEtage(),
            'type_chambre' => $chambre->getTypeChambre(),
            'prix_base' => $chambre->getPrixBase(),
            'capacite' => $chambre->getCapacite(),
            'description' => $chambre->getDescription(),
            'disponible' => true,
            'hotel_id' => $chambre->getHotel()->getId(),
            'hotel' => [
                'id_hotel' => $chambre->getHotel()->getId(),
                'nom' => $chambre->getHotel()->getNom()
            ]
        ];

        $response = new JsonResponse([
            'success' => true,
            'data' => $result
        ]);
        $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
        return $response;
    }

    #[Route('/{id}', name: 'admin_chambres_delete', methods: ['DELETE', 'OPTIONS'])]
    public function delete(
        int $id,
        Request $request,
        EntityManagerInterface $entityManager,
        ChambreRepository $chambreRepository,
        LoggerInterface $logger = null
    ): JsonResponse {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            $response->headers->set('Access-Control-Allow-Methods', 'DELETE, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $chambre = $chambreRepository->find($id);
        if (!$chambre) {
            $resp = new JsonResponse([
                'success' => false,
                'error' => 'Chambre non trouvée'
            ], Response::HTTP_NOT_FOUND);
            $resp->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $resp;
        }

        try {
            $entityManager->remove($chambre);
            $entityManager->flush();
        } catch (\Throwable $e) {
            if ($logger) {
                $logger->error('Erreur suppression chambre', ['exception' => $e]);
            }
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors de la suppression',
                'details' => $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
            $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
            return $response;
        }

        $response = new JsonResponse([
            'success' => true,
            'message' => 'Chambre supprimée avec succès'
        ]);
        $response->headers->set('Access-Control-Allow-Origin', $this->corsOrigin);
        return $response;
    }
}