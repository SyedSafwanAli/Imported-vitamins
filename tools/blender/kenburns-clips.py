"""Short looping "motion clips" from still photos for the homepage feed mosaic, rendered with Blender's
Video Sequence Editor (no 3D render, fast). Each clip slowly zooms/pans and returns to the start pose,
so it loops seamlessly. Real Instagram reels replace these later.

Run:
  "D:\\Programs\\Blender\\blender.exe" -b --factory-startup --python tools/blender/kenburns-clips.py
"""
import math
import os
import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FE = os.path.join(ROOT, 'frontend')
OUT = os.path.join(FE, 'assets', 'video', 'feed')
FPS, SECONDS = 24, 6

# (source image, output name, width, height, (zoom from, zoom peak), (pan x px, pan y px) at peak)
CLIPS = [
    ('assets/img/editorial/shelf-calm.webp', 'shelf-circle', 640, 640, (1.0, 1.10), (-18, 6)),
    ('assets/img/live/life-hair-skin-nails.webp', 'hair-skin-nails', 544, 848, (1.0, 1.09), (0, -14)),
    ('assets/img/editorial/morning-routine.webp', 'morning-routine', 544, 848, (1.02, 1.12), (14, 0)),
    ('assets/img/editorial/unboxing.webp', 'unboxing-pill', 480, 320, (1.0, 1.10), (0, 10)),
    ('assets/img/live/life-b12.webp', 'b12', 544, 848, (1.0, 1.08), (-10, -8)),
    ('assets/img/editorial/doorstep-delivery.webp', 'delivery', 544, 848, (1.04, 1.13), (16, 0)),
    ('assets/img/live/life-zinc.webp', 'zinc-circle', 640, 640, (1.02, 1.12), (0, -12)),
    ('assets/img/live/life-fish-oil.webp', 'fish-oil', 544, 848, (1.0, 1.08), (8, -10)),
    ('assets/img/editorial/packing.webp', 'packing-pill', 480, 320, (1.0, 1.10), (-14, 0)),
    ('assets/img/live/life-melatonin.webp', 'melatonin', 544, 848, (1.0, 1.09), (0, 12)),
]


def strips_of(se):
    return se.strips if hasattr(se, 'strips') else se.sequences


def setup_output(scene, path):
    r = scene.render
    r.fps = FPS
    r.resolution_percentage = 100
    ims = r.image_settings
    if hasattr(ims, 'media_type'):
        ims.media_type = 'VIDEO'
    ims.file_format = 'FFMPEG'
    ff = r.ffmpeg
    ff.format = 'MPEG4'
    ff.codec = 'H264'
    try:
        ff.constant_rate_factor = 'MEDIUM'
    except TypeError:
        pass
    ff.ffmpeg_preset = 'GOOD'
    ff.audio_codec = 'NONE'
    r.filepath = path


def make_clip(src, name, w, h, zoom, pan):
    scene = bpy.context.scene
    scene.render.resolution_x, scene.render.resolution_y = w, h
    frames = FPS * SECONDS
    scene.frame_start, scene.frame_end = 1, frames
    se = scene.sequence_editor_create()
    for s in list(strips_of(se)):
        strips_of(se).remove(s)
    path = os.path.join(FE, src)
    strip = strips_of(se).new_image(name=name, filepath=path, channel=1, frame_start=1)
    strip.frame_final_duration = frames
    if hasattr(strip, 'fit_method'):
        strip.fit_method = 'FILL'
    t = strip.transform
    z0, z1 = zoom
    steps = 12  # keyframes along a cosine curve -> smooth, seamless loop
    for k in range(steps + 1):
        f = 1 + round(k * (frames - 1) / steps)
        a = (1 - math.cos(2 * math.pi * k / steps)) / 2  # 0 -> 1 -> 0
        t.scale_x = t.scale_y = z0 + (z1 - z0) * a
        t.offset_x, t.offset_y = pan[0] * a, pan[1] * a
        for prop in ('scale_x', 'scale_y', 'offset_x', 'offset_y'):
            t.keyframe_insert(prop, frame=f)
    setup_output(scene, os.path.join(OUT, name + '.mp4'))
    bpy.ops.render.render(animation=True)
    print('clip', name, w, h)


os.makedirs(OUT, exist_ok=True)
for c in CLIPS:
    make_clip(*c)
print('done')
