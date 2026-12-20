<#
.SYNOPSIS
  Applies a built Windhawk Phoenix binary bundle onto an extracted official Windhawk Portable folder.
.EXAMPLE
  .\apply-to-portable.ps1 -PortableDir "C:\Windhawk\portable-phoenix"
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$PortableDir
)

$ErrorActionPreference = 'Stop'

$sourceDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$portable = (Resolve-Path -Path $PortableDir).Path
$iniPath = Join-Path $portable 'windhawk.ini'

if (-not (Test-Path $iniPath)) {
    throw "Could not find windhawk.ini in '$portable'. Make sure you extracted a Portable copy of Windhawk there first."
}

# Parse EnginePath from windhawk.ini (defaults to Engine\2.0-beta.1 or first subdir under Engine\)
$engineRelPath = $null
foreach ($line in Get-Content $iniPath) {
    if ($line -match '^\s*EnginePath\s*=\s*(.+?)\s*$') {
        $engineRelPath = $Matches[1].Trim()
        break
    }
}

if (-not $engineRelPath) {
    $engineRoot = Join-Path $portable 'Engine'
    $firstVer = Get-ChildItem -Path $engineRoot -Directory -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($firstVer) {
        $engineDir = $firstVer.FullName
    } else {
        throw "Could not detect EnginePath in windhawk.ini or under '$engineRoot'."
    }
} elseif ([System.IO.Path]::IsPathRooted($engineRelPath)) {
    $engineDir = $engineRelPath
} else {
    $engineDir = Join-Path $portable $engineRelPath
}

$backupDir = Join-Path $portable '_backup-original'
New-Item -ItemType Directory -Path (Join-Path $backupDir 'engine\32') -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $backupDir 'engine\64') -Force | Out-Null

function Copy-WithBackup {
    param([string]$Src, [string]$Dst, [string]$BackupDst)
    if (-not (Test-Path $Src)) {
        Write-Warning "Skipping missing build artifact: $Src"
        return
    }
    if ((Test-Path $Dst) -and (-not (Test-Path $BackupDst))) {
        Copy-Item -Path $Dst -Destination $BackupDst -Force
    }
    $dstParent = Split-Path -Parent $Dst
    if (-not (Test-Path $dstParent)) {
        New-Item -ItemType Directory -Path $dstParent -Force | Out-Null
    }
    Copy-Item -Path $Src -Destination $Dst -Force
    Write-Host "Installed: $Dst" -ForegroundColor Green
}

Copy-WithBackup (Join-Path $sourceDir 'windhawk.exe') (Join-Path $portable 'windhawk.exe') (Join-Path $backupDir 'windhawk.exe')
Copy-WithBackup (Join-Path $sourceDir 'windhawk-ui.exe') (Join-Path $portable 'windhawk-ui.exe') (Join-Path $backupDir 'windhawk-ui.exe')
Copy-WithBackup (Join-Path $sourceDir 'windhawk-core.dll') (Join-Path $portable 'windhawk-core.dll') (Join-Path $backupDir 'windhawk-core.dll')
Copy-WithBackup (Join-Path $sourceDir 'windhawk-cli.exe') (Join-Path $portable 'windhawk-cli.exe') (Join-Path $backupDir 'windhawk-cli.exe')
Copy-WithBackup (Join-Path $sourceDir 'engine\32\windhawk.dll') (Join-Path $engineDir '32\windhawk.dll') (Join-Path $backupDir 'engine\32\windhawk.dll')
Copy-WithBackup (Join-Path $sourceDir 'engine\64\windhawk.dll') (Join-Path $engineDir '64\windhawk.dll') (Join-Path $backupDir 'engine\64\windhawk.dll')

Write-Host ""
Write-Host "Windhawk Phoenix installed into '$portable'!" -ForegroundColor Cyan
Write-Host "Original files were backed up to '$backupDir'." -ForegroundColor DarkGray
Write-Host "Run '$portable\windhawk.exe' to launch Windhawk Phoenix." -ForegroundColor Yellow
