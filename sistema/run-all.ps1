# run-all.ps1
# PowerShell script to create DB, install deps and start server + frontend in separate terminals.
# Usage: Open PowerShell in this folder and run:
#   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass; .\run-all.ps1

Set-StrictMode -Version Latest
$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $root

Write-Host "=== Atlantis setup script ===" -ForegroundColor Cyan

# Load .env if present
if (Test-Path ".env") {
    Write-Host "Loading .env..."
    Get-Content .env | ForEach-Object {
        if ($_ -match '^\s*#') { return }
        if ($_ -match '=') {
            $parts = $_ -split '=',2
            $k = $parts[0].Trim()
            $v = $parts[1].Trim()
            Set-Variable -Name $k -Value $v -Scope Script -Force
        }
    }
} else {
    Write-Host ".env not found; will prompt for DB credentials if needed." -ForegroundColor Yellow
}

# Defaults
if (-not (Get-Variable -Name DB_HOST -Scope Script -ErrorAction SilentlyContinue)) { $DB_HOST = 'localhost' }
if (-not (Get-Variable -Name DB_USER -Scope Script -ErrorAction SilentlyContinue)) { $DB_USER = 'root' }
if (-not (Get-Variable -Name DB_NAME -Scope Script -ErrorAction SilentlyContinue)) { $DB_NAME = 'atlantis' }
if (-not (Get-Variable -Name DB_PORT -Scope Script -ErrorAction SilentlyContinue)) { $DB_PORT = '3306' }

# Ensure mysql client exists
if (-not (Get-Command mysql -ErrorAction SilentlyContinue)) {
    Write-Host "MySQL client 'mysql' not found in PATH. Skipping DB creation. Please run db_schema.sql manually or install MySQL client." -ForegroundColor Red
} else {
    if (-not (Get-Variable -Name DB_PASSWORD -Scope Script -ErrorAction SilentlyContinue) -or $DB_PASSWORD -eq 'your_mysql_password_here' -or [string]::IsNullOrWhiteSpace($DB_PASSWORD)) {
        Write-Host "DB password not set in .env. The mysql client will prompt for password (press Enter if none)." -ForegroundColor Yellow
        $args = @('-h',$DB_HOST,'-P',$DB_PORT,'-u',$DB_USER,'-p')
    } else {
        # WARNING: passing password on command line may expose it to process list
        $args = @('-h',$DB_HOST,'-P',$DB_PORT,'-u',$DB_USER,"-p$DB_PASSWORD")
    }

    if (-not (Test-Path "db_schema.sql")) {
        Write-Host "db_schema.sql not found in $root. Skipping DB creation." -ForegroundColor Yellow
    } else {
        Write-Host "Applying DB schema from db_schema.sql..." -ForegroundColor Green
        try {
            $sql = Get-Content .\db_schema.sql -Raw
            $sql | & mysql @args
            Write-Host "DB schema applied (or mysql reported errors above)." -ForegroundColor Green
        } catch {
            Write-Host "Error executing DB schema: $_" -ForegroundColor Red
        }
    }
}

# Install frontend + server deps
Write-Host "Installing npm dependencies (this may take a while)..." -ForegroundColor Cyan
npm install

Write-Host "Installing server dependencies (express, mysql2, cors, dotenv)..." -ForegroundColor Cyan
npm install express mysql2 cors dotenv --save

# Start server and frontend in new PowerShell windows
Write-Host "Starting server in a new terminal..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit","-Command","cd `"$root`"; node server.js"

Start-Process powershell -ArgumentList "-NoExit","-Command","cd `"$root`"; npm start"

Write-Host "All started. Check the new windows for logs. If frontend fails to connect to /api, verify server is running on PORT $PORT (default 4000) and proxy in package.json is set to http://localhost:4000" -ForegroundColor Green
