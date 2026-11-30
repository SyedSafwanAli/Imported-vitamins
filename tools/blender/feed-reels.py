"""Animated 4:5 "reel" clips, one per product, for the homepage Shop-the-Feed cards.

Real 3D motion (not a photo zoom): the product stands on a pedestal in a colour-themed studio, the camera
pushes in and arcs, the bottle turns and floats, leaves fall through the frame, a light sweep crosses the
label and bokeh drifts. 5 s loop at 24 fps, 544x680, H.264 (~0.6-1 MB each).

Reuses the studio helpers from product-showcase.py.
Run:  "D:\\Programs\\Blender\\blender.exe" -b --factory-startup --python tools/blender/feed-reels.py [-- name ...]
"""
import importlib.util
import math
import sys
from pathlib import Path

import bpy

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("showcase", HERE / "product-showcase.py")
sc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sc)

OUT = HERE.parent.parent / "frontend" / "assets" / "video" / "feed"
FPS, FRAMES = 24, 120

# output name, cutout, bottle height, (floor colour, top colour), leaf colour
REELS = [
    ("reel-hair-skin-nails", "natures-bounty-hair-skin-and-nails-60-coated-caplets-0", 4.3, ("#C9849A", "#FBE6EC"), "#7A9B3E"),
    ("reel-b12", "natures-bounty-b-12-2500mcg-75s-q-d-tablets-0", 4.1, ("#2F7F7A", "#DDF1EE"), "#7A9B3E"),
    ("reel-biotin", "nb-biotin-10000mcg-120-softgels-0", 4.4, ("#C9962E", "#FBF0D6"), "#6E8F35"),
    ("reel-fish-oil", "natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels-0", 4.2, ("#2F6497", "#DCEBF8"), "#7A9B3E"),
    ("reel-zinc", "zinc-50mg-100-caplets-0", 4.1, ("#D3842C", "#FCEBD5"), "#6E8F35"),
    ("reel-melatonin", "q-d-melatonin-3mg-120-tabs-0", 4.1, ("#3D3F7A", "#E1E2F6"), "#7A9B3E"),
    ("reel-cal-mag-zinc", "nb-calcium-magnesium-zinc-100-tabs-0", 4.3, ("#627F3A", "#E9F1DA"), "#486B30"),
    ("reel-selenium", "nb-selenium-200mcg-100-tabs-0", 4.1, ("#7B6A9E", "#ECE6F6"), "#7A9B3E"),
]


