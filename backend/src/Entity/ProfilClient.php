<?php
// src/Entity/ProfilClient.php

namespace App\Entity;

use App\Repository\ProfilClientRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: ProfilClientRepository::class)]
#[ORM\Table(name: 'profil_client')]
class ProfilClient
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_profil')]
    private ?int $id = null;

    #[ORM\Column(type: 'json', nullable: true)]
    private ?array $preferences = null;

    #[ORM\Column(name: 'niveau_fidelite', length: 20)]
    private ?string $niveauFidelite = 'standard';

    #[ORM\Column(name: 'points_cumules')]
    private ?int $pointsCumules = 0;

    #[ORM\Column(name: 'newsletter_autorisee')]
    private ?bool $newsletterAutorisee = true;

    #[ORM\OneToOne(targetEntity: Client::class, inversedBy: 'profil')]
    #[ORM\JoinColumn(name: 'id_client', referencedColumnName: 'id_client', nullable: false)]
    private ?Client $client = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getPreferences(): ?array
    {
        return $this->preferences;
    }

    public function setPreferences(?array $preferences): self
    {
        $this->preferences = $preferences;
        return $this;
    }

    public function getNiveauFidelite(): ?string
    {
        return $this->niveauFidelite;
    }

    public function setNiveauFidelite(string $niveauFidelite): self
    {
        $this->niveauFidelite = $niveauFidelite;
        return $this;
    }

    public function getPointsCumules(): ?int
    {
        return $this->pointsCumules;
    }

    public function setPointsCumules(int $pointsCumules): self
    {
        $this->pointsCumules = $pointsCumules;
        return $this;
    }

    public function isNewsletterAutorisee(): ?bool
    {
        return $this->newsletterAutorisee;
    }

    public function setNewsletterAutorisee(bool $newsletterAutorisee): self
    {
        $this->newsletterAutorisee = $newsletterAutorisee;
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

    // Méthodes utilitaires pour gérer les préférences
    public function addPreference(string $key, $value): self
    {
        if ($this->preferences === null) {
            $this->preferences = [];
        }
        $this->preferences[$key] = $value;
        return $this;
    }

    public function getPreference(string $key)
    {
        return $this->preferences[$key] ?? null;
    }

    public function removePreference(string $key): self
    {
        if (isset($this->preferences[$key])) {
            unset($this->preferences[$key]);
        }
        return $this;
    }
}