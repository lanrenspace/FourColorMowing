Add-Type -AssemblyName System.Drawing
$root=(Get-Location).Path
$source=Join-Path $root '.ohmygame/local/attachments/1b65ff97-bb4c-4e0e-b5ba-23cf15995ce4/files/image_6bb64e55.jpg'
$out=Join-Path $root 'assets/resources/art/icons'
$copy=Join-Path $root 'docs/art/source/user-loadout-icons.jpg'
[System.IO.File]::Copy($source,$copy,$true)
$sheet=[System.Drawing.Bitmap]::FromFile($source)
$names=@('rubyLens','verdantRotor','sapphirePrism','ivoryPlating','blackSeal','echoCore','wildfire','stillwater','quickstep','echoWard','fortune')
$cx=@(160,375,590,805,1018,1234,220,462,697,933,1170)
for($i=0;$i -lt $names.Length;$i++){
  $cy=190;if($i -ge 6){$cy=513}
  $size=224;$image=New-Object System.Drawing.Bitmap 224,224
  for($y=0;$y -lt $size;$y++){for($x=0;$x -lt $size;$x++){
    $c=$sheet.GetPixel(($cx[$i]-112+$x),($cy-112+$y));$v=[Math]::Max($c.R,[Math]::Max($c.G,$c.B));$a=[Math]::Min(255,[Math]::Max(0,($v-34)*255/45))
    $image.SetPixel($x,$y,[System.Drawing.Color]::FromArgb([int]$a,$c.R,$c.G,$c.B))
  }}
  $path=Join-Path $out ('build-'+$names[$i]+'.png');$image.Save($path,[System.Drawing.Imaging.ImageFormat]::Png);$image.Dispose()
  if(-not(Test-Path ($path+'.meta'))){
    $template=[System.IO.File]::ReadAllText((Join-Path $out 'attack.png.meta'));$old='9cdbc9b4-db20-4bcf-9516-36129d85726f';$uuid=[Guid]::NewGuid().ToString();$template=$template.Replace($old,$uuid).Replace('"displayName": "attack"',('"displayName": "build-'+$names[$i]+'"'));[System.IO.File]::WriteAllText(($path+'.meta'),$template)
  }
}
$sheet.Dispose()
Write-Output 'Imported 11 user-designed icons with dark-background alpha, no text labels; existing metadata retained.'
