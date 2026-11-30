#!/usr/bin/env python3
"""Build and render the looping Imported Vitamins product showcase in Blender 5.3.

Run from the repository root, after make-cutouts.py:
  "D:\\Programs\\Blender\\blender.exe" -b --factory-startup --python tools/blender/product-showcase.py -- --out frontend/assets/video --preview 0
"""

from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[2]
CUTOUTS = Path(__file__).resolve().parent / "cutouts"
FPS = 30
FRAME_START = 1
FRAME_END = 300
LOOP_END = 301

PRODUCTS = (
    # cutout name, x, y, visual bottle height, pedestal height, bob phase
    ("natures-bounty-b-12-2500mcg-75s-q-d-tablets-0", -5.4, 1.50, 3.10, 0.30, 0.15),
    ("nb-vitamin-c-1000mg-plus-rose-hips-0", -3.55, 0.70, 3.35, 0.48, 0.95),
    ("natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels-0", -1.65, 0.18, 3.65, 0.66, 1.85),
    ("nb-biotin-10000mcg-120-softgels-0", 0.0, -0.10, 4.50, 0.88, 2.70),
    ("nb-d3-5000iu-150-rapid-release-softgels-0", 1.75, 0.22, 3.70, 0.66, 3.55),
    ("zinc-50mg-100-caplets-0", 3.60, 0.80, 3.30, 0.48, 4.35),
    ("natures-bounty-advanced-magnesium-glycinate-360-mg-90-capsul-0", 5.30, 1.55, 3.10, 0.30, 5.20),
)


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, default=ROOT / "frontend" / "assets" / "video")
    parser.add_argument("--preview", type=int, choices=(0, 1), default=0)
    parser.add_argument("--still", action="store_true", help="Render only frame 1 poster(s), for scene review")
    parser.add_argument("--mobile-only", action="store_true", help="Render just the portrait poster/video")
    return parser.parse_args(argv)


