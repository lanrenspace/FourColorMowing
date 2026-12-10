# Slice the six approved currency sprites and preserve their existing Cocos IDs.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$art = Join-Path $root 'assets/resources/art/icons'
$source = Get-ChildItem (Join-Path $root 'ui') -Recurse -File -Filter 'image_d6bdc5fa.jpg' | Select-Object -First 1
if (-not $source) { throw 'Missing currency reference image_d6bdc5fa.jpg' }

$template = [IO.File]::ReadAllText((Join-Path $art 'coin.png.meta'))
$uuid = [regex]::Match($template, '"uuid": "([0-9a-f-]+)"').Groups[1].Value
$sheet = [Drawing.Bitmap]::FromFile($source.FullName)
$slices = @(
  @{Name='coin';       X=94;  Y=84;  Width=272; Height=272; Output=256},
  @{Name='point';      X=94;  Y=402; Width=272; Height=272; Output=256},
  @{Name='coin-small'; X=451; Y=125; Width=188; Height=188; Output=96},
  @{Name='point-small';X=451; Y=444; Width=188; Height=188; Output=96},
  @{Name='coin-badge'; X=736; Y=119; Width=504; Height=200; Badge=$true},
  @{Name='point-badge';X=736; Y=438; Width=504; Height=200; Badge=$true}
)

try {
  foreach ($slice in $slices) {
    $image = [Drawing.Bitmap]::new($slice.Width, $slice.Height, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
      for ($y = 0; $y -lt $image.Height; $y++) {
        for ($x = 0; $x -lt $image.Width; $x++) {
          $p = $sheet.GetPixel($slice.X + $x, $slice.Y + $y)
          $light = [Math]::Max($p.R, [Math]::Max($p.G, $p.B))
          $alpha = ($light - 37) * 4.5
          if ($slice.Badge) {
            # Keep the dark inset face inside the chamfered border.
            $edgeX = [Math]::Min($x - 12, 492 - $x)
            $edgeY = [Math]::Min($y - 13, 186 - $y)
            $edge = [Math]::Min([Math]::Min($edgeX, $edgeY), ($edgeX + $edgeY - 35) * .707)
            if ($edge -ge 0) { $alpha = [Math]::Max($alpha, [Math]::Min(218, 94 + $edge * 36)) }
            else { $alpha = [Math]::Min($alpha, (13 + $edge) * 21) }
          } else {
            $cropEdge = [Math]::Min([Math]::Min($x, $image.Width - 1 - $x), [Math]::Min($y, $image.Height - 1 - $y))
            $alpha *= [Math]::Min(1, $cropEdge / 8)
          }
          $alpha = [int][Math]::Max(0, [Math]::Min(255, $alpha))
          if ($alpha -gt 0) {
            $image.SetPixel($x, $y, [Drawing.Color]::FromArgb($alpha, $p.R, $p.G, $p.B))
          }
        }
      }
      $path = Join-Path $art ($slice.Name + '.png')
      if ($slice.Output) {
        $scaled = [Drawing.Bitmap]::new($slice.Output, $slice.Output, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
        try {
          $graphics = [Drawing.Graphics]::FromImage($scaled)
          try {
            $graphics.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceCopy
            $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.DrawImage($image, 0, 0, $scaled.Width, $scaled.Height)
          } finally { $graphics.Dispose() }
          $scaled.Save($path, [Drawing.Imaging.ImageFormat]::Png)
        } finally { $scaled.Dispose() }
      } else {
        $image.Save($path, [Drawing.Imaging.ImageFormat]::Png)
      }
      if (-not (Test-Path "$path.meta")) {
        $meta = $template.Replace($uuid, [Guid]::NewGuid().ToString()).Replace('"displayName": "coin"', ('"displayName": "' + $slice.Name + '"'))
        [IO.File]::WriteAllText("$path.meta", $meta)
      }
    } finally { $image.Dispose() }
  }
} finally { $sheet.Dispose() }
