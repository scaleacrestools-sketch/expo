#!/usr/bin/env python3
"""Render cinematic scene videos from ORIGINAL official stills.

Each frame is a sub-pixel crop of the untouched source image (PIL EXTENT
transform, bicubic), so the camera can push, pan and tilt without warping,
morphing or generating any architecture. Frames are piped to FFmpeg and
encoded as H.264 MP4 + VP9 WebM with short GOPs for smooth scroll seeking.

Usage: python3 scripts/render_scenes.py [scene-id ...] [--variant desktop|mobile]
"""
import json, math, os, subprocess, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "source-assets")
OUT = os.path.join(ROOT, "public", "videos")
POSTERS = os.path.join(ROOT, "public", "assets", "posters")
SIZES = {"desktop": (1920, 1080), "mobile": (1080, 1920)}
CROSSFADE = 0.8  # seconds between shots inside one scene


def ease(t):  # gentle ease-in-out (sine) - no abrupt starts or stops
    return 0.5 - 0.5 * math.cos(math.pi * t)


def window(src_size, out_size, p):
    sw, sh = src_size
    aspect = out_size[0] / out_size[1]
    w = p["w"] * sw
    h = w / aspect
    if h > sh:  # never sample outside the source: shrink to fit
        h = sh
        w = h * aspect
    cx = min(max(p["cx"] * sw, w / 2), sw - w / 2)
    cy = min(max(p["cy"] * sh, h / 2), sh - h / 2)
    return (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)


def lerp_box(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(4))


_cache = {}


def load(name, out_size, path):
    """Load the source once, pre-scaled so the tightest window is ~1.3x output."""
    key = (name, out_size)
    if key in _cache:
        return _cache[key]
    im = Image.open(os.path.join(SRC, name)).convert("RGB")
    min_w = min(window(im.size, out_size, path[k])[2] - window(im.size, out_size, path[k])[0] for k in ("from", "to"))
    factor = min(1.0, (out_size[0] * 1.3) / min_w)
    if factor < 1.0:
        im = im.resize((round(im.width * factor), round(im.height * factor)), Image.LANCZOS)
    _cache[key] = im
    return im


def shot_frame(shot, variant, t):
    out_size = SIZES[variant]
    path = shot[variant]
    im = load(shot["src"], out_size, path)
    a = window(im.size, out_size, path["from"])
    b = window(im.size, out_size, path["to"])
    box = lerp_box(a, b, ease(t))
    return im.transform(out_size, Image.Transform.EXTENT, box, resample=Image.BICUBIC)


def render(scene_id, scene, variant, fps):
    out_w, out_h = SIZES[variant]
    n = int(scene["duration"] * fps)
    shots = scene["shots"]
    # shot i spans [start_i, end_i] in normalised scene time
    bounds, start = [], 0.0
    for i, s in enumerate(shots):
        end = s.get("until", 1.0) if i < len(shots) - 1 else 1.0
        bounds.append((start, end))
        start = end
    xf = CROSSFADE / scene["duration"]

    os.makedirs(os.path.join(OUT, variant), exist_ok=True)
    base = os.path.join(OUT, variant, scene_id)
    tmp = base + ".lossless.mkv"
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{out_w}x{out_h}",
         "-r", str(fps), "-i", "-", "-c:v", "libx264", "-qp", "0", "-preset", "ultrafast", tmp],
        stdin=subprocess.PIPE)
    poster = None
    for f in range(n):
        T = f / (n - 1)
        frame = None
        for i, (s0, s1) in enumerate(bounds):
            # each shot's camera runs over its span plus the overlap with the next
            lo, hi = s0 - (xf if i else 0), s1 + (xf if i < len(shots) - 1 else 0)
            if lo <= T <= hi:
                local = (T - lo) / (hi - lo)
                img = shot_frame(shots[i], variant, local)
                if frame is None:
                    frame = img
                else:  # crossfade into the next shot
                    alpha = (T - lo) / (2 * xf)
                    frame = Image.blend(frame, img, max(0.0, min(1.0, alpha)))
        if f == 0:
            poster = frame.copy()
        enc.stdin.write(frame.tobytes())
    enc.stdin.close()
    enc.wait()

    gop = ["-g", "15", "-keyint_min", "15", "-sc_threshold", "0"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-an", "-c:v", "libx264", "-preset", "slow",
                    "-crf", "27" if variant == "desktop" else "28", "-pix_fmt", "yuv420p", "-profile:v", "high",
                    *gop, "-movflags", "+faststart", base + ".mp4"], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-an", "-c:v", "libvpx-vp9", "-b:v", "0",
                    "-crf", "42", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", *gop,
                    base + ".webm"], check=True)
    os.remove(tmp)
    os.makedirs(POSTERS, exist_ok=True)
    poster.save(os.path.join(POSTERS, f"{scene_id}-{variant}.webp"), "WEBP", quality=72, method=6)
    sizes = {ext: os.path.getsize(base + ext) // 1024 for ext in (".mp4", ".webm")}
    print(f"{variant:8s} {scene_id:18s} {n} frames  mp4 {sizes['.mp4']} KB  webm {sizes['.webm']} KB", flush=True)


def main():
    cfg = json.load(open(os.path.join(ROOT, "scripts", "scenes.json")))
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    variants = ["desktop", "mobile"]
    if "--variant" in sys.argv:
        variants = [sys.argv[sys.argv.index("--variant") + 1]]
        args = [a for a in args if a not in variants]
    ids = args or list(cfg["scenes"].keys())
    for sid in ids:
        for v in variants:
            render(sid, cfg["scenes"][sid], v, cfg["fps"])
            _cache.clear()


if __name__ == "__main__":
    main()
