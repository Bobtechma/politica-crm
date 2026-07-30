
$root = Get-Location
$srcPath = Join-Path $root "backend\src"
Write-Host "Searching in $srcPath"
$files = Get-ChildItem -Path $srcPath -Filter "*.ts" -Recurse

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName
    $newContent = @()
    $modified = $false

    foreach ($line in $content) {
        $regex = [regex]::new('(import|export).*?from\s+[''"](\.\.?\/[^''"]+)[''"]|import\s+[''"](\.\.?\/[^''"]+)[''"]', [System.Text.RegularExpressions.RegexOptions]::Compiled)
        $match = $regex.Match($line)
        
        if ($match.Success) {
            $path = if ($match.Groups[2].Value) { $match.Groups[2].Value } else { $match.Groups[3].Value }
            
            if ($path -and ($path -notmatch '\.(js|json|css|scss|svg|png|jpg|jpeg|webp)$')) {
                $fullPath = [System.IO.Path]::Combine($file.DirectoryName, $path)
                
                $replacement = $path
                if (Test-Path -Path "$fullPath\index.ts") {
                    $replacement = "$path/index.js"
                } else {
                    $replacement = "$path.js"
                }
                
                $newLine = $line.Replace($path, $replacement)
                $newContent += $newLine
                $modified = $true
                Write-Host "Modified $($file.FullName): $path -> $replacement"
            } else {
                $newContent += $line
            }
        } else {
            $newContent += $line
        }
    }

    if ($modified) {
        $newContent | Set-Content -Path $file.FullName -Encoding UTF8
    }
}
