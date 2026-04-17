<?php
// src/Entity/CompteUtilisateur.php

namespace App\Entity;

use App\Repository\CompteUtilisateurRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Entité représentant un compte utilisateur dans le système
 * Implémente les interfaces de sécurité Symfony pour l'authentification
 * Gère les comptes des administrateurs, employés et clients
 */
#[ORM\Entity(repositoryClass: CompteUtilisateurRepository::class)]
#[ORM\Table(name: 'compte_utilisateur')]
class CompteUtilisateur implements UserInterface, PasswordAuthenticatedUserInterface
{
    /**
     * Identifiant unique du compte utilisateur
     * Clé primaire auto-générée
     */
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(name: 'id_compte')]
    private ?int $id = null;

    /**
     * Adresse email de l'utilisateur
     * Doit être unique dans le système
     */
    #[ORM\Column(length: 255, unique: true)]
    #[Assert\NotBlank]
    #[Assert\Email]
    private ?string $email = null;

    /**
     * Mot de passe hashé de l'utilisateur
     * Ne stocke jamais le mot de passe en clair
     */
    #[ORM\Column(name: 'mot_de_passe_hash', length: 255)]
    #[Assert\NotBlank]
    private ?string $password = null;

    /**
     * Type d'utilisateur (admin, employe, client)
     * Détermine les permissions et l'accès
     */
    #[ORM\Column(name: 'type_utilisateur', length: 20)]
    #[Assert\NotBlank]
    #[Assert\Choice(['admin', 'employe', 'client'])]
    private ?string $typeUtilisateur = null;

    /**
     * Nom de l'utilisateur
     */
    #[ORM\Column(length: 100)]
    #[Assert\NotBlank]
    #[Assert\Length(min: 2, max: 100)]
    private ?string $nom = null;

    /**
     * Prénom de l'utilisateur
     */
    #[ORM\Column(length: 100)]
    #[Assert\NotBlank]
    #[Assert\Length(min: 2, max: 100)]
    private ?string $prenom = null;

    /**
     * Date de création du compte
     * Initialisée automatiquement à la création
     */
    #[ORM\Column(name: 'date_creation', type: 'datetime')]
    private ?\DateTimeInterface $dateCreation = null;

    /**
     * Statut du compte (actif, inactif, suspendu)
     * Permet de désactiver un compte sans le supprimer
     */
    #[ORM\Column(name: 'statut_compte', length: 20)]
    #[Assert\Choice(['actif', 'inactif', 'suspendu'])]
    private ?string $statutCompte = 'actif';

    /**
     * Date et heure de la dernière connexion
     * Mise à jour à chaque connexion réussie
     */
    #[ORM\Column(name: 'derniere_connexion', type: 'datetime', nullable: true)]
    private ?\DateTimeInterface $derniereConnexion = null;

    /**
     * Relation One-To-One avec l'entité Client
     * Un compte peut être associé à un client
     */
    #[ORM\OneToOne(mappedBy: 'compte', cascade: ['persist', 'remove'])]
    private ?Client $client = null;

    /**
     * Relation One-To-One avec l'entité Employe
     * Un compte peut être associé à un employé
     */
    #[ORM\OneToOne(mappedBy: 'compte', cascade: ['persist', 'remove'])]
    private ?Employe $employe = null;

    /**
     * Collection des sessions de connexion de l'utilisateur
     * Historique des sessions actives
     */
    #[ORM\OneToMany(mappedBy: 'compte', targetEntity: SessionConnexion::class)]
    private Collection $sessions;

    /**
     * Collection de l'historique des connexions
     * Journal des tentatives de connexion
     */
    #[ORM\OneToMany(mappedBy: 'compte', targetEntity: HistoriqueConnexion::class)]
    private Collection $historiqueConnexions;

    /**
     * Constructeur initialisant les dates et collections
     * Appelé automatiquement à la création d'une instance
     */
    public function __construct()
    {
        $this->dateCreation = new \DateTime();
        $this->sessions = new ArrayCollection();
        $this->historiqueConnexions = new ArrayCollection();
    }

    // ==================== GETTERS ET SETTERS ====================

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(string $email): self
    {
        $this->email = $email;
        return $this;
    }

    public function getPassword(): ?string
    {
        return $this->password;
    }

    public function setPassword(string $password): self
    {
        $this->password = $password;
        return $this;
    }

    public function getTypeUtilisateur(): ?string
    {
        return $this->typeUtilisateur;
    }

    public function setTypeUtilisateur(string $typeUtilisateur): self
    {
        $this->typeUtilisateur = $typeUtilisateur;
        return $this;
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

    public function getDateCreation(): ?\DateTimeInterface
    {
        return $this->dateCreation;
    }

    public function setDateCreation(\DateTimeInterface $dateCreation): self
    {
        $this->dateCreation = $dateCreation;
        return $this;
    }

    public function getStatutCompte(): ?string
    {
        return $this->statutCompte;
    }

    public function setStatutCompte(string $statutCompte): self
    {
        $this->statutCompte = $statutCompte;
        return $this;
    }

    public function getDerniereConnexion(): ?\DateTimeInterface
    {
        return $this->derniereConnexion;
    }

    public function setDerniereConnexion(?\DateTimeInterface $derniereConnexion): self
    {
        $this->derniereConnexion = $derniereConnexion;
        return $this;
    }

    // ==================== RELATIONS AVEC CLIENT ET EMPLOYE ====================

    public function getClient(): ?Client
    {
        return $this->client;
    }

    public function setClient(?Client $client): self
    {
        if ($client === null && $this->client !== null) {
            $this->client->setCompte(null);
        }

        if ($client !== null && $client->getCompte() !== $this) {
            $client->setCompte($this);
        }

        $this->client = $client;
        return $this;
    }

    public function getEmploye(): ?Employe
    {
        return $this->employe;
    }

    public function setEmploye(?Employe $employe): self
    {
        if ($employe === null && $this->employe !== null) {
            $this->employe->setCompte(null);
        }

        if ($employe !== null && $employe->getCompte() !== $this) {
            $employe->setCompte($this);
        }

        $this->employe = $employe;
        return $this;
    }

    // ==================== IMPLÉMENTATION USERINTERFACE ====================

    public function getRoles(): array
    {
        return ['ROLE_' . strtoupper($this->typeUtilisateur)];
    }

    public function getSalt(): ?string
    {
        return null;
    }

    public function getUsername(): string
    {
        return $this->email;
    }

    public function eraseCredentials(): void
    {
        // Si vous stockez des données temporaires sensibles, nettoyez-les ici
    }

    public function getUserIdentifier(): string
    {
        return $this->email;
    }

    // ==================== GESTION DES SESSIONS ====================

    /**
     * @return Collection<int, SessionConnexion>
     */
    public function getSessions(): Collection
    {
        return $this->sessions;
    }

    public function addSession(SessionConnexion $session): self
    {
        if (!$this->sessions->contains($session)) {
            $this->sessions->add($session);
            $session->setCompte($this);
        }

        return $this;
    }

    public function removeSession(SessionConnexion $session): self
    {
        if ($this->sessions->removeElement($session)) {
            if ($session->getCompte() === $this) {
                $session->setCompte(null);
            }
        }

        return $this;
    }

    // ==================== GESTION DE L'HISTORIQUE DES CONNEXIONS ====================

    /**
     * @return Collection<int, HistoriqueConnexion>
     */
    public function getHistoriqueConnexions(): Collection
    {
        return $this->historiqueConnexions;
    }

    public function addHistoriqueConnexion(HistoriqueConnexion $historiqueConnexion): self
    {
        if (!$this->historiqueConnexions->contains($historiqueConnexion)) {
            $this->historiqueConnexions->add($historiqueConnexion);
            $historiqueConnexion->setCompte($this);
        }

        return $this;
    }

    public function removeHistoriqueConnexion(HistoriqueConnexion $historiqueConnexion): self
    {
        if ($this->historiqueConnexions->removeElement($historiqueConnexion)) {
            if ($historiqueConnexion->getCompte() === $this) {
                $historiqueConnexion->setCompte(null);
            }
        }

        return $this;
    }

    // ==================== MÉTHODES UTILITAIRES ====================

    public function isActive(): bool
    {
        return $this->statutCompte === 'actif';
    }

    public function isAdmin(): bool
    {
        return $this->typeUtilisateur === 'admin';
    }

    public function isEmploye(): bool
    {
        return $this->typeUtilisateur === 'employe';
    }

    public function isClient(): bool
    {
        return $this->typeUtilisateur === 'client';
    }

    public function getNomComplet(): string
    {
        if ($this->prenom && $this->nom) {
            return $this->prenom . ' ' . $this->nom;
        }
        
        if ($this->employe !== null) {
            return $this->employe->getPrenom() . ' ' . $this->employe->getNom();
        }
        
        if ($this->client !== null) {
            return $this->client->getPrenom() . ' ' . $this->client->getNom();
        }
        
        return $this->email;
    }

    public function __toString(): string
    {
        return sprintf('CompteUtilisateur#%d (%s)', $this->id, $this->email);
    }
}