@echo off
title Birthday Website Server
cd /d "%~dp0"

echo ==================================================
echo   BIRTHDAY WEBSITE - LOCAL SERVER
echo ==================================================
echo.

for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /R /C:"IPv4 Address"') do (
    for /f "tokens=1" %%b in ("%%a") do set "LOCAL_IP=%%b"
)

echo  Buka di Laptop : http://localhost:8123
if defined LOCAL_IP (
    echo  Buka di HP     : http://%LOCAL_IP%:8123
) else (
    echo  Buka di HP     : Cek IP dengan ipconfig lalu akses http://IP-KAMU:8123
)
echo.
echo  Catatan:
echo  - Pastikan Laptop dan HP di Wi-Fi yang sama.
echo  - Jika tidak terupdate di HP, tambah /?v=1 di ujung link.
echo  - Tekan Ctrl + C atau tutup jendela ini untuk berhenti.
echo ==================================================
echo.

start "" "http://localhost:8123"
python server.py

echo.
echo Server berhenti. Jika error, pastikan Python sudah terinstall.
pause
