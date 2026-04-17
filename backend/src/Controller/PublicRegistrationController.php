<?php
// src/Controller/PublicRegistrationController.php

namespace App\Controller;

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
 * Contrôleur public pour l'inscription des clients.
 */
#[Route('/api')]
class PublicRegistrationController extends AbstractController
{
    #[Route('/register', name: 'public_register', methods: ['POST'])]
    public function register(
        Request $request,
        UserPasswordHasherInterface $passwordHasher,
        EntityManagerInterface $entityManager,
        ValidatorInterface $validator,
        CompteUtilisateurRepository $compteUtilisateurRepository
    ): JsonResponse {
        try {
            $data = json_decode($request->getContent(), true);
            if (!$data) {
                return $this->json(['error' => 'Données JSON invalides'], Response::HTTP_BAD_REQUEST);
            }

            $requiredFields = ['email', 'password', 'nom', 'prenom'];
            foreach ($requiredFields as $field) {
                if (!isset($data[$field]) || trim((string)$data[$field]) === '') {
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
            $telephone = isset($data['telephone']) ? trim($data['telephone']) : null;
            $adresse = isset($data['adresse']) ? trim($data['adresse']) : null;

            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                return $this->json([
                    'error' => 'Email invalide',
                    'details' => 'Veuillez fournir une adresse email valide'
                ], Response::HTTP_BAD_REQUEST);
            }

            if (strlen($password) < 6) {
                return $this->json([
                    'error' => 'Mot de passe trop court',
                    'details' => 'Le mot de passe doit contenir au moins 6 caractères'
                ], Response::HTTP_BAD_REQUEST);
            }

            // Vérifier unicité email
            $existingUser = $compteUtilisateurRepository->findOneBy(['email' => $email]);
            if ($existingUser) {
                return $this->json([
                    'error' => 'Email déjà utilisé',
                    'details' => 'Un compte avec cet email existe déjà'
                ], Response::HTTP_CONFLICT);
            }

            // Création du compte utilisateur (type client)
            $compte = new CompteUtilisateur();
            $compte->setEmail($email);
            $hashedPassword = $passwordHasher->hashPassword($compte, $password);
            $compte->setPassword($hashedPassword);
            $compte->setNom($nom);
            $compte->setPrenom($prenom);
            $compte->setTypeUtilisateur('client');
            $compte->setStatutCompte('actif');

            // Validate compte
            $errors = $validator->validate($compte);
            if (count($errors) > 0) {
                $messages = [];
                foreach ($errors as $err) {
                    $messages[] = $err->getPropertyPath() . ': ' . $err->getMessage();
                }
                return $this->json([
                    'error' => 'Données invalides (compte)',
                    'details' => $messages
                ], Response::HTTP_BAD_REQUEST);
            }

            // Persist compte (flush deferred until client created)
            $entityManager->persist($compte);
            // flush will be executed after creating Client to ensure FK exists (Compte has id after flush)
            $entityManager->flush(); // assure que $compte->getId() est disponible

            // Création de l'entité Client liée (owning side)
            $client = new Client();
            $client->setNom($nom);
            $client->setPrenom($prenom);
            $client->setTelephone($telephone);
            $client->setAdresse($adresse);
            // setCompte (owning side) : crée la référence id_compte
            $client->setCompte($compte);

            // Validate client entity
            $clientErrors = $validator->validate($client);
            if (count($clientErrors) > 0) {
                $messages = [];
                foreach ($clientErrors as $err) {
                    $messages[] = $err->getPropertyPath() . ': ' . $err->getMessage();
                }
                // rollback: supprimer le compte si besoin ?
                // Ici on renvoie l'erreur et ne supprime pas automatiquement (peut être géré selon politique)
                return $this->json([
                    'error' => 'Données invalides (client)',
                    'details' => $messages
                ], Response::HTTP_BAD_REQUEST);
            }

            $entityManager->persist($client);
            // Assure la relation bidirectionnelle si nécessaire
            $compte->setClient($client);

            $entityManager->flush();

            // Réponse : renvoyer compte + client (sans mot de passe)
            return $this->json([
                'message' => 'Compte client créé avec succès',
                'user' => [
                    'id' => $compte->getId(),
                    'email' => $compte->getEmail(),
                    'nom' => $compte->getNom(),
                    'prenom' => $compte->getPrenom(),
                    'type' => $compte->getTypeUtilisateur(),
                    'statut' => $compte->getStatutCompte(),
                    'dateCreation' => $compte->getDateCreation()->format('Y-m-d H:i:s'),
                ],
                'client' => [
                    'id' => $client->getId(),
                    'nom' => $client->getNom(),
                    'prenom' => $client->getPrenom(),
                    'telephone' => $client->getTelephone(),
                    'adresse' => $client->getAdresse(),
                    'dateInscription' => $client->getDateInscription()->format('Y-m-d'),
                    'id_compte' => $compte->getId()
                ]
            ], Response::HTTP_CREATED);

        } catch (\Exception $e) {
            error_log('Erreur inscription client: ' . $e->getMessage());
            return $this->json([
                'error' => 'Erreur serveur',
                'details' => 'Une erreur est survenue lors de la création du compte'
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
