"""Careful photographic edits of genuine SVEP photographs (exposure, highlight roll-off, local contrast, crop).

No content is added, removed or reconstructed. Originals in assets-source/original stay untouched; the edited
derivatives are written as `enhanced/<name>-<width>.webp` and listed in src/lib/derivatives.json.
Run: python3 scripts/enhance-photos.py
"""
import json
import numpy as np
from PIL import Image, ImageFilter

O = "assets-source/original"
P = "public/assets"
D = "src/lib/derivatives.json"


def tone(im, exposure=1.0, shoulder=0.85, contrast=0.0, sat=1.0):
    """Exposure, then a soft highlight shoulder above `shoulder`, a gentle S-curve and saturation."""
    a = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    a = a * exposure
    hi = a > shoulder
    span = 1.0 - shoulder
    a[hi] = shoulder + span * (1 - np.exp(-(a[hi] - shoulder) / span * 1.6)) / (1 - np.exp(-1.6 * (1 + (exposure - 1) * 2)))
    a = np.clip(a, 0, 1)
    if contrast:
        a = a + contrast * (a - 0.5) * (1 - np.abs(a - 0.5) * 2)
    if sat != 1.0:
        g = a.mean(axis=2, keepdims=True)
        a = g + (a - g) * sat
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))


def clarity(im, radius=40, amount=0.3):
    return im.filter(ImageFilter.UnsharpMask(radius=radius, percent=int(amount * 100), threshold=2))


def crop(im, box):
    W, H = im.size
    return im.crop((int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H)))


def save(im, key, widths, table, q=84):
    W, H = im.size
    out = []
    for w in widths:
        if w > W:
            continue
        im.resize((w, round(H * w / W)), Image.LANCZOS).save(f"{P}/{key}-{w}.webp", "WEBP", quality=q, method=6)
        out.append(w)
    table[key] = {"w": W, "h": H, "widths": out}


table = json.load(open(D))

# FMC Surge: banner photograph above its baked-in text. Local contrast and a touch of exposure lift the stage.
fmc = crop(Image.open(f"{O}/banners/website_banner-03.jpg"), (0.13, 0.03, 0.87, 0.62))
fmc = clarity(tone(fmc, exposure=1.04, shoulder=0.82, contrast=0.18, sat=0.96), 50, 0.35)
fmc = fmc.filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=3))
save(fmc, "enhanced/fmc-surge-stage", [768, 1280, 1920, 2560], table)

# BUSY Partner Connect stage: the white set is blown out. Pull exposure down and roll off the highlights;
# pixels that were already pure white stay white (nothing is invented). Slightly tighter, level crop.
busy = Image.open(f"{O}/gallery/b8.jpeg")
busy = crop(busy, (0.0, 0.08, 1.0, 1.0))
busy = clarity(tone(busy, exposure=0.9, shoulder=0.7, contrast=0.22, sat=1.04), 30, 0.25)
save(busy, "enhanced/busy-partner-connect-stage", [768, 1280], table)

# District 3012: roll off the hot LED backdrop and tighten on the ceremony line-up.
rot = Image.open(f"{O}/gallery/corporate1.jpg")
rot = crop(rot, (0.0, 0.06, 1.0, 0.96))
rot = clarity(tone(rot, exposure=0.97, shoulder=0.78, contrast=0.12, sat=0.98), 40, 0.25)
save(rot, "enhanced/district-3012-ceremony", [768, 1280, 1920, 2560], table)

json.dump(table, open(D, "w"), indent=1)
json.dump(table, open("assets-source/derivatives.json", "w"), indent=1)
print("ok")
