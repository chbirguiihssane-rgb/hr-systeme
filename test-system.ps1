# Script de test complet du système HR
Write-Host "=== TEST DU SYSTÈME HR ===" -ForegroundColor Cyan
Write-Host ""

# Test 1: Vérifier la base de données
Write-Host "1. Vérification de la base de données..." -ForegroundColor Yellow
cd hr-system-backend
php artisan db:show
Write-Host ""

# Test 2: Vérifier les routes
Write-Host "2. Vérification des routes manager..." -ForegroundColor Yellow
php artisan route:list --path=manager
Write-Host ""

# Test 3: Vérifier les routes d'approbation
Write-Host "3. Vérification des routes d'approbation..." -ForegroundColor Yellow
php artisan route:list --path=users
Write-Host ""

# Test 4: Compter les utilisateurs
Write-Host "4. Statistiques de la base de données..." -ForegroundColor Yellow
php artisan tinker --execute="
echo 'Total utilisateurs: ' . \App\Models\User::count() . PHP_EOL;
echo 'Utilisateurs en attente: ' . \App\Models\User::where('approved', false)->count() . PHP_EOL;
echo 'Total employés: ' . \App\Models\Employee::count() . PHP_EOL;
echo 'Total départements: ' . \App\Models\Department::count() . PHP_EOL;
echo 'Total positions: ' . \App\Models\Position::count() . PHP_EOL;
"
Write-Host ""

# Test 5: Vérifier les migrations
Write-Host "5. Vérification des migrations..." -ForegroundColor Yellow
php artisan migrate:status
Write-Host ""

Write-Host "=== TEST TERMINÉ ===" -ForegroundColor Green
Write-Host ""
Write-Host "Pour tester l'approbation:" -ForegroundColor Cyan
Write-Host "1. Créez un compte employé via http://localhost:3000/register"
Write-Host "2. Connectez-vous en tant qu'admin: admin@gmail.com / password"
Write-Host "3. Allez dans 'Demandes d'accès' et approuvez l'utilisateur"
Write-Host "4. Vérifiez que l'employé apparaît dans la liste des employés"
Write-Host ""

cd ..
