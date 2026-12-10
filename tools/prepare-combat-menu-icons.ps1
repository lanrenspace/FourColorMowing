# Crop the supplied sheet's assembled states to preserve the original edge light and red badge.
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$art = Join-Path $root 'assets/resources/art/icons'
$sheetPath = Get-ChildItem -LiteralPath (Join-Path $root 'ui') -Directory | ForEach-Object { Join-Path $_.FullName 'image_441fdcfc.jpg' } | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
$sheet = [Drawing.Bitmap]::FromFile($sheetPath)
$template = [IO.File]::ReadAllText((Join-Path $art 'attack.png.meta'))
try {
  foreach ($slice in @(@('combat-shop',560,157), @('combat-pause',782,157), @('combat-shop-ready',560,374))) {
    $name,$cx,$cy = $slice
    $size = 210
    $image = [Drawing.Bitmap]::new($size,$size,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
      for ($y=0; $y -lt $size; $y++) { for ($x=0; $x -lt $size; $x++) {
        $p = $sheet.GetPixel($cx+$x-105,$cy+$y-105)
        # Preserve the opaque button face. Outside its chamfered outline key out the
        # dark sheet matte, retaining the original colored glow and the red badge.
        $dx = [Math]::Abs($x-105); $dy = [Math]::Abs($y-105)
        $inside = [Math]::Min(87-[Math]::Max($dx,$dy),(152-$dx-$dy)*.707)
        $glow = [Math]::Max(0,[Math]::Max($p.R-35,[Math]::Max($p.G-34,$p.B-44)))
        $a = [int][Math]::Max(0,[Math]::Min(255,[Math]::Max(($inside+1)*128,$glow*2.5)))
        if ($a -gt 0) { $image.SetPixel($x,$y,[Drawing.Color]::FromArgb($a,$p.R,$p.G,$p.B)) }
      } }
      $path = Join-Path $art "$name.png"
      $image.Save($path,[Drawing.Imaging.ImageFormat]::Png)
      if (-not (Test-Path "$path.meta")) {
        $uuid = [regex]::Match($template,'"uuid": "([0-9a-f-]+)"').Groups[1].Value
        $meta = $template.Replace($uuid,[Guid]::NewGuid().ToString()).Replace('"displayName": "attack"',('"displayName": "'+$name+'"'))
        [IO.File]::WriteAllText("$path.meta",$meta)
      }
    } finally { $image.Dispose() }
  }
} finally { $sheet.Dispose() }
