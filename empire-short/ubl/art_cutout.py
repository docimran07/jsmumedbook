# Gemini images (white background) -> sticker cut-outs: flood-fill the background from the border, white sticker edge, crop.
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
def cut(src, dst, tol=22, edge=10, maxw=1100):
    im = Image.open(src).convert("RGB"); a = np.asarray(im).astype(int)
    bgish = (a.min(2) >= 255 - tol) & (a.max(2) - a.min(2) < 18)
    lab, _ = ndi.label(bgish); border = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    bg = np.isin(lab, list(border))
    fg = ~bg; fg = ndi.binary_opening(fg, iterations=2); fg = ndi.binary_fill_holes(fg)
    lab2, n = ndi.label(fg)                       # drop specks
    if n > 1:
        sizes = ndi.sum(fg, lab2, range(1, n + 1)); fg = np.isin(lab2, [i + 1 for i, s in enumerate(sizes) if s > 0.002 * fg.size])
    sticker = ndi.binary_dilation(fg, iterations=edge)
    alpha_fg = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    alpha_st = Image.fromarray((sticker * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
    base = Image.new("RGBA", im.size, (252, 250, 244, 0)); base.putalpha(alpha_st)
    top = im.convert("RGBA"); top.putalpha(alpha_fg)
    out = Image.alpha_composite(base, top); out = out.crop(out.getbbox())
    if out.width > maxw: out = out.resize((maxw, round(out.height * maxw / out.width)), Image.LANCZOS)
    out.save(dst); print(dst, out.size)
for s, d in zip(sys.argv[1::2], sys.argv[2::2]): cut(s, d)
