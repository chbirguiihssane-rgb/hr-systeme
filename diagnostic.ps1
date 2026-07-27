# Script de diagnostic HR System pour Windows
Write-Host "🔍 DIAGNOSTIC HR SYSTEM" -ForegroundColor Cyan
Write-Host "=======================" -ForegroundColor Cyan
Write-Host ""

function Test-Command {
    param($Command, $Description)
    try {
        Invoke-Expression $Command | Out-Null
        Write-Host "✓ $Description" -ForegroundColor Green
        return $true
    } catch {
        Write-Host "✗ $Description" -ForegroundColor Red
        return $false
    }
}

# 1. Vérifier PHP
Write-Host "📦 Vérification des dépendances..." -ForegroundColor Yellow
try {
    $phpVersion = php --version 2>&1 | Select-Object -First 1
    Write-Host $phpVersion
    Write-Host "✓ PHP installé" -ForegroundColor Green
} catch {
    Write-Host "✗ PHP non installé" -ForegroundColor Red
}

# 2. Vérifier Composer
Test-Command "composer --version" "Composer installé"

# 3. Vérifier Node.js
try {
    $nodeVersion = node --version
    Write-Host $nodeVersion
    Write-Host "✓ Node.js installé" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js non installé" -ForegroundColor Red
}

# 4. Vérifier npm
try {
    $npmVersion = npm --version
    Write-Host "npm v$npmVersion"
    Write-Host "✓ npm installé" -ForegroundColor Green
} catch {
    Write-Host "✗ npm non installé" -ForegroundColor Red
}

Write-Host ""
Write-Host "Verification de la base de donnees..." -ForegroundColor Yellow

# 5. Vérifier la base de données
Set-Location hr-system-backend
if (Test-Path "database/database.sqlite") {
    Write-Host "✓ Base de données existe" -ForegroundColor Green
} else {
    Write-Host "✗ Base de données manquante" -ForegroundColor Red
}

# 6. Vérifier les migrations
try {
    php artisan migrate:status | Out-Null
    Write-Host "✓ Migrations exécutées" -ForegroundColor Green
} catch {
    Write-Host "✗ Problème avec les migrations" -ForegroundColor Red
}

Write-Host ""
Write-Host "📁 Vérification des fichiers..." -ForegroundColor Yellow

# 7. Vérifier .env
if (Test-Path ".env") {
    Write-Host "✓ Fichier .env existe" -ForegroundColor Green
} else {
    Write-Host "✗ Fichier .env manquant" -ForegroundColor Red
}

# 8. Vérifier vendor
if (Test-Path "vendor") {
    Write-Host "✓ Dépendances backend installées" -ForegroundColor Green
} else {
    Write-Host "✗ Dépendances backend manquantes (composer install)" -ForegroundColor Red
}

Set-Location ../hr-system-frontend

# 9. Vérifier node_modules
if (Test-Path "node_modules") {
    Write-Host "✓ Dépendances frontend installées" -ForegroundColor Green
} else {
    Write-Host "✗ Dépendances frontend manquantes (npm install)" -ForegroundColor Red
}

Write-Host ""
Write-Host "🌐 Vérification des serveurs..." -ForegroundColor Yellow

# 10. Vérifier si le backend tourne
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✓ Backend accessible (port 8000)" -ForegroundColor Green
} catch {
    Write-Host "⚠ Backend non accessible (démarrer avec: php artisan serve)" -ForegroundColor Yellow
}

# 11. Vérifier si le frontend tourne
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✓ Frontend accessible (port 3000)" -ForegroundColor Green
} catch {
    Write-Host "⚠ Frontend non accessible (démarrer avec: npm start)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🧪 Test de l'API..." -ForegroundColor Yellow

# 12. Tester une route API
Set-Location ../hr-system-backend
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/api/departments" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
    Write-Host "✓ API répond (code: $($response.StatusCode))" -ForegroundColor Green
} catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 401) {
        Write-Host "✓ API répond (code: 401 - authentification requise)" -ForegroundColor Green
    } else {
        Write-Host "⚠ API ne répond pas ou erreur" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "📊 Statistiques de la base de données..." -ForegroundColor Yellow

# 13. Compter les utilisateurs
try {
    $userCount = php artisan tinker --execute="echo App\Models\User::count();" 2>$null | Select-Object -Last 1
    Write-Host "   Utilisateurs: $userCount"
} catch {
    Write-Host "   Utilisateurs: Erreur"
}

# 14. Compter les départements
try {
    $deptCount = php artisan tinker --execute="echo App\Models\Department::count();" 2>$null | Select-Object -Last 1
    Write-Host "   Départements: $deptCount"
} catch {
    Write-Host "   Départements: Erreur"
}

# 15. Compter les postes
try {
    $posCount = php artisan tinker --execute="echo App\Models\Position::count();" 2>$null | Select-Object -Last 1
    Write-Host "   Postes: $posCount"
} catch {
    Write-Host "   Postes: Erreur"
}

Write-Host ""
Write-Host "✅ Diagnostic terminé!" -ForegroundColor Green
Write-Host ""
Write-Host "Actions recommandees:" -ForegroundColor Cyan
Write-Host "   1. Si le backend n est pas accessible:" -ForegroundColor White
Write-Host "      cd hr-system-backend; php artisan serve" -ForegroundColor Gray
Write-Host "   2. Si le frontend n est pas accessible:" -ForegroundColor White
Write-Host "      cd hr-system-frontend; npm start" -ForegroundColor Gray
Write-Host "   3. Si la base est vide:" -ForegroundColor White
Write-Host "      cd hr-system-backend; php artisan migrate:fresh --seed" -ForegroundColor Gray
Write-Host ""

Set-Location ..
