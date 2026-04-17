<?php
// src/Entity/Tarif.php

namespace App\Entity;

use App\Repository\TarifRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: TarifRepository::class)]
#[ORM\Table(name: 'tarif')]
#[ORM\UniqueConstraint(name: 'UNIQ_CHAMBRE_SAISON', columns: ['id_chambre', 'id_saison'])]
class Tarif
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_tarif')]
    private ?int $id = null;

    #[ORM\Column(type: 'decimal', precision: 10, scale: 2)]
    private ?string $prix = null;

    #[ORM\ManyToOne(targetEntity: Chambre::class, inversedBy: 'tarifs')]
    #[ORM\JoinColumn(name: 'id_chambre', referencedColumnName: 'id_chambre', nullable: false)]
    private ?Chambre $chambre = null;

    #[ORM\ManyToOne(targetEntity: Saison::class, inversedBy: 'tarifs')]
    #[ORM\JoinColumn(name: 'id_saison', referencedColumnName: 'id_saison', nullable: false)]
    private ?Saison $saison = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getPrix(): ?string
    {
        return $this->prix;
    }

    public function setPrix(string $prix): self
    {
        $this->prix = $prix;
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

    public function getSaison(): ?Saison
    {
        return $this->saison;
    }

    public function setSaison(?Saison $saison): self
    {
        $this->saison = $saison;
        return $this;
    }

    // Méthode utilitaire pour calculer le prix avec coefficient
    public function getPrixAvecCoefficient(): string
    {
        $prixBase = (float) $this->chambre->getPrixBase();
        $coefficient = (float) $this->saison->getCoefficientPrix();
        return (string) ($prixBase * $coefficient);
    }
}