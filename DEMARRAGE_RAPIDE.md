# 🚀 DÉMARRAGE RAPIDE - HR SYSTEM

## ⚡ Méthode 1: Script automatique (Windows)

```powershell
# Double-cliquer sur le fichier ou exécuter:
./start-system.ps1
```

Ce script va:
- Vérifier PHP et Node.js
- Démarrer le backend sur http://localhost:8000
- Démarrer le frontend sur http://localhost:3000
- Ouvrir deux terminaux séparés

## 📝 Méthode 2: Démarrage manuel

### Étape 1: Backend (Terminal 1)

```bash
cd hr-system-backend
php artisan serve
```

Vous devriez voir:
```
Starting Laravel development server: http://127.0.0.1:8000
```

### Étape 2: Frontend (Terminal 2)

```bash
cd hr-system-frontend
npm start
```

Le navigateur s'ouvrira automatiquement sur http://localhost:3000

## 🔑 Comptes de test

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@gmail.com | password |
| Manager | manager@gmail.com | password |
| Employee | employee@gmail.com | password |

## ✅ Vérification rapide

1. **Backend fonctionne?**
   - Ouvrir: http://localhost:8000
   - Vous devriez voir la page Laravel

2. **Frontend fonctionne?**
   - Ouvrir: http://localhost:3000
   - Vous devriez voir la page d'accueil HR System

3. **API fonctionne?**
   - Ouvrir: http://localhost:8000/api/departments
   - Vous devriez voir une erreur 401 (normal, authentification requise)

## 🐛 Problèmes courants

### ❌ Port déjà utilisé

**Backend (port 8000):**
```bash
php artisan serve --port=8001
```
Puis modifier `hr-system-frontend/src/config/axios.js`:
```javascript
baseURL: 'http://localhost:8001/api'
```

**Frontend (port 3000):**
```bash
# Windows
set PORT=3001 && npm start

# Linux/Mac
PORT=3001 npm start
```

### ❌ Base de données vide

```bash
cd hr-system-backend
php artisan migrate:fresh --seed
```

### ❌ Erreur "composer install"

```bash
cd hr-system-backend
composer install
```

### ❌ Erreur "npm install"

```bash
cd hr-system-frontend
npm install
```

### ❌ Erreur CORS

Vérifier `hr-system-backend/config/cors.php`:
```php
'allowed_origins' => ['http://localhost:3000'],
```

### ❌ Erreur 401 après connexion

1. Vider le cache du navigateur (Ctrl+Shift+Delete)
2. Supprimer localStorage:
   - F12 → Console
   - Taper: `localStorage.clear()`
   - Recharger la page

## 📱 Test complet

### 1. Connexion Admin
1. Aller sur http://localhost:3000
2. Cliquer sur "Connexion"
3. Email: admin@gmail.com
4. Mot de passe: password
5. Cliquer sur "Se connecter"
6. Vous devriez être redirigé vers `/dashboard`

### 2. Vérifier les données
- Cliquer sur "Employés" → Voir la liste
- Cliquer sur "Départements" → Voir 30 départements
- Cliquer sur "Postes" → Voir 75+ postes
- Cliquer sur "Notifications" → Voir les notifications

### 3. Tester Manager
1. Se déconnecter
2. Se connecter avec manager@gmail.com / password
3. Vous devriez être redirigé vers `/manager`
4. Vérifier "Mon Équipe"

### 4. Tester Employé
1. Se déconnecter
2. Se connecter avec employee@gmail.com / password
3. Vous devriez être redirigé vers `/employee`
4. Tester "Demander un congé"

## 🔧 Commandes utiles

```bash
# Vider tous les caches Laravel
cd hr-system-backend
php artisan optimize:clear

# Recréer la base de données
php artisan migrate:fresh --seed

# Voir les routes API
php artisan route:list --path=api

# Vérifier les logs
tail -f storage/logs/laravel.log

# Tester l'API
php artisan tinker
>>> User::count()
>>> Department::count()
```

## 📊 Structure des URLs

### Admin
- Dashboard: http://localhost:3000/dashboard
- Employés: http://localhost:3000/dashboard/employees
- Départements: http://localhost:3000/dashboard/departments
- Congés: http://localhost:3000/dashboard/leaves
- Notifications: http://localhost:3000/dashboard/notifications

### Manager
- Dashboard: http://localhost:3000/manager
- Mon Équipe: http://localhost:3000/manager/team
- Demandes: http://localhost:3000/manager/leaves/pending
- Mes Congés: http://localhost:3000/manager/leaves

### Employé
- Dashboard: http://localhost:3000/employee
- Mes Congés: http://localhost:3000/employee/leaves
- Mes Certificats: http://localhost:3000/employee/certificates

## 🎯 Prochaines étapes

1. ✅ Système démarré
2. ✅ Connexion réussie
3. ✅ Données visibles
4. 🎉 Commencer à utiliser le système!

## 📞 Besoin d'aide?

Consulter:
- `TROUBLESHOOTING.md` - Guide de résolution de problèmes
- `SYSTEM_COMPLETE.md` - Documentation complète
- `MANAGER_CREDENTIALS.md` - Liste des comptes managers

## ⚠️ Important

- Ne pas fermer les terminaux du backend et frontend
- Le backend doit tourner sur port 8000
- Le frontend doit tourner sur port 3000
- Les deux doivent être actifs en même temps

## 🎉 Tout fonctionne?

Si vous voyez le dashboard après connexion, félicitations! Le système est opérationnel.

Vous pouvez maintenant:
- Gérer les employés
- Approuver les congés
- Créer des certificats
- Consulter l'organigramme
- Et bien plus encore!
