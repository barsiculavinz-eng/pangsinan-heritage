$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$androidProject = $PSScriptRoot
$projectRoot = Split-Path -Parent $androidProject
$sdkRoot = $env:ANDROID_HOME
if (-not $sdkRoot) { throw 'Set ANDROID_HOME to an Android SDK containing platform 35 and build-tools 35.0.1.' }
$buildTools = Join-Path $sdkRoot 'build-tools\35.0.1'
$androidJar = Join-Path $sdkRoot 'platforms\android-35\android.jar'
$buildRoot = Join-Path $androidProject 'build'
$keyRoot = Join-Path $androidProject '.local'
foreach ($folder in @($buildRoot, "$buildRoot\gen", "$buildRoot\classes", "$buildRoot\dex", $keyRoot)) { New-Item -ItemType Directory -Path $folder -Force | Out-Null }
function Check-Native { if ($LASTEXITCODE -ne 0) { throw "Android build command failed ($LASTEXITCODE)." } }
& "$buildTools\aapt2.exe" compile --dir "$androidProject\res" -o "$buildRoot\resources.zip"
Check-Native
& "$buildTools\aapt2.exe" link -o "$buildRoot\base.apk" -I $androidJar --manifest "$androidProject\AndroidManifest.xml" --java "$buildRoot\gen" -A "$projectRoot\dist" "$buildRoot\resources.zip"
Check-Native
$javaFiles = @(Get-ChildItem -LiteralPath "$androidProject\src" -Recurse -Filter '*.java' | ForEach-Object { $_.FullName }) + @(Get-ChildItem -LiteralPath "$buildRoot\gen" -Recurse -Filter '*.java' | ForEach-Object { $_.FullName })
& javac -encoding UTF-8 --release 8 -classpath $androidJar -d "$buildRoot\classes" @javaFiles
Check-Native
& jar cf "$buildRoot\classes.jar" -C "$buildRoot\classes" .
Check-Native
& java -cp "$buildTools\lib\d8.jar" com.android.tools.r8.D8 --lib $androidJar --min-api 24 --output "$buildRoot\dex" "$buildRoot\classes.jar"
Check-Native
$apk = [System.IO.Compression.ZipFile]::Open("$buildRoot\base.apk", [System.IO.Compression.ZipArchiveMode]::Update)
try {
    # Normalize paths emitted by the Windows resource tool for Android AssetManager.
    foreach ($entry in @($apk.Entries | Where-Object { $_.FullName.Contains('\') })) {
        $normalizedName = $entry.FullName.Replace('\', '/')
        $buffer = New-Object System.IO.MemoryStream
        $reader = $entry.Open()
        try { $reader.CopyTo($buffer) } finally { $reader.Dispose() }
        $entry.Delete()
        $replacement = $apk.CreateEntry($normalizedName)
        $writer = $replacement.Open()
        try { $buffer.Position = 0; $buffer.CopyTo($writer) } finally { $writer.Dispose(); $buffer.Dispose() }
    }
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($apk, "$buildRoot\dex\classes.dex", 'classes.dex') | Out-Null
} finally { $apk.Dispose() }
& "$buildTools\zipalign.exe" -f -p 4 "$buildRoot\base.apk" "$buildRoot\aligned.apk"
Check-Native
$keyFile = Join-Path $keyRoot 'development.keystore'
if (-not (Test-Path -LiteralPath $keyFile)) {
    & keytool -genkeypair -keystore $keyFile -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=Pangasinan Heritage Development, O=Educational Project, C=PH'
    Check-Native
}
$outputApk = Join-Path $projectRoot 'Pangasinan-Heritage.apk'
& "$buildTools\apksigner.bat" sign --ks $keyFile --ks-key-alias androiddebugkey --ks-pass pass:android --key-pass pass:android --out $outputApk "$buildRoot\aligned.apk"
Check-Native
& "$buildTools\apksigner.bat" verify --verbose $outputApk
Check-Native
Write-Output "Built and verified: $outputApk"
