# usage: python3 scripts/sheet.py out.jpg img1 img2 ...  (side by side, label = file name)
import sys
from PIL import Image, ImageDraw
ims = [Image.open(p).convert("RGB") for p in sys.argv[2:]]
w, h = ims[0].size
s = Image.new("RGB", (len(ims) * (w + 8), h + 30), "white")
d = ImageDraw.Draw(s)
for i, (im, p) in enumerate(zip(ims, sys.argv[2:])):
    s.paste(im.resize((w, h)), (i * (w + 8), 30)); d.text((i * (w + 8) + 6, 8), p.split("/")[-1], fill="black")
s.save(sys.argv[1], quality=88)
