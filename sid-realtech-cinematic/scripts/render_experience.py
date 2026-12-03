#!/usr/bin/env python3
"""
Renders every clip of the Ellington 86 cinematic experience.

Nothing here generates or alters architecture. Building and interior shots are
deterministic camera moves (crop, pan, push, blur, mask) over the ORIGINAL
official renders and the caption-free moments of the official SID Realtech
film. Only the sky and cloud passages are procedural (illustrative).

Usage:  python3 -I scripts/render_experience.py [clip-id ...] [--variant desktop|mobile] [--no-webm]
Output: public/videos/{desktop,mobile}/{clip}.mp4|.webm
        public/assets/posters/{clip}-{variant}.webp        (first frame)
        public/assets/posters/{clip}-{variant}-end.webp    (last frame)
"""
from __future__ import annotations

import math
import os
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "source-assets")
OUT_V = os.path.join(ROOT, "public", "videos")
OUT_P = os.path.join(ROOT, "public", "assets", "posters")
FPS = 30
SIZES = {"desktop": (1920, 1080), "mobile": (1080, 1920)}

# --------------------------------------------------------------------------- geometry
# Explorer framing on hero-3.webp (3000x1729). The website's SVG floor overlay uses
# exactly these rectangles as its viewBox, so overlay and video stay aligned.
EXPLORER = {"desktop": (1466.5, 877.0, 2933.0), "mobile": (1465.0, 877.0, 928.0)}  # cx, cy, width
# Floor fly-in targets (centre of the right-hand bay pair of each zone's middle level).
FLY_TARGETS = {"z1": (1664, 1303), "z2": (1664, 1111), "z3": (1664, 921), "z4": (1664, 732), "z5": (1664, 578)}


# --------------------------------------------------------------------------- helpers
def ease_in_out(t): return 0.5 - 0.5 * math.cos(math.pi * min(max(t, 0), 1))
def ease_out(t): t = min(max(t, 0), 1); return 1 - (1 - t) ** 3
def ease_in(t): t = min(max(t, 0), 1); return t ** 3
def smooth(a, b, t):
    if b == a: return 1.0 if t >= b else 0.0
    x = min(max((t - a) / (b - a), 0), 1); return x * x * (3 - 2 * x)
def lerp(a, b, t): return a + (b - a) * t
def loop_u(t, T): return 0.5 - 0.5 * math.cos(2 * math.pi * t / T)  # 0 at both ends, seamless


_cache: dict[str, Image.Image] = {}


def load(name, max_w=None):
    key = f"{name}:{max_w}"
    if key not in _cache:
        if name.startswith("film:"):
            t = name.split(":")[1]
            path = os.path.join(SRC, "film", f"clean-{t}.png")
            if not os.path.exists(path):
                os.makedirs(os.path.dirname(path), exist_ok=True)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", t, "-i", os.path.join(SRC, "video-hero-clubhouse.mp4"),
                                "-frames:v", "1", path], check=True)
            im = Image.open(path).convert("RGB")
        else:
            im = Image.open(os.path.join(SRC, name)).convert("RGB")
        if name == "hero-banner.png":
            im = im.crop((0, 70, im.width, im.height))
        if max_w and im.width > max_w:
            im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
        _cache[key] = im
    return _cache[key]


def view(img, cx, cy, w, size, resample=Image.BICUBIC):
    """Camera view: a window of width w centred on (cx, cy), clamped inside the image."""
    W, H = size
    h = w * H / W
    if w > img.width: w, h = img.width, img.width * H / W
    if h > img.height: h, w = img.height, img.height * W / H
    cx = min(max(cx, w / 2), img.width - w / 2)
    cy = min(max(cy, h / 2), img.height - h / 2)
    return img.transform(size, Image.EXTENT, (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), resample)


# --------------------------------------------------------------------------- clouds (procedural, illustrative)
def fbm(h, w, seed, cells=6, octaves=5, wrap=False):
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        c = cells * (2 ** o)
        g = rng.random((max(2, round(c * h / w)) + 1, c + 1)).astype(np.float32)
        if wrap: g[:, -1] = g[:, 0]
        layer = np.asarray(Image.fromarray(g, "F").resize((w, h), Image.BICUBIC))
        acc += layer * amp; tot += amp; amp *= 0.52
    acc /= tot
    return (acc - acc.min()) / (acc.max() - acc.min() + 1e-6)


