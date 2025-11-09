# PowerShell script to fix remaining @/ imports in src/core
# Run from meekan-ai-desktop directory

$corePath = "src\core"

Write-Host "Fixing remaining @/ imports in $corePath..." -ForegroundColor Green

# Get all TypeScript files in src/core (excluding .test.ts files)
$files = Get-ChildItem -Path $corePath -Filter "*.ts" -Recurse | 
    Where-Object { 
        -not $_.Name.EndsWith('.test.ts') -and 
        -not $_.FullName -like '*node_modules*' 
    }

$totalFixed = 0
$filesProcessed = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    # Fix pattern: @/providers/types -> ../../providers/types
    $content = $content -replace "from\s+['`"]@/providers/types['`"]", "from '../../providers/types'"
    
    # Fix pattern: @/providers/* -> ../../providers/*
    $content = $content -replace "from\s+['`"]@/providers/([^'`"]+)['`"]", "from '../../providers/`$1'"
    
    # Fix pattern: @/tools/* -> ../../tools/*
    $content = $content -replace "from\s+['`"]@/tools/([^'`"]+)['`"]", "from '../../tools/`$1'"
    
    # Fix pattern: @/executor/* -> ../../executor/*
    $content = $content -replace "from\s+['`"]@/executor/([^'`"]+)['`"]", "from '../../executor/`$1'"
    
    # Fix pattern: @/blocks/* -> ../../blocks/*
    $content = $content -replace "from\s+['`"]@/blocks/([^'`"]+)['`"]", "from '../../blocks/`$1'"
    
    # Fix pattern: @/serializer/* -> ../../serializer/*
    $content = $content -replace "from\s+['`"]@/serializer/([^'`"]+)['`"]", "from '../../serializer/`$1'"
    
    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        $totalFixed++
        Write-Host "Fixed: $($file.Name)" -ForegroundColor Yellow
    }
    
    $filesProcessed++
}

Write-Host ""
Write-Host "Completed!" -ForegroundColor Green
Write-Host "Files processed: $filesProcessed" -ForegroundColor Cyan
Write-Host "Files fixed: $totalFixed" -ForegroundColor Cyan
Write-Host ""
Write-Host "Note: Some files may still need manual fixes for correct relative paths." -ForegroundColor Yellow
