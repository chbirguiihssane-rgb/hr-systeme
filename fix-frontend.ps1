# Script pour corriger les problèmes du frontend

Write-Host "🔧 Nettoyage du cache frontend..." -ForegroundColor Cyan

# Aller dans le dossier frontend
Set-Location hr-system-frontend

# Supprimer node_modules et le cache
Write-Host "📦 Suppression de node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force node_modules
}

# Supprimer le dossier build
Write-Host "🗑️ Suppression du dossier build..." -ForegroundColor Yellow
if (Test-Path "build") {
    Remove-Item -Recurse -Force build
}

# Supprimer package-lock.json
Write-Host "🗑️ Suppression de package-lock.json..." -ForegroundColor Yellow
if (Test-Path "package-lock.json") {
    Remove-Item -Force package-lock.json
}

# Réinstaller les dépendances
Write-Host "📥 Réinstallation des dépendances..." -ForegroundColor Green
npm install

Write-Host "✅ Nettoyage terminé!" -ForegroundColor Green
Write-Host ""
Write-Host "Pour démarrer le frontend, exécutez:" -ForegroundColor Cyan
Write-Host "cd hr-system-frontend" -ForegroundColor White
Write-Host "npm start" -ForegroundColor White

Set-Location ..
