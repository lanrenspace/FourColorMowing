# Separate the supplied button sheets into centered Cocos textures.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$art = Join-Path $root 'assets/resources/art/icons'
$template = [IO.File]::ReadAllText((Join-Path $art 'attack.png.meta'))
$templateUuid = [regex]::Match($template, '"uuid": "([0-9a-f-]+)"').Groups[1].Value

$groups = @{
  'image_4ffcf3eb.jpg' = @(
    @('attack-base-gold', 529, 378, 256, 'base'),
    @('attack-shard', 816, 378, 128, 'shard'),
    @('attack-orbit-auto', 1130, 378, 336, 'cyan')
  )
  'image_38189335.jpg' = @(
    @('attack-base-manual', 672, 378, 256, 'base'),
    @('attack-orbit-manual', 1130, 378, 336, 'orange')
  )
}
foreach ($source in $groups.Keys) {
  $sheetPath = (Get-ChildItem (Join-Path $root 'ui') -Recurse -File -Filter $source | Select-Object -First 1).FullName
  $sheet = [Drawing.Bitmap]::FromFile($sheetPath)
  try {
    foreach ($slice in $groups[$source]) {
      $name, $cx, $cy, $size, $kind = $slice
      $half = [int]($size / 2)
      $image = [Drawing.Bitmap]::new($size, $size, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
      try {
        for ($y = 0; $y -lt $size; $y++) {
          for ($x = 0; $x -lt $size; $x++) {
            $dx = $x - $half + .5
            $dy = $y - $half + .5
            $radius = [Math]::Sqrt($dx * $dx + $dy * $dy)
            $p = $sheet.GetPixel($cx + $x - $half, $cy + $y - $half)
            # Separate the saturated light from JPEG navy. Keep the frame's
            # painted translucent face, while both orbit centers stay clear.
            $alpha = switch ($kind) {
              'base' { [Math]::Max((114 - $radius) * 65, ($p.R - 30) * 3.4) }
              'cyan' { [Math]::Min(($radius - 99) * 75, ([Math]::Min($p.G, $p.B) - $p.R - 13) * 3.8) }
              'orange' { [Math]::Min(($radius - 99) * 75, ($p.R - $p.B - 15) * 3.4) }
              'shard' { ($p.R - 36) * 3.4 }
            }
            $maxAlpha = 255
            if ($kind -eq 'base') { $maxAlpha = [Math]::Min(255, 215 + [Math]::Max(0, $radius - 89) * 6) }
            $alpha = [int][Math]::Max(0, [Math]::Min($maxAlpha, $alpha))
            if ($alpha -gt 0) {
              $red, $green, $blue = $p.R, $p.G, $p.B
              if ($name -eq 'attack-base-gold' -and $radius -gt 95) {
                # Bring the amber frame into the gold range specified by the design.
                $green = [int][Math]::Min(255, $green + [Math]::Max(0, $red - $green - 10) * .43)
              }
              $image.SetPixel($x, $y, [Drawing.Color]::FromArgb($alpha, $red, $green, $blue))
            }
          }
        }
        $path = Join-Path $art "$name.png"
        $image.Save($path, [Drawing.Imaging.ImageFormat]::Png)
        if (-not (Test-Path "$path.meta")) {
          $meta = $template.Replace($templateUuid, [Guid]::NewGuid().ToString()).Replace('"displayName": "attack"', ('"displayName": "' + $name + '"'))
          [IO.File]::WriteAllText("$path.meta", $meta)
        }
      } finally { $image.Dispose() }
    }
  } finally { $sheet.Dispose() }
}
