# Slice the three independent layers (not the assembled example in column one).
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$art = Join-Path $root 'assets/resources/art'
$sheet = [Drawing.Bitmap]::FromFile((Join-Path $root 'ui/首页布局/image_d2a76dfe.jpg'))
$meta = [IO.File]::ReadAllText((Join-Path $art 'icons/attack.png.meta'))
try {
  foreach ($slice in @(@('lobby-cone',374,168,314,404), @('lobby-rings',687,415,325,205), @('lobby-scan',1026,199,285,327))) {
    $name,$left,$top,$w,$h = $slice
    $png = [Drawing.Bitmap]::new($w,$h,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
      for ($y=0; $y -lt $h; $y++) { for ($x=0; $x -lt $w; $x++) {
        $p = $sheet.GetPixel($left+$x,$top+$y)
        # Isolate cyan from the dark JPEG matte. Keep glow in alpha for additive blending.
        $signal = [Math]::Min($p.G-13, ($p.G-$p.R-5)*1.4)
        $alpha = [int][Math]::Max(0,[Math]::Min(242,$signal*1.65))
        if ($alpha -gt 0) { $png.SetPixel($x,$y,[Drawing.Color]::FromArgb($alpha,57,222,216)) }
      } }
      $path = Join-Path $art "$name.png"
      $png.Save($path,[Drawing.Imaging.ImageFormat]::Png)
      if (-not (Test-Path "$path.meta")) {
        $newMeta = $meta.Replace('9cdbc9b4-db20-4bcf-9516-36129d85726f',[Guid]::NewGuid().ToString()).Replace('"displayName": "attack"',('"displayName": "'+$name+'"'))
        [IO.File]::WriteAllText("$path.meta",$newMeta)
      }
    } finally { $png.Dispose() }
  }
} finally { $sheet.Dispose() }
