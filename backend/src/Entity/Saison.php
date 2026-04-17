<?php
// src/Entity/Saison.php

namespace App\Entity;

use App\Repository\SaisonRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: SaisonRepository::class)]
#[ORM\Table(name: 'saison')]
class Saison
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_saison')]
    private ?int $id = null;

    #[ORM\Column(length: 50)]
    private ?string $nom = null;

    #[ORM\Column(name: 'date_debut', type: 'date')]
    private ?\DateTimeInterface $dateDebut = null;

    #[ORM\Column(name: 'date_fin', type: 'date')]
    private ?\DateTimeInterface $dateFin = null;

    #[ORM\Column(name: 'coefficient_prix', type: 'decimal', precision: 3, scale: 2)]
    private ?string $coefficientPrix = null;

    #[ORM\OneToMany(mappedBy: 'saison', targetEntity: Tarif::class)]
    private Collection $tarifs;

    public function __construct()
    {
        $this->tarifs = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getNom(): ?string
    {
        return $this->nom;
    }

    public function setNom(string $nom): self
    {
        $this->nom = $nom;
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

    public function getDateFin(): ?\DateTimeInterface
    {
        return $this->dateFin;
    }

    public function setDateFin(\DateTimeInterface $dateFin): self
    {
        $this->dateFin = $dateFin;
        return $this;
    }

    public function getCoefficientPrix(): ?string
    {
        return $this->coefficientPrix;
    }

    public function setCoefficientPrix(string $coefficientPrix): self
    {
        $this->coefficientPrix = $coefficientPrix;
        return $this;
    }

    /**
     * @return Collection<int, Tarif>
     */
    public function getTarifs(): Collection
    {
        return $this->tarifs;
    }

    public function addTarif(Tarif $tarif): self
    {
        if (!$this->tarifs->contains($tarif)) {
            $this->tarifs->add($tarif);
            $tarif->setSaison($this);
        }
        return $this;
    }

    public function removeTarif(Tarif $tarif): self
    {
        if ($this->tarifs->removeElement($tarif)) {
            // set the owning side to null (unless already changed)
            if ($tarif->getSaison() === $this) {
                $tarif->setSaison(null);
            }
        }
        return $this;
    }

    // Méthode utilitaire pour vérifier si une date est dans la saison
    public function contientDate(\DateTimeInterface $date): bool
    {
        return $date >= $this->dateDebut && $date <= $this->dateFin;
    }
}