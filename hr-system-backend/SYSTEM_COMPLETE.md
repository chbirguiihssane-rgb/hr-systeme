# HR SYSTEM - PROJET TERMINÉ ✅

## Vue d'ensemble
Le système de gestion des ressources humaines est maintenant complètement fonctionnel avec trois types d'utilisateurs : Admin, Manager et Employé.

## Comptes de test

### Admin
- Email: admin@gmail.com
- Mot de passe: password
- Accès: Toutes les fonctionnalités

### Manager (IT)
- Email: manager@gmail.com
- Mot de passe: password
- Accès: Gestion de l'équipe IT uniquement

### Employé
- Email: employee@gmail.com
- Mot de passe: password
- Accès: Fonctionnalités personnelles uniquement

## Fonctionnalités complètes

### 1. ADMIN (admin@gmail.com)
✅ Dashboard avec statistiques globales
✅ Gestion des employés (CRUD complet)
✅ Gestion des départements (30 départements)
✅ Gestion des postes (75+ postes)
✅ Gestion des congés (approbation/rejet)
✅ Gestion des certificats (approbation/rejet)
✅ Gestion des contrats
✅ Demandes d'accès (approbation des nouveaux utilisateurs)
✅ Organigramme de l'entreprise
✅ Notifications en temps réel
✅ Messages de contact
✅ Paramètres système

### 2. MANAGER (manager@gmail.com)
✅ Dashboard avec statistiques du département
✅ Visualisation de l'équipe (employés du département)
✅ Approbation/rejet des congés de l'équipe
✅ Demande de congés personnels (nécessite approbation admin)
✅ Demande de certificats personnels (nécessite approbation admin)
✅ Notifications pour les demandes de l'équipe
✅ Profil personnel

### 3. EMPLOYÉ (employee@gmail.com)
✅ Dashboard avec statistiques personnelles
✅ Demande de congés
✅ Historique des congés
✅ Demande de certificats
✅ Historique des certificats
✅ Notifications personnelles
✅ Profil personnel

## Flux de notifications

### Employé → Manager → Admin
1. Employé crée une demande de congé/certificat
2. Manager reçoit une notification
3. Manager approuve/rejette
4. Employé reçoit une notification avec la décision

### Manager → Admin
1. Manager crée une demande de congé/certificat
2. Admin reçoit une notification
3. Admin approuve/rejette
4. Manager reçoit une notification avec la décision

### Nouveau compte → Admin
1. Utilisateur s'inscrit
2. Admin reçoit une notification
3. Admin approuve/rejette
4. Si approuvé: profil employé créé automatiquement
5. Utilisateur reçoit une notification

## Structure des départements (30)
- Direction Générale
- Administration
- Ressources Humaines
- Formation
- Finance, Comptabilité, Contrôle de Gestion
- Commercial, Service Client, Après-Vente
- Marketing, Communication, Digital Marketing
- IT, Développement, Infrastructure, Support Technique, Cybersécurité
- Production, Logistique, Achats, Qualité, Maintenance
- R&D, Innovation
- Juridique, Conformité
- Sécurité, Environnement, Projets

## Managers (31 comptes)
Tous les managers ont le mot de passe: **password**

Voir `MANAGER_CREDENTIALS.md` pour la liste complète.

## Design
- Thème: Dégradé violet/pourpre (#667eea, #764ba2)
- Interface moderne avec cartes
- Animations fluides
- Design responsive (mobile/tablette/desktop)
- Badges de notification en temps réel
- Rafraîchissement automatique toutes les 30 secondes

## Technologies utilisées

### Backend
- Laravel 11
- Laravel Sanctum (authentification)
- SQLite (base de données)
- API RESTful

### Frontend
- React 18
- React Router v6
- React Bootstrap
- Axios
- Context API (gestion d'état)

## Démarrage du système

### Backend
```bash
cd hr-system-backend
php artisan serve
# Serveur: http://localhost:8000
```

### Frontend
```bash
cd hr-system-frontend
npm start
# Application: http://localhost:3000
```

## Routes principales

### Admin
- `/dashboard` - Dashboard admin
- `/dashboard/employees` - Gestion des employés
- `/dashboard/organization` - Organigramme
- `/dashboard/departments` - Départements
- `/dashboard/positions` - Postes
- `/dashboard/leaves` - Congés
- `/dashboard/certificates` - Certificats
- `/dashboard/pending-users` - Demandes d'accès
- `/dashboard/notifications` - Notifications
- `/dashboard/messages` - Messages

### Manager
- `/manager` - Dashboard manager
- `/manager/team` - Mon équipe
- `/manager/leaves/pending` - Demandes en attente
- `/manager/leaves` - Mes congés
- `/manager/certificates` - Mes certificats
- `/manager/notifications` - Notifications

### Employé
- `/employee` - Dashboard employé
- `/employee/leaves` - Mes congés
- `/employee/certificates` - Mes certificats
- `/employee/notifications` - Notifications

## Sécurité
✅ Authentification par token (Sanctum)
✅ Protection des routes par rôle
✅ Validation des données côté serveur
✅ Système d'approbation pour nouveaux comptes
✅ Séparation des permissions par rôle

## Statut: TERMINÉ ✅

Le système est entièrement fonctionnel et prêt à être utilisé en production.

Date de finalisation: 13 Mars 2026
