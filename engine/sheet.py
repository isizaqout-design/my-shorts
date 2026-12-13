# usage: python3 sheet.py <dir> <out.jpg> [cols]  — contact sheet of all jpgs in dir with frame labels
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
fs = sorted(glob.glob(os.path.join(d, "*.jpg")))
tw, th = 270, 480
rows = (len(fs) + cols - 1) // cols
S = Image.new("RGB", (cols * tw, rows * (th + 26)), "white")
dr = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGB").resize((tw, th))
    x, y = (i % cols) * tw, (i // cols) * (th + 26)
    S.paste(im, (x, y + 26)); dr.text((x + 6, y + 6), os.path.basename(f), fill="black")
S.save(out, quality=88)
