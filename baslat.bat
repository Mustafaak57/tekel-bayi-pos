@echo off
title Tekel Bayi POS Baslatici
echo ==============================================
echo Tekel Bayi POS Sistemi ve API Baslatiliyor...
echo ==============================================

:: API (Backend) Klasörüne gir ve çalıştır
cd /d "%~dp0\server"
start "Tekel API Sunucusu" cmd /k "python -m uvicorn main:app --reload --port 8000"

:: Arayüz (Frontend) Klasörüne gir ve çalıştır
cd /d "%~dp0\tekel-bayi-ui"
start "Tekel POS Arayuzu" cmd /k "npm run dev -- --host 127.0.0.1"

echo.
echo Sunucular ayaga kaldirildi! 4 saniye icinde tarayici otomatik acilacak...
timeout /t 4 /nobreak >nul

:: Tarayiciyi baslat
start http://127.0.0.1:5173/

echo.
echo Islem tamamlandi! Bu siyah pencereyi (Baslatici) kapatabilirsiniz.
echo (Acilan diger iki terminal sunucu pencereleridir, projede calisirken onlari acik tutun)
timeout /t 5 >nul
exit
