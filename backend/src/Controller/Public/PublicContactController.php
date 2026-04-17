<?php

namespace App\Controller\Public;

use App\Entity\Contact;
use App\Entity\Client;
use App\Entity\Hotel;
use App\Repository\ClientRepository;
use App\Repository\HotelRepository;
use App\Repository\CompteUtilisateurRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/public/contact')]
class PublicContactController extends AbstractController
{
    #[Route('/send', name: 'api_public_contact_send', methods: ['POST'])]
    #[IsGranted('ROLE_CLIENT')]
    public function sendContactMessage(
        Request $request,
        EntityManagerInterface $entityManager,
        ClientRepository $clientRepository,
        CompteUtilisateurRepository $compteUtilisateurRepository,
        HotelRepository $hotelRepository,
        ValidatorInterface $validator
    ): JsonResponse {
        try {
            // Récupérer l'utilisateur connecté (client)
            $user = $this->getUser();
            
            if (!$user) {
                return $this->json([
                    'success' => false,
                    'error' => 'Utilisateur non authentifié'
                ], 401);
            }

            // Récupérer les données du formulaire
            $data = json_decode($request->getContent(), true);

            // Validation des données requises
            if (!isset($data['sujet']) || !isset($data['message'])) {
                return $this->json([
                    'success' => false,
                    'error' => 'Les champs sujet et message sont obligatoires'
                ], 400);
            }

            // Récupérer le compte utilisateur
            $compteUtilisateur = $compteUtilisateurRepository->findOneBy(['email' => $user->getUserIdentifier()]);
            
            if (!$compteUtilisateur) {
                return $this->json([
                    'success' => false,
                    'error' => 'Compte utilisateur non trouvé'
                ], 404);
            }

            // Récupérer le client associé au compte utilisateur
            $client = $compteUtilisateur->getClient();
            
            if (!$client) {
                return $this->json([
                    'success' => false,
                    'error' => 'Client non trouvé pour ce compte'
                ], 404);
            }

            // Récupérer l'hôtel (pour l'instant on utilise l'hôtel avec ID 9 comme dans le frontend)
            $hotel = $hotelRepository->find(9);
            
            if (!$hotel) {
                return $this->json([
                    'success' => false,
                    'error' => 'Hôtel non trouvé'
                ], 404);
            }

            // Créer le nouveau message de contact
            $contact = new Contact();
            $contact->setSujet($data['sujet']);
            $contact->setMessage($data['message']);
            $contact->setClient($client);
            $contact->setHotel($hotel);
            $contact->setDateContact(new \DateTime());
            $contact->setTypeContact($data['typeContact'] ?? 'general');
            $contact->setStatut('nouveau');

            // Valider l'entité
            $errors = $validator->validate($contact);
            if (count($errors) > 0) {
                $errorMessages = [];
                foreach ($errors as $error) {
                    $errorMessages[] = $error->getPropertyPath() . ': ' . $error->getMessage();
                }
                
                return $this->json([
                    'success' => false,
                    'error' => 'Données invalides',
                    'details' => $errorMessages
                ], 422);
            }

            // Persister en base de données
            $entityManager->persist($contact);
            $entityManager->flush();

            return $this->json([
                'success' => true,
                'message' => 'Votre message a été envoyé avec succès',
                'contact' => [
                    'id' => $contact->getId(),
                    'sujet' => $contact->getSujet(),
                    'dateContact' => $contact->getDateContact()->format('Y-m-d H:i:s'),
                    'statut' => $contact->getStatut()
                ]
            ], 201);

        } catch (\Exception $e) {
            // Log l'erreur complète pour le débogage
            error_log('Erreur PublicContactController: ' . $e->getMessage());
            error_log('Stack trace: ' . $e->getTraceAsString());
            
            return $this->json([
                'success' => false,
                'error' => 'Erreur lors de l\'envoi du message: ' . $e->getMessage()
            ], 500);
        }
    }

    #[Route('/messages', name: 'api_public_contact_messages', methods: ['GET'])]
    #[IsGranted('ROLE_CLIENT')]
    public function getUserContactMessages(
        CompteUtilisateurRepository $compteUtilisateurRepository
    ): JsonResponse {
        try {
            $user = $this->getUser();
            
            if (!$user) {
                return $this->json([
                    'success' => false,
                    'error' => 'Utilisateur non authentifié'
                ], 401);
            }

            // Récupérer le compte utilisateur
            $compteUtilisateur = $compteUtilisateurRepository->findOneBy(['email' => $user->getUserIdentifier()]);
            
            if (!$compteUtilisateur) {
                return $this->json([
                    'success' => false,
                    'error' => 'Compte utilisateur non trouvé'
                ], 404);
            }

            // Récupérer le client associé
            $client = $compteUtilisateur->getClient();
            
            if (!$client) {
                return $this->json([
                    'success' => false,
                    'error' => 'Client non trouvé'
                ], 404);
            }

            // Récupérer les messages du client
            $contacts = $client->getContacts();
            $messages = [];

            foreach ($contacts as $contact) {
                $messages[] = [
                    'id' => $contact->getId(),
                    'sujet' => $contact->getSujet(),
                    'message' => $contact->getMessage(),
                    'dateContact' => $contact->getDateContact()->format('Y-m-d H:i:s'),
                    'typeContact' => $contact->getTypeContact(),
                    'statut' => $contact->getStatut(),
                    'hotel' => $contact->getHotel()->getNom()
                ];
            }

            return $this->json([
                'success' => true,
                'messages' => $messages
            ]);

        } catch (\Exception $e) {
            error_log('Erreur récupération messages: ' . $e->getMessage());
            
            return $this->json([
                'success' => false,
                'error' => 'Erreur lors de la récupération des messages: ' . $e->getMessage()
            ], 500);
        }
    }
}