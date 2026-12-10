# Erzeugt App-Icons für Pegel (Glas mit Füllstand)
import sys, os
from PIL import Image, ImageDraw
root = sys.argv[1]
def glass(size, pad_ratio):
    S = size * 4
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    p = S * pad_ratio
    w = S - 2 * p
    top, bot = p + w * 0.08, S - p - w * 0.04
    lt, rt = p + w * 0.18, S - p - w * 0.18   # oben
    lb, rb = p + w * 0.27, S - p - w * 0.27   # unten
    lvl = top + (bot - top) * 0.30
    def xl(y): return lt + (lb - lt) * (y - top) / (bot - top)
    def xr(y): return rt + (rb - rt) * (y - top) / (bot - top)
    # Flüssigkeit mit Verlauf
    for y in range(int(lvl), int(bot)):
        t = (y - lvl) / (bot - lvl)
        c = (255, int(210 - 120 * t), int(63 + 40 * t), 255)
        d.line([(xl(y), y), (xr(y), y)], fill=c)
    # Schaum
    fy = lvl
    r = w * 0.075
    for i in range(5):
        cx = xl(fy) + (xr(fy) - xl(fy)) * (0.1 + 0.2 * i)
        d.ellipse([cx - r, fy - r, cx + r, fy + r], fill=(255, 255, 255, 255))
    d.rectangle([xl(fy), fy, xr(fy), fy + r * 0.6], fill=(255, 255, 255, 255))
    # Glasrand
    lw = int(w * 0.045)
    d.line([(lt, top), (lb, bot), (rb, bot), (rt, top)], fill=(255, 255, 255, 255), width=lw, joint='curve')
    # Pegel-Strich
    d.line([(rt + w * 0.02, lvl - r * 1.6), (rt + w * 0.12, lvl - r * 1.6)], fill=(255, 95, 162, 255), width=lw)
    return im.resize((size, size), Image.LANCZOS)
def bg(size, round_=False):
    im = Image.new('RGBA', (size, size)); d = ImageDraw.Draw(im)
    for y in range(size):
        t = y / size
        d.line([(0, y), (size, y)], fill=(int(124 + (255 - 124) * t * .6), int(92 - 40 * t), int(255 - 120 * t), 255))
    m = Image.new('L', (size, size), 0); md = ImageDraw.Draw(m)
    if round_: md.ellipse([0, 0, size - 1, size - 1], fill=255)
    else: md.rounded_rectangle([0, 0, size - 1, size - 1], radius=size * 0.22, fill=255)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0)); out.paste(im, (0, 0), m); return out
dens = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
res = os.path.join(root, 'android-res')
for k, f in dens.items():
    dd = os.path.join(res, 'mipmap-' + k); os.makedirs(dd, exist_ok=True)
    s = int(48 * f)
    for name, rnd_ in (('ic_launcher.png', False), ('ic_launcher_round.png', True)):
        b = bg(s, rnd_); b.alpha_composite(glass(s, 0.14)); b.save(os.path.join(dd, name))
    glass(int(108 * f), 0.27).save(os.path.join(dd, 'ic_launcher_foreground.png'))
os.makedirs(os.path.join(res, 'mipmap-anydpi-v26'), exist_ok=True)
for n in ('ic_launcher.xml', 'ic_launcher_round.xml'):
    open(os.path.join(res, 'mipmap-anydpi-v26', n), 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@color/ic_launcher_background"/>\n    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n')
os.makedirs(os.path.join(res, 'values'), exist_ok=True)
open(os.path.join(res, 'values', 'ic_launcher_background.xml'), 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#9B3BD6</color>\n    <color name="pegel_bg">#120C2B</color>\n</resources>\n')
b = bg(512); b.alpha_composite(glass(512, 0.14)); b.save(os.path.join(root, 'app', 'icon.png'))