LIGHT = np.array([255, 248, 238], np.float32)
SHADOW = np.array([168, 170, 184], np.float32)


def make_sprite(seed, w=640, h=400):
    n = fbm(h, w, seed, cells=5, octaves=5)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx - w / 2) / (w * 0.46)) ** 2 + ((yy - h * 0.58) / (h * 0.42)) ** 2)
    fall = np.clip(1 - r, 0, 1) ** 0.6
    flat = np.clip((h * 0.86 - yy) / (h * 0.12), 0, 1)  # flatter base
    dens = n * fall * flat * 1.9
    alpha = np.clip((dens - 0.32) * 2.6, 0, 1)
    shade = np.clip(0.55 + 0.45 * (1 - yy / h) + 0.35 * (n - 0.5), 0, 1)[..., None]
    rgb = SHADOW + (LIGHT - SHADOW) * shade
    return Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), "RGBA")


SPRITES = None


def sprites():
    global SPRITES
    if SPRITES is None: SPRITES = [make_sprite(100 + i) for i in range(8)]
    return SPRITES


def sky(size, horizon, tint=0.0, cz=0.0):
    W, H = size
    y = np.linspace(0, 1, H, dtype=np.float32)
    top = np.array([112, 146, 186], np.float32)
    mid = np.array([214, 222, 228], np.float32)
    hor = np.array([246, 232, 212], np.float32)
    hy = max(horizon / H, 0.05)
    a = np.clip(y / hy, 0, 1)[:, None]
    col = top + (mid - top) * a ** 0.8                      # zenith -> pale sky
    b = np.clip((y - hy * 0.7) / (hy * 0.3), 0, 1)[:, None]
    col = col + (hor - col) * b                              # warm haze at and below the horizon
    col = np.repeat(col[:, None, :], W, axis=1)
    x = np.linspace(0, 1, W, dtype=np.float32)[None, :, None]
    glow = np.clip(1 - np.sqrt((x - 0.78) ** 2 + (y[:, None, None] - hy * 0.9) ** 2) / 0.6, 0, 1) ** 2
    col = col + glow * np.array([30, 18, 0], np.float32)
    col = col * (1 - tint) + np.array([228, 222, 214], np.float32) * tint
    out = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8), "RGB")
    # a textured cloud sea below the horizon, drifting towards the camera as it flies
    fog = fog_layer(size)
    z = 1.0 + 0.035 * cz
    fw, fh = W * 1.25 / z, H * 1.25 / z
    off = min(10 * cz, (fog.height - fh) / 2 - 2)
    sea = fog.transform(size, Image.EXTENT, (fog.width / 2 - fw / 2, fog.height / 2 - fh / 2 + off, fog.width / 2 + fw / 2, fog.height / 2 + fh / 2 + off), Image.BILINEAR)
    m = np.clip((y - hy) / 0.22, 0, 1) ** 0.7 * 0.85
    mask = Image.fromarray((np.repeat(m[:, None], W, axis=1) * 255).astype(np.uint8), "L")
    return Image.composite(sea, out, mask)


def build_world(seed=7):
    rng = np.random.default_rng(seed)
    w = []
    for _ in range(300):  # cloud deck below the camera
        w.append(dict(x=rng.uniform(-40, 40), y=rng.uniform(2.6, 4.8), z=rng.uniform(3, 90), s=rng.uniform(7, 14), k=int(rng.integers(8))))
    for _ in range(46):  # scattered puffs at flight level
        x = rng.uniform(-14, 14)
        if abs(x) < 2.2: x += math.copysign(2.6, x if x else 1)
        w.append(dict(x=x, y=rng.uniform(-2.2, 2.4), z=rng.uniform(6, 48), s=rng.uniform(2.2, 5.0), k=int(rng.integers(8))))
    for _ in range(26):  # cloud wall the flight enters at the end of clip 02
        w.append(dict(x=rng.uniform(-3.5, 3.5), y=rng.uniform(1.2, 3.6), z=rng.uniform(34.5, 40), s=rng.uniform(3.5, 6), k=int(rng.integers(8))))
    for _ in range(40):  # wisps that pass the camera while descending to the city (clip 03)
        x = rng.uniform(-6, 6)
        w.append(dict(x=x, y=rng.uniform(1.0, 6.0), z=rng.uniform(40, 52), s=rng.uniform(2.5, 5), k=int(rng.integers(8)), late=True))
    return w


