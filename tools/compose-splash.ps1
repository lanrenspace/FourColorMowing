# Rebuilds build-templates/wechatgame/prism-splash.png: keeps the existing title rows
# (y >= 331) and redraws the logo from assets/resources/art/logo-*.png using the same
# layout as LOGO_PARTS in assets/scripts/ui/GameView.ts (keep the two in sync).
# Run tools/prepare-logo-parts.ps1 first. The original splash is backed up once to temp/.
# Usage: powershell -ExecutionPolicy Bypass -File tools/compose-splash.ps1
param([string]$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$splash = Join-Path $Root 'build-templates\wechatgame\prism-splash.png'
$backup = Join-Path $Root 'temp\prism-splash.original.png'
if (-not (Test-Path $backup)) { Copy-Item $splash $backup }

# Design-space layout (300px box, y up), mirrors GameView LOGO_PARTS. Draw order = list order.
$parts = @(
  @{ art = 'logo-gem-red';   width = 104; x = 0;   y = 96 },
  @{ art = 'logo-gem-green'; width = 96;  x = -74; y = -46 },
  @{ art = 'logo-gem-blue';  width = 100; x = 74;  y = -46 },
  @{ art = 'logo-frame';     width = 168; x = 0;   y = 0 },
  @{ art = 'logo-core';      width = 60;  x = 0;   y = 12 },
  @{ art = 'logo-slash';     width = 290; x = 6;   y = 2 }
)
$logoTop = 46; $logoBottom = 312; $clearBottom = 330
$k = ($logoBottom - $logoTop) / 290.0          # visible logo spans ~290 design px
$cx = 400.0; $cy = ($logoTop + $logoBottom) / 2.0

$src = New-Object System.Drawing.Bitmap $backup
$canvas = New-Object System.Drawing.Bitmap $src.Width, $src.Height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($canvas)
$g.DrawImage($src, 0, 0, $src.Width, $src.Height)
$bg = $src.GetPixel(0, 0); $src.Dispose()
$brush = New-Object System.Drawing.SolidBrush $bg
$g.FillRectangle($brush, 0, 0, $canvas.Width, $clearBottom); $brush.Dispose()
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
$attr = New-Object System.Drawing.Imaging.ImageAttributes
$attr.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
foreach ($p in $parts) {
  $img = New-Object System.Drawing.Bitmap (Join-Path $Root "assets\resources\art\$($p.art).png")
  $w = $p.width * $k; $h = $w * $img.Height / $img.Width
  $x = $cx + $p.x * $k - $w / 2; $y = $cy - $p.y * $k - $h / 2
  $dest = New-Object System.Drawing.Rectangle ([int][Math]::Round($x)), ([int][Math]::Round($y)), ([int][Math]::Round($w)), ([int][Math]::Round($h))
  $g.DrawImage($img, $dest, 0, 0, $img.Width, $img.Height, [System.Drawing.GraphicsUnit]::Pixel, $attr)
  $img.Dispose()
}
$g.Dispose(); $attr.Dispose()
$canvas.Save($splash, [System.Drawing.Imaging.ImageFormat]::Png); $canvas.Dispose()
"splash written: $splash (scale=$([Math]::Round($k,3)))"
