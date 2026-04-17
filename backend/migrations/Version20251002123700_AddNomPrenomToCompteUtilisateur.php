<?php
// migrations/Version20251002123700_AddNomPrenomToCompteUtilisateur.php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migration pour ajouter les colonnes nom et prénom à la table compte_utilisateur
 */
final class Version20251002123700_AddNomPrenomToCompteUtilisateur extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Ajoute les colonnes nom et prénom à la table compte_utilisateur';
    }

    public function up(Schema $schema): void
    {
        // Ajout des colonnes nom et prénom
        $this->addSql('ALTER TABLE compte_utilisateur ADD nom VARCHAR(100) NOT NULL DEFAULT \'Utilisateur\'');
        $this->addSql('ALTER TABLE compte_utilisateur ADD prenom VARCHAR(100) NOT NULL DEFAULT \'Nouveau\'');
        
        // Mise à jour des valeurs par défaut pour les enregistrements existants
        $this->addSql('UPDATE compte_utilisateur SET nom = \'Admin\', prenom = \'System\' WHERE nom = \'Utilisateur\' AND prenom = \'Nouveau\'');
        
        // Suppression des valeurs par défaut une fois la migration appliquée
        $this->addSql('ALTER TABLE compte_utilisateur ALTER COLUMN nom DROP DEFAULT');
        $this->addSql('ALTER TABLE compte_utilisateur ALTER COLUMN prenom DROP DEFAULT');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE compte_utilisateur DROP nom');
        $this->addSql('ALTER TABLE compte_utilisateur DROP prenom');
    }
}