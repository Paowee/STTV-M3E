# Added for STTV Expressive by Paowee on 2026-12-19.
$ErrorActionPreference = 'Stop'

$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Push-Location $repositoryRoot

try {
    if (-not $env:JAVA_HOME) {
        $javaCommand = Get-Command 'java.exe' -ErrorAction SilentlyContinue
        if ($javaCommand) {
            $env:JAVA_HOME = Split-Path (Split-Path $javaCommand.Source -Parent) -Parent
        }
    }

    if (-not $env:JAVA_HOME -or -not (Test-Path (Join-Path $env:JAVA_HOME 'bin\java.exe'))) {
        throw 'Set JAVA_HOME to a JDK 17 installation before building.'
    }

    $env:Path = (Join-Path $env:JAVA_HOME 'bin') + ';' + $env:Path

    $sdkRoot = $env:ANDROID_SDK_ROOT
    if (-not $sdkRoot) { $sdkRoot = $env:ANDROID_HOME }
    if (-not $sdkRoot) { $sdkRoot = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
    if (-not (Test-Path (Join-Path $sdkRoot 'platforms\android-35\android.jar'))) {
        throw 'Android SDK platform 35 is missing. Install platforms;android-35 and build-tools;35.0.0 with sdkmanager.'
    }
    if (-not (Test-Path (Join-Path $sdkRoot 'build-tools\35.0.0\aapt.exe'))) {
        throw 'Android SDK Build Tools 35.0.0 are missing. Install build-tools;35.0.0 with sdkmanager.'
    }

    $env:ANDROID_HOME = $sdkRoot
    $env:ANDROID_SDK_ROOT = $sdkRoot

    npm.cmd 'ci'
    if ($LASTEXITCODE -ne 0) { throw 'npm ci failed.' }

    node 'apk/prepare-media.js'
    if ($LASTEXITCODE -ne 0) { throw 'Preparing the pinned Media3 source failed.' }

    & '.\apk\gradlew.bat' '-p' '.\apk' ':app:copySttvExpressiveApk' '--no-daemon'
    if ($LASTEXITCODE -ne 0) { throw 'Gradle debug APK build failed.' }

    $apkDirectory = Join-Path $repositoryRoot 'apk\app\build\outputs\sttv-m3e'
    $apkSource = Join-Path $apkDirectory 'STTV-M3E.apk'
    $apksigner = Join-Path $sdkRoot 'build-tools\35.0.0\apksigner.bat'
    $aapt = Join-Path $sdkRoot 'build-tools\35.0.0\aapt.exe'

    if (-not (Test-Path $apkSource)) { throw 'Gradle did not produce the debug APK.' }

    & $apksigner 'verify' '--verbose' $apkSource
    if ($LASTEXITCODE -ne 0) { throw 'APK signature verification failed.' }

    $badging = & $aapt 'dump' 'badging' $apkSource
    if ($LASTEXITCODE -ne 0) { throw 'Could not inspect APK metadata.' }
    if (-not ($badging | Where-Object { $_ -match "^package: name='bms\.rifuni\.twitch\.expressive'" })) {
        throw 'APK package ID does not match bms.rifuni.twitch.expressive.'
    }
    if (-not ($badging | Where-Object { $_ -like "application-label:'STTV Expressive'*" })) {
        throw 'APK display name does not match STTV Expressive.'
    }

    $apkSize = (Get-Item $apkSource).Length
    Write-Output "Verified APK: $apkSource ($apkSize bytes)"
} finally {
    Pop-Location
}