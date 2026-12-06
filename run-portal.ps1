param([int]$Port = 8080)
$ErrorActionPreference = 'Stop'
$backend = Join-Path $PSScriptRoot 'vpe-backend/vpe-backend'
$frontend = Join-Path $PSScriptRoot 'vpe-frontend'
if (!$env:JAVA_HOME -or !(Test-Path "$env:JAVA_HOME/bin/javac.exe") -or (& "$env:JAVA_HOME/bin/javac.exe" -version) -notmatch '^javac 21\.') {
    $jdk = Get-ChildItem 'C:/Program Files/Eclipse Adoptium' -Directory -Filter 'jdk-21*' -ErrorAction SilentlyContinue | Select-Object -First 1
    if (!$jdk) { throw 'Set JAVA_HOME to your JDK 21 folder, then retry.' }
    $env:JAVA_HOME = $jdk.FullName
}
Push-Location $frontend
try {
    npm.cmd ci --no-audit --no-fund
    if ($LASTEXITCODE) { throw 'Frontend dependency installation failed.' }
    npm.cmd run build
    if ($LASTEXITCODE) { throw 'Frontend build failed.' }
} finally { Pop-Location }
Push-Location $backend
try {
    .\mvnw.cmd -Pportal-ui verify
    if ($LASTEXITCODE) { throw 'Backend verification failed.' }
    foreach ($role in 'ADMIN','ENGINEER') {
        $variable = "VPE_LOCAL_${role}_PASSWORD"
        if (![Environment]::GetEnvironmentVariable($variable)) {
            $secret = Read-Host "Choose a local password for $($role.ToLower())@vpe.test" -AsSecureString
            $plain = [Net.NetworkCredential]::new('', $secret).Password
            if ($plain.Length -lt 12) { throw 'Choose a local staff password of at least 12 characters.' }
            [Environment]::SetEnvironmentVariable($variable, $plain, 'Process')
        }
    }
    Write-Host "Open http://127.0.0.1:$Port/register"
    & "$env:JAVA_HOME/bin/java.exe" -jar target/vpe-portal.jar --spring.profiles.active=local "--server.port=$Port"
} finally { Pop-Location }
