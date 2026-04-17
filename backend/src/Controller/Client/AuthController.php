<?php
// src/Controller/Client/AuthController.php

namespace App\Controller\Client;

use App\Entity\CompteUtilisateur;
use App\Entity\Client;
use App\Entity\ProfilClient;
use App\Repository\CompteUtilisateurRepository;
use App\Repository\ClientRepository;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

/**
 * Contrôleur d'authentification pour les clients
 */
#[Route('/api/client')]
class AuthController extends AbstractController
{
    /**
     * Connexion d'un utilisateur client
     */
    #[Route('/login', name: 'client_login', methods: ['POST', 'OPTIONS'])]
    public function login(
        Request $request,
        CompteUtilisateurRepository $userRepository,
        UserPasswordHasherInterface $passwordHasher,
        JWTTokenManagerInterface $JWTManager,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        
        // Gérer OPTIONS en premier - CORS PREFLIGHT
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $this->addCorsHeaders($response);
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

        // Vérification que l'utilisateur est de type client
        if ($user->getTypeUtilisateur() !== 'client') {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Accès non autorisé. Cette interface est réservée aux clients.'
            ], Response::HTTP_FORBIDDEN);
            $this->addCorsHeaders($response);
            return $response;
        }

        // Vérification que le compte est actif
        if ($user->getStatutCompte() !== 'actif') {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Compte désactivé. Veuillez contacter le support.'
            ], Response::HTTP_FORBIDDEN);
            $this->addCorsHeaders($response);
            return $response;
        }

        // Mise à jour de la dernière connexion
        $user->setDerniereConnexion(new \DateTime());
        $entityManager->flush();

        // Génération du token JWT
        $token = $JWTManager->create($user);

        // Récupérer les informations complètes du client
        $client = $user->getClient();
        $clientData = null;
        
        if ($client) {
            $clientData = [
                'id' => $client->getId(),
                'telephone' => $client->getTelephone(),
                'adresse' => $client->getAdresse(),
                'dateInscription' => $client->getDateInscription() ? $client->getDateInscription()->format('Y-m-d H:i:s') : null
            ];
            
            // Ajouter les informations du profil si disponible
            $profil = $client->getProfil();
            if ($profil) {
                $clientData['profil'] = [
                    'id' => $profil->getId(),
                    'preferences' => $profil->getPreferences(),
                    'niveauFidelite' => $profil->getNiveauFidelite(),
                    'pointsCumules' => $profil->getPointsCumules(),
                    'newsletterAutorisee' => $profil->isNewsletterAutorisee() // Correction: isNewsletterAutorisee()
                ];
            }
        }

        $response = new JsonResponse([
            'success' => true,
            'token' => $token,
            'user' => [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'type' => $user->getTypeUtilisateur(),
                'nom' => $user->getNom(),
                'prenom' => $user->getPrenom(),
                'dateCreation' => $user->getDateCreation()->format('Y-m-d H:i:s'),
                'derniereConnexion' => $user->getDerniereConnexion()->format('Y-m-d H:i:s')
            ],
            'client' => $clientData
        ]);
        
        $this->addCorsHeaders($response);
        return $response;
    }

    /**
     * Inscription d'un nouveau client
     */
    #[Route('/register', name: 'client_register', methods: ['POST', 'OPTIONS'])]
    public function register(
        Request $request,
        EntityManagerInterface $entityManager,
        UserPasswordHasherInterface $passwordHasher,
        ValidatorInterface $validator,
        CompteUtilisateurRepository $userRepository
    ): JsonResponse {
        
        // Gérer OPTIONS en premier - CORS PREFLIGHT
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $this->addCorsHeaders($response);
            return $response;
        }

        // Vérifier le Content-Type
        if (0 === strpos($request->headers->get('Content-Type'), 'application/json')) {
            $data = json_decode($request->getContent(), true);
        } else {
            $data = $request->request->all();
        }

        // Validation des données requises
        $requiredFields = ['email', 'password', 'nom', 'prenom'];
        foreach ($requiredFields as $field) {
            if (empty($data[$field])) {
                $response = new JsonResponse([
                    'success' => false,
                    'error' => "Le champ '$field' est requis"
                ], Response::HTTP_BAD_REQUEST);
                $this->addCorsHeaders($response);
                return $response;
            }
        }

        $email = $data['email'];
        $password = $data['password'];
        $nom = $data['nom'];
        $prenom = $data['prenom'];
        $telephone = $data['telephone'] ?? null;
        $adresse = $data['adresse'] ?? null;

        // Vérifier si l'email existe déjà
        $existingUser = $userRepository->findOneBy(['email' => $email]);
        if ($existingUser) {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Un compte avec cet email existe déjà'
            ], Response::HTTP_CONFLICT);
            $this->addCorsHeaders($response);
            return $response;
        }

        // Créer le compte utilisateur
        $compteUtilisateur = new CompteUtilisateur();
        $compteUtilisateur->setEmail($email);
        $compteUtilisateur->setPassword($passwordHasher->hashPassword($compteUtilisateur, $password));
        $compteUtilisateur->setTypeUtilisateur('client');
        $compteUtilisateur->setNom($nom);
        $compteUtilisateur->setPrenom($prenom);
        $compteUtilisateur->setStatutCompte('actif');

        // Valider l'entité
        $errors = $validator->validate($compteUtilisateur);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[] = $error->getMessage();
            }
            
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Données invalides',
                'details' => $errorMessages
            ], Response::HTTP_BAD_REQUEST);
            $this->addCorsHeaders($response);
            return $response;
        }

        // Créer le client
        $client = new Client();
        $client->setCompte($compteUtilisateur);
        $client->setNom($nom);
        $client->setPrenom($prenom);
        $client->setTelephone($telephone);
        $client->setAdresse($adresse);
        $client->setDateInscription(new \DateTime());

        // Créer le profil client
        $profilClient = new ProfilClient();
        $profilClient->setClient($client);
        $profilClient->setPreferences([]);
        $profilClient->setNiveauFidelite('standard'); // Correction: string au lieu de integer
        $profilClient->setPointsCumules(0);
        $profilClient->setNewsletterAutorisee(true); // Correction: selon votre entité

        // Persister les entités
        $entityManager->persist($compteUtilisateur);
        $entityManager->persist($client);
        $entityManager->persist($profilClient);
        $entityManager->flush();

        $response = new JsonResponse([
            'success' => true,
            'message' => 'Compte client créé avec succès',
            'user' => [
                'id' => $compteUtilisateur->getId(),
                'email' => $compteUtilisateur->getEmail(),
                'type' => $compteUtilisateur->getTypeUtilisateur(),
                'nom' => $compteUtilisateur->getNom(),
                'prenom' => $compteUtilisateur->getPrenom()
            ],
            'client' => [
                'id' => $client->getId(),
                'telephone' => $client->getTelephone(),
                'adresse' => $client->getAdresse(),
                'dateInscription' => $client->getDateInscription()->format('Y-m-d H:i:s')
            ]
        ], Response::HTTP_CREATED);
        
        $this->addCorsHeaders($response);
        return $response;
    }

    /**
     * Récupération du profil du client connecté
     */
    #[Route('/profile', name: 'client_profile', methods: ['GET', 'OPTIONS'])]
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

        $client = $user->getClient();
        $clientData = null;
        
        if ($client) {
            $clientData = [
                'id' => $client->getId(),
                'telephone' => $client->getTelephone(),
                'adresse' => $client->getAdresse(),
                'dateInscription' => $client->getDateInscription() ? $client->getDateInscription()->format('Y-m-d H:i:s') : null
            ];
            
            // Ajouter les informations du profil si disponible
            $profil = $client->getProfil();
            if ($profil) {
                $clientData['profil'] = [
                    'id' => $profil->getId(),
                    'preferences' => $profil->getPreferences(),
                    'niveauFidelite' => $profil->getNiveauFidelite(),
                    'pointsCumules' => $profil->getPointsCumules(),
                    'newsletterAutorisee' => $profil->isNewsletterAutorisee() // Correction: isNewsletterAutorisee()
                ];
            }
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
                'derniereConnexion' => $user->getDerniereConnexion() ? $user->getDerniereConnexion()->format('Y-m-d H:i:s') : null,
                'client' => $clientData
            ]
        ]);
        
        $this->addCorsHeaders($response);
        return $response;
    }

    /**
     * Déconnexion du client
     */
    #[Route('/logout', name: 'client_logout', methods: ['POST', 'OPTIONS'])]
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
     * Ajoute les headers CORS à la réponse - VERSION SIMPLIFIÉE
     * (Maintenant que CORS est géré globalement par l'EventListener)
     */
    private function addCorsHeaders(JsonResponse $response): void
    {
        // Ces headers sont maintenant principalement gérés par CorsPreflightListener
        // On garde cette méthode pour assurer la compatibilité
        $response->headers->set('Access-Control-Allow-Credentials', 'true');
        $response->headers->set('Access-Control-Expose-Headers', 'Authorization');
    }
}