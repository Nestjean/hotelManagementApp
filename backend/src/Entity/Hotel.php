<?php
// src/Entity/Hotel.php

namespace App\Entity;

use App\Repository\HotelRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: HotelRepository::class)]
#[ORM\Table(name: 'hotel')]
class Hotel
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_hotel', type: 'integer')]
    private ?int $id = null;

    #[ORM\Column(name: 'nom', type: 'string', length: 100)]
    private ?string $nom = null;

    #[ORM\Column(name: 'adresse', type: 'text')]
    private ?string $adresse = null;

    #[ORM\Column(name: 'ville', type: 'string', length: 50)]
    private ?string $ville = null;

    #[ORM\Column(name: 'pays', type: 'string', length: 50)]
    private ?string $pays = null;

    #[ORM\Column(name: 'telephone', type: 'string', length: 20, nullable: true)]
    private ?string $telephone = null;

    #[ORM\Column(name: 'email', type: 'string', length: 255, nullable: true)]
    private ?string $email = null;

    #[ORM\Column(name: 'description', type: 'text', nullable: true)]
    private ?string $description = null;

    // noteMoyenne stockée en decimal (Doctrine renvoie string pour decimal)
    #[ORM\Column(name: 'note_moyenne', type: 'decimal', precision: 3, scale: 2, nullable: true)]
    private ?string $noteMoyenne = null;

    #[ORM\Column(name: 'etoiles', type: 'integer', nullable: true)]
    private ?int $etoiles = null;

    #[ORM\Column(name: 'date_creation', type: 'datetime')]
    private ?\DateTimeInterface $dateCreation = null;

    #[ORM\OneToMany(mappedBy: 'hotel', targetEntity: Chambre::class, cascade: ['persist','remove'], orphanRemoval: false)]
    private Collection $chambres;

    #[ORM\OneToMany(mappedBy: 'hotel', targetEntity: Employe::class, cascade: ['persist','remove'], orphanRemoval: false)]
    private Collection $employes;

    #[ORM\OneToMany(mappedBy: 'hotel', targetEntity: Avis::class, cascade: ['persist','remove'], orphanRemoval: false)]
    private Collection $avis;

    #[ORM\OneToMany(mappedBy: 'hotel', targetEntity: Contact::class, cascade: ['persist','remove'], orphanRemoval: false)]
    private Collection $contacts;

    public function __construct()
    {
        $this->chambres = new ArrayCollection();
        $this->employes = new ArrayCollection();
        $this->avis = new ArrayCollection();
        $this->contacts = new ArrayCollection();
        $this->dateCreation = new \DateTime(); // date de création initiale
        $this->etoiles = 3; // valeur par défaut si tu veux
        $this->noteMoyenne = '0.00';
    }

    // --- Getters / Setters ---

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

    public function getAdresse(): ?string
    {
        return $this->adresse;
    }

    public function setAdresse(string $adresse): self
    {
        $this->adresse = $adresse;
        return $this;
    }

    public function getVille(): ?string
    {
        return $this->ville;
    }

    public function setVille(string $ville): self
    {
        $this->ville = $ville;
        return $this;
    }

    public function getPays(): ?string
    {
        return $this->pays;
    }

    public function setPays(string $pays): self
    {
        $this->pays = $pays;
        return $this;
    }

    public function getTelephone(): ?string
    {
        return $this->telephone;
    }

    public function setTelephone(?string $telephone): self
    {
        $this->telephone = $telephone;
        return $this;
    }

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(?string $email): self
    {
        $this->email = $email;
        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): self
    {
        $this->description = $description;
        return $this;
    }

    public function getNoteMoyenne(): ?string
    {
        return $this->noteMoyenne;
    }

    public function setNoteMoyenne(?string $noteMoyenne): self
    {
        $this->noteMoyenne = $noteMoyenne;
        return $this;
    }

    public function getEtoiles(): ?int
    {
        return $this->etoiles;
    }

    public function setEtoiles(?int $etoiles): self
    {
        $this->etoiles = $etoiles;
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

    /**
     * @return Collection<int, Chambre>
     */
    public function getChambres(): Collection
    {
        return $this->chambres;
    }

    public function addChambre(Chambre $chambre): self
    {
        if (!$this->chambres->contains($chambre)) {
            $this->chambres->add($chambre);
            $chambre->setHotel($this);
        }
        return $this;
    }

    public function removeChambre(Chambre $chambre): self
    {
        if ($this->chambres->removeElement($chambre)) {
            if ($chambre->getHotel() === $this) {
                $chambre->setHotel(null);
            }
        }
        return $this;
    }

    /**
     * @return Collection<int, Employe>
     */
    public function getEmployes(): Collection
    {
        return $this->employes;
    }

    public function addEmploye(Employe $employe): self
    {
        if (!$this->employes->contains($employe)) {
            $this->employes->add($employe);
            $employe->setHotel($this);
        }
        return $this;
    }

    public function removeEmploye(Employe $employe): self
    {
        if ($this->employes->removeElement($employe)) {
            if ($employe->getHotel() === $this) {
                $employe->setHotel(null);
            }
        }
        return $this;
    }

    /**
     * @return Collection<int, Avis>
     */
    public function getAvis(): Collection
    {
        return $this->avis;
    }

    public function addAvi(Avis $avi): self
    {
        if (!$this->avis->contains($avi)) {
            $this->avis->add($avi);
            $avi->setHotel($this);
        }
        return $this;
    }

    public function removeAvi(Avis $avi): self
    {
        if ($this->avis->removeElement($avi)) {
            if ($avi->getHotel() === $this) {
                $avi->setHotel(null);
            }
        }
        return $this;
    }

    /**
     * @return Collection<int, Contact>
     */
    public function getContacts(): Collection
    {
        return $this->contacts;
    }

    public function addContact(Contact $contact): self
    {
        if (!$this->contacts->contains($contact)) {
            $this->contacts->add($contact);
            $contact->setHotel($this);
        }
        return $this;
    }

    public function removeContact(Contact $contact): self
    {
        if ($this->contacts->removeElement($contact)) {
            if ($contact->getHotel() === $this) {
                $contact->setHotel(null);
            }
        }
        return $this;
    }
}