def rgba(hex_colour: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    hex_colour = hex_colour.lstrip("#")
    return tuple(int(hex_colour[i : i + 2], 16) / 255.0 for i in (0, 2, 4)) + (alpha,)


def set_render(scene: bpy.types.Scene, preview: bool, portrait: bool = False) -> None:
    engines = scene.render.bl_rna.properties["engine"].enum_items.keys()
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
    scene.render.resolution_x = 720 if portrait else (960 if preview else 1280)
    scene.render.resolution_y = 900 if portrait else (540 if preview else 720)
    scene.render.resolution_percentage = 100
    # Blender 5.3 switches the available file-format enum by media_type.
    scene.render.image_settings.media_type = "VIDEO"
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"
    scene.render.ffmpeg.codec = "H264"
    # Explicit bitrate caps keep the finished 10 s homepage assets below their
    # delivery budgets without relying on a host-specific CRF interpretation.
    scene.render.ffmpeg.constant_rate_factor = "NONE"
    scene.render.ffmpeg.video_bitrate = 1800 if portrait else 2500
    scene.render.ffmpeg.maxrate = 2100 if portrait else 2900
    scene.render.ffmpeg.minrate = 0
    scene.render.ffmpeg.buffersize = 1792 if portrait else 2500
    scene.render.ffmpeg.ffmpeg_preset = "REALTIME" if preview else "GOOD"
    scene.render.ffmpeg.audio_codec = "NONE"
    scene.render.fps = 12 if preview else FPS
    scene.render.film_transparent = False
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.resolution_percentage = 100
    # TAA samples are intentionally conservative to meet the homepage asset budget.
    scene.render.image_settings.color_depth = "8"
    scene.render.filepath = ""
    if hasattr(scene, "eevee"):
        scene.eevee.taa_render_samples = 16 if preview else 32


def material_principled(name: str, colour: tuple[float, float, float, float], metallic: float = 0.0, roughness: float = 0.5) -> bpy.types.Material:
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    bsdf = material.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = colour
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return material


def make_cyclorama() -> bpy.types.Object:
    """A wide floor/back wall with a rounded join and Z-driven olive gradient."""
    profile = [(-15.0, 0.0), (2.7, 0.0), (3.55, 0.07), (4.12, 0.38), (4.42, 1.05), (4.52, 2.0), (4.52, 16.0)]
    width = 16.0
    vertices = []
    for x in (-width, width):
        vertices.extend((x, y, z) for y, z in profile)
    count = len(profile)
    faces = [(i, i + 1, count + i + 1, count + i) for i in range(count - 1)]
    mesh = bpy.data.meshes.new("CycloramaMesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(bpy.data.materials.new("CycloramaGradient"))
    object_ = bpy.data.objects.new("Cyclorama", mesh)
    bpy.context.collection.objects.link(object_)
    material = mesh.materials[0]
    material.use_nodes = True
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.38
    bsdf.inputs["Specular IOR Level"].default_value = 0.24
    texture = nodes.new("ShaderNodeTexCoord")
    separate = nodes.new("ShaderNodeSeparateXYZ")
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.26
    ramp.color_ramp.elements[0].color = rgba("#627F3A")
    ramp.color_ramp.elements[1].position = 0.80
    ramp.color_ramp.elements[1].color = rgba("#E9F1DA")
    links.new(texture.outputs["Generated"], separate.inputs["Vector"])
    links.new(separate.outputs["Z"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return object_


def make_pedestal(name: str, x: float, y: float, height: float) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=1.18, depth=height, location=(x, y, height / 2))
    pedestal = bpy.context.object
    pedestal.name = name
    pedestal.data.materials.append(material_principled(f"{name} Ivory", rgba("#F7F5EC"), roughness=0.27))
    bevel = pedestal.modifiers.new("Soft edge", "BEVEL")
    bevel.width = 0.10
    bevel.segments = 3
    return pedestal


def image_aspect(path: Path) -> float:
    image = bpy.data.images.load(str(path), check_existing=True)
    width, height = image.size
    return width / height


def make_product(name: str, x: float, y: float, height: float, pedestal_height: float, phase: float) -> bpy.types.Object:
    path = CUTOUTS / f"{name}.png"
    if not path.exists():
        raise FileNotFoundError(f"Missing cutout {path}. Run make-cutouts.py first.")
    aspect = image_aspect(path)
    # Mesh has a local -Y front normal. The target constraint keeps the cards
    # camera-facing throughout the limited camera arc without rolling them.
    half_width, half_height = height * aspect / 2, height / 2
    mesh = bpy.data.meshes.new(f"{name} card mesh")
    mesh.from_pydata(
        [(-half_width, 0, -half_height), (half_width, 0, -half_height), (half_width, 0, half_height), (-half_width, 0, half_height)],
        [],
        [(0, 1, 2, 3)],
    )
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for polygon in mesh.polygons:
        for loop_index, uv in zip(polygon.loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))):
            uv_layer.data[loop_index].uv = uv
    product = bpy.data.objects.new(name, mesh)
    product.location = (x, y, pedestal_height + half_height + 0.015)
    bpy.context.collection.objects.link(product)
    material = bpy.data.materials.new(f"{name} material")
    material.use_nodes = True
    material.surface_render_method = "DITHERED"
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = bpy.data.images.load(str(path), check_existing=True)
    texture.interpolation = "Linear"
    links.new(texture.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(texture.outputs["Alpha"], bsdf.inputs["Alpha"])
    bsdf.inputs["Roughness"].default_value = 0.36
    bsdf.inputs["Specular IOR Level"].default_value = 0.42
    mesh.materials.append(material)
    product["base_z"] = product.location.z
    product["phase"] = phase
    product["bob_amount"] = 0.018 if name == "nb-biotin-10000mcg-120-softgels-0" else 0.014
    return product


def make_leaf(name: str, position: tuple[float, float, float], scale: float, phase: float) -> bpy.types.Object:
    """Create a lightly cupped, stylised 3D leaf rather than a flat sprite."""
    verts = [(0, 0, 0), (-0.62, 0, 0.36), (0, 0, 0.88), (0.62, 0, 0.36), (0, 0.08, 0.42)]
    faces = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]
    mesh = bpy.data.meshes.new(f"{name} mesh")
    mesh.from_pydata(verts, [], faces)
    leaf = bpy.data.objects.new(name, mesh)
    leaf.location = position
    leaf.scale = (scale, scale, scale)
    leaf.rotation_euler = (0.45, phase, 0.3)
    bpy.context.collection.objects.link(leaf)
    leaf.data.materials.append(material_principled(f"{name} green", rgba("#7A9B3E" if phase > 2 else "#486B30"), roughness=0.5))
    leaf["base_z"] = position[2]
    leaf["phase"] = phase
    return leaf


def add_area(name: str, location: tuple[float, float, float], energy: float, size: float, colour: str, target: bpy.types.Object) -> None:
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.shape = "DISK"
    data.size = size
    data.color = rgba(colour)[:3]
    light = bpy.data.objects.new(name, data)
    light.location = location
    bpy.context.collection.objects.link(light)
    constraint = light.constraints.new("TRACK_TO")
    constraint.target = target
    constraint.track_axis = "TRACK_NEGATIVE_Z"
    constraint.up_axis = "UP_Y"


def add_bokeh() -> None:
    material = material_principled("Bokeh matte", rgba("#DCE9B9"), roughness=0.6)
    for index, (x, y, z, radius) in enumerate(((-6.5, 3.8, 5.8, 0.12), (-4.7, 3.6, 6.5, 0.08), (5.6, 4.0, 5.4, 0.13), (3.9, 3.7, 6.7, 0.07), (0.8, 4.1, 7.0, 0.09))):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=radius, location=(x, y, z))
        particle = bpy.context.object
        particle.name = f"Soft bokeh {index + 1}"
        particle.data.materials.append(material)
        particle["base_z"] = z
        particle["phase"] = index * 0.85


