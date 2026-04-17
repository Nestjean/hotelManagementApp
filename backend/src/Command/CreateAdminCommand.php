<?php
// src/Command/CreateAdminCommand.php

namespace App\Command;

use App\Entity\CompteUtilisateur;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

#[AsCommand(
    name: 'app:create-admin',
    description: 'Crée un utilisateur administrateur'
)]
class CreateAdminCommand extends Command
{
    private EntityManagerInterface $entityManager;
    private UserPasswordHasherInterface $passwordHasher;

    public function __construct(EntityManagerInterface $entityManager, UserPasswordHasherInterface $passwordHasher)
    {
        parent::__construct();
        $this->entityManager = $entityManager;
        $this->passwordHasher = $passwordHasher;
    }

    protected function configure(): void
    {
        $this
            ->setDescription('Crée un utilisateur administrateur')
            ->setHelp('Cette commande permet de créer un utilisateur administrateur pour l\'application');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        $io->title('Création d\'un utilisateur administrateur');

        $email = 'admin@hotel.com';
        $password = 'admin123';

        // Vérifier si l'utilisateur existe déjà
        $existingUser = $this->entityManager->getRepository(CompteUtilisateur::class)->findOneBy(['email' => $email]);
        
        if ($existingUser) {
            $io->warning('Un utilisateur avec cet email existe déjà.');
            return Command::FAILURE;
        }

        // Créer le nouvel utilisateur admin
        $user = new CompteUtilisateur();
        $user->setEmail($email);
        $user->setTypeUtilisateur('admin');
        $user->setStatutCompte('actif');

        // Hasher le mot de passe
        $hashedPassword = $this->passwordHasher->hashPassword($user, $password);
        $user->setPassword($hashedPassword);

        // Sauvegarder en base de données
        $this->entityManager->persist($user);
        $this->entityManager->flush();

        $io->success('Utilisateur administrateur créé avec succès!');
        $io->text([
            'Email: ' . $email,
            'Mot de passe: ' . $password,
            'Type: admin'
        ]);

        return Command::SUCCESS;
    }
}