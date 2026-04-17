<?php
// src/Controller/Admin/EmployerController.php

namespace App\Controller\Admin;

use App\Entity\Employe;
use App\Entity\CompteUtilisateur;
use App\Repository\EmployeRepository;
use App\Repository\CompteUtilisateurRepository;
use App\Repository\HotelRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/admin/employes')]
class EmployerController extends AbstractController
{
    #[Route('', name: 'admin_employes_index', methods: ['GET'])]
    public function index(EmployeRepository $employeRepository): JsonResponse
    {
        $employes = $employeRepository->findAllWithDetails();

        $data = [];
        foreach ($employes as $employe) {
            $data[] = $this->serializeEmploye($employe);
        }

        return $this->json([
            'success' => true,
            'data' => $data
        ]);
    }

    #[Route('/{id}', name: 'admin_employes_show', methods: ['GET'])]
    public function show(Employe $employe): JsonResponse
    {
        return $this->json([
            'success' => true,
            'data' => $this->serializeEmploye($employe)
        ]);
    }

    // CORRECTION : Route POST distincte sans paramètre dans le chemin
    #[Route('', name: 'admin_employes_create', methods: ['POST'])]
    public function create(
        Request $request,
        EntityManagerInterface $entityManager,
        UserPasswordHasherInterface $passwordHasher,
        HotelRepository $hotelRepository,
        ValidatorInterface $validator
    ): JsonResponse {
        $data = json_decode($request->getContent(), true);

        try {
            // Validation des données requises
            $requiredFields = ['nom', 'prenom', 'email', 'role', 'hotel_id'];
            foreach ($requiredFields as $field) {
                if (!isset($data[$field]) || empty($data[$field])) {
                    return $this->json([
                        'success' => false,
                        'error' => "Le champ '$field' est requis"
                    ], Response::HTTP_BAD_REQUEST);
                }
            }

            // Vérifier si l'email existe déjà
            $existingCompte = $entityManager->getRepository(CompteUtilisateur::class)
                ->findOneBy(['email' => $data['email']]);
            
            if ($existingCompte) {
                return $this->json([
                    'success' => false,
                    'error' => 'Un compte avec cet email existe déjà'
                ], Response::HTTP_BAD_REQUEST);
            }

            // Récupérer l'hôtel
            $hotel = $hotelRepository->find($data['hotel_id']);
            if (!$hotel) {
                return $this->json([
                    'success' => false,
                    'error' => 'Hôtel non trouvé'
                ], Response::HTTP_BAD_REQUEST);
            }

            // Créer le compte utilisateur
            $compteUtilisateur = new CompteUtilisateur();
            $compteUtilisateur->setEmail($data['email']);
            $compteUtilisateur->setNom($data['nom']);
            $compteUtilisateur->setPrenom($data['prenom']);
            $compteUtilisateur->setTypeUtilisateur('employe');
            $compteUtilisateur->setStatutCompte('actif');
            
            // Générer un mot de passe par défaut
            $defaultPassword = bin2hex(random_bytes(8));
            $hashedPassword = $passwordHasher->hashPassword($compteUtilisateur, $defaultPassword);
            $compteUtilisateur->setPassword($hashedPassword);

            // Valider le compte utilisateur
            $errors = $validator->validate($compteUtilisateur);
            if (count($errors) > 0) {
                $errorMessages = [];
                foreach ($errors as $error) {
                    $errorMessages[] = $error->getMessage();
                }
                return $this->json([
                    'success' => false,
                    'error' => implode(', ', $errorMessages)
                ], Response::HTTP_BAD_REQUEST);
            }

            // Créer l'employé
            $employe = new Employe();
            $employe->setNom($data['nom']);
            $employe->setPrenom($data['prenom']);
            $employe->setRole($data['role']);
            $employe->setHotel($hotel);
            $employe->setCompte($compteUtilisateur);

            if (isset($data['date_embauche'])) {
                $employe->setDateEmbauche(new \DateTime($data['date_embauche']));
            }

            // Valider l'employé
            $errors = $validator->validate($employe);
            if (count($errors) > 0) {
                $errorMessages = [];
                foreach ($errors as $error) {
                    $errorMessages[] = $error->getMessage();
                }
                return $this->json([
                    'success' => false,
                    'error' => implode(', ', $errorMessages)
                ], Response::HTTP_BAD_REQUEST);
            }

            // Persister les entités
            $entityManager->persist($compteUtilisateur);
            $entityManager->persist($employe);
            $entityManager->flush();

            return $this->json([
                'success' => true,
                'data' => $this->serializeEmploye($employe),
                'message' => 'Employé créé avec succès'
            ], Response::HTTP_CREATED);

        } catch (\Exception $e) {
            return $this->json([
                'success' => false,
                'error' => 'Erreur lors de la création de l\'employé: ' . $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Route('/{id}', name: 'admin_employes_update', methods: ['PUT'])]
    public function update(
        Employe $employe,
        Request $request,
        EntityManagerInterface $entityManager,
        HotelRepository $hotelRepository,
        ValidatorInterface $validator
    ): JsonResponse {
        $data = json_decode($request->getContent(), true);

        try {
            // Mettre à jour les informations de base
            if (isset($data['nom'])) {
                $employe->setNom($data['nom']);
                $employe->getCompte()->setNom($data['nom']);
            }

            if (isset($data['prenom'])) {
                $employe->setPrenom($data['prenom']);
                $employe->getCompte()->setPrenom($data['prenom']);
            }

            if (isset($data['role'])) {
                $employe->setRole($data['role']);
            }

            if (isset($data['hotel_id'])) {
                $hotel = $hotelRepository->find($data['hotel_id']);
                if (!$hotel) {
                    return $this->json([
                        'success' => false,
                        'error' => 'Hôtel non trouvé'
                    ], Response::HTTP_BAD_REQUEST);
                }
                $employe->setHotel($hotel);
            }

            if (isset($data['date_embauche'])) {
                $employe->setDateEmbauche(new \DateTime($data['date_embauche']));
            }

            // Mettre à jour l'email si fourni
            if (isset($data['email'])) {
                $existingCompte = $entityManager->getRepository(CompteUtilisateur::class)
                    ->findOneBy(['email' => $data['email']]);
                
                if ($existingCompte && $existingCompte->getId() !== $employe->getCompte()->getId()) {
                    return $this->json([
                        'success' => false,
                        'error' => 'Un compte avec cet email existe déjà'
                    ], Response::HTTP_BAD_REQUEST);
                }
                
                $employe->getCompte()->setEmail($data['email']);
            }

            // Valider les entités
            $errors = $validator->validate($employe);
            if (count($errors) > 0) {
                $errorMessages = [];
                foreach ($errors as $error) {
                    $errorMessages[] = $error->getMessage();
                }
                return $this->json([
                    'success' => false,
                    'error' => implode(', ', $errorMessages)
                ], Response::HTTP_BAD_REQUEST);
            }

            $entityManager->flush();

            return $this->json([
                'success' => true,
                'data' => $this->serializeEmploye($employe),
                'message' => 'Employé modifié avec succès'
            ]);

        } catch (\Exception $e) {
            return $this->json([
                'success' => false,
                'error' => 'Erreur lors de la modification de l\'employé: ' . $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    #[Route('/{id}', name: 'admin_employes_delete', methods: ['DELETE'])]
    public function delete(Employe $employe, EntityManagerInterface $entityManager): JsonResponse
    {
        try {
            // Supprimer également le compte utilisateur associé
            $compte = $employe->getCompte();
            
            $entityManager->remove($employe);
            $entityManager->remove($compte);
            $entityManager->flush();

            return $this->json([
                'success' => true,
                'message' => 'Employé supprimé avec succès'
            ]);

        } catch (\Exception $e) {
            return $this->json([
                'success' => false,
                'error' => 'Erreur lors de la suppression de l\'employé: ' . $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    private function serializeEmploye(Employe $employe): array
    {
        $compte = $employe->getCompte();
        $hotel = $employe->getHotel();

        return [
            'id' => $employe->getId(),
            'nom' => $employe->getNom(),
            'prenom' => $employe->getPrenom(),
            'nom_complet' => $employe->getNomComplet(),
            'role' => $employe->getRole(),
            'date_embauche' => $employe->getDateEmbauche() ? $employe->getDateEmbauche()->format('Y-m-d') : null,
            'email' => $compte ? $compte->getEmail() : null,
            'statut_compte' => $compte ? $compte->getStatutCompte() : null,
            'hotel' => $hotel ? [
                'id' => $hotel->getId(),
                'nom' => $hotel->getNom()
            ] : null,
            'hotel_id' => $hotel ? $hotel->getId() : null
        ];
    }
}