# X-ray style renders of Z-Anatomy bones (CC BY-SA 4.0) from public/anatomy/skeleton.glb.
# usage: python3 xray.py <out.png> <regex> [rotY_deg] [px_per_m] [canal 0/1]
import sys, re, numpy as np, trimesh
from PIL import Image
from scipy import ndimage
out, rx = sys.argv[1], re.compile(sys.argv[2]); rot = float(sys.argv[3]) if len(sys.argv) > 3 else 0; ppm = float(sys.argv[4]) if len(sys.argv) > 4 else 1400
canal = len(sys.argv) > 5 and sys.argv[5] == "1"
s = trimesh.load("/home/user/jsmumedbook/empire-short/public/anatomy/skeleton.glb")
V, Fc = [], []; n0 = 0
for node in s.graph.nodes_geometry:
    if not rx.search(node): continue
    T, g = s.graph[node]; m = s.geometry[g].copy(); m.apply_transform(T)
    V.append(m.vertices); Fc.append(m.faces + n0); n0 += len(m.vertices)
V = np.vstack(V); Fc = np.vstack(Fc)
c, sn = np.cos(np.radians(rot)), np.sin(np.radians(rot))
x = V[:, 0] * c + V[:, 2] * sn; z = -V[:, 0] * sn + V[:, 2] * c; y = V[:, 1]
pad = 0.03; x0, x1, y0, y1 = x.min() - pad, x.max() + pad, y.min() - pad, y.max() + pad
W, H = int((x1 - x0) * ppm), int((y1 - y0) * ppm)
px = (x - x0) * ppm; py = (y1 - y) * ppm
acc = np.zeros((H, W)); cnt = np.zeros((H, W))
for a, b, d in Fc:
    xa, xb, xc = px[a], px[b], px[d]; ya, yb, yc = py[a], py[b], py[d]
    area = (xb - xa) * (yc - ya) - (xc - xa) * (yb - ya)
    if abs(area) < 1e-9: continue
    i0, i1 = int(max(0, np.floor(min(xa, xb, xc)))), int(min(W - 1, np.ceil(max(xa, xb, xc))))
    j0, j1 = int(max(0, np.floor(min(ya, yb, yc)))), int(min(H - 1, np.ceil(max(ya, yb, yc))))
    if i1 < i0 or j1 < j0: continue
    I, J = np.meshgrid(np.arange(i0, i1 + 1) + 0.5, np.arange(j0, j1 + 1) + 0.5)
    w0 = ((xb - I) * (yc - J) - (xc - I) * (yb - J)) / area
    w1 = ((xc - I) * (ya - J) - (xa - I) * (yc - J)) / area
    w2 = 1 - w0 - w1; inside = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
    if not inside.any(): continue
    zz = w0 * z[a] + w1 * z[b] + w2 * z[d]
    sign = 1.0 if area < 0 else -1.0   # screen y is flipped: area<0 means front-facing
    acc[j0:j1 + 1, i0:i1 + 1] += np.where(inside, sign * zz, 0)
    cnt[j0:j1 + 1, i0:i1 + 1] += inside
mask = cnt > 0
mask = ndimage.binary_closing(mask, iterations=2)
th = np.clip(acc, 0, None) * ppm   # thickness in px
th = ndimage.gaussian_filter(th, 1.0)
tn = th / (np.percentile(th[mask], 97) + 1e-6)
d = ndimage.distance_transform_edt(mask)
rim = np.exp(-d / (0.0035 * ppm))
inten = np.clip(0.75 * tn + 0.85 * rim, 0, 1) * mask
if canal:   # medullary canal: darker core where the bone is wide and long (shaft)
    core = np.clip((d - 0.006 * ppm) / (0.004 * ppm), 0, 1)
    inten = inten * (1 - 0.55 * core)
inten = ndimage.gaussian_filter(inten, 0.8)
a8 = (np.clip(inten, 0, 1) ** 0.7 * 255).astype(np.uint8)
rgb = np.zeros((H, W, 3), np.uint8); rgb[..., 0] = 236; rgb[..., 1] = 244; rgb[..., 2] = 250
Image.fromarray(np.dstack([rgb, a8]), "RGBA").save(out)
print(out, W, H, len(Fc))
