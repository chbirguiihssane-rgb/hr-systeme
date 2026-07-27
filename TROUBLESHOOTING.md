# 🔧 GUIDE DE RÉSOLUTION DE PROBLÈMES - HR SYSTEM

## 📋 Problèmes courants et solutions

### 1. ❌ Le backend ne démarre pas (Laravel)

**Problème:** `php artisan serve` ne fonctionne pas

**Solutions:**

```bash
# Vérifier la version PHP (doit être >= 8.2)
php --version

# Installer les dépendances
cd hr-system-backend
composer install

# Vérifier le fichier .env
cp .env.example .env

# Générer la clé d'application
php artisan key:generate

# Vérifier les migrations
php artisan migrate:status

# Si nécessaire, recréer la base de données
php artisan migrate:fresh --seed

# Démarrer le serveur
php artisan serve
```

**Port déjà utilisé:**
```bash
# Utiliser un autre port
php artisan serve --port=8001
```

### 2. ❌ Le frontend ne démarre pas (React)

**Problème:** `npm start` échoue

**Solutions:**

```bash
cd hr-system-frontend

# Supprimer node_modules et package-lock.json
rm -rf node_modules package-lock.json

# Réinstaller les dépendances
npm install

# Démarrer l'application
npm start
```

**Port 3000 déjà utilisé:**
```bash
# Windows
set PORT=3001 && npm start

# Linux/Mac
PORT=3001 npm start
```

### 3. ❌ Erreur CORS (Cross-Origin)

**Problème:** Le frontend ne peut pas communiquer avec le backend

**Solution:**

Vérifier `hr-system-backend/config/cors.php`:

```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_origins' => ['http://localhost:3000'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
'supports_credentials' => true,
```

### 4. ❌ Erreur 401 Unauthorized

**Problème:** Les requêtes API retournent 401

**Solutions:**

1. **Vérifier le token:**
```javascript
// Dans la console du navigateur (F12)
console.log(localStorage.getItem('token'));
```

2. **Se reconnecter:**
- Déconnexion
- Vider le localStorage
- Se reconnecter

3. **Vérifier axios.js:**
```javascript
// hr-system-frontend/src/config/axios.js
baseURL: 'http://localhost:8000/api'
```

### 5. ❌ Base de données vide

**Problème:** Pas de données après connexion

**Solution:**

```bash
cd hr-system-backend

# Recréer la base de données avec les données de test
php artisan migrate:fresh --seed

# Vérifier les données
php artisan tinker
>>> User::count()
>>> Department::count()
>>> Position::count()
```

### 6. ❌ Photos d'employés ne s'affichent pas

**Problème:** Les images ne se chargent pas

**Solutions:**

1. **Créer le lien symbolique:**
```bash
cd hr-system-backend
php artisan storage:link
```

2. **Vérifier les permissions:**
```bash
# Linux/Mac
chmod -R 775 storage
chmod -R 775 public/uploads

# Windows (PowerShell en admin)
icacls storage /grant Everyone:F /T
icacls public\uploads /grant Everyone:F /T
```

3. **Vérifier le dossier:**
```bash
# Le dossier doit exister
ls public/uploads/employees
```

### 7. ❌ Erreur "Class not found"

**Problème:** Laravel ne trouve pas les classes

**Solution:**

```bash
cd hr-system-backend

# Régénérer l'autoload
composer dump-autoload

# Vider le cache
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear
```

### 8. ❌ Notifications ne fonctionnent pas

**Problème:** Les notifications ne s'affichent pas

**Solutions:**

1. **Vérifier la table notifications:**
```bash
php artisan tinker
>>> Notification::count()
>>> Notification::latest()->first()
```

2. **Vérifier le code frontend:**
```javascript
// Vérifier dans la console
console.log('Notifications:', notifications);
```

3. **Rafraîchir la page:**
- Les notifications se chargent au montage du composant
- Appuyer sur F5 pour recharger

### 9. ❌ Erreur "Route not found"

**Problème:** 404 sur les routes API

**Solutions:**

1. **Vérifier les routes:**
```bash
cd hr-system-backend
php artisan route:list
```

2. **Vérifier l'URL dans axios:**
```javascript
// Doit être: http://localhost:8000/api
console.log(axiosInstance.defaults.baseURL);
```

### 10. ❌ Problème de connexion

**Problème:** Impossible de se connecter

**Solutions:**

1. **Vérifier les comptes de test:**
```
Admin: admin@gmail.com / password
Manager: manager@gmail.com / password
Employee: employee@gmail.com / password
```

2. **Recréer les utilisateurs:**
```bash
php artisan migrate:fresh --seed
```

3. **Vérifier la console du navigateur:**
- Ouvrir F12
- Onglet Console
- Vérifier les erreurs

## 🚀 Démarrage rapide (sans erreurs)

### Étape 1: Backend
```bash
cd hr-system-backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve
```

### Étape 2: Frontend (nouveau terminal)
```bash
cd hr-system-frontend
npm install
npm start
```

### Étape 3: Tester
1. Ouvrir http://localhost:3000
2. Se connecter avec admin@gmail.com / password
3. Vérifier le dashboard

## 🔍 Vérifications système

### Vérifier que tout fonctionne:

```bash
# Backend
curl http://localhost:8000/api/departments

# Frontend
curl http://localhost:3000
```

### Vérifier les logs:

```bash
# Laravel logs
tail -f hr-system-backend/storage/logs/laravel.log

# React logs
# Voir directement dans le terminal où npm start est lancé
```

## 📞 Commandes utiles

```bash
# Vider tous les caches Laravel
php artisan optimize:clear

# Recréer la base de données
php artisan migrate:fresh --seed

# Vérifier la configuration
php artisan config:show

# Tester une route API
php artisan tinker
>>> $user = User::first()
>>> $user->createToken('test')->plainTextToken

# Voir les routes
php artisan route:list --path=api

# Vérifier les migrations
php artisan migrate:status
```

## 🆘 Problème non résolu?

1. **Vérifier les logs:**
   - Backend: `hr-system-backend/storage/logs/laravel.log`
   - Frontend: Console du navigateur (F12)

2. **Recréer tout:**
```bash
# Backend
cd hr-system-backend
rm -rf vendor
composer install
php artisan migrate:fresh --seed

# Frontend
cd hr-system-frontend
rm -rf node_modules package-lock.json
npm install
```

3. **Vérifier les versions:**
```bash
php --version    # >= 8.2
node --version   # >= 18
npm --version    # >= 9
```

## ✅ Checklist de vérification

- [ ] PHP >= 8.2 installé
- [ ] Composer installé
- [ ] Node.js >= 18 installé
- [ ] Backend démarre sur port 8000
- [ ] Frontend démarre sur port 3000
- [ ] Base de données créée et seedée
- [ ] Fichier .env configuré
- [ ] CORS configuré correctement
- [ ] Peut se connecter avec admin@gmail.com
- [ ] Dashboard s'affiche correctement
- [ ] API répond aux requêtes

## 🎯 Tests rapides

```bash
# Test 1: Backend fonctionne
curl http://localhost:8000/api/departments

# Test 2: Authentification fonctionne
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"password"}'

# Test 3: Frontend accessible
curl http://localhost:3000
```

Si tous ces tests passent, le système fonctionne correctement! 🎉
