# Recompose the lobby-only backdrop. The original also serves the result pages.
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;

public static class LobbyGateArt {
    static double Ease(double value) {
        value = Math.Max(0, Math.Min(1, value));
        return value * value * (3 - 2 * value);
    }

    public static void CenterPedestal(string original, string output) {
        using (var source = new Bitmap(original)) {
            if (source.Width != 1264 || source.Height != 848) throw new InvalidOperationException("Re-measure the stone rim on the replacement art.");
            using (var centered = new Bitmap(source.Width, source.Height, PixelFormat.Format24bppRgb)) {
                // In the full-strength band the gold rim and surrounding masonry move
                // together by 153 source pixels without resizing. Blend into the
                // unmoved arch, floor and image edges; no cut-out seams or empty strip.
                const int shift = 153;
                for (int y = 0; y < source.Height; y++) {
                    double vertical = Ease((y - 355) / 155.0) * Ease((848 - y) / 145.0);
                    for (int x = 0; x < source.Width; x++) {
                        double horizontal = Ease(x / (530.0 - shift)) * Ease((1263 - x) / (1263.0 - (1040 - shift)));
                        double sx = x + shift * vertical * horizontal;
                        int left = (int)sx;
                        var a = source.GetPixel(left, y);
                        double f = sx - left;
                        if (f == 0) { centered.SetPixel(x, y, a); continue; }
                        var b = source.GetPixel(left + 1, y);
                        centered.SetPixel(x, y, Color.FromArgb(
                            (int)Math.Round(a.R + (b.R - a.R) * f),
                            (int)Math.Round(a.G + (b.G - a.G) * f),
                            (int)Math.Round(a.B + (b.B - a.B) * f)));
                    }
                }
                using (var settings = new EncoderParameters(1)) {
                    settings.Param[0] = new EncoderParameter(Encoder.Quality, 94L);
                    centered.Save(output, Array.Find(ImageCodecInfo.GetImageEncoders(), c => c.FormatID == ImageFormat.Jpeg.Guid), settings);
                }
            }
        }
    }
}
'@
$art = Join-Path (Split-Path -Parent $PSScriptRoot) 'assets/resources/art'
[LobbyGateArt]::CenterPedestal((Join-Path $art 'prism-gate.jpg'), (Join-Path $art 'lobby-gate.jpg'))
