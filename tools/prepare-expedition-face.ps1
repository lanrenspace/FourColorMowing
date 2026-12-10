# Paint the lobby CTA face without baking in its changing label or surrounding scenery.
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
public static class ExpeditionFace {
    static double Blend(double a, double b, double t) { return a+(b-a)*t; }
    public static void Save(string output) {
        const int w=640, h=144;
        // Stops sampled from the supplied mockup, from top lip to bottom lip.
        int[] ys={0,6,16,39,112,131,143};
        int[] shoulders={0xFFF2B7,0xECC66A,0xDAA14E,0xCB934A,0xC38A43,0xD6A04A,0xE7BE63};
        int[] middle={0xFFF9CB,0xFBEE9D,0xF7D779,0xF1CC6A,0xF5D171,0xF9DD86,0xF9EEB5};
        using(var bmp=new Bitmap(w,h,PixelFormat.Format32bppArgb)) {
            int stop=0;
            for(int y=0;y<h;y++) {
                while(y>ys[stop+1]) stop++;
                double v=(y-ys[stop])/(double)(ys[stop+1]-ys[stop]);
                for(int x=0;x<w;x++) {
                    double edge=Math.Min(x,w-1-x), vertical=Math.Min(y,h-1-y);
                    double a=Math.Min(1,Math.Min(edge,Math.Min(vertical,(edge+vertical-21)/1.414)));
                    if(a<=0) continue;
                    double light=Math.Exp(-Math.Pow((x-w*.52)/(w*.25),2));
                    if(x<w*.12 || x>w*.90) light=Math.Max(light,.30*Math.Exp(-Math.Pow((edge-5)/6,2)));
                    int[] rgb=new int[3];
                    for(int c=0;c<3;c++) {
                        int bits=16-c*8;
                        var baseColor=Blend((shoulders[stop]>>bits)&255,(shoulders[stop+1]>>bits)&255,v);
                        var peak=Blend((middle[stop]>>bits)&255,(middle[stop+1]>>bits)&255,v);
                        rgb[c]=(int)Math.Round(Blend(baseColor,peak,light));
                    }
                    bmp.SetPixel(x,y,Color.FromArgb((int)Math.Round(255*a),rgb[0],rgb[1],rgb[2]));
                }
            }
            using (var g=Graphics.FromImage(bmp)) {
                g.SmoothingMode=System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
                foreach(int x in new[]{557,572}) {
                    using(var shade=new Pen(Color.FromArgb(136,89,42),7))
                        g.DrawLines(shade,new[]{new Point(x-1,52),new Point(x+17,73),new Point(x-1,94)});
                    using(var light=new Pen(Color.FromArgb(252,225,143),4))
                        g.DrawLines(light,new[]{new Point(x,50),new Point(x+18,71),new Point(x,92)});
                }
            }
            bmp.Save(output,ImageFormat.Png);
        }
    }
}
'@
$art = Join-Path (Split-Path -Parent $PSScriptRoot) 'assets/resources/art'
[ExpeditionFace]::Save((Join-Path $art 'expedition-face.png'))
