# 🔧 Correction Rapide des Erreurs Frontend

## Problème: Erreur "AllEmployees.js" ou erreurs de compilation

### Cause
Cache du compilateur React qui référence des fichiers qui n'existent plus.

### Solution Rapide

#### Option 1: Nettoyer le cache manuellement
```bash
cd hr-system-frontend
rm -rf node_modules
rm -rf build
rm package-lock.json
npm install
npm start
```

#### Option 2: Utiliser le script automatique
```powershell
.\fix-frontend.ps1
cd hr-system-frontend
npm start
```

#### Option 3: Nettoyer uniquement le cache React
```bash
cd hr-system-frontend
rm -rf node_modules/.cache
npm start
```

## Autres Problèmes Courants

### 1. Port 3000 déjà utilisé
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Ou changer le port
set PORT=3001 && npm start
```

### 2. Erreur "Cannot find module"
```bash
cd hr-system-frontend
npm install
```

### 3. Erreur de connexion au backend
- Vérifier que le backend tourne sur http://localhost:8000
- Vérifier le fichier `hr-system-frontend/src/config/axios.js`

### 4. Page blanche après connexion
- Vider le cache du navigateur (Ctrl+Shift+Delete)
- Vérifier la console du navigateur (F12)
- Vérifier que le token est stocké dans localStorage

## Vérification Rapide

### Backend
```bash
cd hr-system-backend
php artisan serve
# Devrait afficher: Server started on http://localhost:8000
```

### Frontend
```bash
cd hr-system-frontend
npm start
# Devrait ouvrir http://localhost:3000
```

### Base de données
```bash
cd hr-system-backend
php artisan migrate:fresh --seed
# Recrée la base de données avec les données de test
```

## Comptes de Test

- **Admin**: admin@gmail.com / password
- **Manager**: manager@gmail.com / password
- **Employee**: employee@gmail.com / password

## Si rien ne fonctionne

1. Arrêter tous les serveurs (Ctrl+C)
2. Exécuter le script de nettoyage complet:
```powershell
.\fix-frontend.ps1
```
3. Redémarrer le backend:
```bash
cd hr-system-backend
php artisan serve
```
4. Redémarrer le frontend:
```bash
cd hr-system-frontend
npm start
```

## Support

Si le problème persiste:
1. Vérifier les logs dans la console du navigateur (F12)
2. Vérifier les logs du terminal backend
3. Vérifier les logs du terminal frontend
4. Prendre une capture d'écran de l'erreur
