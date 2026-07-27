<?php

namespace Database\Seeders;

use App\Models\Department;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        $departments = [
            // Direction et Administration
            ['name' => 'Direction Générale', 'description' => 'Direction et stratégie de l\'entreprise'],
            ['name' => 'Administration', 'description' => 'Gestion administrative générale'],
            
            // Ressources Humaines
            ['name' => 'Ressources Humaines', 'description' => 'Gestion du personnel et recrutement'],
            ['name' => 'Formation', 'description' => 'Formation et développement des compétences'],
            
            // Finance et Comptabilité
            ['name' => 'Finance', 'description' => 'Gestion financière et trésorerie'],
            ['name' => 'Comptabilité', 'description' => 'Comptabilité générale et analytique'],
            ['name' => 'Contrôle de Gestion', 'description' => 'Analyse et contrôle budgétaire'],
            
            // Commercial et Ventes
            ['name' => 'Commercial', 'description' => 'Équipe commerciale et ventes'],
            ['name' => 'Service Client', 'description' => 'Support et relation client'],
            ['name' => 'Après-Vente', 'description' => 'Service après-vente et SAV'],
            
            // Marketing et Communication
            ['name' => 'Marketing', 'description' => 'Marketing et stratégie commerciale'],
            ['name' => 'Communication', 'description' => 'Communication interne et externe'],
            ['name' => 'Digital Marketing', 'description' => 'Marketing digital et réseaux sociaux'],
            
            // Informatique et Technologie
            ['name' => 'IT', 'description' => 'Informatique et systèmes d\'information'],
            ['name' => 'Développement', 'description' => 'Développement logiciel et applications'],
            ['name' => 'Infrastructure', 'description' => 'Infrastructure et réseaux'],
            ['name' => 'Support Technique', 'description' => 'Support technique et helpdesk'],
            ['name' => 'Cybersécurité', 'description' => 'Sécurité informatique et protection des données'],
            
            // Production et Opérations
            ['name' => 'Production', 'description' => 'Production et fabrication'],
            ['name' => 'Logistique', 'description' => 'Logistique et supply chain'],
            ['name' => 'Achats', 'description' => 'Achats et approvisionnement'],
            ['name' => 'Qualité', 'description' => 'Contrôle qualité et normes'],
            ['name' => 'Maintenance', 'description' => 'Maintenance et entretien'],
            
            // Recherche et Développement
            ['name' => 'R&D', 'description' => 'Recherche et développement'],
            ['name' => 'Innovation', 'description' => 'Innovation et nouveaux produits'],
            
            // Juridique et Conformité
            ['name' => 'Juridique', 'description' => 'Affaires juridiques et contrats'],
            ['name' => 'Conformité', 'description' => 'Conformité réglementaire'],
            
            // Autres Services
            ['name' => 'Sécurité', 'description' => 'Sécurité et sûreté'],
            ['name' => 'Environnement', 'description' => 'Environnement et développement durable'],
            ['name' => 'Projets', 'description' => 'Gestion de projets'],
        ];

        foreach ($departments as $dept) {
            Department::create($dept);
        }
    }
}
