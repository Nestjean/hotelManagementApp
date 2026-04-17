<?php
// src/Entity/Photo.php

namespace App\Entity;

use App\Repository\PhotoRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: PhotoRepository::class)]
#[ORM\Table(name: 'photo')]
class Photo
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_photo')]
    private ?int $id = null;

    #[ORM\Column(name: 'url_photo', length: 500)]
    private ?string $urlPhoto = null;

    #[ORM\Column(length: 200, nullable: true)]
    private ?string $legende = null;

    #[ORM\Column(name: 'est_principale')]
    private ?bool $estPrincipale = false;

    #[ORM\ManyToOne(targetEntity: Chambre::class, inversedBy: 'photos')]
    #[ORM\JoinColumn(name: 'id_chambre', referencedColumnName: 'id_chambre', nullable: false)]
    private ?Chambre $chambre = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUrlPhoto(): ?string
    {
        return $this->urlPhoto;
    }

    public function setUrlPhoto(string $urlPhoto): self
    {
        // CORRECTION : Nettoyer le chemin pour éviter les doublons
        $cleanPath = $this->cleanPhotoPath($urlPhoto);
        $this->urlPhoto = $cleanPath;
        return $this;
    }

    public function getLegende(): ?string
    {
        return $this->legende;
    }

    public function setLegende(?string $legende): self
    {
        $this->legende = $legende;
        return $this;
    }

    public function isEstPrincipale(): ?bool
    {
        return $this->estPrincipale;
    }

    public function setEstPrincipale(bool $estPrincipale): self
    {
        $this->estPrincipale = $estPrincipale;
        return $this;
    }

    public function getChambre(): ?Chambre
    {
        return $this->chambre;
    }

    public function setChambre(?Chambre $chambre): self
    {
        $this->chambre = $chambre;
        return $this;
    }

    /**
     * CORRECTION CRITIQUE : Nettoyer le chemin de la photo pour éviter les doublons
     */
    private function cleanPhotoPath(string $path): string
    {
        // Si le chemin contient déjà des doublons uploads/photos/uploads/photos/
        if (str_contains($path, '/uploads/photos/uploads/photos/')) {
            $parts = explode('/uploads/photos/uploads/photos/', $path);
            return 'uploads/photos/' . end($parts);
        }
        
        // Si c'est un chemin absolu avec uploads/photos/, extraire juste le nom du fichier
        if (str_contains($path, 'uploads/photos/')) {
            $parts = explode('uploads/photos/', $path);
            $filename = end($parts);
            // Si le filename contient encore uploads/photos/, continuer à nettoyer
            if (str_contains($filename, 'uploads/photos/')) {
                $filename = str_replace('uploads/photos/', '', $filename);
            }
            return 'uploads/photos/' . $filename;
        }
        
        // Si c'est un chemin relatif sans uploads/photos/, l'ajouter
        if (!str_starts_with($path, 'uploads/photos/') && !str_starts_with($path, '/uploads/photos/')) {
            return 'uploads/photos/' . ltrim($path, '/');
        }
        
        // Retourner le chemin nettoyé
        return ltrim($path, '/');
    }

    /**
     * Retourne l'URL complète de la photo pour le frontend
     */
    public function getFullUrl(): string
    {
        $urlPhoto = $this->getUrlPhoto();
        
        if (!$urlPhoto) {
            return $this->getDefaultImage();
        }

        // Si c'est déjà une URL complète (http), la nettoyer d'abord
        if (str_starts_with($urlPhoto, 'http')) {
            // Extraire le chemin relatif de l'URL complète
            $baseUrl = $_ENV['APP_URL'] ?? 'http://localhost:8000';
            $relativePath = str_replace($baseUrl, '', $urlPhoto);
            $cleanRelativePath = $this->cleanPhotoPath($relativePath);
            return $baseUrl . '/' . $cleanRelativePath;
        }

        // Construire l'URL complète avec le chemin nettoyé
        $baseUrl = $_ENV['APP_URL'] ?? 'http://localhost:8000';
        $cleanPath = $this->cleanPhotoPath($urlPhoto);
        
        return $baseUrl . '/' . $cleanPath;
    }

    /**
     * Obtenir le chemin local du fichier
     */
    public function getLocalPath(): string
    {
        $urlPhoto = $this->getUrlPhoto();
        
        if (!$urlPhoto) {
            return '';
        }

        // Chemin absolu vers le dossier public
        $projectDir = $_ENV['PROJECT_DIR'] ?? dirname(__DIR__, 2);
        
        // Nettoyer le chemin pour obtenir le chemin relatif correct
        $cleanPath = $this->cleanPhotoPath($urlPhoto);
        
        return $projectDir . '/public/' . $cleanPath;
    }

    /**
     * Vérifier si la photo existe physiquement
     */
    public function exists(): bool
    {
        $localPath = $this->getLocalPath();
        return $localPath && file_exists($localPath) && is_file($localPath);
    }

    /**
     * Obtenir le nom du fichier uniquement
     */
    public function getFilename(): string
    {
        $urlPhoto = $this->getUrlPhoto();
        
        if (!$urlPhoto) {
            return '';
        }

        return basename($urlPhoto);
    }

    /**
     * Image par défaut si la photo n'existe pas
     */
    public function getDefaultImage(): string
    {
        return 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80';
    }

    /**
     * Méthode pour l'API - retourne les données formatées
     */
    public function toArray(): array
    {
        return [
            'id' => $this->getId(),
            'urlPhoto' => $this->getUrlPhoto(),
            'fullUrl' => $this->getFullUrl(),
            'legende' => $this->getLegende(),
            'estPrincipale' => $this->isEstPrincipale(),
            'exists' => $this->exists(),
            'filename' => $this->getFilename()
        ];
    }
}