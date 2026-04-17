<?php
// src/Controller/Admin/ClientController.php

namespace App\Controller\Admin;

use App\Entity\Client;
use App\Repository\ClientRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

/**
 * Controller admin pour gérer les clients
 */
#[Route('/admin/clients')] // CHANGEMENT : Supprimer le /api du préfixe
class ClientController extends AbstractController
{
    #[Route('', name: 'admin_clients_list', methods: ['GET', 'OPTIONS'])]
    public function list(Request $request, ClientRepository $clientRepository): JsonResponse
    {
        // Gérer les requêtes OPTIONS pour CORS
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $clients = $clientRepository->findAll();

        $data = array_map(function($client) {
            $compte = $client->getCompte();
            return [
                'id' => $client->getId(),
                'nom' => $client->getNom(),
                'prenom' => $client->getPrenom(),
                'telephone' => $client->getTelephone(),
                'adresse' => $client->getAdresse(),
                'dateInscription' => $client->getDateInscription() ? $client->getDateInscription()->format('Y-m-d H:i:s') : null,
                'email' => $compte ? $compte->getEmail() : null,
                'statutCompte' => $compte ? $compte->getStatutCompte() : null,
                'nombreReservations' => count($client->getReservations())
            ];
        }, $clients);

        $response = new JsonResponse(['data' => $data, 'total' => count($data)]);
        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
        return $response;
    }

    #[Route('/search', name: 'admin_clients_search', methods: ['GET', 'OPTIONS'])]
    public function search(Request $request, ClientRepository $clientRepository): JsonResponse
    {
        // Gérer les requêtes OPTIONS pour CORS
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $query = $request->query->get('query', '');
        
        if (empty($query)) {
            return $this->list($request, $clientRepository);
        }

        // Recherche dans les champs nom, prénom, email, téléphone
        $clients = $clientRepository->createQueryBuilder('c')
            ->leftJoin('c.compte', 'compte')
            ->where('c.nom LIKE :query')
            ->orWhere('c.prenom LIKE :query')
            ->orWhere('compte.email LIKE :query')
            ->orWhere('c.telephone LIKE :query')
            ->setParameter('query', '%' . $query . '%')
            ->getQuery()
            ->getResult();

        $data = array_map(function($client) {
            $compte = $client->getCompte();
            return [
                'id' => $client->getId(),
                'nom' => $client->getNom(),
                'prenom' => $client->getPrenom(),
                'telephone' => $client->getTelephone(),
                'adresse' => $client->getAdresse(),
                'dateInscription' => $client->getDateInscription() ? $client->getDateInscription()->format('Y-m-d H:i:s') : null,
                'email' => $compte ? $compte->getEmail() : null,
                'statutCompte' => $compte ? $compte->getStatutCompte() : null,
                'nombreReservations' => count($client->getReservations())
            ];
        }, $clients);

        $response = new JsonResponse(['data' => $data, 'total' => count($data)]);
        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
        return $response;
    }

    #[Route('/{id}', name: 'admin_clients_show', methods: ['GET', 'OPTIONS'])]
    public function show(Request $request, Client $client): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            $response->headers->set('Access-Control-Allow-Methods', 'GET, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $compte = $client->getCompte();
        $data = [
            'id' => $client->getId(),
            'nom' => $client->getNom(),
            'prenom' => $client->getPrenom(),
            'telephone' => $client->getTelephone(),
            'adresse' => $client->getAdresse(),
            'dateInscription' => $client->getDateInscription() ? $client->getDateInscription()->format('Y-m-d H:i:s') : null,
            'email' => $compte ? $compte->getEmail() : null,
            'statutCompte' => $compte ? $compte->getStatutCompte() : null,
            'reservations' => array_map(function($reservation) {
                return [
                    'id' => $reservation->getId(),
                    'dateDebut' => $reservation->getDateDebut()->format('Y-m-d'),
                    'dateFin' => $reservation->getDateFin()->format('Y-m-d'),
                    'statut' => $reservation->getStatut()
                ];
            }, $client->getReservations()->toArray())
        ];

        $response = new JsonResponse(['data' => $data]);
        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
        return $response;
    }

    #[Route('/{id}', name: 'admin_clients_update', methods: ['PUT', 'OPTIONS'])]
    public function update(Request $request, Client $client, EntityManagerInterface $entityManager, ValidatorInterface $validator): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            $response->headers->set('Access-Control-Allow-Methods', 'PUT, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $data = json_decode($request->getContent(), true);

        // Mise à jour des champs
        if (isset($data['nom'])) $client->setNom($data['nom']);
        if (isset($data['prenom'])) $client->setPrenom($data['prenom']);
        if (isset($data['telephone'])) $client->setTelephone($data['telephone']);
        if (isset($data['adresse'])) $client->setAdresse($data['adresse']);

        $errors = $validator->validate($client);
        if (count($errors) > 0) {
            $errorMessages = [];
            foreach ($errors as $error) {
                $errorMessages[] = $error->getPropertyPath() . ': ' . $error->getMessage();
            }
            $response = new JsonResponse(['errors' => $errorMessages], Response::HTTP_BAD_REQUEST);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            return $response;
        }

        $entityManager->flush();

        $response = new JsonResponse([
            'message' => 'Client mis à jour avec succès',
            'data' => [
                'id' => $client->getId(),
                'nom' => $client->getNom(),
                'prenom' => $client->getPrenom(),
                'telephone' => $client->getTelephone(),
                'adresse' => $client->getAdresse()
            ]
        ]);
        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
        return $response;
    }

    #[Route('/{id}', name: 'admin_clients_delete', methods: ['DELETE', 'OPTIONS'])]
    public function delete(Request $request, Client $client, EntityManagerInterface $entityManager): JsonResponse
    {
        if ($request->getMethod() === 'OPTIONS') {
            $response = new JsonResponse([], Response::HTTP_OK);
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            $response->headers->set('Access-Control-Allow-Methods', 'DELETE, OPTIONS');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            return $response;
        }

        $entityManager->remove($client);
        $entityManager->flush();

        $response = new JsonResponse(['message' => 'Client supprimé avec succès']);
        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
        return $response;
    }
}