WORLD = None
FOG = {}


def fog_layer(size):
    if size not in FOG:
        W, H = size
        n = fbm(int(H * 1.6), int(W * 1.6), 900, cells=4, octaves=6)
        yy = np.linspace(0, 1, n.shape[0], dtype=np.float32)[:, None]
        shade = np.clip(0.62 + 0.3 * (1 - yy) + 0.45 * (n - 0.5), 0, 1)[..., None]
        rgb = SHADOW + (LIGHT - SHADOW) * shade
        FOG[size] = Image.fromarray(rgb.astype(np.uint8), "RGB")
    return FOG[size]


def render_clouds(size, cam, bg, sprite_gain=1.0, include_late=False, include_early=True, haze_col=(236, 228, 216)):
    """Perspective-projected cloud sprites over a background image."""
    global WORLD
    if WORLD is None: WORLD = build_world()
    W, H = size
    f = W * 0.62 if W > H else H * 0.42
    cx, cy, cz = cam
    frame = bg.convert("RGBA")
    items = []
    for o in WORLD:
        if o.get("late") and not include_late: continue
        if not o.get("late") and not include_early: continue
        d = o["z"] - cz
        if d <= 0.35: continue
        items.append((d, o))
    items.sort(key=lambda it: -it[0])
    sp = sprites()
    haze = np.array(haze_col, np.float32)
    for d, o in items:
        S = f * o["s"] / d
        if S < 6: continue
        if S > W * 3.2: continue
        sx = W / 2 + f * (o["x"] - cx) / d
        sy = H / 2 + f * (o["y"] - cy) / d
        sw, sh = int(S), int(S * 0.62)
        if sx + sw / 2 < 0 or sx - sw / 2 > W or sy + sh / 2 < 0 or sy - sh / 2 > H: continue
        near = smooth(0.35, 1.6, d) * (1 - smooth(W * 1.6, W * 3.2, S))
        far = 1 - smooth(55, 85, d)
        a = near * far * sprite_gain
        if a <= 0.01: continue
        im = sp[o["k"]].resize((max(sw, 2), max(sh, 2)), Image.BILINEAR)
        arr = np.asarray(im).astype(np.float32)
        hz = min(1.0, (d / 70) ** 1.2) * 0.75
        arr[..., :3] = arr[..., :3] * (1 - hz) + haze * hz
        arr[..., 3] *= a
        frame.alpha_composite(Image.fromarray(arr.astype(np.uint8), "RGBA"), (int(sx - sw / 2), int(sy - sh / 2)))
    return frame.convert("RGB")


def with_fog(frame, size, amount, T):
    if amount <= 0.003: return frame
    fog = fog_layer(size)
    W, H = size
    s = 1.0 + 0.08 * T
    fw, fh = fog.width / s, fog.height / s
    v = fog.transform(size, Image.EXTENT, (fog.width / 2 - fw / 2 + 40 * T, fog.height / 2 - fh / 2, fog.width / 2 + fw / 2 + 40 * T, fog.height / 2 + fh / 2), Image.BILINEAR)
    return Image.blend(frame, v, min(amount, 1.0))


# --------------------------------------------------------------------------- clips
def horizon_for(size, cy):
    W, H = size
    return H * (0.56 if W > H else 0.52) - (H * 0.07) * cy


def c01_opening(size, t, T):
    u = loop_u(t, T)
    cam = (0.5 * math.sin(2 * math.pi * t / T) * 0.4, 0.0 + 0.05 * u, 0.9 * u)
    return render_clouds(size, cam, sky(size, horizon_for(size, cam[1]), cz=cam[2]))


