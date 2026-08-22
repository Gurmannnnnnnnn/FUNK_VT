@echo off
title FUNK-SYSTEM SERVER
echo Lade Abhaengigkeiten...
call npm install express socket.io
echo.
echo ========================================================
echo ERMITTLE NETZWERK-IP ADRESSEN:
echo (Mitschueler muessen eine dieser IPs benutzen!)
echo ========================================================
echo.
node -e "const os = require('os'); const nets = os.networkInterfaces(); for (const name of Object.keys(nets)) { for (const net of nets[name]) { if (net.family === 'IPv4') { console.log(name + ': ' + net.address); } } }"
echo.
echo ========================================================
echo Starte Server auf Port 3000...
echo ========================================================
node server.js
pause