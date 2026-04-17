<?php
// src/Controller/Admin/NotificationController.php

namespace App\Controller\Admin;

use App\Entity\Contact;
use App\Repository\ContactRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

// CORRECTION : Ajouter le préfixe /api/ comme les autres routes admin
#[Route('/api/admin/notifications')]
#[IsGranted('ROLE_ADMIN')]
class NotificationController extends AbstractController
{
    #[Route('', name: 'admin_notifications_get', methods: ['GET'])]
    public function getUnreadNotifications(ContactRepository $contactRepository): JsonResponse
    {
        try {
            // Récupérer les messages non lus avec les informations du client
            $unreadContacts = $contactRepository->createQueryBuilder('c')
                ->leftJoin('c.client', 'client')
                ->addSelect('client')
                ->leftJoin('client.compte', 'compte')
                ->addSelect('compte')
                ->where('c.isRead = false')
                ->orderBy('c.dateContact', 'DESC')
                ->getQuery()
                ->getResult();

            $notifications = [];
            foreach ($unreadContacts as $contact) {
                $client = $contact->getClient();
                $compte = $client?->getCompte();
                
                $notifications[] = [
                    'id' => $contact->getId(),
                    'sujet' => $contact->getSujet(),
                    'message' => $contact->getMessage(),
                    'dateContact' => $contact->getDateContact()->format('Y-m-d H:i:s'),
                    'typeContact' => $contact->getTypeContact(),
                    'client' => [
                        'id' => $client?->getId(),
                        'nom' => $client?->getNom(),
                        'prenom' => $client?->getPrenom(),
                        'email' => $compte?->getEmail(),
                        'telephone' => $client?->getTelephone()
                    ]
                ];
            }

            return $this->json([
                'success' => true,
                'notifications' => $notifications,
                'count' => count($notifications)
            ]);

        } catch (\Exception $e) {
            return $this->json([
                'success' => false,
                'error' => 'Erreur lors de la récupération des notifications: ' . $e->getMessage()
            ], 500);
        }
    }

    #[Route('/mark-as-read', name: 'admin_notifications_mark_as_read', methods: ['PATCH'])]
    public function markAllAsRead(EntityManagerInterface $entityManager, ContactRepository $contactRepository): JsonResponse
    {
        try {
            // Récupérer tous les messages non lus
            $unreadContacts = $contactRepository->findBy(['isRead' => false]);
            
            // Les marquer comme lus
            foreach ($unreadContacts as $contact) {
                $contact->setIsRead(true);
            }
            
            $entityManager->flush();

            return $this->json([
                'success' => true,
                'message' => count($unreadContacts) . ' notification(s) marquée(s) comme lue(s)',
                'count' => 0
            ]);

        } catch (\Exception $e) {
            return $this->json([
                'success' => false,
                'error' => 'Erreur lors du marquage des notifications: ' . $e->getMessage()
            ], 500);
        }
    }

    #[Route('/mark-as-read/{id}', name: 'admin_notifications_mark_single_as_read', methods: ['PATCH'])]
    public function markSingleAsRead(int $id, EntityManagerInterface $entityManager, ContactRepository $contactRepository): JsonResponse
    {
        try {
            $contact = $contactRepository->find($id);
            
            if (!$contact) {
                return $this->json([
                    'success' => false,
                    'error' => 'Notification non trouvée'
                ], 404);
            }

            $contact->setIsRead(true);
            $entityManager->flush();

            return $this->json([
                'success' => true,
                'message' => 'Notification marquée comme lue'
            ]);

        } catch (\Exception $e) {
            return $this->json([
                'success' => false,
                'error' => 'Erreur lors du marquage de la notification: ' . $e->getMessage()
            ], 500);
        }
    }
}