@echo off
chcp 65001 >nul
title OptiDeal - Cumuls et Remboursements
echo ====================================================
echo   OptiDeal - Optimiseur de Promotions Courses
echo ====================================================
cd /d "%~dp0"
if not exist node_modules (
    echo [*] Installation des dependances...
    call npm install
)
echo [*] Demarrage de l'interface...
start http://localhost:5173
call npm run dev
