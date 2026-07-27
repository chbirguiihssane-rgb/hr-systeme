# Accès au Système HR

## 🔐 Comptes de Test

### Admin (Accès Complet)
- **Email**: `admin@gmail.com`
- **Mot de passe**: `password`
- **Accès**: Tableau de bord complet avec gestion de tous les employés, départements, positions, congés, certificats, contrats, messages, etc.

### Manager
- **Email**: `manager@gmail.com`
- **Mot de passe**: `password`
- **Accès**: Accès similaire à l'admin

### Employé (Accès Limité)
- **Email**: `employee@gmail.com`
- **Mot de passe**: `password`
- **Accès**: Accès limité à ses propres données uniquement
  - Mon profil
  - Mes congés
  - Nouvelle demande de congé
  - Mes certificats
  - Notifications

## 📋 Différences d'Accès

### Admin/Manager → `/dashboard`
- ✅ Gestion des employés
- ✅ Gestion des départements
- ✅ Gestion des positions
- ✅ Validation des congés
- ✅ Délivrance des certificats
- ✅ Gestion des contrats
- ✅ Messages de contact
- ✅ Paramètres système
- ✅ Profil

### Employé → `/employee`
- ✅ Tableau de bord personnel (solde de congés)
- ✅ Mon profil (consultation + modification partielle)
- ✅ Mes congés (historique + solde actuel)
- ✅ Nouvelle demande de congé
- ✅ Mes certificats (téléchargement)
- ✅ Notifications
- ❌ Pas d'accès à la gestion des autres employés
- ❌ Pas d'accès aux départements/positions
- ❌ Pas d'accès aux messages de contact

## 🚀 Inscription

Les nouveaux utilisateurs qui s'inscrivent reçoivent automatiquement le rôle **"employee"** et sont redirigés vers l'espace employé (`/employee`).
