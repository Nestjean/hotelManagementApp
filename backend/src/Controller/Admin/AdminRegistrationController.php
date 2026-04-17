<?php
// src/Controller/Admin/AdminRegistrationController.php

namespace App\Controller\Admin;

use App\Entity\CompteUtilisateur;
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
 * Contrôleur pour l'inscription des administrateurs
 * Gère la création de comptes administrateurs via l'API
 */
#[Route('/api/admin')]
class AdminRegistrationController extends AbstractController
{
    /**
     * Inscription d'un nouvel administrateur
     */
    #[Route('/register', name: 'admin_register', methods: ['POST'])]
    public function register(
        Request $request,
        UserPasswordHasherInterface $passwordHasher,
        EntityManagerInterface $entityManager,
        ValidatorInterface $validator,
        CompteUtilisateurRepository $compteUtilisateurRepository
    ): JsonResponse {
        try {
            // Récupération et décodage des données
            $data = json_decode($request->getContent(), true);
            
            // Validation des données requises
            if (!$data) {
                return $this->json([
                    'error' => 'Données JSON invalides'
                ], Response::HTTP_BAD_REQUEST);
            }

            $requiredFields = ['email', 'password', 'nom', 'prenom'];
            foreach ($requiredFields as $field) {
                if (!isset($data[$field]) || empty(trim($data[$field]))) {
                    return $this->json([
                        'error' => 'Champs manquants',
                        'details' => "Le champ '$field' est obligatoire"
                    ], Response::HTTP_BAD_REQUEST);
                }
            }

            $email = trim($data['email']);
            $password = trim($data['password']);
            $nom = trim($data['nom']);
            $prenom = trim($data['prenom']);

            // Validation de l'email
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                return $this->json([
                    'error' => 'Email invalide',
                    'details' => 'Veuillez fournir une adresse email valide'
                ], Response::HTTP_BAD_REQUEST);
            }

            // Vérification de la longueur du mot de passe
            if (strlen($password) < 6) {
                return $this->json([
                    'error' => 'Mot de passe trop court',
                    'details' => 'Le mot de passe doit contenir au moins 6 caractères'
                ], Response::HTTP_BAD_REQUEST);
            }

            // Vérification si l'email existe déjà
            $existingUser = $compteUtilisateurRepository->findOneBy(['email' => $email]);
            if ($existingUser) {
                return $this->json([
                    'error' => 'Email déjà utilisé',
                    'details' => 'Un compte avec cet email existe déjà'
                ], Response::HTTP_CONFLICT);
            }

            // Création du nouveau compte utilisateur
            $compteUtilisateur = new CompteUtilisateur();
            $compteUtilisateur->setEmail($email);
            $compteUtilisateur->setNom($nom);
            $compteUtilisateur->setPrenom($prenom);
            $compteUtilisateur->setTypeUtilisateur('admin');
            $compteUtilisateur->setStatutCompte('actif');
            
            // Hashage du mot de passe
            $hashedPassword = $passwordHasher->hashPassword($compteUtilisateur, $password);
            $compteUtilisateur->setPassword($hashedPassword);

            // Validation de l'entité
            $errors = $validator->validate($compteUtilisateur);
            if (count($errors) > 0) {
                $errorMessages = [];
                foreach ($errors as $error) {
                    $errorMessages[] = $error->getPropertyPath() . ': ' . $error->getMessage();
                }

                return $this->json([
                    'error' => 'Données invalides',
                    'details' => $errorMessages
                ], Response::HTTP_BAD_REQUEST);
            }

            // Sauvegarde en base de données
            $entityManager->persist($compteUtilisateur);
            $entityManager->flush();

            // Réponse de succès
            return $this->json([
                'message' => 'Compte administrateur créé avec succès',
                'user' => [
                    'id' => $compteUtilisateur->getId(),
                    'email' => $compteUtilisateur->getEmail(),
                    'nom' => $compteUtilisateur->getNom(),
                    'prenom' => $compteUtilisateur->getPrenom(),
                    'type' => $compteUtilisateur->getTypeUtilisateur(),
                    'statut' => $compteUtilisateur->getStatutCompte(),
                    'dateCreation' => $compteUtilisateur->getDateCreation()->format('Y-m-d H:i:s')
                ]
            ], Response::HTTP_CREATED);

        } catch (\Exception $e) {
            // Log l'erreur complète pour le débogage
            error_log('Erreur lors de l\'inscription admin: ' . $e->getMessage());
            
            return $this->json([
                'error' => 'Erreur serveur',
                'details' => 'Une erreur est survenue lors de la création du compte'
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Vérifie la disponibilité d'un email
     */
    #[Route('/check-email', name: 'admin_check_email', methods: ['POST'])]
    public function checkEmail(
        Request $request,
        CompteUtilisateurRepository $compteUtilisateurRepository
    ): JsonResponse {
        $data = json_decode($request->getContent(), true);
        $email = $data['email'] ?? '';

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return $this->json([
                'available' => false,
                'message' => 'Format d\'email invalide'
            ], Response::HTTP_BAD_REQUEST);
        }

        $existingUser = $compteUtilisateurRepository->findOneBy(['email' => $email]);
        
        return $this->json([
            'available' => $existingUser === null,
            'message' => $existingUser ? 'Email déjà utilisé' : 'Email disponible'
        ]);
    }
}