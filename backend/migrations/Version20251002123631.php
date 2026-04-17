<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20251002123631 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE avis (id_avis SERIAL NOT NULL, id_client INT NOT NULL, id_hotel INT NOT NULL, note INT NOT NULL, commentaire TEXT DEFAULT NULL, date_avis TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, statut_moderation VARCHAR(20) NOT NULL, PRIMARY KEY(id_avis))');
        $this->addSql('CREATE INDEX IDX_8F91ABF0E173B1B8 ON avis (id_client)');
        $this->addSql('CREATE INDEX IDX_8F91ABF0EDD61FE9 ON avis (id_hotel)');
        $this->addSql('CREATE TABLE chambre (id_chambre SERIAL NOT NULL, id_hotel INT NOT NULL, numero VARCHAR(10) NOT NULL, etage INT NOT NULL, type_chambre VARCHAR(50) NOT NULL, prix_base NUMERIC(10, 2) NOT NULL, capacite INT NOT NULL, description TEXT DEFAULT NULL, PRIMARY KEY(id_chambre))');
        $this->addSql('CREATE INDEX IDX_C509E4FFEDD61FE9 ON chambre (id_hotel)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_chambre_numero_hotel ON chambre (numero, id_hotel)');
        $this->addSql('CREATE TABLE chambre_equipement (id_chambre INT NOT NULL, id_equipement INT NOT NULL, PRIMARY KEY(id_chambre, id_equipement))');
        $this->addSql('CREATE INDEX IDX_6128F7221B944D8F ON chambre_equipement (id_chambre)');
        $this->addSql('CREATE INDEX IDX_6128F7221D3E4624 ON chambre_equipement (id_equipement)');
        $this->addSql('CREATE TABLE client (id_client SERIAL NOT NULL, id_compte INT NOT NULL, nom VARCHAR(50) NOT NULL, prenom VARCHAR(50) NOT NULL, telephone VARCHAR(20) DEFAULT NULL, adresse TEXT DEFAULT NULL, date_inscription DATE NOT NULL, PRIMARY KEY(id_client))');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_C7440455E9C1E78D ON client (id_compte)');
        $this->addSql('CREATE TABLE compte_utilisateur (id_compte SERIAL NOT NULL, email VARCHAR(255) NOT NULL, mot_de_passe_hash VARCHAR(255) NOT NULL, type_utilisateur VARCHAR(20) NOT NULL, date_creation TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, statut_compte VARCHAR(20) NOT NULL, derniere_connexion TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, PRIMARY KEY(id_compte))');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_310DE9E7E7927C74 ON compte_utilisateur (email)');
        $this->addSql('CREATE TABLE contact (id_contact SERIAL NOT NULL, id_client INT NOT NULL, id_hotel INT NOT NULL, sujet VARCHAR(200) NOT NULL, message TEXT NOT NULL, date_contact TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, type_contact VARCHAR(50) DEFAULT NULL, statut VARCHAR(20) NOT NULL, PRIMARY KEY(id_contact))');
        $this->addSql('CREATE INDEX IDX_4C62E638E173B1B8 ON contact (id_client)');
        $this->addSql('CREATE INDEX IDX_4C62E638EDD61FE9 ON contact (id_hotel)');
        $this->addSql('CREATE TABLE employe (id_employe SERIAL NOT NULL, id_compte INT NOT NULL, id_hotel INT NOT NULL, nom VARCHAR(50) NOT NULL, prenom VARCHAR(50) NOT NULL, role VARCHAR(50) NOT NULL, date_embauche DATE NOT NULL, PRIMARY KEY(id_employe))');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_F804D3B9E9C1E78D ON employe (id_compte)');
        $this->addSql('CREATE INDEX IDX_F804D3B9EDD61FE9 ON employe (id_hotel)');
        $this->addSql('CREATE TABLE equipement (id_equipement SERIAL NOT NULL, libelle VARCHAR(100) NOT NULL, categorie VARCHAR(50) DEFAULT NULL, PRIMARY KEY(id_equipement))');
        $this->addSql('CREATE TABLE historique_connexion (id_connexion SERIAL NOT NULL, id_compte INT NOT NULL, date_connexion TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, adresse_ip VARCHAR(45) DEFAULT NULL, user_agent TEXT DEFAULT NULL, reussite BOOLEAN NOT NULL, PRIMARY KEY(id_connexion))');
        $this->addSql('CREATE INDEX IDX_C018B2D4E9C1E78D ON historique_connexion (id_compte)');
        $this->addSql('CREATE TABLE hotel (id_hotel SERIAL NOT NULL, nom VARCHAR(100) NOT NULL, adresse TEXT NOT NULL, ville VARCHAR(50) NOT NULL, pays VARCHAR(50) NOT NULL, telephone VARCHAR(20) DEFAULT NULL, email VARCHAR(255) DEFAULT NULL, description TEXT DEFAULT NULL, note_moyenne NUMERIC(3, 2) DEFAULT NULL, PRIMARY KEY(id_hotel))');
        $this->addSql('CREATE TABLE notification (id_notification SERIAL NOT NULL, id_client INT DEFAULT NULL, id_employe INT DEFAULT NULL, message TEXT NOT NULL, date_notification TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, type VARCHAR(50) DEFAULT NULL, statut VARCHAR(20) NOT NULL, PRIMARY KEY(id_notification))');
        $this->addSql('CREATE INDEX IDX_BF5476CAE173B1B8 ON notification (id_client)');
        $this->addSql('CREATE INDEX IDX_BF5476CA26997AC9 ON notification (id_employe)');
        $this->addSql('CREATE TABLE paiement (id_paiement SERIAL NOT NULL, id_reservation INT NOT NULL, montant NUMERIC(10, 2) NOT NULL, date_paiement TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, mode_paiement VARCHAR(30) NOT NULL, statut VARCHAR(20) NOT NULL, PRIMARY KEY(id_paiement))');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_B1DC7A1E5ADA84A2 ON paiement (id_reservation)');
        $this->addSql('CREATE TABLE photo (id_photo SERIAL NOT NULL, id_chambre INT NOT NULL, url_photo VARCHAR(500) NOT NULL, legende VARCHAR(200) DEFAULT NULL, est_principale BOOLEAN NOT NULL, PRIMARY KEY(id_photo))');
        $this->addSql('CREATE INDEX IDX_14B784181B944D8F ON photo (id_chambre)');
        $this->addSql('CREATE TABLE profil_client (id_profil SERIAL NOT NULL, id_client INT NOT NULL, preferences JSON DEFAULT NULL, niveau_fidelite VARCHAR(20) NOT NULL, points_cumules INT NOT NULL, newsletter_autorisee BOOLEAN NOT NULL, PRIMARY KEY(id_profil))');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_B6BB8D07E173B1B8 ON profil_client (id_client)');
        $this->addSql('CREATE TABLE reservation (id_reservation SERIAL NOT NULL, id_client INT NOT NULL, id_chambre INT NOT NULL, date_debut DATE NOT NULL, date_fin DATE NOT NULL, statut VARCHAR(20) NOT NULL, montant_total NUMERIC(10, 2) NOT NULL, date_creation TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, nombre_adultes INT NOT NULL, nombre_enfants INT NOT NULL, PRIMARY KEY(id_reservation))');
        $this->addSql('CREATE INDEX IDX_42C84955E173B1B8 ON reservation (id_client)');
        $this->addSql('CREATE INDEX IDX_42C849551B944D8F ON reservation (id_chambre)');
        $this->addSql('CREATE TABLE saison (id_saison SERIAL NOT NULL, nom VARCHAR(50) NOT NULL, date_debut DATE NOT NULL, date_fin DATE NOT NULL, coefficient_prix NUMERIC(3, 2) NOT NULL, PRIMARY KEY(id_saison))');
        $this->addSql('CREATE TABLE session_connexion (id_session SERIAL NOT NULL, id_compte INT NOT NULL, token_session VARCHAR(500) NOT NULL, date_debut TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, date_expiration TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, adresse_ip VARCHAR(45) DEFAULT NULL, PRIMARY KEY(id_session))');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_D089BC963E4BCC57 ON session_connexion (token_session)');
        $this->addSql('CREATE INDEX IDX_D089BC96E9C1E78D ON session_connexion (id_compte)');
        $this->addSql('CREATE TABLE tarif (id_tarif SERIAL NOT NULL, id_chambre INT NOT NULL, id_saison INT NOT NULL, prix NUMERIC(10, 2) NOT NULL, PRIMARY KEY(id_tarif))');
        $this->addSql('CREATE INDEX IDX_E7189C91B944D8F ON tarif (id_chambre)');
        $this->addSql('CREATE INDEX IDX_E7189C9E6E7606B ON tarif (id_saison)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_CHAMBRE_SAISON ON tarif (id_chambre, id_saison)');
        $this->addSql('CREATE TABLE messenger_messages (id BIGSERIAL NOT NULL, body TEXT NOT NULL, headers TEXT NOT NULL, queue_name VARCHAR(190) NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, available_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, delivered_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, PRIMARY KEY(id))');
        $this->addSql('CREATE INDEX IDX_75EA56E0FB7336F0 ON messenger_messages (queue_name)');
        $this->addSql('CREATE INDEX IDX_75EA56E0E3BD61CE ON messenger_messages (available_at)');
        $this->addSql('CREATE INDEX IDX_75EA56E016BA31DB ON messenger_messages (delivered_at)');
        $this->addSql('COMMENT ON COLUMN messenger_messages.created_at IS \'(DC2Type:datetime_immutable)\'');
        $this->addSql('COMMENT ON COLUMN messenger_messages.available_at IS \'(DC2Type:datetime_immutable)\'');
        $this->addSql('COMMENT ON COLUMN messenger_messages.delivered_at IS \'(DC2Type:datetime_immutable)\'');
        $this->addSql('CREATE OR REPLACE FUNCTION notify_messenger_messages() RETURNS TRIGGER AS $$
            BEGIN
                PERFORM pg_notify(\'messenger_messages\', NEW.queue_name::text);
                RETURN NEW;
            END;
        $$ LANGUAGE plpgsql;');
        $this->addSql('DROP TRIGGER IF EXISTS notify_trigger ON messenger_messages;');
        $this->addSql('CREATE TRIGGER notify_trigger AFTER INSERT OR UPDATE ON messenger_messages FOR EACH ROW EXECUTE PROCEDURE notify_messenger_messages();');
        $this->addSql('ALTER TABLE avis ADD CONSTRAINT FK_8F91ABF0E173B1B8 FOREIGN KEY (id_client) REFERENCES client (id_client) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE avis ADD CONSTRAINT FK_8F91ABF0EDD61FE9 FOREIGN KEY (id_hotel) REFERENCES hotel (id_hotel) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE chambre ADD CONSTRAINT FK_C509E4FFEDD61FE9 FOREIGN KEY (id_hotel) REFERENCES hotel (id_hotel) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE chambre_equipement ADD CONSTRAINT FK_6128F7221B944D8F FOREIGN KEY (id_chambre) REFERENCES chambre (id_chambre) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE chambre_equipement ADD CONSTRAINT FK_6128F7221D3E4624 FOREIGN KEY (id_equipement) REFERENCES equipement (id_equipement) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE client ADD CONSTRAINT FK_C7440455E9C1E78D FOREIGN KEY (id_compte) REFERENCES compte_utilisateur (id_compte) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE contact ADD CONSTRAINT FK_4C62E638E173B1B8 FOREIGN KEY (id_client) REFERENCES client (id_client) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE contact ADD CONSTRAINT FK_4C62E638EDD61FE9 FOREIGN KEY (id_hotel) REFERENCES hotel (id_hotel) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE employe ADD CONSTRAINT FK_F804D3B9E9C1E78D FOREIGN KEY (id_compte) REFERENCES compte_utilisateur (id_compte) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE employe ADD CONSTRAINT FK_F804D3B9EDD61FE9 FOREIGN KEY (id_hotel) REFERENCES hotel (id_hotel) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE historique_connexion ADD CONSTRAINT FK_C018B2D4E9C1E78D FOREIGN KEY (id_compte) REFERENCES compte_utilisateur (id_compte) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE notification ADD CONSTRAINT FK_BF5476CAE173B1B8 FOREIGN KEY (id_client) REFERENCES client (id_client) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE notification ADD CONSTRAINT FK_BF5476CA26997AC9 FOREIGN KEY (id_employe) REFERENCES employe (id_employe) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE paiement ADD CONSTRAINT FK_B1DC7A1E5ADA84A2 FOREIGN KEY (id_reservation) REFERENCES reservation (id_reservation) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE photo ADD CONSTRAINT FK_14B784181B944D8F FOREIGN KEY (id_chambre) REFERENCES chambre (id_chambre) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE profil_client ADD CONSTRAINT FK_B6BB8D07E173B1B8 FOREIGN KEY (id_client) REFERENCES client (id_client) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE reservation ADD CONSTRAINT FK_42C84955E173B1B8 FOREIGN KEY (id_client) REFERENCES client (id_client) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE reservation ADD CONSTRAINT FK_42C849551B944D8F FOREIGN KEY (id_chambre) REFERENCES chambre (id_chambre) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE session_connexion ADD CONSTRAINT FK_D089BC96E9C1E78D FOREIGN KEY (id_compte) REFERENCES compte_utilisateur (id_compte) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE tarif ADD CONSTRAINT FK_E7189C91B944D8F FOREIGN KEY (id_chambre) REFERENCES chambre (id_chambre) NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE tarif ADD CONSTRAINT FK_E7189C9E6E7606B FOREIGN KEY (id_saison) REFERENCES saison (id_saison) NOT DEFERRABLE INITIALLY IMMEDIATE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE SCHEMA public');
        $this->addSql('ALTER TABLE avis DROP CONSTRAINT FK_8F91ABF0E173B1B8');
        $this->addSql('ALTER TABLE avis DROP CONSTRAINT FK_8F91ABF0EDD61FE9');
        $this->addSql('ALTER TABLE chambre DROP CONSTRAINT FK_C509E4FFEDD61FE9');
        $this->addSql('ALTER TABLE chambre_equipement DROP CONSTRAINT FK_6128F7221B944D8F');
        $this->addSql('ALTER TABLE chambre_equipement DROP CONSTRAINT FK_6128F7221D3E4624');
        $this->addSql('ALTER TABLE client DROP CONSTRAINT FK_C7440455E9C1E78D');
        $this->addSql('ALTER TABLE contact DROP CONSTRAINT FK_4C62E638E173B1B8');
        $this->addSql('ALTER TABLE contact DROP CONSTRAINT FK_4C62E638EDD61FE9');
        $this->addSql('ALTER TABLE employe DROP CONSTRAINT FK_F804D3B9E9C1E78D');
        $this->addSql('ALTER TABLE employe DROP CONSTRAINT FK_F804D3B9EDD61FE9');
        $this->addSql('ALTER TABLE historique_connexion DROP CONSTRAINT FK_C018B2D4E9C1E78D');
        $this->addSql('ALTER TABLE notification DROP CONSTRAINT FK_BF5476CAE173B1B8');
        $this->addSql('ALTER TABLE notification DROP CONSTRAINT FK_BF5476CA26997AC9');
        $this->addSql('ALTER TABLE paiement DROP CONSTRAINT FK_B1DC7A1E5ADA84A2');
        $this->addSql('ALTER TABLE photo DROP CONSTRAINT FK_14B784181B944D8F');
        $this->addSql('ALTER TABLE profil_client DROP CONSTRAINT FK_B6BB8D07E173B1B8');
        $this->addSql('ALTER TABLE reservation DROP CONSTRAINT FK_42C84955E173B1B8');
        $this->addSql('ALTER TABLE reservation DROP CONSTRAINT FK_42C849551B944D8F');
        $this->addSql('ALTER TABLE session_connexion DROP CONSTRAINT FK_D089BC96E9C1E78D');
        $this->addSql('ALTER TABLE tarif DROP CONSTRAINT FK_E7189C91B944D8F');
        $this->addSql('ALTER TABLE tarif DROP CONSTRAINT FK_E7189C9E6E7606B');
        $this->addSql('DROP TABLE avis');
        $this->addSql('DROP TABLE chambre');
        $this->addSql('DROP TABLE chambre_equipement');
        $this->addSql('DROP TABLE client');
        $this->addSql('DROP TABLE compte_utilisateur');
        $this->addSql('DROP TABLE contact');
        $this->addSql('DROP TABLE employe');
        $this->addSql('DROP TABLE equipement');
        $this->addSql('DROP TABLE historique_connexion');
        $this->addSql('DROP TABLE hotel');
        $this->addSql('DROP TABLE notification');
        $this->addSql('DROP TABLE paiement');
        $this->addSql('DROP TABLE photo');
        $this->addSql('DROP TABLE profil_client');
        $this->addSql('DROP TABLE reservation');
        $this->addSql('DROP TABLE saison');
        $this->addSql('DROP TABLE session_connexion');
        $this->addSql('DROP TABLE tarif');
        $this->addSql('DROP TABLE messenger_messages');
    }
}