def set_ramp(colours):
    mat = bpy.data.materials["CycloramaGradient"]
    ramp = next(n for n in mat.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[0].color = sc.rgba(colours[0])
    ramp.color_ramp.elements[1].color = sc.rgba(colours[1])
    bpy.context.scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = sc.rgba(colours[1])


def build(cutout, height, colours, leaf_colour):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    scene = bpy.context.scene
    scene.frame_start, scene.frame_end = 1, FRAMES
    sc.set_render(scene, preview=False, portrait=True)
    scene.render.resolution_x, scene.render.resolution_y = 544, 680
    scene.render.fps = FPS
    scene.render.ffmpeg.video_bitrate, scene.render.ffmpeg.maxrate, scene.render.ffmpeg.buffersize = 1300, 1600, 1600
    if hasattr(scene, "eevee"):
        scene.eevee.taa_render_samples = 24
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.25
    sc.make_cyclorama()
    set_ramp(colours)

    target = bpy.data.objects.new("Target", None)
    target.location = (0, 0.0, 0.55 + height / 2)
    bpy.context.collection.objects.link(target)
    cam_data = bpy.data.cameras.new("Cam")
    cam = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam
    cam.data.dof.use_dof = True
    cam.data.dof.focus_object = target
    cam.data.dof.aperture_fstop = 5.6
    tr = cam.constraints.new("TRACK_TO")
    tr.target, tr.track_axis, tr.up_axis = target, "TRACK_NEGATIVE_Z", "UP_Y"

    sc.make_pedestal("Pedestal", 0, 0, 0.55)
    prod = sc.make_product(cutout, 0, 0, height, 0.55, 0.0)
    leaves = []
    for k, (x, y, z, s) in enumerate(((-2.2, -1.2, 7.4, .55), (2.4, -0.6, 8.6, .45), (-0.9, -2.2, 9.6, .38), (1.3, 1.6, 7.0, .6), (-2.9, 1.0, 9.0, .5))):
        lf = sc.make_leaf(f"Leaf {k}", (x, y, z), s, k * 1.3)
        lf.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = sc.rgba(leaf_colour)
        leaves.append(lf)
    sc.add_bokeh()
    sc.add_area("Key", (-4.5, -5.0, 7.5), 900, 5.0, "#FFFBEA", target)
    sc.add_area("Fill", (5.0, -2.0, 5.0), 500, 4.0, colours[1], target)
    sc.add_area("Rim", (0.0, 4.0, 7.0), 1300, 4.0, "#FFFFFF", target)

    # camera: push-in + small arc, back to start for a seamless loop
    for f, (x, y, z, lens) in ((1, (0.0, -10.0, 3.6, 50)), (31, (0.9, -9.4, 3.4, 53)), (61, (0.0, -8.9, 3.2, 56)), (91, (-0.9, -9.4, 3.4, 53)), (FRAMES + 1, (0.0, -10.0, 3.6, 50))):
        cam.location = (x, y, z); cam.data.lens = lens
        cam.keyframe_insert("location", frame=f); cam.data.keyframe_insert("lens", frame=f)
    # product: float + gentle turn
    base = prod.location.z
    for f in range(1, FRAMES + 2, 10):
        t = (f - 1) / FRAMES * math.tau
        prod.location.z = base + 0.10 * math.sin(t)
        prod.rotation_euler.z = 0.04 * math.sin(t)
        prod.keyframe_insert("location", index=2, frame=f)
        prod.keyframe_insert("rotation_euler", index=2, frame=f)
    # leaves fall through the frame and spin; wrap around for the loop
    for lf in leaves:
        z0, ph = lf.location.z, lf.rotation_euler.y
        for f in range(1, FRAMES + 2, 8):
            p = (f - 1) / FRAMES
            lf.location.z = z0 - 9.0 * p
            lf.location.x += 0
            lf.rotation_euler = (0.45 + 0.6 * math.sin(p * math.tau + ph), ph + p * math.tau, 0.3 + p * 2 * math.tau)
            lf.keyframe_insert("location", index=2, frame=f)
            lf.keyframe_insert("rotation_euler", frame=f)
    # light sweep across the label
    sw = bpy.data.lights.new("Sweep", "AREA"); sw.energy, sw.size = 220, 2.0
    so = bpy.data.objects.new("Sweep", sw); bpy.context.collection.objects.link(so)
    for f, x in ((1, -6), (61, 6), (FRAMES + 1, -6)):
        so.location = (x, -5.0, 5.0); so.keyframe_insert("location", frame=f)
    c = so.constraints.new("TRACK_TO"); c.target, c.track_axis, c.up_axis = target, "TRACK_NEGATIVE_Z", "UP_Y"
    for o in [cam, prod, so] + leaves:
        if o.animation_data and o.animation_data.action:
            for fc in getattr(o.animation_data.action, "fcurves", []):
                for kp in fc.keyframe_points:
                    kp.interpolation = "BEZIER"
    return scene


def main():
    only = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    OUT.mkdir(parents=True, exist_ok=True)
    for name, cutout, h, cols, leaf in REELS:
        if only and name not in only:
            continue
        scene = build(cutout, h, cols, leaf)
        sc.render_poster(scene, OUT / f"{name}.webp")
        scene.render.filepath = str(OUT / f"{name}.mp4")
        bpy.ops.render.render(animation=True)
        print("reel done", name)


main()
