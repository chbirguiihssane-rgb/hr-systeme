# 🏢 HR SYSTEM - Système de Gestion des Ressources Humaines

Un système complet de gestion RH avec Laravel (backend) et React (frontend).

## 📋 Table des matières

- [Aperçu](#aperçu)
- [Fonctionnalités](#fonctionnalités)
- [Technologies](#technologies)
- [Installation](#installation)
- [Démarrage rapide](#démarrage-rapide)
- [Comptes de test](#comptes-de-test)
- [Documentation](#documentation)

## 🎯 Aperçu

HR System est une application web moderne pour la gestion des ressources humaines avec trois niveaux d'accès:

- **Admin**: Gestion complète du système
- **Manager**: Gestion de département et équipe
- **Employé**: Accès personnel aux congés et certificats

## ✨ Fonctionnalités

### 👨‍💼 Admin
- ✅ Gestion des employés (CRUD complet)
- ✅ Gestion de 30 départements
- ✅ Gestion de 75+ postes
- ✅ Approbation des congés et certificats
- ✅ Gestion des contrats
- ✅ Approbation des nouveaux comptes
- ✅ Organigramme de l'entreprise
- ✅ Notifications en temps réel
- ✅ Messages de contact

### 👔 Manager
- ✅ Dashboard du département
- ✅ Visualisation de l'équipe
- ✅ Approbation des congés de l'équipe
- ✅ Demandes personnelles de congés/certificats
- ✅ Notifications pour les demandes

### 👤 Employé
- ✅ Dashboard personnel
- ✅ Demande de congés
- ✅ Demande de certificats
- ✅ Historique des demandes
- ✅ Notifications personnelles

## 🛠️ Technologies

### Backend
- Laravel 12
- Laravel Sanctum (authentification)
- SQLite (base de données)
- PHP 8.2+

### Frontend
- React 18
- React Router v6
- React Bootstrap
- Axios
- Context API

## 📦 Installation

### Prérequis

- PHP >= 8.2
- Composer
- Node.js >= 18
- npm >= 9

### Backend

```bash
cd hr-system-backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
```

### Frontend

```bash
cd hr-system-frontend
npm install
```

## 🚀 Démarrage rapide

### Méthode 1: Script automatique (Windows)

```powershell
./start-system.ps1
```

### Méthode 2: Manuel

**Terminal 1 - Backend:**
```bash
cd hr-system-backend
php artisan serve
```

**Terminal 2 - Frontend:**
```bash
cd hr-system-frontend
npm start
```

Ouvrir http://localhost:3000

## 🔑 Comptes de test

| Rôle | Email | Mot de passe | Accès |
|------|-------|--------------|-------|
| Admin | admin@gmail.com | password | Complet |
| Manager | manager@gmail.com | password | Département IT |
| Employee | employee@gmail.com | password | Personnel |

**31 managers disponibles** - Voir `MANAGER_CREDENTIALS.md`

## 📚 Documentation

- **[DEMARRAGE_RAPIDE.md](DEMARRAGE_RAPIDE.md)** - Guide de démarrage
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - Résolution de problèmes
- **[SYSTEM_COMPLETE.md](hr-system-backend/SYSTEM_COMPLETE.md)** - Documentation complète
- **[MANAGER_CREDENTIALS.md](hr-system-backend/MANAGER_CREDENTIALS.md)** - Comptes managers
- **[MANAGER_SYSTEM.md](hr-system-frontend/MANAGER_SYSTEM.md)** - Système manager

## 🎨 Design

- Thème: Dégradé violet/pourpre (#667eea, #764ba2)
- Interface moderne avec cartes
- Animations fluides
- Design responsive (mobile/tablette/desktop)
- Badges de notification en temps réel

## 📱 URLs principales

### Admin
- Dashboard: `/dashboard`
- Employés: `/dashboard/employees`
- Organigramme: `/dashboard/organization`
- Départements: `/dashboard/departments`
- Congés: `/dashboard/leaves`
- Notifications: `/dashboard/notifications`

### Manager
- Dashboard: `/manager`
- Mon Équipe: `/manager/team`
- Demandes: `/manager/leaves/pending`
- Mes Congés: `/manager/leaves`

### Employé
- Dashboard: `/employee`
- Mes Congés: `/employee/leaves`
- Mes Certificats: `/employee/certificates`

## 🔄 Flux de notifications

### Employé → Manager
1. Employé crée une demande
2. Manager reçoit notification
3. Manager approuve/rejette
4. Employé reçoit notification

### Manager → Admin
1. Manager crée une demande
2. Admin reçoit notification
3. Admin approuve/rejette
4. Manager reçoit notification

### Nouveau compte → Admin
1. Utilisateur s'inscrit
2. Admin reçoit notification
3. Admin approuve/rejette
4. Profil créé automatiquement si approuvé

## 🗂️ Structure du projet

```
hr-system/
├── hr-system-backend/          # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/   # Contrôleurs API
│   │   └── Models/             # Modèles Eloquent
│   ├── database/
│   │   ├── migrations/         # Migrations
│   │   └── seeders/            # Seeders (données de test)
│   └── routes/api.php          # Routes API
│
├── hr-system-frontend/         # React App
│   ├── src/
│   │   ├── components/         # Composants réutilisables
│   │   ├── pages/              # Pages de l'application
│   │   ├── context/            # Context API (état global)
│   │   └── config/             # Configuration (axios)
│   └── public/                 # Fichiers statiques
│
├── DEMARRAGE_RAPIDE.md         # Guide de démarrage
├── TROUBLESHOOTING.md          # Résolution de problèmes
├── start-system.ps1            # Script de démarrage Windows
└── README.md                   # Ce fichier
```

## 🧪 Tests

### Tester l'API

```bash
# Vérifier les départements
curl http://localhost:8000/api/departments

# Tester la connexion
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"password"}'
```

### Tester le frontend

1. Se connecter avec admin@gmail.com
2. Vérifier le dashboard
3. Créer un employé
4. Approuver un congé
5. Consulter les notifications

## 🔒 Sécurité

- ✅ Authentification par token (Sanctum)
- ✅ Protection des routes par rôle
- ✅ Validation des données côté serveur
- ✅ Système d'approbation pour nouveaux comptes
- ✅ Séparation des permissions par rôle
- ✅ CORS configuré

## 🐛 Problèmes courants

### Port déjà utilisé
```bash
# Backend
php artisan serve --port=8001

# Frontend
PORT=3001 npm start
```

### Base de données vide
```bash
php artisan migrate:fresh --seed
```

### Erreur CORS
Vérifier `config/cors.php` - allowed_origins doit inclure `http://localhost:3000`

Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md) pour plus de solutions.

## 📊 Statistiques

- **30 départements** couvrant tous les services d'entreprise
- **75+ postes** dans différents domaines
- **31 managers** (un par département)
- **3 niveaux d'accès** (Admin, Manager, Employé)
- **Notifications en temps réel** avec rafraîchissement automatique

## 🎯 Statut du projet

✅ **TERMINÉ ET FONCTIONNEL**

Le système est entièrement opérationnel et prêt pour la production.

Date de finalisation: 13 Mars 2026

## 📞 Support

Pour toute question ou problème:
1. Consulter [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. Vérifier les logs Laravel: `storage/logs/laravel.log`
3. Vérifier la console du navigateur (F12)

## 📄 Licence

Ce projet est développé pour un usage interne.

## 👥 Crédits

Développé avec Laravel et React pour la gestion moderne des ressources humaines.

---

**Bon développement! 🚀**
