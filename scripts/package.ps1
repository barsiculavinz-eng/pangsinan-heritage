$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$projectDirectory = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$siteDirectory = (Resolve-Path -LiteralPath (Join-Path $projectDirectory 'dist')).Path
$archivePath = Join-Path $projectDirectory 'pangasinan-heritage-hostinger.zip'
if (-not $siteDirectory.StartsWith($projectDirectory + [System.IO.Path]::DirectorySeparatorChar)) {
    throw 'The build directory must be inside this project.'
}
if (-not (Test-Path -LiteralPath (Join-Path $siteDirectory 'index.html'))) {
    throw 'Build the website before creating the archive.'
}
if (Test-Path -LiteralPath $archivePath) {
    Remove-Item -LiteralPath $archivePath
}
[System.IO.Compression.ZipFile]::CreateFromDirectory($siteDirectory, $archivePath, [System.IO.Compression.CompressionLevel]::Optimal, $false)
$archive = [System.IO.Compression.ZipFile]::OpenRead($archivePath)
try {
    if (-not ($archive.Entries.FullName -contains 'index.html')) { throw 'Archive is missing index.html.' }
    if (-not ($archive.Entries.FullName -contains '.htaccess')) { throw 'Archive is missing .htaccess.' }
    Write-Output ('Packaged {0} files: {1}' -f $archive.Entries.Count, $archivePath)
} finally {
    $archive.Dispose()
}
