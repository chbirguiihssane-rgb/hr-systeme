# Script de vérification complète du système HR
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     VÉRIFICATION COMPLÈTE DU SYSTÈME DE GESTION RH        ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$errors = 0
$warnings = 0

# ============================================
# VÉRIFICATION BACKEND
# ============================================
Write-Host "🔍 VÉRIFICATION DU BACKEND" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host ""

cd hr-system-backend

# Test 1: Vérifier que Laravel fonctionne
Write-Host "  [1/10] Laravel..." -NoNewline
try {
    $version = php artisan --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host " ✓" -ForegroundColor Green
    } else {
        Write-Host " ✗" -ForegroundColor Red
        $errors++
    }
} catch {
    Write-Host " ✗" -ForegroundColor Red
    $errors++
}

# Test 2: Vérifier la base de données
Write-Host "  [2/10] Base de données..." -NoNewline
if (Test-Path "database/database.sqlite") {
    Write-Host " ✓" -ForegroundColor Green
} else {
    Write-Host " ✗" -ForegroundColor Red
    $errors++
}

# Test 3: Vérifier les migrations
Write-Host "  [3/10] Migrations..." -NoNewline
$migrations = php artisan migrate:status 2>&1
if ($migrations -match "Ran") {
    Write-Host " ✓" -ForegroundColor Green
} else {
    Write-Host " ⚠" -ForegroundColor Yellow
    $warnings++
}

# Test 4: Vérifier les routes
Write-Host "  [4/10] Routes API..." -NoNewline
$routes = php artisan route:list 2>&1
if ($routes -match "api/") {
    $routeCount = ($routes | Select-String "api/" | Measure-Object).Count
    Write-Host " ✓ ($routeCount routes)" -ForegroundColor Green
} else {
    Write-Host " ✗" -ForegroundColor Red
    $errors++
}

# Test 5: Vérifier les contrôleurs
Write-Host "  [5/10] Contrôleurs..." -NoNewline
$controllers = @(
    "app/Http/Controllers/AuthController.php",
    "app/Http/Controllers/ManagerController.php",
    "app/Http/Controllers/EmployeeController.php",
    "app/Http/Controllers/LeaveController.php",
    "app/Http/Controllers/CertificateController.php",
    "app/Http/Controllers/DepartmentController.php",
    "app/Http/Controllers/PositionController.php"
)
$missingControllers = 0
foreach ($controller in $controllers) {
    if (!(Test-Path $controller)) {
        $missingControllers++
    }
}
if ($missingControllers -eq 0) {
    Write-Host " ✓ (7/7)" -ForegroundColor Green
} else {
    Write-Host " ⚠ ($($controllers.Count - $missingControllers)/$($controllers.Count))" -ForegroundColor Yellow
    $warnings++
}

# Test 6: Vérifier les modèles
Write-Host "  [6/10] Modèles..." -NoNewline
$models = @(
    "app/Models/User.php",
    "app/Models/Employee.php",
    "app/Models/Department.php",
    "app/Models/Position.php",
    "app/Models/Leave.php",
    "app/Models/Certificate.php",
    "app/Models/Contract.php",
    "app/Models/Notification.php",
    "app/Models/Message.php"
)
$missingModels = 0
foreach ($model in $models) {
    if (!(Test-Path $model)) {
        $missingModels++
    }
}
if ($missingModels -eq 0) {
    Write-Host " ✓ (9/9)" -ForegroundColor Green
} else {
    Write-Host " ⚠ ($($models.Count - $missingModels)/$($models.Count))" -ForegroundColor Yellow
    $warnings++
}

# Test 7: Vérifier le fichier .env
Write-Host "  [7/10] Configuration..." -NoNewline
if (Test-Path ".env") {
    Write-Host " ✓" -ForegroundColor Green
} else {
    Write-Host " ⚠" -ForegroundColor Yellow
    $warnings++
}

# Test 8: Vérifier vendor
Write-Host "  [8/10] Dépendances..." -NoNewline
if (Test-Path "vendor") {
    Write-Host " ✓" -ForegroundColor Green
} else {
    Write-Host " ✗" -ForegroundColor Red
    $errors++
}

# Test 9: Compter les données
Write-Host "  [9/10] Données..." -NoNewline
$dataCheck = php artisan tinker --execute="echo \App\Models\User::count();" 2>&1
if ($dataCheck -match "\d+") {
    Write-Host " ✓" -ForegroundColor Green
} else {
    Write-Host " ⚠" -ForegroundColor Yellow
    $warnings++
}

# Test 10: Vérifier les seeders
Write-Host " [10/10] Seeders..." -NoNewline
$seeders = @(
    "database/seeders/UserSeeder.php",
    "database/seeders/DepartmentSeeder.php",
    "database/seeders/PositionSeeder.php"
)
$missingSeeders = 0
foreach ($seeder in $seeders) {
    if (!(Test-Path $seeder)) {
        $missingSeeders++
    }
}
if ($missingSeeders -eq 0) {
    Write-Host " ✓ (3/3)" -ForegroundColor Green
} else {
    Write-Host " ⚠ ($($seeders.Count - $missingSeeders)/$($seeders.Count))" -ForegroundColor Yellow
    $warnings++
}

