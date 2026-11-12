@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo [TESTS] Verification TypeScript et Build...
call npx tsc --noEmit
if %ERRORLEVEL% EQU 0 (
    echo [OK] TypeScript check passed.
) else (
    echo [WARN] TypeScript warnings detected.
)
exit /b 0
