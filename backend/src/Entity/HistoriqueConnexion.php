<?php
// src/Entity/HistoriqueConnexion.php

namespace App\Entity;

use App\Repository\HistoriqueConnexionRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: HistoriqueConnexionRepository::class)]
#[ORM\Table(name: 'historique_connexion')]
class HistoriqueConnexion
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_connexion')]
    private ?int $id = null;

    #[ORM\Column(name: 'date_connexion', type: 'datetime')]
    private ?\DateTimeInterface $dateConnexion = null;

    #[ORM\Column(name: 'adresse_ip', length: 45, nullable: true)]
    private ?string $adresseIp = null;

    #[ORM\Column(name: 'user_agent', type: 'text', nullable: true)]
    private ?string $userAgent = null;

    #[ORM\Column]
    private ?bool $reussite = null;

    #[ORM\ManyToOne(targetEntity: CompteUtilisateur::class, inversedBy: 'historiqueConnexions')]
    #[ORM\JoinColumn(name: 'id_compte', referencedColumnName: 'id_compte', nullable: false)]
    private ?CompteUtilisateur $compte = null;

    public function __construct()
    {
        $this->dateConnexion = new \DateTime();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getDateConnexion(): ?\DateTimeInterface
    {
        return $this->dateConnexion;
    }

    public function setDateConnexion(\DateTimeInterface $dateConnexion): self
    {
        $this->dateConnexion = $dateConnexion;
        return $this;
    }

    public function getAdresseIp(): ?string
    {
        return $this->adresseIp;
    }

    public function setAdresseIp(?string $adresseIp): self
    {
        $this->adresseIp = $adresseIp;
        return $this;
    }

    public function getUserAgent(): ?string
    {
        return $this->userAgent;
    }

    public function setUserAgent(?string $userAgent): self
    {
        $this->userAgent = $userAgent;
        return $this;
    }

    public function isReussite(): ?bool
    {
        return $this->reussite;
    }

    public function setReussite(bool $reussite): self
    {
        $this->reussite = $reussite;
        return $this;
    }

    public function getCompte(): ?CompteUtilisateur
    {
        return $this->compte;
    }

    public function setCompte(?CompteUtilisateur $compte): self
    {
        $this->compte = $compte;
        return $this;
    }

    // Méthodes utilitaires
    public function getStatut(): string
    {
        return $this->reussite ? 'Réussie' : 'Échouée';
    }

    public function getStatutCouleur(): string
    {
        return $this->reussite ? 'success' : 'danger';
    }
}