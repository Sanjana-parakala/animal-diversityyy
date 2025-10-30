<#
Simple PowerShell static server (serve.ps1)
Usage: open PowerShell in the website folder and run: .\serve.ps1
Stops with Ctrl+C
#>

$root = (Get-Location).ProviderPath
$prefix = 'http://localhost:8000/'

Add-Type -AssemblyName System.Net.HttpListener
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
try {
    $listener.Start()
} catch {
    Write-Error "Failed to start HttpListener. Try running PowerShell as Administrator or pick another port. $_"
    exit 1
}
Write-Host "Serving $root at $prefix (CTRL+C to stop)"

function Get-ContentType($path){
    switch -regex ($path) {
        '\.html?$' { 'text/html; charset=utf-8' }
        '\.css$'   { 'text/css; charset=utf-8' }
        '\.js$'    { 'application/javascript; charset=utf-8' }
        '\.json$'  { 'application/json; charset=utf-8' }
        '\.svg$'   { 'image/svg+xml' }
        '\.png$'   { 'image/png' }
        '\.jpe?g$' { 'image/jpeg' }
        default     { 'application/octet-stream' }
    }
}

while ($listener.IsListening) {
    $context = $listener.GetContext()
    Start-Job -ArgumentList $context, $root -ScriptBlock {
        param($context, $root)
        try {
            $req = $context.Request
            $res = $context.Response
            $urlPath = $req.Url.LocalPath.TrimStart('/')
            if ([string]::IsNullOrEmpty($urlPath) -or $urlPath -eq '/') { $urlPath = 'index.html' }
            $path = Join-Path $root ($urlPath -replace '/','\')
            if (-not (Test-Path $path)) {
                $res.StatusCode = 404
                $buffer = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
                $res.ContentType = 'text/plain; charset=utf-8'
                $res.OutputStream.Write($buffer, 0, $buffer.Length)
                $res.Close()
                return
            }
            $bytes = [System.IO.File]::ReadAllBytes($path)
            $res.ContentType = (Get-ContentType $path)
            $res.ContentLength64 = $bytes.Length
            $res.OutputStream.Write($bytes, 0, $bytes.Length)
            $res.Close()
        } catch {
            # swallow per-request errors
        }
    } | Out-Null
}
$listener.Stop()
$listener.Close()
