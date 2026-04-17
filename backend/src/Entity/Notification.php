<?php
// src/Entity/Notification.php

namespace App\Entity;

use App\Repository\NotificationRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: NotificationRepository::class)]
#[ORM\Table(name: 'notification')]
class Notification
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_notification')]
    private ?int $id = null;

    #[ORM\Column(type: 'text')]
    private ?string $message = null;

    #[ORM\Column(name: 'date_notification', type: 'datetime')]
    private ?\DateTimeInterface $dateNotification = null;

    #[ORM\Column(length: 50, nullable: true)]
    private ?string $type = null;

    #[ORM\Column(length: 20)]
    private ?string $statut = 'non_lue';

    #[ORM\ManyToOne(targetEntity: Client::class, inversedBy: 'notifications')]
    #[ORM\JoinColumn(name: 'id_client', referencedColumnName: 'id_client', nullable: true)]
    private ?Client $client = null;

    #[ORM\ManyToOne(targetEntity: Employe::class, inversedBy: 'notifications')]
    #[ORM\JoinColumn(name: 'id_employe', referencedColumnName: 'id_employe', nullable: true)]
    private ?Employe $employe = null;

    public function __construct()
    {
        $this->dateNotification = new \DateTime();
    }

    public function getId(): ?int
    {
        return $this->id;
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

    public function getDateNotification(): ?\DateTimeInterface
    {
        return $this->dateNotification;
    }

    public function setDateNotification(\DateTimeInterface $dateNotification): self
    {
        $this->dateNotification = $dateNotification;
        return $this;
    }

    public function getType(): ?string
    {
        return $this->type;
    }

    public function setType(?string $type): self
    {
        $this->type = $type;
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

    public function getEmploye(): ?Employe
    {
        return $this->employe;
    }

    public function setEmploye(?Employe $employe): self
    {
        $this->employe = $employe;
        return $this;
    }

    // Méthodes utilitaires 
    public function estNonLue(): bool
    {
        return $this->statut === 'non_lue';
    }

    public function estLue(): bool
    {
        return $this->statut === 'lue';
    }

    public function marquerCommeLue(): self
    {
        $this->statut = 'lue';
        return $this;
    }

    public function getDestinataire(): string
    {
        if ($this->client) {
            return 'Client: ' . $this->client->getNomComplet();
        } elseif ($this->employe) {
            return 'Employé: ' . $this->employe->getNomComplet();
        }
        return 'Inconnu';
    }
}