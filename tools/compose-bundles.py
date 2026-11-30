"""Rebuild every bundle image from the clean single-product photos: real bottles side by side on white,
same scale, a soft contact shadow, a "+" between items and a "FREE" tag where the bundle gives one free.
Replaces the live-site bundle photos (grey studio panel, stickers, uneven framing).
Originals stay in data/bundle-images-original/.
"""
import importlib.util
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PROD = ROOT / 'frontend' / 'assets' / 'products'
TMP = ROOT / 'data' / 'bundle-cutouts-v4'
TMP.mkdir(parents=True, exist_ok=True)

spec = importlib.util.spec_from_file_location('mc', ROOT / 'tools' / 'blender' / 'make-cutouts-v2.py')
mc = importlib.util.module_from_spec(spec); spec.loader.exec_module(mc)

S = {  # single product photos
    'salmon': 'nb-salmon-oil-1000mg-120-softgels-0', 'cod': 'natures-bounty-omega-3-cod-liver-oil-100-softgels-0',
    'hsn': 'natures-bounty-hair-skin-and-nails-60-coated-caplets-0', 'vitc': 'nb-vitamin-c-1000mg-plus-rose-hips-0',
    'intimacy': 'intimacy-booster-800-mg-60-capsules-0', 'ginseng': 'ginseng-complex-75-capsules-0',
    'mag500': 'nb-magnesium-500mg-100s-0', 'saw': 'nb-saw-palmetto-450mg-100-capsules-0',
    'selenium': 'nb-selenium-200mcg-100-tabs-0', 'zinc': 'zinc-50mg-100-caplets-0', 'turmeric': 'turmeric-450mg-60-capsules-0',
    'obf': 'osteo-bi-flex-one-per-day-60s-0', 'coq10': 'natures-bounty-co-q-10-100mg-45-softgels-buy-1-get-1-free-0',
    'fishoil': 'natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels-0', 'e1000': 'vitamin-e-1000iu-60-softgels-0',
    'e400': 'vitamin-e-400iu-120-softgels-0', 'chromium': 'nb-chromium-picolinate-800mcg-50-tabs-0',
    'superb': 'nb-super-b-complex-with-folic-plus-vit-c-150-coated-tablets-0', 'garlic': 'garlic-1000mg-100-softgels-0',
    'fishd3': 'fish-oil-1200mg-plus-vit-d3-1000iu-90-softgels-0', 'folic': 'folic-acid-400mcg-250-tablets-0',
    'iron': 'nb-iron-65mg-100-tablets-0', 'arginine': 'nb-l-arginine-1000mg-50-tabs-0',
    'calmagzinc': 'nb-calcium-magnesium-zinc-100-tabs-0', 'anxiety': 'nb-anxiety-stress-relief-50-tablets-0',
    'magglyc': 'natures-bounty-advanced-magnesium-glycinate-360-mg-90-capsul-0',
}
# bundle image file -> items (key, free?)
B = {
    'nb-salmon-oil-buy-2-get-cod-liver-oil-free-0': [('salmon', 0), ('salmon', 0), ('cod', 1)],
    'natures-bounty-hair-skin-nails-vitamin-c-with-rose-hips-0': [('hsn', 0), ('vitc', 0)],
    'natures-bounty-intimacy-booster-ginseng-complex-0': [('intimacy', 0), ('ginseng', 0)],
    'natures-bounty-omega-3-cod-liver-oil-100-softgels-twin-pack-0': [('cod', 0), ('cod', 0)],
    'natures-bounty-magnesium-500mg-100s-twin-pack-0': [('mag500', 0), ('mag500', 0)],
    'natures-bounty-saw-palmetto-450mg-100-capsules-twin-pack-0': [('saw', 0), ('saw', 0)],
    'nb-selenium-200mcg-100s-nb-zinc-50mg-100s-0': [('selenium', 0), ('zinc', 0)],
    'nb-turmeric-450mg-60s-nb-obf-one-per-day-60s-0': [('turmeric', 0), ('obf', 0)],
    'nb-co-q-10-100mg-45s-nb-fish-oil-1200mg-60s-0': [('coq10', 0), ('fishoil', 0)],
    'nb-selenium-200mcg-100s-nb-e-1000iu-60s-0': [('selenium', 0), ('e1000', 0)],
    'nb-selenium-200mcg-100s-nb-e-180mg-120s-0': [('selenium', 0), ('e400', 0)],
    'nb-chromium-picolinate-800mcg-50s-nb-super-b-complex-with-fo-0': [('chromium', 0), ('superb', 0)],
    'nb-garlic-1000mg-100s-nb-fish-oil-plus-d3-90s-0': [('garlic', 0), ('fishd3', 0)],
    'nb-folic-acid-400mcg-250s-nb-iron-65mg-100s-0': [('folic', 0), ('iron', 0)],
    'nb-l-arginine-1000mg-50s-nb-selenium-200mcg-100s-2-0': [('arginine', 0), ('selenium', 0), ('zinc', 0)],
    'nb-l-arginine-1000mg-50s-nb-selenium-200mcg-100s-0': [('arginine', 0), ('selenium', 0)],
    'nb-super-b-complex-150s-nb-calcium-magnesium-zinc-with-vitam-0': [('superb', 0), ('calmagzinc', 0)],
    'nb-anxiety-stress-relief-50s-nb-magnesium-glycinate-90s-0': [('anxiety', 0), ('magglyc', 0)],
}


