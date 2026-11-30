"""Remove baked-in headline text from the owner's live banners by inpainting ONLY text pixels.

Everything outside the text mask (product, hand, props, logo) keeps its original pixels.
Output: frontend/assets/img/banners/clean/<name>.webp
"""
import os
import sys
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'data', 'live-banners')
OUT = os.path.join(ROOT, 'frontend', 'assets', 'img', 'banners', 'clean')

# (source, output, text box x0,y0,x1,y1)
JOBS = [
    ('2026_04_Recieve-1920-x-650-px.webp', 'cod-desktop.webp', (370, 160, 890, 470)),
    ('2026_04_Recieve-500-x-450-px.webp', 'cod-mobile.webp', (45, 160, 222, 268)),
    ('2026_01_Top-Banner-Desktop-1.webp', 'biotin-desktop.webp', (135, 160, 1085, 480)),
    ('2026_01_Top-Banner-Mobile-1.webp', 'biotin-mobile.webp', (10, 18, 492, 152)),
    ('2026_01_Top-Banner-Desktop-2.webp', 'melatonin-desktop.webp', (145, 160, 1095, 480)),
    ('2026_01_Top-Banner-Mobile-2.webp', 'melatonin-mobile.webp', (10, 18, 492, 150)),
    ('2026_01_Top-Banner-Desktop-3.webp', 'fish-oil-desktop.webp', (135, 165, 1090, 470)),
    ('2026_01_Top-Banner-Mobile-3.webp', 'fish-oil-mobile.webp', (10, 18, 492, 150)),
    ('2026_01_Top-Banner-Desktop-4.webp', 'primrose-desktop.webp', (135, 155, 1085, 440)),
    ('2026_01_Top-Banner-Mobile-4.webp', 'primrose-mobile.webp', (10, 18, 492, 150)),
    ('2026_01_Bottom-Banner-desktop-3.webp', 'zinc-desktop.webp', (130, 135, 1075, 475)),
    ('2026_01_Bottom-Banner-Mobile-3.webp', 'zinc-mobile.webp', (8, 15, 474, 145)),
    ('2026_01_Bottom-Banner-desktop-4.webp', 'd3-desktop.webp', (130, 150, 1075, 485)),
    ('2026_01_Bottom-Banner-Mobile-4.webp', 'd3-mobile.webp', (8, 15, 474, 145)),
]


def clean(src, dst, box):
    img = cv2.imread(os.path.join(SRC, src), cv2.IMREAD_COLOR)
    h, w = img.shape[:2]
    x0, y0, x1, y1 = box
    x1, y1 = min(x1, w), min(y1, h)
    # background estimate: strong median blur removes thin/medium strokes
    k = 61 if w > 1000 else 31
    bg = cv2.medianBlur(img, k)
    diff = cv2.absdiff(img, bg).max(axis=2)
    mask = np.zeros((h, w), np.uint8)
    region = (diff[y0:y1, x0:x1] > 14).astype(np.uint8) * 255
    mask[y0:y1, x0:x1] = region
    mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=2)
    out = cv2.inpaint(img, mask, 9 if w > 1000 else 5, cv2.INPAINT_TELEA)
    # second pass smooths leftovers inside the box only
    box_img = out[y0:y1, x0:x1]
    smooth = cv2.GaussianBlur(cv2.medianBlur(box_img, 9), (0, 0), 3)
    m = cv2.GaussianBlur(mask[y0:y1, x0:x1].astype(np.float32) / 255, (0, 0), 6)[..., None]
    out[y0:y1, x0:x1] = (box_img * (1 - m) + smooth * m).astype(np.uint8)
    ok, buf = cv2.imencode('.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 82])
    open(os.path.join(OUT, dst), 'wb').write(buf.tobytes())
    print(dst, w, h, f'{len(buf) // 1024} KB', f'masked {int((mask > 0).sum())} px')


if __name__ == '__main__':
    if len(sys.argv) > 1:
        OUT = sys.argv[1]
    os.makedirs(OUT, exist_ok=True)
    for j in JOBS:
        clean(*j)
