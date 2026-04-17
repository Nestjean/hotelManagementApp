<?php
// src/Controller/Admin/PhotoController.php

namespace App\Controller\Admin;

use App\Entity\Chambre;
use App\Entity\Photo;
use App\Repository\PhotoRepository;
use App\Repository\ChambreRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/admin')]
#[IsGranted('ROLE_ADMIN')]
class PhotoController extends AbstractController
{
    private PhotoRepository $photoRepository;
    private ChambreRepository $chambreRepository;
    private EntityManagerInterface $em;

    public function __construct(
        PhotoRepository $photoRepository,
        ChambreRepository $chambreRepository,
        EntityManagerInterface $em
    ) {
        $this->photoRepository = $photoRepository;
        $this->chambreRepository = $chambreRepository;
        $this->em = $em;
    }

    /**
     * GET /api/admin/chambres/{chambreId}/photos
     */
    #[Route('/chambres/{chambreId}/photos', name: 'admin_chambre_photos_list', methods: ['GET'])]
    public function listByChambre(int $chambreId, Request $request): JsonResponse
    {
        try {
            $chambre = $this->chambreRepository->find($chambreId);
            if (!$chambre) {
                return new JsonResponse([
                    'success' => false, 
                    'error' => 'Chambre non trouvée'
                ], Response::HTTP_NOT_FOUND);
            }

            $photos = $this->photoRepository->findBy(['chambre' => $chambre]);

            // CORRECTION : Utiliser getFullUrl() de l'entité Photo
            $data = array_map(function (Photo $photo) {
                return [
                    'id' => $photo->getId(),
                    'urlPhoto' => $photo->getFullUrl(), // URL complète directement
                    'legende' => $photo->getLegende(),
                    'estPrincipale' => (bool)$photo->isEstPrincipale(),
                ];
            }, $photos);

            return new JsonResponse([
                'success' => true, 
                'data' => $data, 
                'total' => count($data)
            ]);

        } catch (\Exception $e) {
            error_log("Erreur PhotoController::listByChambre: " . $e->getMessage());
            return new JsonResponse([
                'success' => false, 
                'error' => 'Erreur lors du chargement des photos'
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * POST /api/admin/chambres/{chambreId}/photos
     */
    #[Route('/chambres/{chambreId}/photos', name: 'admin_chambre_photos_upload', methods: ['POST'])]
    public function upload(int $chambreId, Request $request): JsonResponse
    {
        try {
            $chambre = $this->chambreRepository->find($chambreId);
            if (!$chambre) {
                return new JsonResponse([
                    'success' => false, 
                    'error' => 'Chambre non trouvée'
                ], Response::HTTP_NOT_FOUND);
            }

            /** @var UploadedFile $file */
            $file = $request->files->get('photo');
            if (!$file || !$file instanceof UploadedFile) {
                return new JsonResponse([
                    'success' => false, 
                    'error' => 'Fichier photo manquant'
                ], Response::HTTP_BAD_REQUEST);
            }

            // Validation du type MIME
            $allowedMime = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
            if (!in_array($file->getMimeType(), $allowedMime, true)) {
                return new JsonResponse([
                    'success' => false, 
                    'error' => 'Type de fichier non supporté (jpeg, png, webp, gif)'
                ], Response::HTTP_UNSUPPORTED_MEDIA_TYPE);
            }

            // Validation de la taille
            $maxBytes = 5 * 1024 * 1024; // 5MB
            if ($file->getSize() > $maxBytes) {
                return new JsonResponse([
                    'success' => false, 
                    'error' => 'Fichier trop volumineux (max 5MB)'
                ], Response::HTTP_REQUEST_ENTITY_TOO_LARGE);
            }

            // Création du dossier de destination si nécessaire
            $uploadsDir = $this->getParameter('kernel.project_dir') . '/public/uploads/photos';
            if (!is_dir($uploadsDir)) {
                if (!@mkdir($uploadsDir, 0775, true)) {
                    return new JsonResponse([
                        'success' => false, 
                        'error' => 'Impossible de créer le dossier de destination'
                    ], Response::HTTP_INTERNAL_SERVER_ERROR);
                }
            }

            // Génération d'un nom de fichier unique
            $originalName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
            $safeFilename = preg_replace('/[^a-zA-Z0-9_-]/', '_', $originalName);
            $extension = $file->guessExtension() ?: 'jpg';
            $filename = $safeFilename . '_' . uniqid('', true) . '.' . $extension;

            // Déplacement du fichier
            try {
                $file->move($uploadsDir, $filename);
            } catch (\Exception $e) {
                return new JsonResponse([
                    'success' => false, 
                    'error' => 'Erreur lors du déplacement du fichier: ' . $e->getMessage()
                ], Response::HTTP_INTERNAL_SERVER_ERROR);
            }

            // CORRECTION : Chemin relatif correct avec slash initial
            $relativePath = '/uploads/photos/' . $filename;
            
            // Récupération des métadonnées
            $legende = $request->request->get('legende', '');
            $estPrincipale = filter_var($request->request->get('estPrincipale', false), FILTER_VALIDATE_BOOLEAN);

            // Si c'est la photo principale, désactiver les autres photos principales
            if ($estPrincipale) {
                foreach ($chambre->getPhotos() as $existingPhoto) {
                    if ($existingPhoto->isEstPrincipale()) {
                        $existingPhoto->setEstPrincipale(false);
                    }
                }
            }

            // Création de l'entité Photo
            $photo = new Photo();
            $photo->setUrlPhoto($relativePath); // Stocker le chemin relatif correct
            $photo->setLegende($legende);
            $photo->setEstPrincipale($estPrincipale);
            $photo->setChambre($chambre);

            // Sauvegarde en base de données
            $this->em->persist($photo);
            $this->em->flush();

            // CORRECTION : Utiliser getFullUrl() pour la réponse
            return new JsonResponse([
                'success' => true,
                'message' => 'Photo uploadée avec succès',
                'data' => [
                    'id' => $photo->getId(),
                    'urlPhoto' => $photo->getFullUrl(), // URL complète via getFullUrl()
                    'legende' => $photo->getLegende(),
                    'estPrincipale' => $photo->isEstPrincipale(),
                ]
            ], Response::HTTP_CREATED);

        } catch (\Exception $e) {
            error_log("Erreur PhotoController::upload: " . $e->getMessage());
            return new JsonResponse([
                'success' => false, 
                'error' => 'Erreur lors de l\'upload de la photo: ' . $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * DELETE /api/admin/photos/{id}
     */
    #[Route('/photos/{id}', name: 'admin_photos_delete', methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        try {
            $photo = $this->photoRepository->find($id);
            if (!$photo) {
                return new JsonResponse([
                    'success' => false, 
                    'error' => 'Photo non trouvée'
                ], Response::HTTP_NOT_FOUND);
            }

            // Suppression du fichier physique
            $filePath = $photo->getLocalPath();
            if ($filePath && is_file($filePath)) {
                if (!@unlink($filePath)) {
                    error_log("Impossible de supprimer le fichier: " . $filePath);
                }
            }

            // Suppression de l'entité
            $this->em->remove($photo);
            $this->em->flush();

            return new JsonResponse([
                'success' => true, 
                'message' => 'Photo supprimée avec succès'
            ]);

        } catch (\Exception $e) {
            error_log("Erreur PhotoController::delete: " . $e->getMessage());
            return new JsonResponse([
                'success' => false, 
                'error' => 'Erreur lors de la suppression de la photo'
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * PUT /api/admin/photos/{id}/principale
     */
    #[Route('/photos/{id}/principale', name: 'admin_photos_set_principale', methods: ['PUT'])]
    public function setPrincipale(int $id): JsonResponse
    {
        try {
            $photo = $this->photoRepository->find($id);
            if (!$photo) {
                return new JsonResponse([
                    'success' => false, 
                    'error' => 'Photo non trouvée'
                ], Response::HTTP_NOT_FOUND);
            }

            $chambre = $photo->getChambre();
            
            // Désactiver toutes les photos principales de la chambre
            foreach ($chambre->getPhotos() as $existingPhoto) {
                $existingPhoto->setEstPrincipale(false);
            }

            // Définir la nouvelle photo principale
            $photo->setEstPrincipale(true);
            $this->em->flush();

            return new JsonResponse([
                'success' => true, 
                'message' => 'Photo définie comme principale avec succès'
            ]);

        } catch (\Exception $e) {
            error_log("Erreur PhotoController::setPrincipale: " . $e->getMessage());
            return new JsonResponse([
                'success' => false, 
                'error' => 'Erreur lors de la mise à jour de la photo principale'
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * CORRECTION DES PHOTOS EXISTANTES - Méthode utilitaire
     * PUT /api/admin/photos/corriger-paths
     */
    #[Route('/photos/corriger-paths', name: 'admin_photos_fix_paths', methods: ['PUT'])]
    public function corrigerPathsPhotos(): JsonResponse
    {
        try {
            $photos = $this->photoRepository->findAll();
            $corrigees = 0;

            foreach ($photos as $photo) {
                $currentPath = $photo->getUrlPhoto();
                
                // CORRECTION : Si le chemin ne commence pas par /uploads/photos/, le corriger
                if ($currentPath && !str_starts_with($currentPath, '/uploads/photos/')) {
                    // Extraire le nom du fichier
                    $filename = basename($currentPath);
                    
                    // Construire le nouveau chemin correct
                    $newPath = '/uploads/photos/' . $filename;
                    
                    // Mettre à jour l'entité
                    $photo->setUrlPhoto($newPath);
                    $corrigees++;
                    
                    error_log("Photo {$photo->getId()} corrigée: {$currentPath} -> {$newPath}");
                }
            }

            if ($corrigees > 0) {
                $this->em->flush();
            }

            return new JsonResponse([
                'success' => true,
                'message' => "{$corrigees} photos corrigées avec succès",
                'corrigees' => $corrigees
            ]);

        } catch (\Exception $e) {
            error_log("Erreur PhotoController::corrigerPathsPhotos: " . $e->getMessage());
            return new JsonResponse([
                'success' => false, 
                'error' => 'Erreur lors de la correction des chemins: ' . $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * CORRECTION URGENTE : Réparer tous les chemins de photos existants
     * PUT /api/admin/photos/corriger-tous-paths
     */
    #[Route('/photos/corriger-tous-paths', name: 'admin_photos_fix_all_paths', methods: ['PUT'])]
    public function corrigerTousPathsPhotos(): JsonResponse
    {
        try {
            $photos = $this->photoRepository->findAll();
            $corrigees = 0;

            foreach ($photos as $photo) {
                $currentPath = $photo->getUrlPhoto();
                
                // CORRECTION : Nettoyer le chemin pour supprimer les doublons
                if ($currentPath) {
                    $newPath = $this->nettoyerCheminPhoto($currentPath);
                    
                    if ($newPath !== $currentPath) {
                        // Mettre à jour l'entité
                        $photo->setUrlPhoto($newPath);
                        $corrigees++;
                        
                        error_log("Photo {$photo->getId()} corrigée: {$currentPath} -> {$newPath}");
                    }
                }
            }

            if ($corrigees > 0) {
                $this->em->flush();
            }

            return new JsonResponse([
                'success' => true,
                'message' => "{$corrigees} photos corrigées avec succès",
                'corrigees' => $corrigees
            ]);

        } catch (\Exception $e) {
            error_log("Erreur PhotoController::corrigerTousPathsPhotos: " . $e->getMessage());
            return new JsonResponse([
                'success' => false, 
                'error' => 'Erreur lors de la correction des chemins: ' . $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Méthode utilitaire pour nettoyer les chemins de photos
     */
    private function nettoyerCheminPhoto(string $path): string
    {
        // Si le chemin contient des doublons uploads/photos/uploads/photos/
        if (str_contains($path, '/uploads/photos/uploads/photos/')) {
            $parts = explode('/uploads/photos/uploads/photos/', $path);
            return 'uploads/photos/' . end($parts);
        }
        
        // Si c'est une URL complète avec doublons
        if (str_contains($path, 'http') && str_contains($path, '/uploads/photos/uploads/photos/')) {
            $baseUrl = $_ENV['APP_URL'] ?? 'http://localhost:8000';
            $relativePath = str_replace($baseUrl, '', $path);
            $cleanRelative = $this->nettoyerCheminPhoto($relativePath);
            return $baseUrl . '/' . $cleanRelative;
        }
        
        // Si c'est un chemin relatif sans uploads/photos/, l'ajouter
        if (!str_starts_with($path, 'uploads/photos/') && !str_starts_with($path, '/uploads/photos/')) {
            // Extraire le nom du fichier
            $filename = basename($path);
            return 'uploads/photos/' . $filename;
        }
        
        // Retirer le slash initial si présent
        return ltrim($path, '/');
    }
}