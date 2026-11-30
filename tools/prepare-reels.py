"""Prepare the owner's Instagram reels (in ./Reel) for the homepage "Shop the Feed" carousel.

For every reel it writes to frontend/assets/video/reels/:
  reel-N.mp4          full reel with sound for the popup (720x1280, H.264 + AAC, ~1.2 Mbps)
  reel-N-preview.mp4  silent 8-second loop for the card (480x600 crop 4:5, ~0.6 MB)
  reel-N.webp         poster frame
Usage: python tools/prepare-reels.py <path-to-ffmpeg.exe>
"""
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'Reel'
OUT = ROOT / 'frontend' / 'assets' / 'video' / 'reels'
FF = sys.argv[1]

# keyword in file name -> output number (order shown on the site)
ORDER = [('Discover the benefits', 1), ('B-Complex', 2), ('Train Hard', 3), ('Unbox Happiness', 4), ('DOUBLE THE DEAL', 5), ('Sehatmand Lifestyle', 6), ('17844975693540085', 7), ('18007593446651545', 8), ('18025230791559555', 9), ('18079536629266625', 10), ('18120730105439369', 11), ('18371013916094422', 12)]


def run(args):
    r = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y'] + args, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr)


OUT.mkdir(parents=True, exist_ok=True)
only = sys.argv[2:]
for src in sorted(SRC.glob('*.mp4')):
    n = next((num for key, num in ORDER if key.lower() in src.name.lower()), None)
    if n is None:
        print('skip', src.name.encode('ascii', 'replace').decode()); continue
    if only and str(n) not in only:
        continue
    full, prev, poster = OUT / f'reel-{n}.mp4', OUT / f'reel-{n}-preview.mp4', OUT / f'reel-{n}.webp'
    run(['-i', str(src), '-vf', 'scale=720:-2', '-c:v', 'libx264', '-preset', 'slow', '-b:v', '1200k', '-maxrate', '1500k', '-bufsize', '3000k',
         '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(full)])
    run(['-ss', '1', '-t', '8', '-i', str(src), '-an', '-vf', 'crop=iw:iw*5/4,scale=480:600', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28',
         '-movflags', '+faststart', str(prev)])
    run(['-ss', '1.2', '-i', str(src), '-frames:v', '1', '-vf', 'crop=iw:iw*5/4,scale=480:600', '-q:v', '80', str(poster)])
    print(f'reel-{n}', round(full.stat().st_size / 1e6, 2), 'MB full |', round(prev.stat().st_size / 1e6, 2), 'MB preview')
