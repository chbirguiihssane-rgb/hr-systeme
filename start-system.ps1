# Script de demarrage HR System
Write-Host "================================" -ForegroundColor Cyan
Write-Host "   HR SYSTEM - DEMARRAGE" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Verifier PHP
Write-Host "Verification de PHP..." -ForegroundColor Yellow
try {
    $phpVersion = php --version 2>&1 | Select-Object -First 1
    Write-Host $phpVersion -ForegroundColor Green
} catch {
    Write-Host "ERREUR: PHP non installe!" -ForegroundColor Red
    exit 1
}

# Verifier Node
Write-Host "Verification de Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "Node.js $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "ERREUR: Node.js non installe!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Demarrage du backend..." -ForegroundColor Yellow
Write-Host "URL: http://localhost:8000" -ForegroundColor Cyan
Write-Host ""

# Demarrer le backend dans un nouveau terminal
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\hr-system-backend'; php -S 127.0.0.1:8000 -t public"

Write-Host "Attente de 3 secondes..." -ForegroundColor Gray
Start-Sleep -Seconds 3

Write-Host ""
Write-Host "Demarrage du frontend..." -ForegroundColor Yellow
Write-Host "URL: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""

# Demarrer le frontend dans un nouveau terminal
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\hr-system-frontend'; npm start"

Write-Host ""
Write-Host "================================" -ForegroundColor Green
Write-Host "   SYSTEME DEMARRE!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""
Write-Host "Backend:  http://localhost:8000" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Comptes de test:" -ForegroundColor Yellow
Write-Host "  Admin:    admin@gmail.com / password" -ForegroundColor White
Write-Host "  Manager:  manager@gmail.com / password" -ForegroundColor White
Write-Host "  Employee: employee@gmail.com / password" -ForegroundColor White
Write-Host ""
Write-Host "Appuyez sur une touche pour fermer..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
