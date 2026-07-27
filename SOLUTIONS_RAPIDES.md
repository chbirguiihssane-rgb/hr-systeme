# ⚡ SOLUTIONS RAPIDES - HR SYSTEM

Guide ultra-rapide pour résoudre les problèmes les plus courants.

## 🚨 Problème: Le site ne s'ouvre pas

### Solution 1: Vérifier que les serveurs tournent

```bash
# Vérifier si le backend tourne
curl http://localhost:8000

# Vérifier si le frontend tourne
curl http://localhost:3000
```

**Si rien ne répond:**

```bash
# Terminal 1: Démarrer le backend
cd hr-system-backend
php artisan serve

# Terminal 2: Démarrer le frontend
cd hr-system-frontend
npm start
```

## 🚨 Problème: Erreur 500 sur l'API

### Solution: Vérifier les logs

```bash
cd hr-system-backend
tail -f storage/logs/laravel.log
```

**Causes communes:**
- Base de données non créée → `php artisan migrate:fresh --seed`
- Cache corrompu → `php artisan optimize:clear`
- Permissions → `chmod -R 775 storage`

## 🚨 Problème: Impossible de se connecter

### Solution 1: Recréer les utilisateurs

```bash
cd hr-system-backend
php artisan migrate:fresh --seed
```

### Solution 2: Vérifier les comptes

```bash
php artisan tinker
>>> User::where('email', 'admin@gmail.com')->first()
>>> exit
```

### Solution 3: Vider le cache navigateur

1. Ouvrir F12 (Console développeur)
2. Onglet "Application" ou "Stockage"
3. Cliquer sur "Clear storage" ou "Effacer le stockage"
4. Recharger la page

## 🚨 Problème: Erreur CORS

### Solution: Vérifier la configuration CORS

**Fichier: `hr-system-backend/config/cors.php`**

```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_origins' => ['http://localhost:3000'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
'supports_credentials' => true,
```

**Puis:**

```bash
php artisan config:clear
php artisan cache:clear
```

## 🚨 Problème: Page blanche après connexion

### Solution 1: Vérifier la console

1. Appuyer sur F12
2. Onglet "Console"
3. Chercher les erreurs en rouge

### Solution 2: Vérifier le token

```javascript
// Dans la console (F12)
console.log(localStorage.getItem('token'))
console.log(localStorage.getItem('user'))
```

**Si null:**

```javascript
localStorage.clear()
// Puis se reconnecter
```

## 🚨 Problème: Les données ne s'affichent pas

### Solution: Vérifier la base de données

```bash
cd hr-system-backend
php artisan tinker
>>> User::count()
>>> Department::count()
>>> Employee::count()
>>> exit
```

**Si 0:**

```bash
php artisan migrate:fresh --seed
```

## 🚨 Problème: Photos ne s'affichent pas

### Solution 1: Créer le lien symbolique

```bash
cd hr-system-backend
php artisan storage:link
```

### Solution 2: Vérifier les permissions

```bash
# Linux/Mac
chmod -R 775 public/uploads

# Windows (PowerShell en admin)
icacls public\uploads /grant Everyone:F /T
```

### Solution 3: Vérifier le dossier

```bash
# Créer le dossier si nécessaire
mkdir -p public/uploads/employees
```

## 🚨 Problème: Port déjà utilisé

### Backend (port 8000)

```bash
# Utiliser un autre port
php artisan serve --port=8001
```

**Puis modifier `hr-system-frontend/src/config/axios.js`:**

```javascript
baseURL: 'http://localhost:8001/api'
```

### Frontend (port 3000)

```bash
# Windows
set PORT=3001 && npm start

# Linux/Mac
PORT=3001 npm start
```

## 🚨 Problème: Erreur "composer install"

### Solution 1: Supprimer vendor

```bash
cd hr-system-backend
rm -rf vendor
composer install
```

### Solution 2: Mettre à jour Composer

```bash
composer self-update
composer install
```

## 🚨 Problème: Erreur "npm install"

### Solution 1: Supprimer node_modules

```bash
cd hr-system-frontend
rm -rf node_modules package-lock.json
npm install
```

### Solution 2: Vider le cache npm

```bash
npm cache clean --force
npm install
```

## 🚨 Problème: Notifications ne fonctionnent pas

