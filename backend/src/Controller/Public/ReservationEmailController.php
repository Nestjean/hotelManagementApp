<?php
// src/Controller/Public/ReservationEmailController.php

namespace App\Controller\Public;

use App\Repository\ReservationRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/public')]
class ReservationEmailController extends AbstractController
{
    private $mailer;
    private $reservationRepository;
    
    public function __construct(MailerInterface $mailer, ReservationRepository $reservationRepository)
    {
        $this->mailer = $mailer;
        $this->reservationRepository = $reservationRepository;
    }
    
    /**
     * NOUVEAU : Récupère une réservation spécifique
     * AVEC CONTRAINTE DE ROUTE
     */
    #[Route('/reservations/{id}', name: 'public_reservation_show', methods: ['GET', 'OPTIONS'], requirements: ['id' => '\d+'])]
    public function showReservation(
        int $id,
        Request $request,
        ReservationRepository $reservationRepository
    ): JsonResponse {
        try {
            $reservation = $reservationRepository->find($id);
            
            if (!$reservation) {
                return $this->json([
                    'success' => false,
                    'error' => 'Réservation non trouvée'
                ], Response::HTTP_NOT_FOUND);
            }
            
            // Récupérer les informations de la réservation
            $reference = 'RES-' . $reservation->getId();
            $dateArrivee = $reservation->getDateDebut();
            $dateDepart = $reservation->getDateFin();
            $montantTotal = $reservation->getMontantTotal();
            
            // Récupérer les informations du client
            $client = $reservation->getClient();
            $clientData = null;
            if ($client) {
                $compte = $client->getCompte();
                $clientData = [
                    'id' => $client->getId(),
                    'nomComplet' => $client->getNomComplet() ?? $client->getNom(),
                    'email' => $compte ? $compte->getEmail() : null,
                    'telephone' => $client->getTelephone(),
                ];
            }
            
            // Récupérer les informations de la chambre
            $chambre = $reservation->getChambre();
            $chambreData = null;
            if ($chambre) {
                $chambreData = [
                    'id' => $chambre->getId(),
                    'numero' => $chambre->getNumero(),
                    'typeChambre' => $chambre->getTypeChambre(),
                    'prix' => $chambre->getPrix(),
                ];
            }
            
            // Récupérer les paiements
            $paiementsData = [];
            // CORRECTION : Utilisez getPaiement() (singulier) pour la relation OneToOne
            $paiement = $reservation->getPaiement();
            if ($paiement) {
                $paiementsData[] = [
                    'id' => $paiement->getId(),
                    'montant' => $paiement->getMontant(),
                    'modePaiement' => $paiement->getModePaiement(),
                    'datePaiement' => $paiement->getDatePaiement() ? $paiement->getDatePaiement()->format('Y-m-d H:i:s') : null,
                    'statut' => $paiement->getStatut(),
                ];
            }
            
            return $this->json([
                'success' => true,
                'data' => [
                    'id' => $reservation->getId(),
                    'reference' => $reference,
                    'dateArrivee' => $dateArrivee ? $dateArrivee->format('Y-m-d') : null,
                    'dateDepart' => $dateDepart ? $dateDepart->format('Y-m-d') : null,
                    'nombreAdultes' => $reservation->getNombreAdultes() ?? 1,
                    'nombreEnfants' => $reservation->getNombreEnfants() ?? 0,
                    'montantTotal' => $montantTotal,
                    'statut' => $reservation->getStatut(),
                    'dateCreation' => $reservation->getDateCreation() ? $reservation->getDateCreation()->format('Y-m-d H:i:s') : null,
                    'client' => $clientData,
                    'chambre' => $chambreData,
                    'paiements' => $paiementsData,
                ]
            ]);
            
        } catch (\Exception $e) {
            return $this->json([
                'success' => false,
                'error' => 'Erreur lors de la récupération de la réservation: ' . $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
    
    #[Route('/reservations/send-confirmation-email', name: 'send_confirmation_email', methods: ['POST'])]
    public function sendConfirmationEmail(Request $request): JsonResponse
    {
        try {
            $data = json_decode($request->getContent(), true);
            
            $reservationId = $data['reservationId'] ?? null;
            $senderEmail = $data['senderEmail'] ?? 'sariakaservice@gmail.com';
            
            if (!$reservationId) {
                return $this->json([
                    'success' => false,
                    'error' => 'ID de réservation requis'
                ], Response::HTTP_BAD_REQUEST);
            }
            
            $reservation = $this->reservationRepository->find($reservationId);
            
            if (!$reservation) {
                return $this->json([
                    'success' => false,
                    'error' => 'Réservation non trouvée'
                ], Response::HTTP_NOT_FOUND);
            }
            
            // Récupérer l'email du client via le compte utilisateur
            $client = $reservation->getClient();
            if (!$client) {
                return $this->json([
                    'success' => false,
                    'error' => 'Client non trouvé pour cette réservation'
                ], Response::HTTP_NOT_FOUND);
            }
            
            // CORRECTION : Récupérer l'email via le compte utilisateur
            $compte = $client->getCompte();
            if (!$compte) {
                return $this->json([
                    'success' => false,
                    'error' => 'Compte utilisateur non trouvé pour ce client'
                ], Response::HTTP_NOT_FOUND);
            }
            
            $clientEmail = $compte->getEmail(); // CORRECT
            
            // Récupérer le nom du client
            $nomClient = $client->getNomComplet() ?? $client->getNom();
            
            // Récupérer les informations de la réservation
            // CORRECTION : L'entité Reservation n'a pas getReference(), utilisez l'ID
            $reference = 'RES-' . $reservation->getId(); // CORRECT
            $dateArrivee = $reservation->getDateDebut()->format('d/m/Y'); // CORRECT (dateDebut au lieu de dateArrivee)
            $dateDepart = $reservation->getDateFin()->format('d/m/Y'); // CORRECT (dateFin au lieu de dateDepart)
            $montantTotal = $reservation->getMontantTotal();
            
            // Récupérer les informations de la chambre
            $chambre = $reservation->getChambre();
            $typeChambre = $chambre ? $chambre->getTypeChambre() : 'Non spécifié';
            
            // Récupérer les nombres d'adultes et d'enfants
            $nombreAdultes = $reservation->getNombreAdultes() ?? 1;
            $nombreEnfants = $reservation->getNombreEnfants() ?? 0;
            
            // Générer le contenu HTML de l'email
            $htmlContent = $this->generateEmailHtml(
                $nomClient, // Utiliser le nom du client
                $reference,
                $dateArrivee,
                $dateDepart,
                $typeChambre,
                $nombreAdultes,
                $nombreEnfants,
                $montantTotal
            );
            
            // POUR PRODUCTION : Envoi réel de l'email
            $email = (new Email())
                ->from($senderEmail)
                ->to($clientEmail)
                ->subject('Confirmation de votre réservation - ' . $reference)
                ->html($htmlContent);

            $this->mailer->send($email);

            return $this->json([
                'success' => true,
                'message' => 'Email de confirmation envoyé avec succès',
                'reservationId' => $reservationId,
                'emailSentTo' => $clientEmail,
                'senderEmail' => $senderEmail,
                'details' => [
                    'reference' => $reference,
                    'client' => $nomClient,
                    'arrivee' => $dateArrivee,
                    'depart' => $dateDepart,
                    'montant' => $montantTotal,
                    'chambre' => $typeChambre
                ]
            ]);
            
        } catch (\Exception $e) {
            return $this->json([
                'success' => false,
                'error' => 'Erreur lors de l\'envoi de l\'email: ' . $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
    
    #[Route('/paiement/send-payment-confirmation-email', name: 'send_payment_confirmation_email', methods: ['POST'])]
    public function sendPaymentConfirmationEmail(Request $request): JsonResponse
    {
        try {
            $data = json_decode($request->getContent(), true);
            
            $reservationId = $data['reservationId'] ?? null;
            $senderEmail = $data['senderEmail'] ?? 'sariakaservice@gmail.com';
            
            if (!$reservationId) {
                return $this->json([
                    'success' => false,
                    'error' => 'ID de réservation requis'
                ], Response::HTTP_BAD_REQUEST);
            }
            
            $reservation = $this->reservationRepository->find($reservationId);
            
            if (!$reservation) {
                return $this->json([
                    'success' => false,
                    'error' => 'Réservation non trouvée'
                ], Response::HTTP_NOT_FOUND);
            }
            
            // Récupérer l'email du client via le compte utilisateur
            $client = $reservation->getClient();
            if (!$client) {
                return $this->json([
                    'success' => false,
                    'error' => 'Client non trouvé pour cette réservation'
                ], Response::HTTP_NOT_FOUND);
            }
            
            // CORRECTION : Récupérer l'email via le compte utilisateur
            $compte = $client->getCompte();
            if (!$compte) {
                return $this->json([
                    'success' => false,
                    'error' => 'Compte utilisateur non trouvé pour ce client'
                ], Response::HTTP_NOT_FOUND);
            }
            
            $clientEmail = $compte->getEmail(); // CORRECT
            
            // Récupérer le nom du client
            $nomClient = $client->getNomComplet() ?? $client->getNom();
            
            // Récupérer les informations
            // CORRECTION : L'entité Reservation n'a pas getReference(), utilisez l'ID
            $reference = 'RES-' . $reservation->getId(); // CORRECT
            $montantTotal = $reservation->getMontantTotal();
            
            // Récupérer le paiement
            // CORRECTION : Utilisez getPaiement() (singulier) au lieu de getPaiements()
            $paiement = $reservation->getPaiement(); // CORRECT
            
            $modePaiement = 'Non spécifié';
            $datePaiement = new \DateTime();
            
            if ($paiement) {
                $modePaiement = $paiement->getModePaiement() ?? 'Non spécifié';
                $datePaiement = $paiement->getDatePaiement() ?? new \DateTime();
            }
            
            // Générer le contenu HTML de l'email
            $htmlContent = $this->generatePaymentEmailHtml(
                $nomClient, // Utiliser le nom du client
                $reference,
                $montantTotal,
                $modePaiement,
                $datePaiement->format('d/m/Y H:i')
            );
            
            // POUR PRODUCTION : Envoi réel de l'email
            $email = (new Email())
                ->from($senderEmail)
                ->to($clientEmail)
                ->subject('Confirmation de paiement - Réservation ' . $reference)
                ->html($htmlContent);

            $this->mailer->send($email);

            return $this->json([
                'success' => true,
                'message' => 'Email de paiement envoyé avec succès',
                'reservationId' => $reservationId,
                'emailSentTo' => $clientEmail,
                'senderEmail' => $senderEmail,
                'details' => [
                    'reference' => $reference,
                    'montant' => $montantTotal,
                    'modePaiement' => $modePaiement,
                    'datePaiement' => $datePaiement->format('d/m/Y H:i')
                ]
            ]);
            
        } catch (\Exception $e) {
            return $this->json([
                'success' => false,
                'error' => 'Erreur lors de l\'envoi de l\'email: ' . $e->getMessage()
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
    
    /**
     * Génère le contenu HTML pour l'email de confirmation de réservation
     */
    private function generateEmailHtml(
        string $nomClient,
        string $reference,
        string $dateArrivee,
        string $dateDepart,
        string $typeChambre,
        int $nombreAdultes,
        int $nombreEnfants,
        float $montantTotal
    ): string {
        return <<<HTML
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmation de réservation</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
        }
        .container {
            background-color: #ffffff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        .header {
            background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 600;
        }
        .header p {
            margin: 10px 0 0;
            opacity: 0.9;
        }
        .content {
            padding: 30px;
        }
        .greeting {
            font-size: 16px;
            margin-bottom: 25px;
            color: #555;
        }
        .details-card {
            background: #f8fafc;
            border-radius: 8px;
            padding: 25px;
            margin: 25px 0;
            border-left: 4px solid #4F46E5;
        }
        .details-card h2 {
            color: #4F46E5;
            margin-top: 0;
            margin-bottom: 20px;
            font-size: 20px;
        }
        .detail-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 12px;
            padding-bottom: 12px;
            border-bottom: 1px solid #e2e8f0;
        }
        .detail-row:last-child {
            border-bottom: none;
            margin-bottom: 0;
            padding-bottom: 0;
        }
        .detail-label {
            font-weight: 600;
            color: #64748b;
        }
        .detail-value {
            font-weight: 500;
            color: #1e293b;
            text-align: right;
        }
        .total-amount {
            text-align: center;
            margin: 30px 0;
            padding: 20px;
            background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
            border-radius: 8px;
        }
        .total-label {
            font-size: 16px;
            color: #64748b;
            margin-bottom: 5px;
        }
        .total-value {
            font-size: 32px;
            font-weight: 700;
            color: #4F46E5;
        }
        .instructions {
            background: #fefce8;
            border-radius: 8px;
            padding: 20px;
            margin: 25px 0;
            border-left: 4px solid #fbbf24;
        }
        .instructions h3 {
            color: #d97706;
            margin-top: 0;
            font-size: 18px;
        }
        .instructions ul {
            margin: 10px 0;
            padding-left: 20px;
        }
        .instructions li {
            margin-bottom: 8px;
            color: #555;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e2e8f0;
            color: #64748b;
            font-size: 14px;
        }
        .contact-info {
            margin-top: 15px;
            font-size: 14px;
        }
        .contact-info a {
            color: #4F46E5;
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎉 Réservation confirmée !</h1>
            <p>Votre séjour chez nous est confirmé</p>
        </div>
        
        <div class="content">
            <div class="greeting">
                Bonjour <strong>{$nomClient}</strong>,<br><br>
                Votre réservation a été confirmée avec succès. Voici les détails de votre séjour :
            </div>
            
            <div class="details-card">
                <h2>📋 Détails de votre réservation</h2>
                
                <div class="detail-row">
                    <span class="detail-label">Référence :</span>
                    <span class="detail-value"><strong>{$reference}</strong></span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Date d'arrivée :</span>
                    <span class="detail-value">{$dateArrivee} (à partir de 14h00)</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Date de départ :</span>
                    <span class="detail-value">{$dateDepart} (avant 12h00)</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Type de chambre :</span>
                    <span class="detail-value">{$typeChambre}</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Nombre d'adultes :</span>
                    <span class="detail-value">{$nombreAdultes}</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Nombre d'enfants :</span>
                    <span class="detail-value">{$nombreEnfants}</span>
                </div>
            </div>
            
            <div class="total-amount">
                <div class="total-label">Montant total à payer</div>
                <div class="total-value">{$montantTotal} Ar</div>
            </div>
            
            <div class="instructions">
                <h3>📝 Instructions importantes</h3>
                <ul>
                    <li>Présentez cette confirmation ou votre pièce d'identité à votre arrivée</li>
                    <li>L'heure d'arrivée est à partir de 14h00</li>
                    <li>L'heure de départ est avant 12h00</li>
                    <li>Annulation gratuite jusqu'à 24h avant l'arrivée</li>
                    <li>Pour toute modification, contactez-nous au moins 48h à l'avance</li>
                </ul>
            </div>
            
            <p>Nous avons hâte de vous accueillir et de vous faire passer un séjour agréable !</p>
            
            <p>Cordialement,<br>
            <strong>L'équipe Sariaka Service</strong></p>
        </div>
        
        <div class="footer">
            <p>Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
            <div class="contact-info">
                <p>📧 <a href="mailto:sariakaservice@gmail.com">sariakaservice@gmail.com</a></p>
            </div>
        </div>
    </div>
</body>
</html>
HTML;
    }
    
    /**
     * Génère le contenu HTML pour l'email de confirmation de paiement
     */
    private function generatePaymentEmailHtml(
        string $nomClient,
        string $reference,
        float $montantTotal,
        string $modePaiement,
        string $datePaiement
    ): string {
        return <<<HTML
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmation de paiement</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
        }
        .container {
            background-color: #ffffff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        .header {
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 600;
        }
        .header p {
            margin: 10px 0 0;
            opacity: 0.9;
        }
        .content {
            padding: 30px;
        }
        .greeting {
            font-size: 16px;
            margin-bottom: 25px;
            color: #555;
        }
        .success-icon {
            text-align: center;
            margin: 20px 0;
        }
        .success-icon svg {
            width: 80px;
            height: 80px;
            color: #10B981;
        }
        .details-card {
            background: #f0fdf4;
            border-radius: 8px;
            padding: 25px;
            margin: 25px 0;
            border-left: 4px solid #10B981;
        }
        .details-card h2 {
            color: #065f46;
            margin-top: 0;
            margin-bottom: 20px;
            font-size: 20px;
        }
        .detail-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 12px;
            padding-bottom: 12px;
            border-bottom: 1px solid #d1fae5;
        }
        .detail-row:last-child {
            border-bottom: none;
            margin-bottom: 0;
            padding-bottom: 0;
        }
        .detail-label {
            font-weight: 600;
            color: #065f46;
        }
        .detail-value {
            font-weight: 500;
            color: #064e3b;
            text-align: right;
        }
        .payment-confirmed {
            text-align: center;
            margin: 30px 0;
            padding: 20px;
            background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
            border-radius: 8px;
        }
        .confirmed-label {
            font-size: 16px;
            color: #065f46;
            margin-bottom: 5px;
        }
        .confirmed-value {
            font-size: 32px;
            font-weight: 700;
            color: #065f46;
        }
        .next-steps {
            background: #fefce8;
            border-radius: 8px;
            padding: 20px;
            margin: 25px 0;
            border-left: 4px solid #fbbf24;
        }
        .next-steps h3 {
            color: #d97706;
            margin-top: 0;
            font-size: 18px;
        }
        .next-steps ul {
            margin: 10px 0;
            padding-left: 20px;
        }
        .next-steps li {
            margin-bottom: 8px;
            color: #555;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e2e8f0;
            color: #64748b;
            font-size: 14px;
        }
        .contact-info {
            margin-top: 15px;
            font-size: 14px;
        }
        .contact-info a {
            color: #10B981;
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>✅ Paiement confirmé !</h1>
            <p>Votre paiement a été traité avec succès</p>
        </div>
        
        <div class="content">
            <div class="greeting">
                Bonjour <strong>{$nomClient}</strong>,<br><br>
                Nous vous confirmons que votre paiement a été traité avec succès.
            </div>
            
            <div class="success-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            
            <div class="details-card">
                <h2>💰 Détails du paiement</h2>
                
                <div class="detail-row">
                    <span class="detail-label">Référence réservation :</span>
                    <span class="detail-value"><strong>{$reference}</strong></span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Montant payé :</span>
                    <span class="detail-value">{$montantTotal} Ar</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Mode de paiement :</span>
                    <span class="detail-value">{$modePaiement}</span>
                </div>
                
                <div class="detail-row">
                    <span class="detail-label">Date du paiement :</span>
                    <span class="detail-value">{$datePaiement}</span>
                </div>
            </div>
            
            <div class="payment-confirmed">
                <div class="confirmed-label">Statut du paiement</div>
                <div class="confirmed-value">✅ COMPLET</div>
            </div>
            
            <div class="next-steps">
                <h3>📝 Prochaines étapes</h3>
                <ul>
                    <li>Votre réservation est maintenant entièrement confirmée</li>
                    <li>Conservez cet email comme reçu de paiement</li>
                    <li>Présentez votre pièce d'identité à l'arrivée</li>
                    <li>Vous recevrez un rappel par email 24h avant votre arrivée</li>
                </ul>
            </div>
            
            <p>Votre réservation est maintenant complète ! Nous avons hâte de vous accueillir.</p>
            
            <p>Cordialement,<br>
            <strong>L'équipe Sariaka Service</strong></p>
        </div>
        
        <div class="footer">
            <p>Cet email sert de reçu officiel de paiement.</p>
            <div class="contact-info">
                <p>📧 <a href="mailto:sariakaservice@gmail.com">sariakaservice@gmail.com</a></p>    
            </div>
        </div>
    </div>
</body>
</html>
HTML;
    }
}