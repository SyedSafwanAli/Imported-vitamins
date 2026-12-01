"""Make 300 px card thumbnails (name-300.webp) next to every product photo name-0.webp, for srcset on product cards."""
from pathlib import Path
from PIL import Image
D = Path(__file__).resolve().parent.parent / 'frontend' / 'assets' / 'products'
n = 0
for f in sorted(D.glob('*-0.webp')):
    out = f.with_name(f.stem + '-300.webp')
    im = Image.open(f); im.thumbnail((300, 300), Image.LANCZOS)
    im.save(out, 'WEBP', quality=82, method=6); n += 1
print(n, 'thumbnails')
