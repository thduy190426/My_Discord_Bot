@echo off
cd /d "%~dp0"
call pm2 restart discord-bot || call pm2 start src/index.js --name "discord-bot"
