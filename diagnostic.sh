#!/bin/bash

# Script de diagnostic HR System
echo "🔍 DIAGNOSTIC HR SYSTEM"
echo "======================="
echo ""

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Fonction de test
test_command() {
    if eval "$1" > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} $2"
        return 0
    else
        echo -e "${RED}✗${NC} $2"
        return 1
    fi
}

# 1. Vérifier PHP
echo "📦 Vérification des dépendances..."
php --version | head -n 1
test_command "php --version" "PHP installé"

# 2. Vérifier Composer
test_command "composer --version" "Composer installé"

# 3. Vérifier Node.js
node --version
test_command "node --version" "Node.js installé"

# 4. Vérifier npm
npm --version
test_command "npm --version" "npm installé"

echo ""
echo "🗄️  Vérification de la base de données..."

# 5. Vérifier la base de données
cd hr-system-backend
if [ -f "database/database.sqlite" ]; then
    echo -e "${GREEN}✓${NC} Base de données existe"
else
    echo -e "${RED}✗${NC} Base de données manquante"
fi

# 6. Vérifier les migrations
php artisan migrate:status > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓${NC} Migrations exécutées"
else
    echo -e "${RED}✗${NC} Problème avec les migrations"
fi

echo ""
echo "📁 Vérification des fichiers..."

# 7. Vérifier .env
if [ -f ".env" ]; then
    echo -e "${GREEN}✓${NC} Fichier .env existe"
else
    echo -e "${RED}✗${NC} Fichier .env manquant"
fi

# 8. Vérifier vendor
if [ -d "vendor" ]; then
    echo -e "${GREEN}✓${NC} Dépendances backend installées"
else
    echo -e "${RED}✗${NC} Dépendances backend manquantes (composer install)"
fi

cd ../hr-system-frontend

# 9. Vérifier node_modules
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} Dépendances frontend installées"
else
    echo -e "${RED}✗${NC} Dépendances frontend manquantes (npm install)"
fi

echo ""
echo "🌐 Vérification des serveurs..."

# 10. Vérifier si le backend tourne
if curl -s http://localhost:8000 > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} Backend accessible (port 8000)"
else
    echo -e "${YELLOW}⚠${NC} Backend non accessible (démarrer avec: php artisan serve)"
fi

# 11. Vérifier si le frontend tourne
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} Frontend accessible (port 3000)"
else
    echo -e "${YELLOW}⚠${NC} Frontend non accessible (démarrer avec: npm start)"
fi

echo ""
echo "🧪 Test de l'API..."

# 12. Tester une route API
cd ../hr-system-backend
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/api/departments 2>/dev/null)
if [ "$RESPONSE" = "200" ] || [ "$RESPONSE" = "401" ]; then
    echo -e "${GREEN}✓${NC} API répond (code: $RESPONSE)"
else
    echo -e "${YELLOW}⚠${NC} API ne répond pas ou erreur (code: $RESPONSE)"
fi

echo ""
echo "📊 Statistiques de la base de données..."

# 13. Compter les utilisateurs
USER_COUNT=$(php artisan tinker --execute="echo User::count();" 2>/dev/null | tail -n 1)
echo "   Utilisateurs: $USER_COUNT"

# 14. Compter les départements
DEPT_COUNT=$(php artisan tinker --execute="echo Department::count();" 2>/dev/null | tail -n 1)
echo "   Départements: $DEPT_COUNT"

# 15. Compter les postes
POS_COUNT=$(php artisan tinker --execute="echo Position::count();" 2>/dev/null | tail -n 1)
echo "   Postes: $POS_COUNT"

echo ""
echo "✅ Diagnostic terminé!"
echo ""
echo "📝 Actions recommandées:"
echo "   1. Si le backend n'est pas accessible: cd hr-system-backend && php artisan serve"
echo "   2. Si le frontend n'est pas accessible: cd hr-system-frontend && npm start"
echo "   3. Si la base est vide: cd hr-system-backend && php artisan migrate:fresh --seed"
echo ""
