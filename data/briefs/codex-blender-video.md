# Blender product showcase video for the homepage (Codex)

Goal: a short, premium, looping product video for the homepage "quality promise" section (reference: the owner's current site shows a framed product banner over a green wave). Blender 5.3 is installed at `D:\Programs\Blender\blender.exe` (Python API, Eevee). There is no separate ffmpeg; use Blender's built-in FFMPEG output.

## What to deliver
1. `tools/blender/product-showcase.py`: a Blender Python script that builds the whole scene from scratch and renders it when run with
   `"D:\Programs\Blender\blender.exe" -b --factory-startup --python tools/blender/product-showcase.py -- --out frontend/assets/video --preview 0`
   (`--preview 1` = 960x540, 12 fps, low samples, for quick tests).
2. Transparent product cutouts the script uses, made with a Python script `tools/blender/make-cutouts.py` (Pillow + numpy are installed; OpenCV `cv2` too). Remove ONLY the white background connected to the image border (flood fill from the edges with a tolerance, then 1-2 px feather and defringe). **Label whites inside the bottle must stay 100% intact.** Verify each cutout by compositing it on a dark green background and checking the label has no holes. Save to `tools/blender/cutouts/*.png`.
   Products (from `frontend/assets/products/`): `nb-biotin-10000mcg-120-softgels-0.webp`, `natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels-0.webp`, `nb-d3-5000iu-150-rapid-release-softgels-0.webp`, `natures-bounty-advanced-magnesium-glycinate-360-mg-90-capsul-0.webp`, `nb-zinc-50mg-100-caplets-0.webp` (check the exact file names with a directory listing), plus 2 more popular ones of your choice (e.g. Vitamin C, B-12).

## Scene (premium, calm, brand colours)
- Studio "stage": a soft curved cyclorama backdrop in a gradient from logo olive `#627F3A` at the bottom to light `#E9F1DA` at the top, matte floor with a subtle reflection (Eevee screen-space reflections or raytracing), soft area lights, gentle bloom.
- 5-7 products as **image planes** using the cutouts (alpha-blended, emission-free principled material so they catch light; slight specular), standing on short round white or ivory pedestals of different heights arranged in a gentle arc. Each plane is a "card" facing the camera; keep the camera movement subtle enough that the planes never look flat (track-to the camera, or limit the orbit to ±12°).
- Atmosphere: a few slowly falling or floating 3D leaves (simple modelled leaf meshes in logo greens), soft light rays or bokeh particles, a slow light sweep across the products.
- Animation: 10 s at 30 fps (300 frames), **seamless loop**: a slow camera dolly and arc (start and end on the same pose using cyclic F-curves); products bob very gently (±1-2 cm, offset phases); the hero product in the centre (Biotin) on the tallest pedestal.
- NO text, NO logos other than what is printed on the real labels, NO claims, NO people.

## Output
- `frontend/assets/video/showcase.mp4`: 1280x720, H.264, CRF-like quality setting "high" or "perceptually lossless" but **target ≤ 4 MB**, no audio.
- `frontend/assets/video/showcase-mobile.mp4`: 720x900 (4:5) framing of the same scene (second camera), ≤ 3 MB.
- `frontend/assets/video/showcase-poster.webp` and `showcase-mobile-poster.webp` (first frame).
- Render engine: Eevee (BLENDER_EEVEE_NEXT or whatever the 5.3 identifier is; detect it at runtime). The GPU is a GTX 1070.

## Process
- First get a single still frame rendering correctly (`--preview 1`, one frame) and check it visually. Then render the preview animation. If Blender cannot run from your sandbox (GPU or permission errors), stop after writing and statically checking the scripts and say so clearly. Claude will run the render outside the sandbox.
- Do NOT edit any HTML or CSS. Print a summary: scripts, how to run, output files and sizes, and anything that failed.
