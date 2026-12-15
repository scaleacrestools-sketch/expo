"""Rebuild responsive WebP derivatives, logo variants and the OG image.

Run from svepindia-website/:  python3 scripts/build-images.py   (needs Pillow)
Sources: assets-source/original/** (untouched downloads from svepindia.com).
Writes: public/assets/**, public/og-default.jpg, assets-source/derivatives.json
and src/lib/derivatives.json (intrinsic sizes used for width/height attributes).
"""
import json
from PIL import Image

O = "assets-source/original"
P = "public/assets"
meta = {}


def save(im, name, widths, q=78):
    ws = sorted(set(min(w, im.width) for w in widths))
    for w in ws:
        r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if w < im.width else im
        r.convert("RGB").save(f"{P}/{name}-{w}.webp", "WEBP", quality=q, method=6)
    meta[name] = {"w": im.width, "h": im.height, "widths": ws}


def crop(f, box):
    im = Image.open(f).convert("RGB")
    W, H = im.size
    return im.crop((int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H)))


B = f"{O}/banners"
save(crop(f"{B}/website_banner-03.jpg", (0.13, 0.03, 0.87, 0.62)), "hero/conference-stage", [768, 1280, 1920, 2560])
save(crop(f"{B}/w5.jpg", (0.0, 0.0, 1.0, 0.70)), "hero/smart-vision-team", [768, 1280, 1920, 2560])
save(crop(f"{B}/website_banner-02.jpg", (0.1, 0.04, 0.9, 0.60)), "services/wedding-mandap", [768, 1280, 1920])
save(Image.open(f"{B}/banner-noida.jpg").convert("RGB"), "events/smart-franchise-expo-noida-2024", [768, 1280, 1728])

G = f"{O}/gallery"
gallery = {
    "b1.jpeg": "awards-ceremony-smart-vision", "b2.jpeg": "audience-seminar", "b5.jpeg": "business-meet-banquet",
    "b6.jpeg": "mp-products-lamp-lighting", "b7.jpeg": "district-training-camp", "b8.jpeg": "busy-partner-connect-stage",
    "b10.jpeg": "busy-partner-connect-group", "b11.jpeg": "smart-vision-team-awards", "b12.jpeg": "womens-meet-audience",
    "b13.jpeg": "womens-meet-stage", "corporate1.jpg": "rotary-district-3012-ceremony",
}
for f, n in gallery.items():
    save(Image.open(f"{G}/{f}").convert("RGB"), "gallery/" + n, [480, 960, 1600])

E = f"{O}/events"
venues = {
    "img-slider-t1.png": "venue-exhibition-floor", "img-slider-t5.png": "venue-stage-setup",
    "images-destination_wedding.jpg": "destination-wedding-collage", "images-unique.jpg": "wedding-decor-collage",
}
for f, n in venues.items():
    save(Image.open(f"{E}/{f}").convert("RGB"), "gallery/" + n, [480, 960, 1080])

# Logo: trimmed white wordmark plus a navy recolour (derived variant, needs SVEP approval).
lg = Image.open(f"{O}/brand/smart-vision-logo-white.png").convert("RGBA")
lg = lg.crop(lg.getbbox())
lg = lg.resize((1200, round(lg.height * 1200 / lg.width)), Image.LANCZOS)
lg.save(f"{P}/brand/smart-vision-logo-white.png", optimize=True)
navy = Image.new("RGBA", lg.size, (1, 1, 98, 255))
navy.putalpha(lg.split()[3])
navy.save(f"{P}/brand/smart-vision-logo-navy.png", optimize=True)
meta["brand/logo"] = {"w": lg.width, "h": lg.height}

# Open Graph image, 1200x630.
og = Image.open(f"{P}/hero/conference-stage-1280.webp").convert("RGB")
W, H = og.size
t = round(W * 630 / 1200)
if H > t:
    og = og.crop((0, (H - t) // 2, W, (H - t) // 2 + t))
og = og.resize((1200, 630))
og = Image.blend(og, Image.new("RGB", og.size, (1, 1, 40)), 0.72)
lw = lg.resize((720, round(lg.height * 720 / lg.width)))
og.paste(lw, (240, (630 - lw.height) // 2), lw)
og.save("public/og-default.jpg", quality=82)

for out in ("assets-source/derivatives.json", "src/lib/derivatives.json"):
    json.dump(meta, open(out, "w"), indent=1)
print(json.dumps({k: (v["w"], v["h"]) for k, v in meta.items()}))
