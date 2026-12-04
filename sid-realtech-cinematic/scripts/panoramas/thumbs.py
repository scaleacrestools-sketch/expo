"""Room thumbnails for the Residences page: the forward view of each afternoon panorama, re-projected flat."""
import math, sys
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[2] / "public/panoramas"
(root / "thumbs").mkdir(exist_ok=True)
W, H, FOV = 800, 500, 88
t = math.tan(math.radians(FOV) / 2)
for f in sorted((root / "mobile").glob("*-afternoon.jpg")):
    src = Image.open(f).convert("RGB"); sw, sh = src.size; px = src.load()
    out = Image.new("RGB", (W, H)); op = out.load()
    for y in range(H):
        for x in range(W):
            dx = (2 * x / W - 1) * t; dy = (1 - 2 * y / H) * t * H / W
            lon = math.atan2(dx, 1); lat = math.atan2(dy, math.hypot(dx, 1))
            op[x, y] = px[int((lon / (2 * math.pi) + 0.5) * sw) % sw, min(sh - 1, int((0.5 - lat / math.pi) * sh))]
    out.save(root / "thumbs" / (f.name.split("-")[0] + ".webp"), quality=82)
    print(f.name)