def flight_cam(t):  # clip 02, 0..6 s
    p = t / 6.0
    cz = 30.0 * (0.55 * p ** 2 + 0.45 * p ** 3)
    cy = 2.35 * ease_in_out(smooth(0.15, 1.0, p))
    return (0.6 * math.sin(p * math.pi) * 0.5, cy, cz)


def c02_flight(size, t, T):
    cam = flight_cam(t)
    fr = render_clouds(size, cam, sky(size, horizon_for(size, cam[1]), tint=0.25 * smooth(3, 6, t), cz=cam[2]))
    # gentle radial motion blur as the camera accelerates
    k = smooth(1.5, 5.0, t)
    if k > 0:
        W, H = size; z = 1 + 0.018 * k
        zoomed = fr.transform(size, Image.EXTENT, (W / 2 - W / (2 * z), H / 2 - H / (2 * z), W / 2 + W / (2 * z), H / 2 + H / (2 * z)), Image.BILINEAR)
        fr = Image.blend(fr, zoomed, 0.45 * k)
    return with_fog(fr, size, smooth(4.7, 5.97, t), t)


def aerial_path(variant, p):
    """Clip 03: from the full aerial render towards the upper tower."""
    if variant == "desktop":
        a, b = (1500, 864, 3000), (1470, 600, 1350)
    else:
        a, b = (1465, 864, 973), (1468, 620, 640)
    e = ease_in_out(p)
    return tuple(lerp(a[i], b[i], e) for i in range(3))


def c03_approach(size, t, T, variant):
    img = load("hero-3.webp")
    cx, cy, w = aerial_path(variant, smooth(0.4, T, t))
    fr = view(img, cx, cy, w, size)
    haze = 0.55 * (1 - smooth(0.6, 3.6, t))
    if haze > 0: fr = Image.blend(fr, Image.new("RGB", size, (236, 228, 216)), haze)
    end = flight_cam(6.0)
    cam = (end[0], end[1] + 1.4 * ease_out(t / T), end[2] + 9 * ease_out(t / T))
    fr = render_clouds(size, cam, fr, sprite_gain=1 - smooth(0.6, 3.2, t), include_late=True, include_early=False)
    return with_fog(fr, size, 1 - smooth(0.0, 1.7, t), 6 + t)


def c04_reveal(size, t, T, variant):
    img = load("hero-3.webp")
    a = aerial_path(variant, 1.0)
    b = EXPLORER[variant]
    e = ease_out(t / T) if t < T else 1
    e = 0.5 * ease_in_out(t / T) + 0.5 * e  # starts gently, settles slowly
    cx, cy, w = (lerp(a[i], b[i], e) for i in range(3))
    return view(img, cx, cy, w, size)


def explorer_frame(size, variant):
    cx, cy, w = EXPLORER[variant]
    return view(load("hero-3.webp"), cx, cy, w, size)


GLOW = {}


def c05_idle(size, t, T, variant):
    fr = explorer_frame(size, variant)
    u = loop_u(t, T)
    if size not in GLOW:
        W, H = size
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        GLOW[size] = (xx / W, yy / H)
    X, Y = GLOW[size]
    gx = 0.82 - 0.12 * u
    g = np.clip(1 - np.sqrt((X - gx) ** 2 + ((Y - 0.18) * 1.3) ** 2) / 0.75, 0, 1) ** 2 * 0.10 * u
    arr = np.asarray(fr).astype(np.float32)
    arr = arr + (np.array([255, 236, 205], np.float32) - arr) * g[..., None]
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def c06_closeup(size, t, T, variant):
    img = load("hero-2.webp")
    p = ease_in_out(t / T)
    if variant == "desktop":
        a, b = (1490, 1300, 1500), (1490, 420, 1500)
    else:
        a, b = (1490, 1150, 760), (1490, 560, 760)
    return view(img, lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p) * (1 - 0.05 * p), size)


INTERIOR = {"desktop": (1500, 864.5, 3000), "mobile": (1640, 864.5, 973)}
ARRIVAL_ZOOM = 1.25


