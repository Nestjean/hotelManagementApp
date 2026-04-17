<?php
// src/Controller/Public/FileController.php

namespace App\Controller\Public;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/uploads')]
class FileController extends AbstractController
{
    #[Route('/photos/{filename}', name: 'serve_uploaded_photo', methods: ['GET', 'HEAD'])]
    public function serveUploadedPhoto(string $filename, Request $request): Response
    {
        $projectDir = $this->getParameter('kernel.project_dir');
        
        // CORRECTION : Chemin direct vers le fichier dans le dossier uploads/photos
        $filePath = $projectDir . '/public/uploads/photos/' . $filename;
        
        // Vérifier que le fichier existe
        if (!file_exists($filePath) || !is_file($filePath)) {
            // Log pour debug
            error_log("Fichier non trouvé: " . $filePath);
            
            // Retourner une image 404 par défaut
            return new Response('Image non trouvée: ' . $filename, 404);
        }

        // Déterminer le type MIME
        $mimeType = mime_content_type($filePath);
        if (!$mimeType) {
            // Déduire de l'extension
            $extension = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
            $mimeType = $this->getMimeTypeFromExtension($extension);
        }

        $response = new BinaryFileResponse($filePath);
        $response->headers->set('Content-Type', $mimeType);
        $response->headers->set('Cache-Control', 'public, max-age=3600'); // Cache 1 heure
        $response->headers->set('Access-Control-Allow-Origin', '*'); // Autoriser CORS
        
        return $response;
    }

    private function getMimeTypeFromExtension(string $extension): string
    {
        $mimeTypes = [
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'gif' => 'image/gif',
            'webp' => 'image/webp',
            'svg' => 'image/svg+xml',
        ];

        return $mimeTypes[$extension] ?? 'application/octet-stream';
    }
}