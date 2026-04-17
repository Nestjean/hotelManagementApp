<?php
// src/Entity/Reservation.php

namespace App\Entity;

use App\Repository\ReservationRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: ReservationRepository::class)]
#[ORM\Table(name: 'reservation')]
#[ORM\HasLifecycleCallbacks]
class Reservation
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_reservation')] 
    private ?int $id = null;

    #[ORM\Column(name: 'date_debut', type: 'date')]
    private ?\DateTimeInterface $dateDebut = null;

    #[ORM\Column(name: 'date_fin', type: 'date')]
    private ?\DateTimeInterface $dateFin = null;

    #[ORM\Column(length: 20)]
    private ?string $statut = 'en_attente';

    #[ORM\Column(name: 'montant_total', type: 'decimal', precision: 10, scale: 2)]
    private ?string $montantTotal = null;

    #[ORM\Column(name: 'date_creation', type: 'datetime')]
    private ?\DateTimeInterface $dateCreation = null;

    #[ORM\Column(name: 'nombre_adultes')]
    private ?int $nombreAdultes = 1;

    #[ORM\Column(name: 'nombre_enfants')]
    private ?int $nombreEnfants = 0;

    #[ORM\Column(name: 'date_annulation', type: 'datetime', nullable: true)]
    private ?\DateTimeInterface $dateAnnulation = null;

    #[ORM\Column(name: 'raison_annulation', type: Types::TEXT, nullable: true)]
    private ?string $raisonAnnulation = null;

    #[ORM\ManyToOne(targetEntity: Client::class, inversedBy: 'reservations')]
    #[ORM\JoinColumn(name: 'id_client', referencedColumnName: 'id_client', nullable: false)]
    private ?Client $client = null;

    #[ORM\ManyToOne(targetEntity: Chambre::class, inversedBy: 'reservations')]
    #[ORM\JoinColumn(name: 'id_chambre', referencedColumnName: 'id_chambre', nullable: false)]
    private ?Chambre $chambre = null;

    #[ORM\OneToOne(mappedBy: 'reservation', targetEntity: Paiement::class, cascade: ['persist', 'remove'])]
    private ?Paiement $paiement = null;

    public function __construct()
    {
        $this->dateCreation = new \DateTime();
    }

    #[ORM\PrePersist]
    public function setDateCreationValue(): void
    {
        $this->dateCreation = new \DateTime();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getDateDebut(): ?\DateTimeInterface
    {
        return $this->dateDebut;
    }

    public function setDateDebut(\DateTimeInterface $dateDebut): self
    {
        $this->dateDebut = $dateDebut;
        return $this;
    }

    public function getDateFin(): ?\DateTimeInterface
    {
        return $this->dateFin;
    }

    public function setDateFin(\DateTimeInterface $dateFin): self
    {
        $this->dateFin = $dateFin;
        return $this;
    }

    public function getStatut(): ?string
    {
        return $this->statut;
    }

    public function setStatut(string $statut): self
    {
        $this->statut = $statut;
        return $this;
    }

    public function getMontantTotal(): ?string
    {
        return $this->montantTotal;
    }

    public function setMontantTotal(string $montantTotal): self
    {
        $this->montantTotal = $montantTotal;
        return $this;
    }

    public function getDateCreation(): ?\DateTimeInterface
    {
        return $this->dateCreation;
    }

    public function setDateCreation(\DateTimeInterface $dateCreation): self
    {
        $this->dateCreation = $dateCreation;
        return $this;
    }

    public function getNombreAdultes(): ?int
    {
        return $this->nombreAdultes;
    }

    public function setNombreAdultes(int $nombreAdultes): self
    {
        $this->nombreAdultes = $nombreAdultes;
        return $this;
    }

    public function getNombreEnfants(): ?int
    {
        return $this->nombreEnfants;
    }

    public function setNombreEnfants(int $nombreEnfants): self
    {
        $this->nombreEnfants = $nombreEnfants;
        return $this;
    }

    public function getDateAnnulation(): ?\DateTimeInterface
    {
        return $this->dateAnnulation;
    }

    public function setDateAnnulation(?\DateTimeInterface $dateAnnulation): self
    {
        $this->dateAnnulation = $dateAnnulation;
        return $this;
    }

    public function getRaisonAnnulation(): ?string
    {
        return $this->raisonAnnulation;
    }

    public function setRaisonAnnulation(?string $raisonAnnulation): self
    {
        $this->raisonAnnulation = $raisonAnnulation;
        return $this;
    }

    public function getClient(): ?Client
    {
        return $this->client;
    }

    public function setClient(?Client $client): self
    {
        $this->client = $client;
        return $this;
    }

    public function getChambre(): ?Chambre
    {
        return $this->chambre;
    }

    public function setChambre(?Chambre $chambre): self
    {
        $this->chambre = $chambre;
        return $this;
    }

    public function getPaiement(): ?Paiement
    {
        return $this->paiement;
    }

    public function setPaiement(Paiement $paiement): self
    {
        // set the owning side of the relation if necessary
        if ($paiement->getReservation() !== $this) {
            $paiement->setReservation($this);
        }

        $this->paiement = $paiement;
        return $this;
    }

    // Méthode pour vérifier si la réservation est annulée
    public function estAnnulee(): bool
    {
        return $this->statut === 'annulee';
    }

    // Méthode pour annuler la réservation
    public function annuler(string $raison = 'Annulation par le client'): self
    {
        $this->setStatut('annulee');
        $this->setDateAnnulation(new \DateTime());
        $this->setRaisonAnnulation($raison);
        
        return $this;
    }

    // Méthodes utilitaires
    public function getNuitees(): int
    {
        if (!$this->dateDebut || !$this->dateFin) {
            return 0;
        }
        $interval = $this->dateDebut->diff($this->dateFin);
        return (int) $interval->format('%a');
    }

    public function getNombrePersonnes(): int
    {
        return $this->nombreAdultes + $this->nombreEnfants;
    }

    public function estEnCours(): bool
    {
        $today = new \DateTime();
        return $today >= $this->dateDebut && $today <= $this->dateFin;
    }

    public function estPassee(): bool
    {
        $today = new \DateTime();
        return $today > $this->dateFin;
    }

    public function estFuture(): bool
    {
        $today = new \DateTime();
        return $today < $this->dateDebut;
    }

    public function getReservationSummary(): array
    {
        return [
            'id' => $this->id,
            'dates' => [
                'arrivee' => $this->dateDebut ? $this->dateDebut->format('Y-m-d') : null,
                'depart' => $this->dateFin ? $this->dateFin->format('Y-m-d') : null,
                'nuits' => $this->getNuitees()
            ],
            'details' => [
                'adultes' => $this->nombreAdultes,
                'enfants' => $this->nombreEnfants,
                'montantTotal' => $this->montantTotal,
                'statut' => $this->statut
            ],
            'chambre' => $this->chambre ? [
                'id' => $this->chambre->getId(),
                'numero' => $this->chambre->getNumero(),
                'type' => $this->chambre->getTypeChambre()
            ] : null,
            'client' => $this->client ? [
                'id' => $this->client->getId(),
                'nomComplet' => $this->client->getNomComplet()
            ] : null
        ];
    }
}