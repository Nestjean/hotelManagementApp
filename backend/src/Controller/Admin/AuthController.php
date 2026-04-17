<?php
// src/Controller/Admin/AuthController.php

namespace App\Controller\Admin;

use App\Entity\CompteUtilisateur;
use App\Repository\CompteUtilisateurRepository;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;

/**
 * Contrôleur d'authentification pour l'administration
 */
#[Route('/api/admin')]
class AuthController extends AbstractController
{
    /**
     * Connexion d'un utilisateur administrateur - Gère OPTIONS et POST
     */
    #[Route('/login', name: 'admin_login', methods: ['POST', 'OPTIONS'])]
    public function login(
        Request $request,
        CompteUtilisateurRepository $userRepository,
        UserPasswordHasherInterface $passwordHasher,
        JWTTokenManagerInterface $JWTManager,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        
        // ⚠️ GÉRER OPTIONS EN PREMIER - CORS PREFLIGHT
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            $response->headers->set('Access-Control-Allow-Methods', 'POST, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
            $response->headers->set('Access-Control-Allow-Credentials', 'true');
            $response->headers->set('Access-Control-Max-Age', '3600');
            return $response;
        }

        // Vérifier le Content-Type
        if (0 === strpos($request->headers->get('Content-Type'), 'application/json')) {
            $data = json_decode($request->getContent(), true);
        } else {
            $data = $request->request->all();
        }
        
        $email = $data['email'] ?? '';
        $password = $data['password'] ?? '';

        // Validation des champs obligatoires
        if (empty($email) || empty($password)) {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Email et mot de passe sont requis'
            ], Response::HTTP_BAD_REQUEST);
            $this->addCorsHeaders($response);
            return $response;
        }

        // Recherche de l'utilisateur par email
        $user = $userRepository->findOneBy(['email' => $email]);
        
        // Vérification du mot de passe et de l'existence de l'utilisateur
        if (!$user || !$passwordHasher->isPasswordValid($user, $password)) {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Identifiants invalides'
            ], Response::HTTP_UNAUTHORIZED);
            $this->addCorsHeaders($response);
            return $response;
        }

        // Vérification que l'utilisateur est de type admin
        if ($user->getTypeUtilisateur() !== 'admin') {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Accès non autorisé'
            ], Response::HTTP_FORBIDDEN);
            $this->addCorsHeaders($response);
            return $response;
        }

        // Vérification que le compte est actif
        if ($user->getStatutCompte() !== 'actif') {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Compte désactivé'
            ], Response::HTTP_FORBIDDEN);
            $this->addCorsHeaders($response);
            return $response;
        }

        // Mise à jour de la dernière connexion
        $user->setDerniereConnexion(new \DateTime());
        $entityManager->flush();

        // Génération du token JWT
        $token = $JWTManager->create($user);

        $response = new JsonResponse([
            'success' => true,
            'token' => $token,
            'user' => [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'type' => $user->getTypeUtilisateur(),
                'nom' => $user->getNom(),
                'prenom' => $user->getPrenom()
            ]
        ]);
        
        $this->addCorsHeaders($response);
        return $response;
    }

    /**
     * Récupération du profil de l'utilisateur connecté
     */
    #[Route('/profile', name: 'admin_profile', methods: ['GET', 'OPTIONS'])]
    public function profile(Request $request): JsonResponse
    {
        // Gérer les requêtes OPTIONS
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $this->addCorsHeaders($response);
            return $response;
        }

        /** @var CompteUtilisateur $user */
        $user = $this->getUser();
        
        if (!$user) {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Non authentifié'
            ], Response::HTTP_UNAUTHORIZED);
            $this->addCorsHeaders($response);
            return $response;
        }

        $response = new JsonResponse([
            'success' => true,
            'data' => [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'type' => $user->getTypeUtilisateur(),
                'nom' => $user->getNom(),
                'prenom' => $user->getPrenom(),
                'dateCreation' => $user->getDateCreation()->format('Y-m-d H:i:s'),
                'derniereConnexion' => $user->getDerniereConnexion() ? $user->getDerniereConnexion()->format('Y-m-d H:i:s') : null
            ]
        ]);
        
        $this->addCorsHeaders($response);
        return $response;
    }

    /**
     * Déconnexion de l'utilisateur
     */
    #[Route('/logout', name: 'admin_logout', methods: ['POST', 'OPTIONS'])]
    public function logout(Request $request): JsonResponse
    {
        // Gérer les requêtes OPTIONS
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $this->addCorsHeaders($response);
            return $response;
        }

        $response = new JsonResponse([
            'success' => true,
            'message' => 'Déconnexion réussie'
        ]);
        
        $this->addCorsHeaders($response);
        return $response;
    }

    /**
     * Ajoute les headers CORS à la réponse
     */
    private function addCorsHeaders(JsonResponse $response): void
    {
        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
        $response->headers->set('Access-Control-Allow-Credentials', 'true');
        $response->headers->set('Access-Control-Max-Age', '3600');
    }

    /**
     * SUPPRIMEZ cette méthode - elle n'est plus nécessaire
     * car OPTIONS est géré dans la même route que POST
     */
    // #[Route('/login', name: 'admin_login_options', methods: ['OPTIONS'])]
    // public function loginOptions(): JsonResponse
    // {
    //     // Cette méthode est maintenant intégrée dans login()
    // }
}