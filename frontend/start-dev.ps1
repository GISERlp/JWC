param(
  [int]$Port = 5173,
  [switch]$Preview
)

$ErrorActionPreference = 'Stop'
$frontendDir = $PSScriptRoot
$workflowRoot = Resolve-Path (Join-Path $frontendDir '..\..\..')
$projectNodeDir = Join-Path $workflowRoot '.runtime\tools\node-v24.22.3-win-x64'
$playwrightCache = Join-Path $workflowRoot '.runtime\ms-playwright'
$npmCache = Join-Path $workflowRoot '.runtime\cache\npm'

if (Test-Path (Join-Path $projectNodeDir 'node.exe')) {
  $env:Path = "$projectNodeDir;$env:Path"
  $npmCmd = Join-Path $projectNodeDir 'npm.cmd'
  Write-Host "[LZU Portal] Using workflow project Node: $(& (Join-Path $projectNodeDir 'node.exe') -v)" -ForegroundColor Cyan
} else {
  $sysNode = Get-Command node -ErrorAction SilentlyContinue
  if (-not $sysNode) {
    throw "Node.js not found. Expected project runtime at $projectNodeDir or system Node >= 20."
  }
  $npmCmd = 'npm.cmd'
  Write-Host "[LZU Portal] Project .runtime Node not found; falling back to system Node: $(& node -v)" -ForegroundColor Yellow
}

if (Test-Path $playwrightCache) {
  $env:PLAYWRIGHT_BROWSERS_PATH = $playwrightCache
}
if (Test-Path $npmCache) {
  $env:npm_config_cache = $npmCache
}

function Test-PortFree([int]$candidatePort) {
  $listener = $null
  try {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $candidatePort)
    $listener.Start()
    return $true
  } catch {
    return $false
  } finally {
    if ($listener) { $listener.Stop() }
  }
}

$selectedPort = $Port
while (-not (Test-PortFree $selectedPort)) {
  Write-Host "[LZU Portal] Port $selectedPort is in use on 127.0.0.1, trying next port..." -ForegroundColor Yellow
  $selectedPort += 1
  if ($selectedPort -gt ($Port + 20)) {
    throw "Unable to find a free localhost port in range $Port..$($Port + 20)."
  }
}

Push-Location -LiteralPath $frontendDir
try {
  Write-Host "[LZU Portal] Starting local server at http://127.0.0.1:$selectedPort/" -ForegroundColor Green
  if ($Preview) {
    & $npmCmd run preview -- --host 127.0.0.1 --port $selectedPort --strictPort
  } else {
    & $npmCmd run dev -- --host 127.0.0.1 --port $selectedPort --strictPort
  }
} finally {
  Pop-Location
}
