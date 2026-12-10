# Reproducible preparation of approved Banana 2 assets. Does not alter source generations.
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Collections.Generic;
public static class PrismArt {
 public static void Icon(string source,string dest,int col,int row) {
  using(var sheet=new Bitmap(source)) {
   int cell=sheet.Width/3, pad=9, size=cell-2*pad;
   using(var img=sheet.Clone(new Rectangle(col*cell+pad,row*cell+pad,size,size),PixelFormat.Format32bppArgb)) {
    var seen=new bool[size*size]; var q=new Queue<int>();
    for(int x=0;x<size;x++){q.Enqueue(x);q.Enqueue((size-1)*size+x);}for(int y=0;y<size;y++){q.Enqueue(y*size);q.Enqueue(y*size+size-1);}
    while(q.Count>0){int k=q.Dequeue();if(seen[k])continue;seen[k]=true;int x=k%size,y=k/size;var c=img.GetPixel(x,y);if(c.R<238||c.G<238||c.B<238)continue;img.SetPixel(x,y,Color.Transparent);if(x>0)q.Enqueue(k-1);if(x<size-1)q.Enqueue(k+1);if(y>0)q.Enqueue(k-size);if(y<size-1)q.Enqueue(k+size);}
    using(var dst=new Bitmap(256,256,PixelFormat.Format32bppArgb)) {using(var g=Graphics.FromImage(dst)){g.InterpolationMode=System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;g.DrawImage(img,0,0,256,256);}dst.Save(dest,ImageFormat.Png);}
   }
  }
 }
 public static void Brand(string source,string dest,string title,string fontPath) {
  using(var src=new Bitmap(source))using(var img=new Bitmap(512,512,PixelFormat.Format32bppArgb)) {
   using(var g=Graphics.FromImage(img)){g.InterpolationMode=System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;g.DrawImage(src,0,0,512,512);}
   for(int y=0;y<512;y++)for(int x=0;x<512;x++){
    var c=img.GetPixel(x,y); double edge=Math.Min(Math.Min(x,511-x),Math.Min(y,511-y));
    double light=Math.Max(c.R,Math.Max(c.G,c.B));double a=Math.Min(1,edge/55)*Math.Min(1,Math.Max(0,(light-20)/40));
    img.SetPixel(x,y,Color.FromArgb((int)(255*a),c.R,c.G,c.B));
   }
   img.Save(dest,ImageFormat.Png);
  }
  using(var img=new Bitmap(520,110,PixelFormat.Format32bppArgb))using(var g=Graphics.FromImage(img))using(var fonts=new System.Drawing.Text.PrivateFontCollection()) {
   fonts.AddFontFile(fontPath);g.TextRenderingHint=System.Drawing.Text.TextRenderingHint.AntiAliasGridFit;
   var fmt=new StringFormat();fmt.Alignment=StringAlignment.Center;
   using(var f=new Font(fonts.Families[0],84,FontStyle.Regular,GraphicsUnit.Pixel)) {
    using(var b=new SolidBrush(Color.FromArgb(170,5,12,20)))g.DrawString("\u56db\u8272\u5272\u8349",f,b,new RectangleF(2,7,516,103),fmt);
    using(var b=new SolidBrush(Color.FromArgb(249,240,211)))g.DrawString("\u56db\u8272\u5272\u8349",f,b,new RectangleF(0,0,520,103),fmt);
   }
   img.Save(title,ImageFormat.Png);
  }
 }
 public static void Logo(string source,string dest,string splash,string fontPath) {
  using(var src=new Bitmap(source)) {
   // Brand() prepares the feathered user emblem before composing the splash.
   using(var img=new Bitmap(800,500,PixelFormat.Format32bppArgb)) {using(var g=Graphics.FromImage(img)) {
    g.Clear(Color.FromArgb(7,15,25));g.InterpolationMode=System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
    using(var brand=new Bitmap(dest))g.DrawImage(brand,205,-12,390,390);var fmt=new StringFormat();fmt.Alignment=StringAlignment.Center;
    g.TextRenderingHint=System.Drawing.Text.TextRenderingHint.AntiAliasGridFit;
    using(var fonts=new System.Drawing.Text.PrivateFontCollection()) {
     fonts.AddFontFile(fontPath);
     using(var f=new Font(fonts.Families[0],46,FontStyle.Regular,GraphicsUnit.Pixel))using(var b=new SolidBrush(Color.FromArgb(242,242,233)))g.DrawString("\u56db\u8272\u5272\u8349",f,b,new RectangleF(0,337,800,70),fmt);
    }
    using(var f=new Font("Arial",15,FontStyle.Regular))using(var b=new SolidBrush(Color.FromArgb(231,189,112)))g.DrawString("C H R O M A T I C   R E A P E R",f,b,new RectangleF(0,410,800,40),fmt);
   }img.Save(splash,ImageFormat.Png);}
  }
 }
}
'@
$root=Split-Path $PSScriptRoot -Parent
$out=Join-Path $root 'assets/resources/art/icons'
New-Item -ItemType Directory -Force $out | Out-Null
$source=Join-Path $root '.ohmygame/media/generated/Production-game-UI-icon-sheet-EXACTLY-3.png'
$names=@('r','g','b','k','coin','point','bomb','pulse','core')
for($i=0;$i -lt $names.Length;$i++){
  # The current currency assets are prepared by prepare-currency-icons.ps1.
  if ($names[$i] -in @('coin','point')) { continue }
  [PrismArt]::Icon($source,(Join-Path $out ($names[$i]+'.png')),($i%3),[math]::Floor($i/3))
}
New-Item -ItemType Directory -Force (Join-Path $root 'build-templates/wechatgame') | Out-Null
[PrismArt]::Brand((Join-Path $root 'docs/art/source/user-prism-logo.jpg'),(Join-Path $root 'assets/resources/art/logo.png'),(Join-Path $root 'assets/resources/art/title.png'),(Join-Path $root 'tools/fonts/ZCOOLXiaoWei-Title.ttf'))
[PrismArt]::Logo((Join-Path $root 'docs/art/source/user-prism-logo.jpg'),(Join-Path $root 'assets/resources/art/logo.png'),(Join-Path $root 'build-templates/wechatgame/prism-splash.png'),(Join-Path $root 'tools/fonts/ZCOOLXiaoWei-Title.ttf'))
