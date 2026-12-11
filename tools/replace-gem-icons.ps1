# Replace art/icons/r|g|b.png with the HD gems from ui/logo.
# Crops each source to its opaque bounds, pads to a centred square, resizes to 256x256.
# Keeps the existing .meta files so Cocos asset UUIDs stay the same.
Add-Type -AssemblyName System.Drawing
$root  = 'E:\FourColorMowing'
$icons = Join-Path $root 'assets\resources\art\icons'
$backup = Join-Path $root '.backup\icons-before-hd'
New-Item -ItemType Directory -Force -Path $backup | Out-Null
$map = [ordered]@{ r = 'image_be5a5760.png'; g = 'image_17660119.png'; b = 'image_8bdb5ec5.png'; k = 'image_91d545cc.png' }
$size = 256; $pad = 0.04
foreach ($key in $map.Keys) {
  $src = Join-Path $root ('ui\logo\' + $map[$key])
  $dst = Join-Path $icons ($key + '.png')
  if (-not (Test-Path (Join-Path $backup ($key + '.png')))) { Copy-Item $dst (Join-Path $backup ($key + '.png')) }
  $bmp = [System.Drawing.Bitmap]::FromFile($src)
  $w = $bmp.Width; $h = $bmp.Height
  $minX = $w; $minY = $h; $maxX = -1; $maxY = -1
  $rect = New-Object System.Drawing.Rectangle 0, 0, $w, $h
  $data = $bmp.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $bytes = New-Object byte[] ($data.Stride * $h)
  [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
  $bmp.UnlockBits($data)
  for ($y = 0; $y -lt $h; $y++) {
    $row = $y * $data.Stride
    for ($x = 0; $x -lt $w; $x++) {
      if ($bytes[$row + $x * 4 + 3] -gt 8) {
        if ($x -lt $minX) { $minX = $x }; if ($x -gt $maxX) { $maxX = $x }
        if ($y -lt $minY) { $minY = $y }; if ($y -gt $maxY) { $maxY = $y }
      }
    }
  }
  $cw = $maxX - $minX + 1; $ch = $maxY - $minY + 1
  $side = [Math]::Max($cw, $ch); $inner = [int]($size * (1 - 2 * $pad))
  $scale = $inner / $side
  $dw = [int][Math]::Round($cw * $scale); $dh = [int][Math]::Round($ch * $scale)
  $out = New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $gfx = [System.Drawing.Graphics]::FromImage($out)
  $gfx.Clear([System.Drawing.Color]::Transparent)
  $gfx.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $gfx.PixelOffsetMode   = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $gfx.SmoothingMode     = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $gfx.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $attr = New-Object System.Drawing.Imaging.ImageAttributes
  $attr.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
  $destRect = New-Object System.Drawing.Rectangle ([int](($size - $dw) / 2)), ([int](($size - $dh) / 2)), $dw, $dh
  $gfx.DrawImage($bmp, $destRect, $minX, $minY, $cw, $ch, [System.Drawing.GraphicsUnit]::Pixel, $attr)
  $gfx.Dispose(); $bmp.Dispose()
  $tmp = $dst + '.new.png'
  $out.Save($tmp, [System.Drawing.Imaging.ImageFormat]::Png); $out.Dispose()
  Move-Item -Force $tmp $dst
  $check = [System.Drawing.Bitmap]::FromFile($dst)
  "{0}.png <- {1}  crop {2}x{3} at ({4},{5})  drawn {6}x{7}  corner alpha {8}  {9:N0}KB" -f $key, $map[$key], $cw, $ch, $minX, $minY, $dw, $dh, $check.GetPixel(0,0).A, ((Get-Item $dst).Length / 1KB)
  $check.Dispose()
}
"backup: $backup"
