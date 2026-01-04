$sourceDir = "e:\APP\Novel\my-story"
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupDir = Join-Path $sourceDir "backups"
$destDir = Join-Path $backupDir $timestamp

# Create backup main directory if it doesn't exist
if (!(Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir | Out-Null
}

# Create timestamped directory for this backup
New-Item -ItemType Directory -Path $destDir | Out-Null

Write-Host "Backing up to: $destDir ..."

# Copy files, excluding node_modules, dist, backups, .git
Get-ChildItem -Path $sourceDir | Where-Object {
    $_.Name -ne "backups" -and
    $_.Name -ne "node_modules" -and
    $_.Name -ne "dist" -and
    $_.Name -ne ".git"
} | Copy-Item -Destination $destDir -Recurse -Force

Write-Host "Backup completed!"