def interior_frame(size, variant, zoom, blur=0.0):
    cx, cy, w = INTERIOR[variant]
    fr = view(load("hero-4.webp"), cx, cy, w / zoom, size)
    if blur > 0.2: fr = fr.filter(ImageFilter.GaussianBlur(blur))
    return fr


ROOM_START = {"desktop": (760, 1240, 1760), "mobile": (520, 1000, 960)}  # first framing of the living-room clip


def c07_flyin(size, t, T, variant, zone):
    """Dolly toward the selected storey, through a bloom of window light, into the residence.

    No mask or invented geometry: the exterior half is the official aerial render, the
    interior half is the official living render, joined by light rather than a shaped cut-out.
    """
    W, H = size
    img = load("hero-3.webp")
    p = t / T
    c0x, c0y, w0 = EXPLORER[variant]
    tx, ty = FLY_TARGETS[zone]
    w1 = 640 if variant == "desktop" else 400
    zi = ease_in(p) * 0.55 + ease_in_out(p) * 0.45
    w = w0 * (w1 / w0) ** zi
    s = 1 - ease_in_out(min(1, p * 1.15))
    cx, cy = tx + (c0x - tx) * s, ty + (c0y - ty) * s
    fr = view(img, cx, cy, w, size)
    k = smooth(0.3, 0.75, p)  # speed: radial streak from a slightly larger copy
    if k > 0:
        z = 1 + 0.045 * k
        zoomed = fr.transform(size, Image.EXTENT, (W / 2 - W / (2 * z), H / 2 - H / (2 * z), W / 2 + W / (2 * z), H / 2 + H / (2 * z)), Image.BILINEAR)
        fr = Image.blend(fr, zoomed, 0.45 * k)
    if size not in GLOW:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        GLOW[size] = (xx / W, yy / H)
    X, Y = GLOW[size]
    ox = 0.5 + (tx - cx) / w
    oy = 0.5 + (ty - cy) / (w * H / W)
    b = smooth(0.5, 0.78, p) * (1 - smooth(0.82, 1.0, p))  # window-light bloom
    arr = np.asarray(fr).astype(np.float32)
    if b > 0:
        r = np.sqrt(((X - ox) * W / H) ** 2 + (Y - oy) ** 2)
        g = np.clip(1 - r / (0.35 + 1.6 * b), 0, 1) ** 1.5 * (0.35 + 0.6 * b)
        arr = arr + (np.array([255, 244, 228], np.float32) - arr) * np.clip(g * b * 1.25, 0, 0.92)[..., None]
    q = smooth(0.62, 0.97, p)
    if q > 0:
        inside = np.asarray(interior_frame(size, variant, lerp(1.7, ARRIVAL_ZOOM, ease_out(q)), blur=7 * (1 - q) * (W / 1920))).astype(np.float32)
        arr = arr * (1 - q) + inside * q
    if p >= 0.999:
        return interior_frame(size, variant, ARRIVAL_ZOOM)
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def c08_arrival(size, t, T, variant):
    """The camera settles and turns toward the living area: ends on the living clip's first frame."""
    p = ease_in_out(t / T)
    cx, cy, w = INTERIOR[variant]
    a = (cx, cy, w / ARRIVAL_ZOOM)
    b = ROOM_START[variant]
    return view(load("hero-4.webp"), *(lerp(a[i], b[i], p) for i in range(3)), size)


def pushloop(name, desk, mob, max_w=None):
    """Seamless ping-pong camera move between two framings (cx, cy, w)."""
    def fn(size, t, T, variant):
        a, b = (desk if variant == "desktop" else mob)
        u = loop_u(t, T)
        img = load(name, max_w)
        return view(img, *(lerp(a[i], b[i], u) for i in range(3)), size)
    return fn


def footage_lobby(variant):
    """Real camera motion from the official film (caption-free 3.62-4.95 s), slowed to 30 fps."""
    W, H = SIZES[variant]
    crop = "crop=iw:ih" if variant == "desktop" else "crop=608:1080:690:0"
    return ["-ss", "3.62", "-t", "1.33", "-i", os.path.join(SRC, "video-hero-clubhouse.mp4"),
            "-filter_complex", f"[0:v]{crop},scale={W}:{H}:flags=lanczos,setpts=2.6*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1,format=yuv420p"]


