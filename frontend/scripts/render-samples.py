"""Renders the labelled SAMPLE images in public/sample.

These are neutral stand-ins until the family supplies real photographs. They do
not show real products and must never be published as the company's work.

Run: blender -b --factory-startup -P scripts/render-samples.py -- <out_dir> [--draft] [shot ...]
"""

import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector, noise

args = sys.argv[sys.argv.index("--") + 1 :]
OUT = Path(args[0])
DRAFT = "--draft" in args
ONLY = [a for a in args[1:] if not a.startswith("--")]

# --- colours (sRGB hex -> linear) ------------------------------------------------


def lin(hex_value):
    c = [int(hex_value[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c] + [1]


# --- materials -------------------------------------------------------------------


def material(name, colour, roughness=0.8, sheen=0.0, bump=None, metallic=0.0, nap=0.0):
    """bump = (kind, scale, strength); nap varies the tone the way brushed pile does."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    n = tree.nodes
    bsdf = next(x for x in n if x.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    base = lin(colour)
    bsdf.inputs["Base Color"].default_value = base
    if sheen:
        bsdf.inputs["Sheen Weight"].default_value = sheen
        bsdf.inputs["Sheen Roughness"].default_value = 0.35
        bsdf.inputs["Sheen Tint"].default_value = [min(1, v * 1.6 + 0.12) for v in base[:3]] + [1]
    coord = n.new("ShaderNodeTexCoord")
    if nap:
        tex = n.new("ShaderNodeTexNoise")
        tex.inputs["Scale"].default_value = 5
        tex.inputs["Detail"].default_value = 3
        tree.links.new(coord.outputs["Object"], tex.inputs["Vector"])
        ramp = n.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.35
        ramp.color_ramp.elements[1].position = 0.65
        ramp.color_ramp.elements[0].color = [v * (1 - nap) for v in base[:3]] + [1]
        ramp.color_ramp.elements[1].color = [min(1, v * (1 + nap)) for v in base[:3]] + [1]
        tree.links.new(tex.outputs[0], ramp.inputs[0])
        tree.links.new(ramp.outputs[0], bsdf.inputs["Base Color"])
    if bump:
        kind, scale, strength = bump
        node = n.new("ShaderNodeBump")
        node.inputs["Strength"].default_value = strength
        node.inputs["Distance"].default_value = 0.002
        if kind == "weave":
            waves = []
            for axis in ("X", "Y"):
                w = n.new("ShaderNodeTexWave")
                w.bands_direction = axis
                w.inputs["Scale"].default_value = scale
                w.inputs["Distortion"].default_value = 1.6
                w.inputs["Detail"].default_value = 2
                w.inputs["Detail Scale"].default_value = 1.5
                tree.links.new(coord.outputs["Object"], w.inputs["Vector"])
                waves.append(w)
            mix = n.new("ShaderNodeMath")
            mix.operation = "MAXIMUM"
            tree.links.new(waves[0].outputs["Factor"], mix.inputs[0])
            tree.links.new(waves[1].outputs["Factor"], mix.inputs[1])
            tree.links.new(mix.outputs[0], node.inputs["Height"])
        elif kind == "grain":
            v = n.new("ShaderNodeTexVoronoi")
            v.feature = "DISTANCE_TO_EDGE"
            v.inputs["Scale"].default_value = scale
            tree.links.new(coord.outputs["Object"], v.inputs["Vector"])
            tree.links.new(v.outputs["Distance"], node.inputs["Height"])
        else:
            t = n.new("ShaderNodeTexNoise")
            t.inputs["Scale"].default_value = scale
            t.inputs["Detail"].default_value = 6
            tree.links.new(coord.outputs["Object"], t.inputs["Vector"])
            tree.links.new(t.outputs[0], node.inputs["Height"])
        tree.links.new(node.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def velvet(colour):
    return material("velvet", colour, 0.8, 1.0, ("noise", 900, 0.05), nap=0.2)


def linen(colour):
    return material("linen", colour, 0.95, 0.2, ("noise", 260, 0.35), nap=0.05)


# --- geometry --------------------------------------------------------------------


def soft_box(name, size, at, mat, radius=0.05, puff=0.0, rot=(0, 0, 0), wobble=0.0):
    """A cushion: a box with truly round corners and optional stuffing."""
    hx, hy, hz = (s / 2 for s in size)
    r = min(radius, hx * 0.98, hy * 0.98, hz * 0.98)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=23, use_grid_fill=True)
    for v in bm.verts:
        # ease the grid towards the edges, where the curvature is
        u = [math.sin(c * math.pi / 2) for c in v.co]
        p = Vector((u[0] * hx, u[1] * hy, u[2] * hz))
        inner = Vector(
            (
                max(-(hx - r), min(hx - r, p.x)),
                max(-(hy - r), min(hy - r, p.y)),
                max(-(hz - r), min(hz - r, p.z)),
            )
        )
        d = p - inner
        if d.length > 1e-6:
            p = inner + d.normalized() * r
        if puff:
            thin = min(range(3), key=lambda i: size[i])
            a, b = (i for i in range(3) if i != thin)
            lift = math.cos(u[a] * math.pi / 2) * math.cos(u[b] * math.pi / 2)
            p[thin] += puff * math.sqrt(max(0, lift)) * u[thin]
        if wobble:
            p += noise.noise_vector((p + Vector(at)) * 5.5) * wobble
        v.co = p
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = at
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    for poly in mesh.polygons:
        poly.use_smooth = True
    sub = obj.modifiers.new("smooth", "SUBSURF")
    sub.levels = sub.render_levels = 1
    return obj


def leg(at, mat, height=0.13):
    bpy.ops.mesh.primitive_cone_add(
        vertices=32, radius1=0.013, radius2=0.022, depth=height, location=(at[0], at[1], height / 2)
    )
    bpy.context.object.data.materials.append(mat)
    bpy.ops.object.shade_smooth()


LEG_H = 0.13


def run(x0, x1, seats, fabric, leg_mat, y=0.0, arm_left=True, arm_right=True, depth=0.96):
    """A straight sofa run along X. The front faces -Y."""
    arm = 0.2
    base_z = LEG_H + 0.11
    soft_box("base", (x1 - x0, depth - 0.04, 0.22), ((x0 + x1) / 2, y, base_z), fabric, 0.045)
    soft_box(
        "back", (x1 - x0, 0.2, 0.62), ((x0 + x1) / 2, y + depth / 2 - 0.1, LEG_H + 0.4), fabric, 0.085, 0.01
    )
    left, right = x0, x1
    if arm_left:
        soft_box("arm", (arm, depth, 0.5), (x0 + arm / 2, y, LEG_H + 0.27), fabric, 0.09, 0.012)
        left += arm
    if arm_right:
        soft_box("arm", (arm, depth, 0.5), (x1 - arm / 2, y, LEG_H + 0.27), fabric, 0.09, 0.012)
        right -= arm
    w = (right - left) / seats
    for i in range(seats):
        cx = left + w * (i + 0.5)
        soft_box(
            "seat", (w - 0.008, depth - 0.22, 0.19), (cx, y - 0.1, LEG_H + 0.305), fabric, 0.06, 0.022, wobble=0.004
        )
        soft_box(
            "cushion",
            (w - 0.02, 0.2, 0.46),
            (cx, y + depth / 2 - 0.285, LEG_H + 0.6),
            fabric,
            0.085,
            0.045,
            rot=(math.radians(-11), 0, math.radians((-1) ** i * 0.8)),
            wobble=0.007,
        )
    for lx in (x0 + 0.1, x1 - 0.1):
        for ly in (y - depth / 2 + 0.1, y + depth / 2 - 0.1):
            leg((lx, ly), leg_mat)


def chaise(x0, x1, length, fabric, leg_mat, depth=0.96, arm_side=0):
    """Extends a run towards the viewer from its front edge."""
    front = -depth / 2 - length
    cx, w = (x0 + x1) / 2, x1 - x0
    mid = (-depth / 2 + front) / 2
    soft_box("base", (w, length + 0.1, 0.22), (cx, mid + 0.03, LEG_H + 0.11), fabric, 0.045)
    soft_box("seat", (w - 0.01, length + 0.02, 0.19), (cx, mid, LEG_H + 0.305), fabric, 0.06, 0.022, wobble=0.004)
    if arm_side:
        ax = x0 - 0.1 if arm_side < 0 else x1 + 0.1
        soft_box("arm", (0.2, length + 0.96, 0.5), (ax, front / 2 + 0.24, LEG_H + 0.27), fabric, 0.09, 0.012)
    for lx in (x0 + 0.1, x1 - 0.1):
        leg((lx, front + 0.1), leg_mat)


def pillow(at, mat, size=0.46, rot=(-18, 0, 8)):
    soft_box("pillow", (size, 0.13, size), at, mat, 0.06, 0.06, tuple(math.radians(r) for r in rot), 0.008)


def sofa(shape, fabric, leg_mat, accent=None):
    if shape == "two":
        run(-0.85, 0.85, 2, fabric, leg_mat)
        edge = 0.42
    elif shape == "three":
        run(-1.15, 1.15, 3, fabric, leg_mat)
        edge = 0.7
    elif shape == "l":
        run(-1.4, 1.4, 3, fabric, leg_mat, arm_right=False)
        chaise(0.55, 1.4, 0.72, fabric, leg_mat)
        edge = 0.95
    else:  # u
        run(-1.75, 1.75, 4, fabric, leg_mat, arm_left=False, arm_right=False)
        chaise(-1.75, -0.9, 0.85, fabric, leg_mat)
        chaise(0.9, 1.75, 0.85, fabric, leg_mat)
        edge = 1.2
    if accent:
        pillow((-edge, 0.02, LEG_H + 0.63), accent, rot=(-20, 6, 12))
        if shape != "two":
            pillow((edge, 0.02, LEG_H + 0.62), accent, 0.42, (-20, -8, -14))


# --- scene -----------------------------------------------------------------------


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == "OPTIX"
    s.cycles.device = "GPU"
    s.cycles.samples = 24 if DRAFT else 160
    s.cycles.use_denoising = True
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    world = bpy.data.worlds.new("w")
    s.world = world
    world.use_nodes = True
    next(x for x in world.node_tree.nodes if x.type == "BACKGROUND").inputs[0].default_value = lin("#F4E8D0")
    next(x for x in world.node_tree.nodes if x.type == "BACKGROUND").inputs[1].default_value = 0.25
    return s


def light(at, target, size, power, colour="#FFF1DC"):
    data = bpy.data.lights.new("area", "AREA")
    data.shape = "RECTANGLE"
    data.size, data.size_y = size
    data.energy = power
    data.color = lin(colour)[:3]
    obj = bpy.data.objects.new("area", data)
    obj.location = at
    obj.rotation_euler = (Vector(target) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(obj)


def camera(at, target, lens, shift=(0, 0)):
    data = bpy.data.cameras.new("cam")
    data.lens = lens
    data.shift_x, data.shift_y = shift
    obj = bpy.data.objects.new("cam", data)
    obj.location = at
    obj.rotation_euler = (Vector(target) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(obj)
    bpy.context.scene.camera = obj


def plane(size, at, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=at, rotation=rot)
    bpy.context.object.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.context.object.data.materials.append(mat)


def room(wall, floor, rug=None):
    plane((14, 9), (0, -2.6, 0), floor)
    plane((14, 6), (0, 0.95, 3), wall, (math.radians(90), 0, 0))
    soft_box("skirting", (14, 0.03, 0.14), (0, 0.93, 0.07), wall, 0.008)
    if rug:
        soft_box("rug", (3.4, 2.2, 0.03), (0, -0.75, 0.012), rug, 0.012)


def seamless(colour):
    """A photographer's paper backdrop: floor curving up into wall."""
    mat = material("paper", colour, 0.95)
    verts, faces, seg = [], [], 24
    profile = [(-7, 0), (0.5, 0)]
    profile += [(0.5 + 1.4 * math.sin(a), 1.4 - 1.4 * math.cos(a)) for a in (i * math.pi / 2 / seg for i in range(1, seg + 1))]
    profile += [(1.9, 7)]
    for y, z in profile:
        verts += [(-10, y, z), (10, y, z)]
    for i in range(len(profile) - 1):
        faces.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    mesh = bpy.data.meshes.new("paper")
    mesh.from_pydata(verts, [], faces)
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new("paper", mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(mat)


def render(name, w, h):
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.resolution_percentage = 40 if DRAFT else 100
    s.render.image_settings.file_format = "PNG"
    s.render.filepath = str(OUT / f"{name}.png")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", name, flush=True)


# --- shots -----------------------------------------------------------------------


def hero(name, w, h, cam):
    brass = material("brass", "#C08B3E", 0.28, metallic=1.0)
    room(material("wall", "#14494D", 0.9, bump=("noise", 30, 0.15)), material("floor", "#3A2414", 0.42, bump=("noise", 12, 0.1)))
    sofa("three", velvet("#C0862F"), brass, velvet("#0D3B40"))
    light((-4.2, -2.6, 3.4), (0.1, 0.1, 0.5), (1.6, 2.2), 420)
    light((4, -3.5, 2.2), (0, 0, 0.6), (3, 3), 60, "#CFE3E2")
    camera(*cam)
    render(name, w, h)


def studio(name, shape, fabric, accent, paper="#F1E8D8", turn=1, dist=1.0, w=1500, h=1125):
    seamless(paper)
    sofa(shape, fabric, material("walnut", "#4B2B0A", 0.45), accent)
    light((-3.6 * turn, -3.4, 3.8), (0, -0.1, 0.4), (2.4, 2.4), 520)
    light((4 * turn, -3, 2), (0, 0, 0.5), (3, 3), 170, "#F4F1EA")
    at = Vector((1.5 * turn, -5.4, 1.75)) * dist * 0.86
    camera((at.x, at.y, at.z), (0, -0.12, 0.43), 50)
    render(name, w, h)


def interior(name, shape, fabric, accent, wall, rug, cam, w=1600, h=1200):
    room(material("wall", wall, 0.92, bump=("noise", 30, 0.12)), material("floor", "#6B4526", 0.45, bump=("noise", 12, 0.1)), material("rug", rug, 0.98, 0.3, ("weave", 60, 1.0)))
    sofa(shape, fabric, material("walnut", "#4B2B0A", 0.45), accent)
    light((-4.2, -2.2, 3), (0.2, 0, 0.5), (1.4, 2.2), 380)
    light((4, -4, 2.4), (0, 0, 0.6), (3, 3), 80)
    camera(*cam)
    render(name, w, h)


def drape(name, mat, folds=1.0, w=2400, h=1000, coils=False):
    """A close-up of cloth lying in soft folds."""
    bm = bmesh.new()
    res = 900 if coils else 420
    bmesh.ops.create_grid(bm, x_segments=res, y_segments=int(res * 0.6), size=0.5)
    for v in bm.verts:
        x, y = v.co.x * 1.5, v.co.y * 0.9
        warp = noise.noise(Vector((x * 1.7, y * 1.3, 2.0))) * 0.55
        t = (x * 0.86 + y * 0.5 + warp * 0.32) * 34
        ridge = (0.5 + 0.5 * math.sin(t)) ** 1.8
        soft = noise.noise(Vector((x * 3.1, y * 2.7, 7.0)))
        z = folds * (0.075 * ridge * (0.7 + 0.6 * soft) + 0.02 * soft)
        if coils:
            p = Vector((x * 120, y * 120, 0)) + noise.noise_vector(Vector((x * 60, y * 60, 0))) * 0.9
            z += 0.007 * (1 - min(1, noise.voronoi(p)[0][0] * 1.5)) + 0.002 * noise.noise(p * 2.3)
        v.co = (x, y, z)
    mesh = bpy.data.meshes.new("cloth")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("cloth", mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(mat)
    for p in mesh.polygons:
        p.use_smooth = True
    sub = obj.modifiers.new("smooth", "SUBSURF")
    sub.levels = sub.render_levels = 1
    light((-2.0, 1.1, 0.8), (0, 0, 0), (0.6, 0.6), 85)
    light((1.4, -1.2, 1.6), (0, 0, 0), (1.5, 1.5), 12, "#EAF1F0")
    camera((0, -0.12, 0.95), (0, 0, 0), 50)
    render(name, w, h)


SHOTS = {
    "hero-wide": lambda: hero("hero-wide", 2400, 1200, ((0, -6.4, 1.1), (0, 0, 1.1), 44, (-0.17, -0.03))),
    "hero-tall": lambda: hero("hero-tall", 1080, 1920, ((0, -8.2, 1.1), (0, 0, 1.1), 53, (0, 0.09))),
    "sofa-l-shaped": lambda: studio("sofa-l-shaped", "l", linen("#5F7F7C"), linen("#E8D9B8"), dist=1.22, w=1250, h=1500),
    "sofa-three-seater": lambda: studio("sofa-three-seater", "three", velvet("#0F4A50"), velvet("#C0862F"), turn=-1),
    "sofa-two-seater": lambda: studio("sofa-two-seater", "two", linen("#B9A684"), linen("#6A3F1B"), dist=0.88),
    "sofa-u-shaped": lambda: studio("sofa-u-shaped", "u", linen("#7A5B40"), linen("#E8D9B8"), turn=-1, dist=1.32),
    "model-01": lambda: studio("model-01", "three", velvet("#7A3B22"), linen("#E8D9B8"), paper="#EFE4D0", dist=0.98, w=1200, h=1200),
    "model-02": lambda: studio("model-02", "two", velvet("#12343A"), velvet("#C0862F"), paper="#EFE4D0", turn=-1, dist=0.82, w=1200, h=1200),
    "model-03": lambda: studio("model-03", "l", linen("#D8CCB2"), velvet("#0F4A50"), paper="#EFE4D0", dist=1.16, w=1200, h=1200),
    "model-04": lambda: studio("model-04", "two", linen("#6E7F6A"), linen("#E8D9B8"), paper="#EFE4D0", dist=0.82, w=1200, h=1200),
    "room-one": lambda: interior("room-one", "l", velvet("#7A3B22"), linen("#E8D9B8"), "#D9CDB6", "#EADFC8", ((-1.7, -5.2, 1.5), (0.05, -0.1, 0.72), 40)),
    "room-two": lambda: interior("room-two", "two", linen("#D8CCB2"), velvet("#0F4A50"), "#7E8F86", "#CBB68F", ((1.3, -4.6, 1.3), (0.0, 0, 0.78), 45)),
    "fabric-velvet": lambda: drape("fabric-velvet", velvet("#0F4A50"), 1.1),
    "fabric-linen": lambda: drape("fabric-linen", material("linen", "#CDBB98", 0.95, 0.1, ("weave", 190, 1.0), nap=0.05), 0.75),
    "fabric-boucle": lambda: drape("fabric-boucle", material("boucle", "#E6DAC2", 1.0, 0.4), 0.6, coils=True),
    "fabric-leather": lambda: drape("fabric-leather", material("leather", "#7A4218", 0.42, 0.0, ("grain", 170, 0.55), nap=0.12), 0.8),
}

OUT.mkdir(parents=True, exist_ok=True)
for key, shot in SHOTS.items():
    if not ONLY or key in ONLY:
        reset()
        shot()