def add_animations(scene: bpy.types.Scene, camera: bpy.types.Object, target: bpy.types.Object, products: list[bpy.types.Object], leaves: list[bpy.types.Object]) -> None:
    # Subtle 12-degree orbit + dolly. Frame 301 repeats frame 1; render stops at
    # 300 so the encoded 10-second loop has no duplicate hold frame.
    duration = scene.frame_end
    loop_end = duration + 1
    quarter, halfway, three_quarter = 1 + duration // 4, 1 + duration // 2, 1 + (duration * 3) // 4
    camera_poses = ((1, (0.0, -18.0, 3.95), 42), (quarter, (0.78, -17.55, 4.10), 42.5), (halfway, (0.0, -17.15, 4.02), 43), (three_quarter, (-0.78, -17.55, 4.10), 42.5), (loop_end, (0.0, -18.0, 3.95), 42))
    for frame, location, lens in camera_poses:
        camera.location = location
        camera.data.lens = lens
        camera.keyframe_insert("location", frame=frame)
        camera.data.keyframe_insert("lens", frame=frame)

    for product in products:
        base, phase, amount = product["base_z"], product["phase"], product["bob_amount"]
        for frame in (1, quarter, halfway, three_quarter, loop_end):
            value = base + amount * math.sin((frame - 1) / duration * math.tau + phase)
            product.location.z = value
            product.keyframe_insert("location", index=2, frame=frame)

    for item in leaves:
        base, phase = item["base_z"], item["phase"]
        for frame in (1, halfway, loop_end):
            progress = (frame - 1) / duration
            item.location.z = base - progress * 1.1 + 0.12 * math.sin(progress * math.tau + phase)
            item.rotation_euler.z = 0.3 + phase + progress * math.tau
            item.keyframe_insert("location", index=2, frame=frame)
            item.keyframe_insert("rotation_euler", index=2, frame=frame)

    # Gentle travelling key light for a slow specular sweep.
    sweep = bpy.data.lights.new("Light sweep", "AREA")
    sweep.energy, sweep.shape, sweep.size = 520, "RECTANGLE", 4.0
    sweep.color = rgba("#E8F0C0")[:3]
    sweep_obj = bpy.data.objects.new("Light sweep", sweep)
    bpy.context.collection.objects.link(sweep_obj)
    for frame, x in ((1, -7), (halfway, 7), (loop_end, -7)):
        sweep_obj.location = (x, -4.0, 6.3)
        sweep_obj.keyframe_insert("location", frame=frame)
    constraint = sweep_obj.constraints.new("TRACK_TO")
    constraint.target = target
    constraint.track_axis, constraint.up_axis = "TRACK_NEGATIVE_Z", "UP_Y"