def prewhiten(src, dst):
    # some single photos sit on a light-grey studio panel: turn border-connected pale grey into pure white first
    import cv2, numpy as np
    img = cv2.imdecode(np.fromfile(str(src), np.uint8), cv2.IMREAD_COLOR)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    pale = ((hsv[..., 1] < 28) & (hsv[..., 2] > 185)).astype(np.uint8)
    n, lbl = cv2.connectedComponents(pale, connectivity=4)
    border = set(np.unique(np.concatenate([lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]]))) - {0}
    img[np.isin(lbl, list(border))] = 255
    cv2.imencode('.webp', img, [cv2.IMWRITE_WEBP_QUALITY, 95])[1].tofile(str(dst))


PANEL_PHOTOS = {'salmon'}


def cut(key):
    out = TMP / f'{S[key]}.png'
    if not out.exists():
        src = PROD / f'{S[key]}.webp'
        if key in PANEL_PHOTOS:  # only photos shot on a grey panel need the pre-whitening
            pre = TMP / f'{S[key]}-white.webp'; prewhiten(src, pre); src = pre
        mc.cutout(src, out)
    return Image.open(out).convert('RGBA')


def font(size):
    for f in ('C:/Windows/Fonts/segoeuib.ttf', 'C:/Windows/Fonts/arialbd.ttf'):
        try: return ImageFont.truetype(f, size)
        except OSError: pass
    return ImageFont.load_default()


def compose(items, size=900):
    cuts = [cut(k) for k, _ in items]
    H = 560 if len(items) == 2 else 470
    imgs = [c.resize((round(c.width * H / c.height), H), Image.LANCZOS) for c in cuts]
    gap, plus = 36, 46
    total = sum(i.width for i in imgs) + gap * (len(imgs) - 1)
    has_free = any(f for _, f in items)
    if has_free:
        total += plus * 2
    canvas = Image.new('RGBA', (size, size), (255, 255, 255, 255))
    scale = min(1.0, (size * 0.9) / total)
    if scale < 1:
        imgs = [i.resize((round(i.width * scale), round(i.height * scale)), Image.LANCZOS) for i in imgs]
        gap, plus, total = round(gap * scale), round(plus * scale), round(total * scale)
    base = size // 2 + max(i.height for i in imgs) // 2
    x = (size - total) // 2
    d = ImageDraw.Draw(canvas)
    for idx, ((k, free), im) in enumerate(zip(items, imgs)):
        if free and idx:
            f = font(64); d.text((x + plus - 18, base - im.height * 0.6), '+', font=f, fill=(98, 127, 58))
            x += plus * 2
        sh = Image.new('L', canvas.size, 0)
        ImageDraw.Draw(sh).ellipse([x + im.width * 0.08, base - 12, x + im.width * 0.92, base + 14], fill=120)
        canvas.paste((0, 0, 0, 255), (0, 0), sh.filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * 0.35)))
        canvas.alpha_composite(im, (x, base - im.height))
        if free:
            tag, f = 'FREE', font(30)
            tw = d.textlength(tag, font=f)
            tx, ty = x + im.width / 2 - tw / 2 - 16, base - im.height - 58
            d.rounded_rectangle([tx, ty, tx + tw + 32, ty + 44], radius=22, fill=(98, 127, 58))
            d.text((tx + 16, ty + 5), tag, font=f, fill=(255, 255, 255))
        x += im.width + gap
    return canvas.convert('RGB').resize((600, 600), Image.LANCZOS)


if __name__ == '__main__':
    for name, items in B.items():
        compose(items).save(PROD / f'{name}.webp', 'WEBP', quality=88, method=6)
        print('composed', name)
    # second photos of a bundle were just alternative angles of the old panel shots; drop them
    for extra in PROD.glob('nb-*-1.webp'):
        if extra.stem[:-2] + '-0' in B:
            print('second photo kept as-is:', extra.name)