### Solution 1: Vérifier la table

```bash
php artisan tinker
>>> Notification::count()
>>> Notification::latest()->first()
>>> exit
```

### Solution 2: Créer une notification test

```bash
php artisan tinker
>>> $user = User::first()
>>> Notification::create(['user_id' => $user->id, 'type' => 'info', 'title' => 'Test', 'message' => 'Test'])
>>> exit
```

### Solution 3: Rafraîchir la page

Appuyer sur F5 pour recharger complètement la page.

## 🚨 Problème: Erreur 401 Unauthorized

### Solution 1: Vérifier le token

```javascript
// Console (F12)
localStorage.clear()
// Puis se reconnecter
```

### Solution 2: Vérifier Sanctum

**Fichier: `hr-system-backend/config/sanctum.php`**

```php
'stateful' => explode(',', env('SANCTUM_STATEFUL_DOMAINS', 'localhost,localhost:3000')),
```

## 🚨 Problème: Erreur "Class not found"

### Solution: Régénérer l'autoload

```bash
cd hr-system-backend
composer dump-autoload
php artisan optimize:clear
```

## 🚨 Problème: Migration échoue

### Solution 1: Supprimer la base et recréer

```bash
cd hr-system-backend
rm database/database.sqlite
touch database/database.sqlite
php artisan migrate:fresh --seed
```

### Solution 2: Vérifier les migrations

```bash
php artisan migrate:status
```

## 🚨 Problème: Redirection infinie

### Solution: Vérifier AuthContext

**Fichier: `hr-system-frontend/src/context/AuthContext.js`**

Vérifier que `loading` passe bien à `false` après le chargement.

```javascript
// Console (F12)
localStorage.clear()
// Recharger la page
```

## 🔧 Commandes de réparation rapide

### Tout réinitialiser (Backend)

```bash
cd hr-system-backend
php artisan optimize:clear
composer dump-autoload
php artisan migrate:fresh --seed
php artisan storage:link
```

### Tout réinitialiser (Frontend)

```bash
cd hr-system-frontend
rm -rf node_modules package-lock.json
npm install
```

### Vider tous les caches

```bash
# Backend
cd hr-system-backend
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear

# Frontend (navigateur)
# F12 → Application → Clear storage
```

## 📞 Checklist de dépannage

Suivre dans l'ordre:

1. ✅ Les deux serveurs tournent? (backend + frontend)
2. ✅ La base de données existe? (`database/database.sqlite`)
3. ✅ Les migrations sont exécutées? (`php artisan migrate:status`)
4. ✅ Les données existent? (`php artisan tinker` → `User::count()`)
5. ✅ Le fichier .env existe? (`hr-system-backend/.env`)
6. ✅ CORS configuré? (`config/cors.php`)
7. ✅ Token dans localStorage? (F12 → Console → `localStorage.getItem('token')`)
8. ✅ Pas d'erreurs dans la console? (F12 → Console)
9. ✅ Pas d'erreurs dans les logs? (`storage/logs/laravel.log`)

## 🎯 Test rapide du système

```bash
# 1. Backend répond?
curl http://localhost:8000

# 2. API répond?
curl http://localhost:8000/api/departments

# 3. Frontend répond?
curl http://localhost:3000

# 4. Connexion fonctionne?
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"password"}'
```

Si tous ces tests passent, le système fonctionne! 🎉

## 🆘 Dernier recours

Si rien ne fonctionne, tout réinstaller:

```bash
# Backend
cd hr-system-backend
rm -rf vendor
rm database/database.sqlite
composer install
touch database/database.sqlite
php artisan key:generate
php artisan migrate:fresh --seed
php artisan storage:link

# Frontend
cd hr-system-frontend
rm -rf node_modules package-lock.json
npm install

# Démarrer
cd hr-system-backend && php artisan serve
cd hr-system-frontend && npm start
```

## 📚 Documentation complète

Pour plus de détails, consulter:
- `TROUBLESHOOTING.md` - Guide complet de résolution
- `DEMARRAGE_RAPIDE.md` - Guide de démarrage
- `VERIFICATION_FINALE.md` - Checklist complète

---

**La plupart des problèmes se résolvent en redémarrant les serveurs ou en recréant la base de données! 🚀**
