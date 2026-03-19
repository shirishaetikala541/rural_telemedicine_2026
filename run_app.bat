@echo off
echo Starting Rural Telemedicine Backend and Frontend...

start cmd /k "cd /d c:\rural_telemedicine_2026\server\server && npm start"
start cmd /k "cd /d c:\rural_telemedicine_2026\client\client && npm run dev"

echo Application is starting. Two new terminal windows have been opened.
