<?php
// src/Entity/Employe.php

namespace App\Entity;

use App\Repository\EmployeRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: EmployeRepository::class)]
#[ORM\Table(name: 'employe')]
class Employe
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_employe')]
    private ?int $id = null;

    #[ORM\Column(length: 50)]
    private ?string $nom = null;

    #[ORM\Column(length: 50)]
    private ?string $prenom = null;

    #[ORM\Column(length: 50)]
    private ?string $role = null;

    #[ORM\Column(name: 'date_embauche', type: 'date')]
    private ?\DateTimeInterface $dateEmbauche = null;

    #[ORM\OneToOne(targetEntity: CompteUtilisateur::class, inversedBy: 'employe')]
    #[ORM\JoinColumn(name: 'id_compte', referencedColumnName: 'id_compte', nullable: false)]
    private ?CompteUtilisateur $compte = null;

    #[ORM\ManyToOne(targetEntity: Hotel::class, inversedBy: 'employes')]
    #[ORM\JoinColumn(name: 'id_hotel', referencedColumnName: 'id_hotel', nullable: false)]
    private ?Hotel $hotel = null;

    #[ORM\OneToMany(mappedBy: 'employe', targetEntity: Notification::class)]
    private Collection $notifications;

    public function __construct()
    {
        $this->dateEmbauche = new \DateTime();
        $this->notifications = new ArrayCollection();
    }

    // Getters et setters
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

    public function getPrenom(): ?string
    {
        return $this->prenom;
    }

    public function setPrenom(string $prenom): self
    {
        $this->prenom = $prenom;
        return $this;
    }

    public function getRole(): ?string
    {
        return $this->role;
    }

    public function setRole(string $role): self
    {
        $this->role = $role;
        return $this;
    }

    public function getDateEmbauche(): ?\DateTimeInterface
    {
        return $this->dateEmbauche;
    }

    public function setDateEmbauche(\DateTimeInterface $dateEmbauche): self
    {
        $this->dateEmbauche = $dateEmbauche;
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

    public function getHotel(): ?Hotel
    {
        return $this->hotel;
    }

    public function setHotel(?Hotel $hotel): self
    {
        $this->hotel = $hotel;
        return $this;
    }

    /**
     * @return Collection<int, Notification>
     */
    public function getNotifications(): Collection
    {
        return $this->notifications;
    }

    public function addNotification(Notification $notification): self
    {
        if (!$this->notifications->contains($notification)) {
            $this->notifications->add($notification);
            $notification->setEmploye($this);
        }
        return $this;
    }

    public function removeNotification(Notification $notification): self
    {
        if ($this->notifications->removeElement($notification)) {
            // set the owning side to null (unless already changed)
            if ($notification->getEmploye() === $this) {
                $notification->setEmploye(null);
            }
        }
        return $this;
    }

    // Méthode utilitaire pour obtenir le nom complet
    public function getNomComplet(): string
    {
        return $this->prenom . ' ' . $this->nom;
    }
}