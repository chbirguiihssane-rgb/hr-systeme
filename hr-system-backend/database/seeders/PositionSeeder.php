<?php

namespace Database\Seeders;

use App\Models\Position;
use Illuminate\Database\Seeder;

class PositionSeeder extends Seeder
{
    public function run(): void
    {
        $positions = [
            // Direction Générale (1)
            ['title' => 'Directeur Général', 'description' => 'Direction de l\'entreprise', 'department_id' => 1],
            ['title' => 'Directeur Adjoint', 'description' => 'Direction adjointe', 'department_id' => 1],
            
            // Administration (2)
            ['title' => 'Responsable Administratif', 'description' => 'Gestion administrative', 'department_id' => 2],
            ['title' => 'Assistant Administratif', 'description' => 'Assistance administrative', 'department_id' => 2],
            
            // Ressources Humaines (3)
            ['title' => 'DRH', 'description' => 'Directeur des ressources humaines', 'department_id' => 3],
            ['title' => 'Responsable RH', 'description' => 'Gestion RH', 'department_id' => 3],
            ['title' => 'Chargé de Recrutement', 'description' => 'Recrutement', 'department_id' => 3],
            
            // Formation (4)
            ['title' => 'Responsable Formation', 'description' => 'Gestion de la formation', 'department_id' => 4],
            ['title' => 'Formateur', 'description' => 'Formation du personnel', 'department_id' => 4],
            
            // Finance (5)
            ['title' => 'Directeur Financier', 'description' => 'Direction financière', 'department_id' => 5],
            ['title' => 'Analyste Financier', 'description' => 'Analyse financière', 'department_id' => 5],
            
            // Comptabilité (6)
            ['title' => 'Chef Comptable', 'description' => 'Responsable comptabilité', 'department_id' => 6],
            ['title' => 'Comptable', 'description' => 'Comptabilité', 'department_id' => 6],
            
            // Contrôle de Gestion (7)
            ['title' => 'Contrôleur de Gestion', 'description' => 'Contrôle budgétaire', 'department_id' => 7],
            
            // Commercial (8)
            ['title' => 'Directeur Commercial', 'description' => 'Direction commerciale', 'department_id' => 8],
            ['title' => 'Commercial', 'description' => 'Vente', 'department_id' => 8],
            ['title' => 'Technico-Commercial', 'description' => 'Vente technique', 'department_id' => 8],
            
            // Service Client (9)
            ['title' => 'Responsable Service Client', 'description' => 'Gestion service client', 'department_id' => 9],
            ['title' => 'Conseiller Client', 'description' => 'Support client', 'department_id' => 9],
            
            // Après-Vente (10)
            ['title' => 'Responsable SAV', 'description' => 'Service après-vente', 'department_id' => 10],
            ['title' => 'Technicien SAV', 'description' => 'Support SAV', 'department_id' => 10],
            
            // Marketing (11)
            ['title' => 'Directeur Marketing', 'description' => 'Direction marketing', 'department_id' => 11],
            ['title' => 'Chef de Produit', 'description' => 'Gestion produit', 'department_id' => 11],
            ['title' => 'Chargé de Marketing', 'description' => 'Marketing opérationnel', 'department_id' => 11],
            
            // Communication (12)
            ['title' => 'Responsable Communication', 'description' => 'Gestion communication', 'department_id' => 12],
            ['title' => 'Chargé de Communication', 'description' => 'Communication', 'department_id' => 12],
            
            // Digital Marketing (13)
            ['title' => 'Responsable Digital', 'description' => 'Marketing digital', 'department_id' => 13],
            ['title' => 'Community Manager', 'description' => 'Gestion réseaux sociaux', 'department_id' => 13],
            ['title' => 'Traffic Manager', 'description' => 'Gestion trafic web', 'department_id' => 13],
            
            // IT (14)
            ['title' => 'DSI', 'description' => 'Directeur des systèmes d\'information', 'department_id' => 14],
            ['title' => 'Responsable IT', 'description' => 'Gestion IT', 'department_id' => 14],
            
            // Développement (15)
            ['title' => 'Lead Developer', 'description' => 'Chef développeur', 'department_id' => 15],
            ['title' => 'Développeur Full Stack', 'description' => 'Développement web', 'department_id' => 15],
            ['title' => 'Développeur Frontend', 'description' => 'Développement frontend', 'department_id' => 15],
            ['title' => 'Développeur Backend', 'description' => 'Développement backend', 'department_id' => 15],
            
            // Infrastructure (16)
            ['title' => 'Architecte Système', 'description' => 'Architecture système', 'department_id' => 16],
            ['title' => 'Administrateur Système', 'description' => 'Administration système', 'department_id' => 16],
            ['title' => 'Administrateur Réseau', 'description' => 'Administration réseau', 'department_id' => 16],
            
            // Support Technique (17)
            ['title' => 'Responsable Support', 'description' => 'Gestion support', 'department_id' => 17],
            ['title' => 'Technicien Support', 'description' => 'Support technique', 'department_id' => 17],
            
            // Cybersécurité (18)
            ['title' => 'RSSI', 'description' => 'Responsable sécurité', 'department_id' => 18],
            ['title' => 'Expert Cybersécurité', 'description' => 'Sécurité informatique', 'department_id' => 18],
            
            // Production (19)
            ['title' => 'Directeur de Production', 'description' => 'Direction production', 'department_id' => 19],
            ['title' => 'Chef d\'Équipe', 'description' => 'Gestion équipe production', 'department_id' => 19],
            ['title' => 'Opérateur de Production', 'description' => 'Production', 'department_id' => 19],
            
            // Logistique (20)
            ['title' => 'Responsable Logistique', 'description' => 'Gestion logistique', 'department_id' => 20],
            ['title' => 'Gestionnaire de Stock', 'description' => 'Gestion stocks', 'department_id' => 20],
            ['title' => 'Préparateur de Commandes', 'description' => 'Préparation commandes', 'department_id' => 20],
            
            // Achats (21)
            ['title' => 'Directeur des Achats', 'description' => 'Direction achats', 'department_id' => 21],
            ['title' => 'Acheteur', 'description' => 'Achats', 'department_id' => 21],
            
            // Qualité (22)
            ['title' => 'Responsable Qualité', 'description' => 'Gestion qualité', 'department_id' => 22],
            ['title' => 'Contrôleur Qualité', 'description' => 'Contrôle qualité', 'department_id' => 22],
            
            // Maintenance (23)
            ['title' => 'Responsable Maintenance', 'description' => 'Gestion maintenance', 'department_id' => 23],
            ['title' => 'Technicien de Maintenance', 'description' => 'Maintenance', 'department_id' => 23],
            
            // R&D (24)
            ['title' => 'Directeur R&D', 'description' => 'Direction R&D', 'department_id' => 24],
            ['title' => 'Ingénieur R&D', 'description' => 'Recherche et développement', 'department_id' => 24],
            
            // Innovation (25)
            ['title' => 'Responsable Innovation', 'description' => 'Gestion innovation', 'department_id' => 25],
            
            // Juridique (26)
            ['title' => 'Directeur Juridique', 'description' => 'Direction juridique', 'department_id' => 26],
            ['title' => 'Juriste', 'description' => 'Affaires juridiques', 'department_id' => 26],
            
            // Conformité (27)
            ['title' => 'Responsable Conformité', 'description' => 'Gestion conformité', 'department_id' => 27],
            
            // Sécurité (28)
            ['title' => 'Responsable Sécurité', 'description' => 'Gestion sécurité', 'department_id' => 28],
            ['title' => 'Agent de Sécurité', 'description' => 'Sécurité', 'department_id' => 28],
            
            // Environnement (29)
            ['title' => 'Responsable Environnement', 'description' => 'Gestion environnement', 'department_id' => 29],
            
            // Projets (30)
            ['title' => 'Directeur de Projets', 'description' => 'Direction projets', 'department_id' => 30],
            ['title' => 'Chef de Projet', 'description' => 'Gestion de projets', 'department_id' => 30],
        ];

        foreach ($positions as $pos) {
            Position::create($pos);
        }
    }
}
