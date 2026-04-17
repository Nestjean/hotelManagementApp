<?php
// src/Entity/SessionConnexion.php

namespace App\Entity;

use App\Repository\SessionConnexionRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: SessionConnexionRepository::class)]
#[ORM\Table(name: 'session_connexion')]
class SessionConnexion
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_session')]
    private ?int $id = null;

    #[ORM\Column(name: 'token_session', length: 500, unique: true)]
    private ?string $tokenSession = null;

    #[ORM\Column(name: 'date_debut', type: 'datetime')]
    private ?\DateTimeInterface $dateDebut = null;

    #[ORM\Column(name: 'date_expiration', type: 'datetime')]
    private ?\DateTimeInterface $dateExpiration = null;

    #[ORM\Column(name: 'adresse_ip', length: 45, nullable: true)]
    private ?string $adresseIp = null;

    #[ORM\ManyToOne(targetEntity: CompteUtilisateur::class, inversedBy: 'sessions')]
    #[ORM\JoinColumn(name: 'id_compte', referencedColumnName: 'id_compte', nullable: false)]
    private ?CompteUtilisateur $compte = null;

    public function __construct()
    {
        $this->dateDebut = new \DateTime();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getTokenSession(): ?string
    {
        return $this->tokenSession;
    }

    public function setTokenSession(string $tokenSession): self
    {
        $this->tokenSession = $tokenSession;
        return $this;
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

    public function getDateExpiration(): ?\DateTimeInterface
    {
        return $this->dateExpiration;
    }

    public function setDateExpiration(\DateTimeInterface $dateExpiration): self
    {
        $this->dateExpiration = $dateExpiration;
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
    public function estExpiree(): bool
    {
        return new \DateTime() > $this->dateExpiration;
    }

    public function getDuree(): \DateInterval
    {
        return $this->dateDebut->diff(new \DateTime());
    }
}