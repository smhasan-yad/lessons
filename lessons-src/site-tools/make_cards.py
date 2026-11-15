"""Draws 1200x630 share cards (og:image) from a JSON manifest: [{"out": "path.png", "title": "...", "sub": "..."}].
Usage: python make_cards.py manifest.json
Needs Pillow. Fonts: tries the site's Barlow Condensed / Lexend WOFF2 (needs fontTools + brotli to unpack),
then falls back to system fonts (Arial Narrow Bold + Segoe UI on Windows, DejaVu on Linux)."""
import io, json, math, os, random, sys, zlib
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "..", "..", "site", "fonts")
S = 2                      # supersample, for smooth lines
W, H = 1200, 630
FILM, INK, SLATE, HAIR = (16, 23, 28), (230, 236, 235), (154, 168, 176), (38, 51, 59)   # dark "reading room" tokens
BEAM = (240, 169, 42)
RAMP = [(214, 51, 74), (238, 143, 47), (232, 197, 71), (59, 170, 110), (47, 127, 193)]

try:
    import brotli  # noqa: F401  (needed to unpack WOFF2)
    HAS_BROTLI = True
except Exception:
    HAS_BROTLI = False

def woff2_font(name, size):
    if not HAS_BROTLI: return None
    try:
        from fontTools.ttLib import TTFont
        f = TTFont(os.path.join(FONTS, name)); f.flavor = None
        b = io.BytesIO(); f.save(b); b.seek(0)
        return ImageFont.truetype(b, size)
    except Exception:
        return None

def sys_font(cands, size):
    for p in cands:
        try: return ImageFont.truetype(p, size)
        except Exception: pass
    return ImageFont.load_default()

def get_fonts(big, small):
    d = woff2_font("BarlowCondensed-600-latin.woff2", big)
    t = woff2_font("Lexend-latin.woff2", small)
    d = d or sys_font(["C:/Windows/Fonts/ARIALNB.TTF", "/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf"], big)
    t = t or sys_font(["C:/Windows/Fonts/segoeui.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"], small)
    return d, t

def lerp(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def ramp(t):
    t = min(max(t, 0), 1) * (len(RAMP) - 1); i = min(int(t), len(RAMP) - 2)
    return lerp(RAMP[i], RAMP[i + 1], t - i)

def tree(d, rnd, x, y, ang, length, width, depth):
    if depth == 0 or width < 1.2 * S: return
    x2, y2 = x + math.cos(ang) * length, y - math.sin(ang) * length
    d.line([(x, y), (x2, y2)], fill=INK, width=max(1, round(width)))
    r = width / 2; d.ellipse([x2 - r, y2 - r, x2 + r, y2 + r], fill=INK)
    n = 2 if depth > 1 else 1
    for k in range(n):
        spread = rnd.uniform(0.35, 0.7) * (1 if k == 0 else -1)
        tree(d, rnd, x2, y2, ang + spread + rnd.uniform(-.1, .1), length * rnd.uniform(.72, .84), width * .68, depth - 1)

def card(out, title, sub):
    im = Image.new("RGB", (W * S, H * S), FILM); d = ImageDraw.Draw(im)
    rnd = random.Random(zlib.crc32(title.encode()))
    # schematic vessel tree on the right
    tree(d, rnd, 975 * S, 520 * S, math.pi / 2 + rnd.uniform(-.05, .05), 120 * S, 15 * S, 6)
    # time-to-peak ramp strip along the bottom
    y0, y1 = 584 * S, 598 * S
    for x in range(72 * S, (W - 72) * S):
        d.line([(x, y0), (x, y1)], fill=ramp((x - 72 * S) / ((W - 144) * S)))
    big, small = get_fonts(104 * S, 28 * S)
    tiny = get_fonts(1, 22 * S)[1]
    d.text((72 * S, 64 * S), "Radyssey", font=get_fonts(40 * S, 1)[0], fill=BEAM)
    # wrap the title into the left 540 px (the tree spreads to about x 760)
    words, lines, cur = title.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=big) <= 540 * S or not cur: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur)
    lh = 100 * S; y = 150 * S
    for ln in lines[:4]:
        d.text((72 * S, y), ln, font=big, fill=INK); y += lh
    d.text((72 * S, y + 14 * S), sub, font=small, fill=SLATE)
    for i, n in enumerate(["Arterial", "Parenchymal", "Venous"]):
        d.text((72 * S + i * 380 * S, 548 * S), n, font=tiny, fill=SLATE)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im.resize((W, H), Image.LANCZOS).save(out, optimize=True)

if __name__ == "__main__":
    for m in json.load(open(sys.argv[1], encoding="utf8")):
        card(m["out"], m["title"], m.get("sub", "Free hands-on radiology for residents"))
    print("cards done")
