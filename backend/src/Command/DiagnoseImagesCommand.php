<?php
// src/Command/DiagnoseImagesCommand.php

namespace App\Command;

use App\Entity\Chambre;
use App\Repository\ChambreRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

class DiagnoseImagesCommand extends Command
{
    protected static $defaultName = 'app:diagnose:images';
    
    private EntityManagerInterface $entityManager;
    private ChambreRepository $chambreRepository;

    public function __construct(EntityManagerInterface $entityManager, ChambreRepository $chambreRepository)
    {
        parent::__construct();
        $this->entityManager = $entityManager;
        $this->chambreRepository = $chambreRepository;
    }

    protected function configure()
    {
        $this->setDescription('Diagnostique les problèmes d\'images des chambres');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        $io->title('🔍 Diagnostic des images des chambres');

        $chambres = $this->chambreRepository->findAll();

        $io->section('Chambres trouvées : ' . count($chambres));

        foreach ($chambres as $chambre) {
            $io->section("Chambre #{$chambre->getId()} - {$chambre->getTypeChambre()}");

            $photos = $chambre->getPhotos();
            
            if ($photos->count() === 0) {
                $io->warning('Aucune photo associée à cette chambre');
                continue;
            }

            $io->writeln("📸 Photos trouvées : {$photos->count()}");

            foreach ($photos as $photo) {
                $localPath = $photo->getLocalPath();
                $exists = file_exists($localPath);
                $url = $photo->getFullUrl();

                $io->writeln("   📷 Photo #{$photo->getId()}:");
                $io->writeln("      📁 Chemin local: {$localPath}");
                $io->writeln("      ✅ Existe: " . ($exists ? 'OUI' : 'NON'));
                $io->writeln("      🌐 URL complète: {$url}");
                $io->writeln("      📝 Légende: " . ($photo->getLegende() ?: 'Aucune'));
                $io->writeln("      ⭐ Principale: " . ($photo->isEstPrincipale() ? 'OUI' : 'NON'));
                $io->writeln("");
            }
        }

        $io->success('Diagnostic terminé');
        return Command::SUCCESS;
    }
}