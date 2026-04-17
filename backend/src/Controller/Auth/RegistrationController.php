<?php
// src/Controller/Auth/RegistrationController.php

namespace App\Controller\Auth;

use App\Entity\CompteUtilisateur;
use App\Entity\Client;
use App\Repository\CompteUtilisateurRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

/**
 * Contrôleur d'inscription pour les clients
 */
#[Route('/api/auth')]
class RegistrationController extends AbstractController
{
    /**
     * Inscription d'un nouveau client (sans connexion automatique)
     */
    #[Route('/register', name: 'client_register', methods: ['POST', 'OPTIONS'])]
    public function register(
        Request $request,
        CompteUtilisateurRepository $userRepository,
        UserPasswordHasherInterface $passwordHasher,
        EntityManagerInterface $entityManager,
        ValidatorInterface $validator
    ): JsonResponse {
        
        // Gérer OPTIONS pour CORS - IMPORTANT: retourner directement
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $this->addCorsHeaders($response);
            return $response;
        }

        // Récupérer les données
        try {
            if (0 === strpos($request->headers->get('Content-Type'), 'application/json')) {
                $data = json_decode($request->getContent(), true);
                if (json_last_error() !== JSON_ERROR_NONE) {
                    throw new \Exception('JSON invalide');
                }
            } else {
                $data = $request->request->all();
            }
        } catch (\Exception $e) {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Données JSON invalides'
            ], Response::HTTP_BAD_REQUEST);
            $this->addCorsHeaders($response);
            return $response;
        }
        
        $email = $data['email'] ?? '';
        $password = $data['password'] ?? '';
        $nom = $data['nom'] ?? '';
        $prenom = $data['prenom'] ?? '';
        $telephone = $data['telephone'] ?? null;
        $adresse = $data['adresse'] ?? null;

        // Validation des champs obligatoires
        if (empty($email) || empty($password) || empty($nom) || empty($prenom)) {
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Email, mot de passe, nom et prénom sont requis'
            ], Response::HTTP_BAD_REQUEST);
            $this->addCorsHeaders($response);
            return $response;
        }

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
                $errorMessages[] = $error->getPropertyPath() . ': ' . $error->getMessage();
            }
            
            $response = new JsonResponse([
                'success' => false,
                'error' => 'Données invalides',
                'details' => $errorMessages
            ], Response::HTTP_BAD_REQUEST);
            $this->addCorsHeaders($response);
            return $response;
        }

        try {
            // COMMENCER UNE TRANSACTION POUR GARANTIR L'INTÉGRITÉ
            $entityManager->getConnection()->beginTransaction();

            // Sauvegarder le compte utilisateur
            $entityManager->persist($compteUtilisateur);
            $entityManager->flush();

            // Créer automatiquement le client associé
            $client = new Client();
            $client->setCompte($compteUtilisateur);
            $client->setNom($nom);
            $client->setPrenom($prenom);
            $client->setTelephone($telephone);
            $client->setAdresse($adresse);
            $client->setDateInscription(new \DateTime());

            // Valider le client
            $clientErrors = $validator->validate($client);
            if (count($clientErrors) > 0) {
                $entityManager->getConnection()->rollBack();
                
                $errorMessages = [];
                foreach ($clientErrors as $error) {
                    $errorMessages[] = $error->getPropertyPath() . ': ' . $error->getMessage();
                }
                
                $response = new JsonResponse([
                    'success' => false,
                    'error' => 'Données client invalides',
                    'details' => $errorMessages
                ], Response::HTTP_BAD_REQUEST);
                $this->addCorsHeaders($response);
                return $response;
            }

            // Sauvegarder le client
            $entityManager->persist($client);
            $entityManager->flush();

            // VALIDER LA TRANSACTION
            $entityManager->getConnection()->commit();

            // RÉPONSE DE SUCCÈS
            $response = new JsonResponse([
                'success' => true,
                'message' => 'Compte client créé avec succès. Vous pouvez maintenant vous connecter.',
                'user' => [
                    'id' => $compteUtilisateur->getId(),
                    'email' => $compteUtilisateur->getEmail(),
                    'nom' => $compteUtilisateur->getNom(),
                    'prenom' => $compteUtilisateur->getPrenom(),
                    'type' => $compteUtilisateur->getTypeUtilisateur()
                ],
                'client' => [
                    'id' => $client->getId(),
                    'nom' => $client->getNom(),
                    'prenom' => $client->getPrenom(),
                    'dateInscription' => $client->getDateInscription()->format('Y-m-d H:i:s')
                ]
            ], Response::HTTP_CREATED);

        } catch (\Exception $e) {
            // ANNULER LA TRANSACTION EN CAS D'ERREUR
            if ($entityManager->getConnection()->isTransactionActive()) {
                $entityManager->getConnection()->rollBack();
            }

            // LOG L'ERREUR POUR LE DÉBOGAGE
            error_log('Erreur inscription: ' . $e->getMessage());
            error_log('Stack trace: ' . $e->getTraceAsString());

            $response = new JsonResponse([
                'success' => false,
                'error' => 'Erreur lors de la création du compte: ' . $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }

        // IMPORTANT: Toujours ajouter les headers CORS et retourner la réponse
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
}