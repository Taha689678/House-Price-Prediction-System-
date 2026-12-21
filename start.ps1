# Starts the API and the web app, each in its own window.
# Run from the project root:  .\start.ps1
$root = $PSScriptRoot
$python = Join-Path $root 'backend\.venv\Scripts\python.exe'

if (-not (Test-Path $python)) { Write-Error 'Backend not installed. See README.md, Installation.'; exit 1 }
if (-not (Test-Path (Join-Path $root 'frontend\node_modules'))) { Write-Error 'Frontend not installed. See README.md, Installation.'; exit 1 }
if (-not (Test-Path (Join-Path $root 'backend\saved_models\house_price_model.joblib'))) {
    Write-Warning 'No trained model. The app will start but cannot predict. See README.md, Training.'
}

Start-Process powershell -WorkingDirectory (Join-Path $root 'backend') -ArgumentList '-NoExit', '-Command', '.\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000'
Start-Process powershell -WorkingDirectory (Join-Path $root 'frontend') -ArgumentList '-NoExit', '-Command', 'npm run dev'
Write-Host 'Open http://localhost:5173'
