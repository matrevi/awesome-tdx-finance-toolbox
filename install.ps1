# Install or link the plugin in the selected OpenClaw profile.
[CmdletBinding()]
param(
    [switch]$Local,
    [switch]$Global,
    [string]$Token,
    [switch]$SkipEnvVar,
    [switch]$Force,
    [string]$OpenClawDir,
    [switch]$AcceptCapabilities
)

$ErrorActionPreference = 'Stop'
if ($Local -and $Global) {
    throw 'Choose either -Local or -Global.'
}

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
    throw 'Node.js 22.16.0 or later is required.'
}
$nodeVersion = & node -p process.versions.node
if ($LASTEXITCODE -ne 0 -or [version]($nodeVersion.Split('-')[0]) -lt [version]'22.16.0') {
    throw 'Node.js 22.16.0 or later is required.'
}
if (-not (Get-Command openclaw -ErrorAction SilentlyContinue)) {
    throw 'Install the OpenClaw CLI and add it to PATH.'
}

$pluginRoot = $PSScriptRoot
if (-not (Test-Path -LiteralPath (Join-Path $pluginRoot 'node_modules/@sinclair/typebox/package.json'))) {
    & npm --prefix $pluginRoot install --omit=dev --ignore-scripts --no-package-lock
    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }
}

$installArgs = @('plugins', 'install')
if (-not $Global) {
    $installArgs += '--link'
}
if ($Force) {
    $installArgs += '--force'
}
if ($AcceptCapabilities) {
    $installArgs += '--accept-capabilities'
}
$installArgs += $pluginRoot

$previousStateDir = $env:OPENCLAW_STATE_DIR
$previousToken = $env:TDX_API_KEY
try {
    if ($OpenClawDir) {
        $env:OPENCLAW_STATE_DIR = $OpenClawDir
    } elseif (-not $previousStateDir -and $env:OPENCLAW_CONFIG_DIR) {
        $env:OPENCLAW_STATE_DIR = $env:OPENCLAW_CONFIG_DIR
    }
    if ($Token) {
        $env:TDX_API_KEY = $Token
    }

    & openclaw @installArgs
    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }
    if ($Token -and -not $SkipEnvVar) {
        [Environment]::SetEnvironmentVariable('TDX_API_KEY', $Token, 'User')
    }
} finally {
    $env:OPENCLAW_STATE_DIR = $previousStateDir
    $env:TDX_API_KEY = $previousToken
}