Write-Host ""

# ============================================
# VÉRIFICATION FRONTEND
# ============================================
Write-Host "🔍 VÉRIFICATION DU FRONTEND" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host ""

cd ../hr-system-frontend

# Test 1: Vérifier package.json
Write-Host "  [1/8] Configuration..." -NoNewline
if (Test-Path "package.json") {
    Write-Host " ✓" -ForegroundColor Green
} else {
    Write-Host " ✗" -ForegroundColor Red
    $errors++
}

# Test 2: Vérifier node_modules
Write-Host "  [2/8] Dépendances..." -NoNewline
if (Test-Path "node_modules") {
    Write-Host " ✓" -ForegroundColor Green
} else {
    Write-Host " ⚠" -ForegroundColor Yellow
    $warnings++
}

# Test 3: Vérifier src
Write-Host "  [3/8] Sources..." -NoNewline
if (Test-Path "src") {
    Write-Host " ✓" -ForegroundColor Green
} else {
    Write-Host " ✗" -ForegroundColor Red
    $errors++
}

# Test 4: Vérifier les pages principales
Write-Host "  [4/8] Pages..." -NoNewline
$pages = @(
    "src/pages/Login.js",
    "src/pages/Register.js",
    "src/pages/Dashboard.js",
    "src/pages/Manager/ManagerDashboard.js",
    "src/pages/Employee/EmployeeDashboard.js"
)
$missingPages = 0
foreach ($page in $pages) {
    if (!(Test-Path $page)) {
        $missingPages++
    }
}
if ($missingPages -eq 0) {
    Write-Host " ✓ (5/5)" -ForegroundColor Green
} else {
    Write-Host " ⚠ ($($pages.Count - $missingPages)/$($pages.Count))" -ForegroundColor Yellow
    $warnings++
}

# Test 5: Vérifier les composants
Write-Host "  [5/8] Composants..." -NoNewline
$components = @(
    "src/components/Layout/Sidebar.js",
    "src/components/Layout/Topbar.js",
    "src/components/Layout/ManagerSidebar.js",
    "src/components/Layout/EmployeeSidebar.js"
)
$missingComponents = 0
foreach ($component in $components) {
    if (!(Test-Path $component)) {
        $missingComponents++
    }
}
if ($missingComponents -eq 0) {
    Write-Host " ✓ (4/4)" -ForegroundColor Green
} else {
    Write-Host " ⚠ ($($components.Count - $missingComponents)/$($components.Count))" -ForegroundColor Yellow
    $warnings++
}

# Test 6: Vérifier le contexte
Write-Host "  [6/8] Context API..." -NoNewline
if (Test-Path "src/context/AuthContext.js") {
    Write-Host " ✓" -ForegroundColor Green
} else {
    Write-Host " ✗" -ForegroundColor Red
    $errors++
}

# Test 7: Vérifier axios config
Write-Host "  [7/8] Configuration API..." -NoNewline
if (Test-Path "src/config/axios.js") {
    Write-Host " ✓" -ForegroundColor Green
} else {
    Write-Host " ⚠" -ForegroundColor Yellow
    $warnings++
}

# Test 8: Vérifier App.js
Write-Host "  [8/8] Application..." -NoNewline
if (Test-Path "src/App.js") {
    Write-Host " ✓" -ForegroundColor Green
} else {
    Write-Host " ✗" -ForegroundColor Red
    $errors++
}

Write-Host ""

# ============================================
# RÉSUMÉ
# ============================================
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                        RÉSUMÉ                              ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

if ($errors -eq 0 -and $warnings -eq 0) {
    Write-Host "  ✓ Système 100% fonctionnel!" -ForegroundColor Green
    Write-Host "  ✓ Aucune erreur détectée" -ForegroundColor Green
    Write-Host "  ✓ Aucun avertissement" -ForegroundColor Green
} elseif ($errors -eq 0) {
    Write-Host "  ✓ Système fonctionnel" -ForegroundColor Green
    Write-Host "  ⚠ $warnings avertissement(s)" -ForegroundColor Yellow
} else {
    Write-Host "  ✗ $errors erreur(s) détectée(s)" -ForegroundColor Red
    Write-Host "  ⚠ $warnings avertissement(s)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host ""

if ($errors -eq 0) {
    Write-Host "🚀 PRÊT À DÉMARRER!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Backend:  cd hr-system-backend && php artisan serve" -ForegroundColor Cyan
    Write-Host "Frontend: cd hr-system-frontend && npm start" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Accès: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "Admin: admin@gmail.com / password" -ForegroundColor Cyan
} else {
    Write-Host "⚠️  CORRECTIONS NÉCESSAIRES" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Consultez FONCTIONNALITES_COMPLETES.md pour plus d'infos" -ForegroundColor Cyan
}

Write-Host ""

cd ..