CLIPS = {
    # id: (duration, frame function or footage, loop)
    "c01-cloud-opening": (8.0, lambda s, t, T, v: c01_opening(s, t, T), True),
    "c02-cloud-flight": (6.0, lambda s, t, T, v: c02_flight(s, t, T), False),
    "c03-aerial-approach": (5.0, c03_approach, False),
    "c04-tower-reveal": (5.0, c04_reveal, False),
    "c05-building-idle": (8.0, c05_idle, True),
    "c06-building-closeup": (9.0, c06_closeup, False),
    "c07-flyin-z1": (3.4, lambda s, t, T, v: c07_flyin(s, t, T, v, "z1"), False),
    "c07-flyin-z2": (3.4, lambda s, t, T, v: c07_flyin(s, t, T, v, "z2"), False),
    "c07-flyin-z3": (3.4, lambda s, t, T, v: c07_flyin(s, t, T, v, "z3"), False),
    "c07-flyin-z4": (3.4, lambda s, t, T, v: c07_flyin(s, t, T, v, "z4"), False),
    "c07-flyin-z5": (3.4, lambda s, t, T, v: c07_flyin(s, t, T, v, "z5"), False),
    "c08-interior-arrival": (3.0, c08_arrival, False),
    "c09-room-living": (12.0, pushloop("hero-4.webp", ((760, 1240, 1760), (1020, 1250, 1600)), ((520, 1000, 960), (760, 1060, 900))), True),
    "c09-room-dining": (12.0, pushloop("hero-4.webp", ((1950, 1240, 1560), (1960, 1290, 1300)), ((1900, 1040, 880), (1920, 1080, 760))), True),
    "c09-room-bedroom": (12.0, pushloop("film:5.15", ((900, 540, 1760), (1040, 560, 1700)), ((1180, 540, 607), (1360, 560, 580))), True),
    "c09-room-balcony": (12.0, pushloop("film:14.8", ((960, 560, 1700), (960, 520, 1920)), ((1150, 540, 560), (1150, 520, 607))), True),
    "c09-room-view": (12.0, pushloop("hero-4.webp", ((2300, 1240, 1400), (2420, 1200, 1300)), ((2640, 1000, 760), (2700, 960, 700))), True),
    "c10-amenity-clubhouse": (10.0, pushloop("film:11.3", ((960, 540, 1920), (960, 560, 1640)), ((900, 540, 607), (920, 560, 540))), True),
    "c10-amenity-partyhall": (10.0, pushloop("film:16.15", ((960, 540, 1920), (900, 560, 1640)), ((800, 540, 607), (760, 560, 540))), True),
    "c10-amenity-meditation": (12.0, pushloop("film:6.94", ((960, 540, 1920), (930, 560, 1680)), ((860, 540, 607), (840, 560, 560))), True),
    "c10-amenity-yoga": (12.0, pushloop("film:9.40", ((960, 540, 1920), (900, 560, 1700)), ((780, 540, 607), (800, 560, 560))), True),
    "c10-amenity-gym": (12.0, pushloop("am-gym.webp", ((1000, 560, 2000), (1080, 580, 1760)), ((1000, 560, 630), (1080, 580, 590))), True),
    "c10-amenity-seniors": (12.0, pushloop("am-citizen.webp", ((1000, 560, 2000), (940, 560, 1760)), ((720, 560, 630), (700, 560, 590))), True),
    "c10-amenity-parking": (12.0, pushloop("am-parking.webp", ((1920, 750, 3840), (1760, 760, 3300)), ((1250, 750, 843), (1150, 760, 780)), max_w=3840), True),
    "c10-amenity-lobby-walk": (6.9, "footage-lobby", True),
    "c10-amenity-lobby-lounge": (10.0, pushloop("hero-1.webp", ((1686, 971, 3372), (1686, 1000, 2800)), ((1686, 971, 1093), (1686, 990, 960))), True),
    "c10-amenity-dining": (10.0, pushloop("am-lobbly.webp", ((1000, 560, 2000), (1000, 520, 1700)), ((1000, 560, 630), (1000, 520, 560))), True),
    "c10-amenity-retail": (10.0, pushloop("am-shop.webp", ((1920, 750, 3840), (2200, 760, 3200)), ((2600, 750, 843), (2800, 760, 760)), max_w=3840), True),
    "c11-location-aerial": (12.0, pushloop("hero-3.webp", ((1500, 864, 3000), (1480, 820, 2600)), ((1465, 864, 973), (1465, 840, 880))), True),
    "c12-closing-evening": (12.0, pushloop("am-elevation.webp", ((1920, 750, 3840), (1700, 700, 3300)), ((1100, 750, 843), (1100, 700, 760)), max_w=3840), True),
    "c13-about-street": (12.0, pushloop("hero-5.webp", ((1500, 864.5, 3000), (1350, 880, 2600)), ((1000, 864.5, 973), (950, 880, 860))), True),
}


