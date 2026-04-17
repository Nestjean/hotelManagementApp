<?php
// src/Entity/Contact.php

namespace App\Entity;

use App\Repository\ContactRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: ContactRepository::class)]
#[ORM\Table(name: 'contact')]
class Contact
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_contact')]
    private ?int $id = null;

    #[ORM\Column(length: 200)]
    private ?string $sujet = null;

    #[ORM\Column(type: 'text')]
    private ?string $message = null;

    #[ORM\Column(name: 'date_contact', type: 'datetime')]
    private ?\DateTimeInterface $dateContact = null;

    #[ORM\Column(name: 'type_contact', length: 50, nullable: true)]
    private ?string $typeContact = null;

    #[ORM\Column(length: 20)]
    private ?string $statut = 'nouveau';

    #[ORM\ManyToOne(targetEntity: Client::class, inversedBy: 'contacts')]
    #[ORM\JoinColumn(name: 'id_client', referencedColumnName: 'id_client', nullable: false)]
    private ?Client $client = null;

    #[ORM\ManyToOne(targetEntity: Hotel::class, inversedBy: 'contacts')]
    #[ORM\JoinColumn(name: 'id_hotel', referencedColumnName: 'id_hotel', nullable: false)]
    private ?Hotel $hotel = null;

    #[ORM\Column(name: 'is_read', type: 'boolean', options: ['default' => false])]
    private bool $isRead = false;

    public function __construct()
    {
        $this->dateContact = new \DateTime();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getSujet(): ?string
    {
        return $this->sujet;
    }

    public function setSujet(string $sujet): self
    {
        $this->sujet = $sujet;
        return $this;
    }

    public function getMessage(): ?string
    {
        return $this->message;
    }

    public function setMessage(string $message): self
    {
        $this->message = $message;
        return $this;
    }

    public function getDateContact(): ?\DateTimeInterface
    {
        return $this->dateContact;
    }

    public function setDateContact(\DateTimeInterface $dateContact): self
    {
        $this->dateContact = $dateContact;
        return $this;
    }

    public function getTypeContact(): ?string
    {
        return $this->typeContact;
    }

    public function setTypeContact(?string $typeContact): self
    {
        $this->typeContact = $typeContact;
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

    public function isIsRead(): bool
    {
        return $this->isRead;
    }

    public function setIsRead(bool $isRead): self
    {
        $this->isRead = $isRead;
        return $this;
    }

    // Méthodes utilitaires
    public function estNouveau(): bool
    {
        return $this->statut === 'nouveau';
    }

    public function estEnCours(): bool
    {
        return $this->statut === 'en_cours';
    }

    public function estTraite(): bool
    {
        return $this->statut === 'traite';
    }
}