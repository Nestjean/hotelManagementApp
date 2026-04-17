<?php
// src/Entity/Avis.php

namespace App\Entity;

use App\Repository\AvisRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: AvisRepository::class)]
#[ORM\Table(name: 'avis')]
class Avis
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_avis')]
    private ?int $id = null;

    #[ORM\Column]
    private ?int $note = null;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $commentaire = null;

    #[ORM\Column(name: 'date_avis', type: 'datetime')]
    private ?\DateTimeInterface $dateAvis = null;

    #[ORM\Column(name: 'statut_moderation', length: 20)]
    private ?string $statutModeration = 'en_attente';

    #[ORM\ManyToOne(targetEntity: Client::class, inversedBy: 'avis')]
    #[ORM\JoinColumn(name: 'id_client', referencedColumnName: 'id_client', nullable: false)]
    private ?Client $client = null;

    #[ORM\ManyToOne(targetEntity: Hotel::class, inversedBy: 'avis')]
    #[ORM\JoinColumn(name: 'id_hotel', referencedColumnName: 'id_hotel', nullable: false)]
    private ?Hotel $hotel = null;

    public function __construct()
    {
        $this->dateAvis = new \DateTime();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getNote(): ?int
    {
        return $this->note;
    }

    public function setNote(int $note): self
    {
        $this->note = $note;
        return $this;
    }

    public function getCommentaire(): ?string
    {
        return $this->commentaire;
    }

    public function setCommentaire(?string $commentaire): self
    {
        $this->commentaire = $commentaire;
        return $this;
    }

    public function getDateAvis(): ?\DateTimeInterface
    {
        return $this->dateAvis;
    }

    public function setDateAvis(\DateTimeInterface $dateAvis): self
    {
        $this->dateAvis = $dateAvis;
        return $this;
    }

    public function getStatutModeration(): ?string
    {
        return $this->statutModeration;
    }

    public function setStatutModeration(string $statutModeration): self
    {
        $this->statutModeration = $statutModeration;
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

    public function getHotel(): ?Hotel
    {
        return $this->hotel;
    }

    public function setHotel(?Hotel $hotel): self
    {
        $this->hotel = $hotel;
        return $this;
    }

    // Méthodes utilitaires
    public function estApprouve(): bool
    {
        return $this->statutModeration === 'approuve';
    }

    public function estEnAttente(): bool
    {
        return $this->statutModeration === 'en_attente';
    }

    public function estRejete(): bool
    {
        return $this->statutModeration === 'rejete';
    }

    public function getNoteEtoiles(): string
    {
        return str_repeat('★', $this->note) . str_repeat('☆', 5 - $this->note);
    }
}