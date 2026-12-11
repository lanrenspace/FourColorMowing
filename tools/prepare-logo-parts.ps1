# Crops the layered CHROMATIC REAPER logo art in ui/logo to its visible bounds,
# downsizes it for mini-game memory budgets and writes assets/resources/art/logo-*.png.
# Existing .meta files are kept (stable UUIDs); missing ones are generated.
# Usage: pwsh -File tools/prepare-logo-parts.ps1
param([string]$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class AlphaBounds {
  public static int[] Find(Bitmap bmp, byte threshold) {
    var rect = new Rectangle(0, 0, bmp.Width, bmp.Height);
    var data = bmp.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
    int stride = data.Stride; var buf = new byte[stride * bmp.Height];
    Marshal.Copy(data.Scan0, buf, 0, buf.Length); bmp.UnlockBits(data);
    int minX = bmp.Width, minY = bmp.Height, maxX = -1, maxY = -1;
    for (int y = 0; y < bmp.Height; y++) for (int x = 0; x < bmp.Width; x++) {
      if (buf[y * stride + x * 4 + 3] > threshold) {
        if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
    return new int[] { minX, minY, maxX, maxY };
  }
}
'@

$src = Join-Path $Root 'ui\logo'
$dst = Join-Path $Root 'assets\resources\art'
$parts = @(
  @{ file = 'image_be5a5760.png'; name = 'logo-gem-red';   max = 256 },
  @{ file = 'image_17660119.png'; name = 'logo-gem-green'; max = 256 },
  @{ file = 'image_8bdb5ec5.png'; name = 'logo-gem-blue';  max = 256 },
  @{ file = 'image_eeeedd86.png'; name = 'logo-frame';     max = 320 },
  @{ file = 'image_91d545cc.png'; name = 'logo-core';      max = 160 },
  @{ file = 'image_af795ed3.png'; name = 'logo-slash';     max = 512 }
)
$pad = 12

function New-ImageMeta([string]$name) {
  $uuid = [guid]::NewGuid().ToString()
  return @"
{
  "ver": "1.0.27",
  "importer": "image",
  "imported": true,
  "uuid": "$uuid",
  "files": [
    ".json",
    ".png"
  ],
  "subMetas": {
    "6c48a": {
      "importer": "texture",
      "uuid": "$uuid@6c48a",
      "displayName": "$name",
      "id": "6c48a",
      "name": "texture",
      "userData": {
        "wrapModeS": "clamp-to-edge",
        "wrapModeT": "clamp-to-edge",
        "minfilter": "linear",
        "magfilter": "linear",
        "mipfilter": "none",
        "anisotropy": 0,
        "isUuid": true,
        "imageUuidOrDatabaseUri": "$uuid",
        "visible": false
      },
      "ver": "1.0.22",
      "imported": true,
      "files": [
        ".json"
      ],
      "subMetas": {}
    }
  },
  "userData": {
    "type": "texture",
    "fixAlphaTransparencyArtifacts": false,
    "hasAlpha": true,
    "redirect": "$uuid@6c48a"
  }
}
"@
}

foreach ($part in $parts) {
  $bmp = New-Object System.Drawing.Bitmap (Join-Path $src $part.file)
  try {
    $b = [AlphaBounds]::Find($bmp, 8)
    $x0 = [Math]::Max(0, $b[0] - $pad); $y0 = [Math]::Max(0, $b[1] - $pad)
    $x1 = [Math]::Min($bmp.Width - 1, $b[2] + $pad); $y1 = [Math]::Min($bmp.Height - 1, $b[3] + $pad)
    $cw = $x1 - $x0 + 1; $ch = $y1 - $y0 + 1
    $scale = [Math]::Min(1.0, $part.max / [double][Math]::Max($cw, $ch))
    $w = [int][Math]::Round($cw * $scale); $h = [int][Math]::Round($ch * $scale)
    $out = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($out)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
    $attr = New-Object System.Drawing.Imaging.ImageAttributes
    $attr.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
    $g.DrawImage($bmp, (New-Object System.Drawing.Rectangle 0, 0, $w, $h), $x0, $y0, $cw, $ch, [System.Drawing.GraphicsUnit]::Pixel, $attr)
    $g.Dispose(); $attr.Dispose()
    $png = Join-Path $dst "$($part.name).png"
    $out.Save($png, [System.Drawing.Imaging.ImageFormat]::Png); $out.Dispose()
    $meta = "$png.meta"
    if (-not (Test-Path $meta)) { [System.IO.File]::WriteAllText($meta, (New-ImageMeta $part.name), (New-Object System.Text.UTF8Encoding($false))) }
    $cx = (($x0 + $x1) / 2 - $bmp.Width / 2) / $bmp.Width; $cy = (($y0 + $y1) / 2 - $bmp.Height / 2) / $bmp.Height
    '{0,-16} crop={1}x{2} out={3}x{4} aspect(h/w)={5:N3} cropCenterOffset=({6:N3},{7:N3})' -f $part.name, $cw, $ch, $w, $h, ($h / $w), $cx, $cy
  } finally { $bmp.Dispose() }
}
