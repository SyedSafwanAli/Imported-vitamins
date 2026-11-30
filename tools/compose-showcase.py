"""Composite REAL product cutouts onto the Codex-generated studio backdrops (labels stay 100% original).
Adds a soft contact shadow and a faint floor reflection under each bottle, and a light colour match.
Output: frontend/assets/img/showcase-desktop.webp, showcase-mobile.webp
"""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
CUT = ROOT / 'tools' / 'blender' / 'cutouts'
SRC = ROOT / 'data' / 'editorial-src'
OUT = ROOT / 'frontend' / 'assets' / 'img'

# (cutout, pedestal centre x, pedestal top centre y, bottle height px, pedestal top half-width) for the 1672x941 backdrop
DESKTOP = [
    ('q-d-melatonin-3mg-120-tabs-0', 191, 683, 250, 99),
    ('nb-vitamin-c-1000mg-plus-rose-hips-0', 391, 675, 285, 104),
    ('natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels-0', 601, 656, 310, 104),
    ('nb-calcium-magnesium-zinc-100-tabs-0', 835, 633, 360, 130),
    ('nb-d3-5000iu-150-rapid-release-softgels-0', 1072, 657, 305, 105),
    ('zinc-50mg-100-caplets-0', 1282, 675, 285, 103),
    ('nb-selenium-200mcg-100-tabs-0', 1482, 683, 250, 98),
]


def place(bg, name, cx, cy, h, hw):
    im = Image.open(CUT / f'{name}.png').convert('RGBA')
    w = round(im.width * h / im.height)
    im = im.resize((w, h), Image.LANCZOS)
    # gentle match to the warm, soft studio light
    rgb = ImageEnhance.Brightness(im.convert('RGB')).enhance(0.97)
    rgb = ImageEnhance.Contrast(rgb).enhance(0.96)
    im = Image.merge('RGBA', (*rgb.split(), im.getchannel('A')))
    x, y = cx - w // 2, cy - h + 4
    # contact shadow (ellipse on the pedestal top)
    sh = Image.new('L', bg.size, 0)
    d = ImageDraw.Draw(sh)
    d.ellipse([cx - w * 0.55, cy - 10, cx + w * 0.55, cy + 14], fill=150)
    sh = sh.filter(ImageFilter.GaussianBlur(9))
    dark = Image.new('RGBA', bg.size, (40, 52, 30, 255))
    bg.paste(dark, (0, 0), sh.point(lambda v: int(v * 0.55)))
    # soft cast shadow towards the right (light from top-left)
    cs = Image.new('L', bg.size, 0)
    cs.paste(im.getchannel('A').resize((w, h // 6)), (x + w // 5, cy - 2))
    cs = cs.filter(ImageFilter.GaussianBlur(14))
    bg.paste(dark, (0, 0), cs.point(lambda v: int(v * 0.22)))
    bg.alpha_composite(im, (x, y))


def build(src, items, out, scale=1.0, crop=None):
    bg = Image.open(src).convert('RGBA')
    for n, cx, cy, h, hw in items:
        place(bg, n, round(cx * scale), round(cy * scale), round(h * scale), round(hw * scale))
    img = bg.convert('RGB')
    if crop:
        img = img.crop(crop)
    img.thumbnail((1600, 1600))
    img.save(out, 'WEBP', quality=86, method=6)
    print(out.name, img.size, round(out.stat().st_size / 1024), 'KB')


if __name__ == '__main__':
    build(SRC / 'showcase-backdrop-desktop.png', DESKTOP, OUT / 'showcase-desktop.webp')
    # mobile: crop the centre of the desktop composite to 4:5 around the three middle pedestals
    build(SRC / 'showcase-backdrop-desktop.png', DESKTOP, OUT / 'showcase-mobile.webp', crop=(460, 0, 460 + 752, 941))