def encode_cmd(variant, clip, webm, footage=None):
    W, H = SIZES[variant]
    os.makedirs(os.path.join(OUT_V, variant), exist_ok=True)
    base = os.path.join(OUT_V, variant, clip)
    crf = "26" if variant == "desktop" else "27"
    inp = footage if footage else ["-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    cmd = ["ffmpeg", "-v", "error", "-y", *inp,
           "-an", "-c:v", "libx264", "-preset", "slow", "-crf", crf, "-pix_fmt", "yuv420p", "-g", "15", "-bf", "0",
           "-movflags", "+faststart", "-tune", "film", base + ".mp4"]
    if webm:
        cmd += ["-an", "-c:v", "libvpx-vp9", "-crf", "41", "-b:v", "0", "-g", "15", "-row-mt", "1", "-deadline", "good",
                "-cpu-used", "4", "-pix_fmt", "yuv420p", base + ".webm"]
    return cmd


def save_poster(img, clip, variant, suffix=""):
    os.makedirs(OUT_P, exist_ok=True)
    img.save(os.path.join(OUT_P, f"{clip}-{variant}{suffix}.webp"), quality=78, method=5)


def render(job):
    clip, variant, webm = job
    dur, fn, _loop = CLIPS[clip]
    size = SIZES[variant]
    if fn == "footage-lobby":
        subprocess.run(encode_cmd(variant, clip, webm, footage_lobby(variant)), check=True)
        mp4 = os.path.join(OUT_V, variant, clip + ".mp4")
        for suffix, ss in (("", "0"), ("-end", "3.3")):
            png = os.path.join(OUT_P, f"_tmp-{clip}-{variant}.png")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", ss, "-i", mp4, "-frames:v", "1", png], check=True)
            save_poster(Image.open(png).convert("RGB"), clip, variant, suffix); os.remove(png)
        return f"{clip} {variant} (footage)"
    n = int(round(dur * FPS))
    proc = subprocess.Popen(encode_cmd(variant, clip, webm), stdin=subprocess.PIPE)
    first = last = None
    for i in range(n):
        t = i / FPS
        img = fn(size, t, dur, variant)
        if img.size != size: img = img.resize(size)
        if i == 0: first = img
        last = img
        proc.stdin.write(img.tobytes())
    proc.stdin.close()
    if proc.wait() != 0: raise RuntimeError(f"ffmpeg failed for {clip} {variant}")
    save_poster(first, clip, variant)
    save_poster(last, clip, variant, "-end")
    return f"{clip} {variant} {n} frames"


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    variants = ["desktop", "mobile"]
    if "--variant" in sys.argv:
        variants = [sys.argv[sys.argv.index("--variant") + 1]]
        args = [a for a in args if a not in variants]
    webm = "--no-webm" not in sys.argv
    clips = args or list(CLIPS)
    jobs = [(c, v, webm) for c in clips for v in variants]
    jobs.sort(key=lambda j: -CLIPS[j[0]][0])
    with Pool(int(os.environ.get("JOBS", "4"))) as pool:
        for msg in pool.imap_unordered(render, jobs):
            print(msg, flush=True)