def build_scene(preview: bool) -> tuple[bpy.types.Scene, bpy.types.Object, bpy.types.Object]:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for datablocks in (bpy.data.materials, bpy.data.meshes, bpy.data.cameras, bpy.data.lights):
        # Factory startup is clean; this avoids retaining any earlier trial data.
        for block in list(datablocks):
            if block.users == 0:
                datablocks.remove(block)
    scene = bpy.context.scene
    scene.frame_start, scene.frame_end = FRAME_START, (120 if preview else FRAME_END)
    set_render(scene, preview)
    scene.world.color = rgba("#E9F1DA")[:3]
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = rgba("#E9F1DA")
    scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.20
    make_cyclorama()

    target = bpy.data.objects.new("Composition target", None)
    target.location = (0, 0.5, 2.70)
    bpy.context.collection.objects.link(target)
    camera_data = bpy.data.cameras.new("Showcase Camera")
    camera = bpy.data.objects.new("Showcase Camera", camera_data)
    bpy.context.collection.objects.link(camera)
    scene.camera = camera
    camera.data.lens = 42
    camera.data.dof.use_dof = True
    camera.data.dof.focus_object = target
    camera.data.dof.aperture_fstop = 9.0
    track = camera.constraints.new("TRACK_TO")
    track.target, track.track_axis, track.up_axis = target, "TRACK_NEGATIVE_Z", "UP_Y"

    products = []
    for name, x, y, height, pedestal_height, phase in PRODUCTS:
        make_pedestal(f"{name} pedestal", x, y, pedestal_height)
        products.append(make_product(name, x, y, height, pedestal_height, phase))
    leaves = [
        make_leaf("Leaf left", (-7.0, 2.8, 6.4), 0.60, 0.4),
        make_leaf("Leaf right", (6.9, 3.0, 5.8), 0.75, 2.5),
        make_leaf("Leaf centre", (-3.4, 3.1, 7.2), 0.38, 4.1),
    ]
    add_bokeh()
    add_area("Key softbox", (-5.5, -5.5, 8.0), 960, 5.5, "#FFFCE5", target)
    add_area("Fill softbox", (6.0, -1.8, 5.5), 620, 4.5, "#D8E9B6", target)
    add_area("Rim softbox", (0.0, 4.2, 7.5), 1150, 4.0, "#F6FFE5", target)
    add_animations(scene, camera, target, products, leaves)
    scene.frame_set(1)
    return scene, camera, target


def render_poster(scene: bpy.types.Scene, destination: Path) -> None:
    original_format = scene.render.image_settings.file_format
    scene.render.image_settings.media_type = "IMAGE"
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.quality = 92
    scene.render.filepath = str(destination)
    scene.frame_set(1)
    bpy.ops.render.render(write_still=True)
    scene.render.image_settings.media_type = "VIDEO"
    scene.render.image_settings.file_format = original_format


def render_animation(scene: bpy.types.Scene, destination: Path) -> None:
    set_render(scene, preview=(scene.frame_end == 120), portrait=(scene.render.resolution_y == 900))
    scene.render.filepath = str(destination)
    scene.frame_start = FRAME_START
    bpy.ops.render.render(animation=True)


def main() -> None:
    args = parse_args()
    if not args.out.is_absolute():
        args.out = ROOT / args.out
    args.out.mkdir(parents=True, exist_ok=True)
    missing = [name for name, *_ in PRODUCTS if not (CUTOUTS / f"{name}.png").exists()]
    if missing:
        raise FileNotFoundError("Missing cutout(s): " + ", ".join(missing) + ". Run tools/blender/make-cutouts.py first.")
    scene, camera, target = build_scene(bool(args.preview))
    if args.mobile_only:
        scene.render.resolution_x, scene.render.resolution_y = 720, 900
        camera.data.lens = 49
        render_poster(scene, args.out / "showcase-mobile-poster.webp")
        if not args.still:
            render_animation(scene, args.out / "showcase-mobile.mp4")
        return
    landscape_poster = args.out / "showcase-poster.webp"
    render_poster(scene, landscape_poster)

    # Portrait camera uses the same studio and animation, only its framing changes.
    scene.render.resolution_x, scene.render.resolution_y = 720, 900
    camera.data.lens = 49
    render_poster(scene, args.out / "showcase-mobile-poster.webp")
    if args.still:
        print("Rendered still posters only.")
        return

    scene.render.resolution_x = 960 if args.preview else 1280
    scene.render.resolution_y = 540 if args.preview else 720
    camera.data.lens = 42
    render_animation(scene, args.out / "showcase.mp4")
    scene.render.resolution_x, scene.render.resolution_y = 720, 900
    camera.data.lens = 49
    render_animation(scene, args.out / "showcase-mobile.mp4")
    print("Render complete:")
    for output in sorted(args.out.glob("showcase*")):
        print(f"  {output} ({output.stat().st_size / 1024 / 1024:.2f} MB)")


if __name__ == "__main__":
    main()
