"""Models and renders the portfolio's robot with Blender's Python module (Cycles).

    pip install bpy pillow
    python art/robot.py <shot> <out_dir> [scale] [samples]

Shots: hero, trio, payments, classroom, planning, exploded, roles, wave, verity
"""
import bpy, sys, math, json, random
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

shot, out = sys.argv[1], sys.argv[2]
SCALE = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 128
random.seed(4)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
COL = S.collection
S.render.engine = "CYCLES"
S.cycles.samples = SPP
S.cycles.use_denoising = True
S.cycles.max_bounces = 6
S.view_settings.view_transform = "AgX"
S.render.image_settings.file_format = "PNG"


def lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


# ---------- materials ----------
def mat(name, color, rough=.5, metal=0, coat=0, emit=0, grain=0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = lin(color)
        b.inputs["Emission Strength"].default_value = emit
    if grain:
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = 90
        tc = nt.nodes.new("ShaderNodeTexCoord")
        nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = grain
        bp.inputs["Distance"].default_value = .01
        nt.links.new(n.outputs["Fac"], bp.inputs["Height"])
        nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def knit(name, color):
    """Ribbed wool: V-shaped stitches from UVs (u = rib index, v = length)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = mat(name, color, .95)
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = next(n for n in N if n.type == "BSDF_PRINCIPLED")
    b.inputs["Sheen Weight"].default_value = .35
    b.inputs["Sheen Roughness"].default_value = .5
    uv = N.new("ShaderNodeUVMap")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(uv.outputs[0], sep.inputs[0])

    def op(kind, a, c=None):
        n = N.new("ShaderNodeMath")
        n.operation = kind
        for i, x in enumerate((a, c)):
            if x is None:
                continue
            if isinstance(x, (int, float)):
                n.inputs[i].default_value = x
            else:
                L.new(x, n.inputs[i])
        return n.outputs[0]
    fr = op("ABSOLUTE", op("SUBTRACT", op("FRACT", sep.outputs[0]), .5))
    st = op("ABSOLUTE", op("SINE", op("MULTIPLY", op("SUBTRACT", op("MULTIPLY", sep.outputs[1], 26), op("MULTIPLY", fr, 1.6)), math.pi)))
    ramp = N.new("ShaderNodeMix")
    ramp.data_type = "RGBA"
    c = lin(color)
    ramp.inputs[6].default_value = tuple(x * .5 for x in c[:3]) + (1,)
    ramp.inputs[7].default_value = tuple(min(1, x * 1.12) for x in c[:3]) + (1,)
    L.new(op("POWER", st, .6), ramp.inputs[0])
    L.new(ramp.outputs[2], b.inputs["Base Color"])
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = .7
    bp.inputs["Distance"].default_value = .012
    L.new(st, bp.inputs["Height"])
    L.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


DARK = lambda: mat("dark", "#2c2e31", .42, .5)
STEEL = lambda: mat("steel", "#8e9094", .3, 1)
GLASS = lambda: mat("glass", "#050608", .2)
EYES = lambda: mat("eyes", "#ffdfae", .4, 0, 0, 7)
PAPER = lambda: mat("paper", "#f3f1ea", .85)
INK = lambda: mat("ink", "#3b3f46", .8)
BLUE = lambda: mat("blue", "#1d509f", .5)

FINISH = {
    "stone": ("#cbc3b6", "#c9bca6"),
    "navy": ("#cbc3b6", "#183968"),
    "graphite": ("#4b4c4e", "#3b3c3e"),
    "clay": ("#cbc3b6", "#a4583c"),
    "fog": ("#bcc0c8", "#848fa0"),
}


# ---------- geometry ----------
def link(o, m=None, parent=None):
    COL.objects.link(o)
    if m:
        o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    o.location = loc
    return link(o, None, parent)


def loft(name, prof, m, parent=None, ribs=0, seg=None, cap=True, depth=.014):
    """prof: list of (z, rx, ry, exponent). Superellipse rings, optional knitted ribs."""
    seg = seg or (ribs * 8 if ribs else 128)
    vs, fs, uvs = [], [], []
    length = 0
    for k, (z, rx, ry, n) in enumerate(prof):
        if k:
            p = prof[k - 1]
            length += math.hypot(z - p[0], rx - p[1])
        for i in range(seg):
            t = 2 * math.pi * i / seg
            c, s = math.cos(t), math.sin(t)
            r = (abs(c) ** n + abs(s) ** n) ** (-1 / n)
            w = 0
            if ribs:
                w = depth * abs(math.sin(math.pi * ribs * i / seg)) ** .6 - depth
            vs.append(((rx + w) * r * c, (ry + w) * r * s, z))
        uvs.append(length)
    K = len(prof)
    for k in range(K - 1):
        for i in range(seg):
            j = (i + 1) % seg
            fs.append((k * seg + i, k * seg + j, (k + 1) * seg + j, (k + 1) * seg + i))
    side = len(fs)
    if cap:
        fs.append(tuple(reversed(range(seg))))
        fs.append(tuple((K - 1) * seg + i for i in range(seg)))
    me = bpy.data.meshes.new(name)
    me.from_pydata(vs, [], fs)
    ul = me.uv_layers.new(name="UVMap")
    for fi, p in enumerate(me.polygons):
        p.use_smooth = fi < side
        if fi < side:
            i = fi % seg
            k = fi // seg
            q = (ribs or 1) / seg
            for li, uv in zip(p.loop_indices, ((i * q, uvs[k]), ((i + 1) * q, uvs[k]), ((i + 1) * q, uvs[k + 1]), (i * q, uvs[k + 1]))):
                ul.data[li].uv = uv
    return link(bpy.data.objects.new(name, me), m, parent)


def spline(pts, n=40):
    """Catmull-Rom through profile points."""
    r = []
    P = [pts[0]] + list(pts) + [pts[-1]]
    for a in range(1, len(P) - 2):
        for s in range(n // (len(pts) - 1) + 1):
            t = s / (n // (len(pts) - 1) + 1)
            r.append(tuple(.5 * (2 * P[a][i] + (P[a + 1][i] - P[a - 1][i]) * t + (2 * P[a - 1][i] - 5 * P[a][i] + 4 * P[a + 1][i] - P[a + 2][i]) * t * t + (3 * P[a][i] - P[a - 1][i] - 3 * P[a + 1][i] + P[a + 2][i]) * t ** 3) for i in range(len(pts[0]))))
    r.append(tuple(pts[-1]))
    return r


def pillow(z0, z1, rx, ry, n, r):
    """Profile of a solid with rounded top and bottom edges."""
    p = [(z0 + r - r * math.cos(math.pi / 2 * i / 12), rx - r + r * math.sin(math.pi / 2 * i / 12), ry - r + r * math.sin(math.pi / 2 * i / 12), n) for i in range(13)]
    q = [(z1 - r + r * math.sin(math.pi / 2 * i / 12), rx - r + r * math.cos(math.pi / 2 * i / 12), ry - r + r * math.cos(math.pi / 2 * i / 12), n) for i in range(13)]
    return p + q


def box(name, size, loc, m, parent=None, bev=.02, rot=(0, 0, 0)):
    x, y, z = (s / 2 for s in size)
    me = bpy.data.meshes.new(name)
    me.from_pydata([(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], [],
                   [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    o = link(bpy.data.objects.new(name, me), m, parent)
    o.location, o.rotation_euler = loc, rot
    if bev:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments = min(bev, min(size) * .49), 5
        for p in me.polygons:
            p.use_smooth = True
        w = o.modifiers.new("w", "WEIGHTED_NORMAL")
        w.keep_sharp = False
    return o


def limb(name, a, b, r0, r1, m, parent, ribs=0, r=None):
    a, b = Vector(a), Vector(b)
    L = (b - a).length
    e = r or min(r0, r1) * .45
    prof = [(e - e * math.cos(math.pi / 2 * i / 8), r0 - e + e * math.sin(math.pi / 2 * i / 8)) for i in range(9)]
    prof += [(e + (L - 2 * e) * i / 10, r0 + (r1 - r0) * i / 10) for i in range(1, 10)]
    prof += [(L - e + e * math.sin(math.pi / 2 * i / 8), r1 - e + e * math.cos(math.pi / 2 * i / 8)) for i in range(9)]
    o = loft(name, [(z, q, q, 2) for z, q in prof], m, parent, ribs, None if ribs else 40, depth=.012)
    o.location = a
    o.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler()
    return o


def ball(name, loc, r, m, parent, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r, location=(0, 0, 0))
    o = bpy.context.object
    o.name = name
    for c in o.users_collection:
        c.objects.unlink(o)
    for p in o.data.polygons:
        p.use_smooth = True
    link(o, m, parent)
    o.location, o.scale = loc, sc
    return o


def hand(wrist, d, side, parent, curl=.35, palm=None):
    """Three fingers and a thumb. d: finger direction; palm: palm normal."""
    d = Vector(d).normalized()
    palm = Vector(palm or (-side, 0, 0)).normalized()
    palm = (palm - d * palm.dot(d)).normalized()
    across = d.cross(palm).normalized()
    w = Vector(wrist)
    D = DARK()
    ball("palm", w + d * .075, .072, D, parent, (1, 1, 1))
    for i in (-1, 0, 1):
        a = w + d * .11 + across * i * .046
        b = a + (d + palm * curl * .6).normalized() * .085
        c = b + (d + palm * curl * 2.2).normalized() * .07
        limb("f", a, b, .024, .023, D, parent)
        limb("f", b, c, .023, .019, D, parent)
    a = w + d * .05 + palm * .05 - across * .05 * side
    b = a + (d * .6 + palm * .9 - across * .4 * side).normalized() * .09
    limb("f", a, b, .025, .02, D, parent)


def arm(p, side, elbow, wrist, fdir, kn, palm=None, curl=.35):
    sh = Vector((side * .5, 0, 2.02))
    el, wr = Vector(elbow), Vector(wrist)
    D = DARK()
    ball("shoulder", sh, .125, D, p)
    u, f = (el - sh).normalized(), (wr - el).normalized()
    limb("upper", sh + u * .05, el - u * .05, .125, .105, kn, p, 30)
    ball("elbow", el, .082, D, p)
    limb("fore", el + f * .05, wr - f * .02, .108, .088, kn, p, 28)
    limb("cuff", wr - f * .05, wr + f * .045, .055, .05, D, p)
    hand(wr + f * .02, fdir, side, p, curl, palm)


# ---------- robot ----------
def head_parts(p, z, shell, look=(0, 0), split=0):
    h = empty("head", (0, 0, z), p)
    h.rotation_euler = (look[1], 0, look[0])
    n = 3.6
    full = pillow(0, .74, .56, .43, n, .24)
    if split:
        cut = .37
        lo = [q for q in full if q[0] <= cut] + [(cut, .56, .43, n)]
        hi = [(cut, .56, .43, n)] + [q for q in full if q[0] > cut]
        a = loft("skull_lo", lo, shell, h)
        b = loft("skull_hi", hi, shell, h)
        b.location.z = split
    else:
        loft("skull", full, shell, h)
    face = empty("face", (0, -.43, .37 + split / 2), h)
    # rounded-rect visor, gently curved to follow the head
    me = bpy.data.meshes.new("visor")
    R, W, H, pts = .15, .42, .22, []
    for cx, cz, a0 in ((W - R, H - R, 0), (-W + R, H - R, 90), (-W + R, -H + R, 180), (W - R, -H + R, 270)):
        for i in range(13):
            a = math.radians(a0 + 90 * i / 12)
            pts.append((cx + R * math.cos(a), cz + R * math.sin(a)))
        if a0 in (0, 180):  # subdivide the long edges so the face can curve
            d = 1 if a0 else -1
            pts += [(d * (W - R) * (-1 + 2 * i / 12), (-H if a0 else H)) for i in range(1, 12)]
    k = len(pts)
    rows = [(1, .08), (1, 0), (.985, -.018), (.955, -.028)]
    vs = [(x * s, y + .055 * (x / W) ** 2, zz * s) for s, y in rows for x, zz in pts]
    fs = [(r * k + i, (r + 1) * k + i, (r + 1) * k + (i + 1) % k, r * k + (i + 1) % k) for r in range(len(rows) - 1) for i in range(k)]
    base = (len(rows) - 1) * k
    fs += [(base + i, base + i + 1, base + k - 2 - i, base + k - 1 - i) for i in range(k // 2 - 1)]
    me.from_pydata(vs, [], fs)
    for q in me.polygons:
        q.use_smooth = len(q.vertices) == 4
    link(bpy.data.objects.new("visor", me), GLASS(), face)
    for s in (-1, 1):
        eye = limb("eye", (s * .17, -.034, -.055), (s * .17, -.034, .055), .034, .034, EYES(), face, r=.033)
        eye.visible_glossy = False
    for s in (-1, 1):
        ear = limb("ear", (s * .54, 0, .37), (s * .615, 0, .37), .15, .14, DARK(), h, r=.025)
        limb("ear2", (s * .6, 0, .37), (s * .63, 0, .37), .085, .08, BLUE(), h, r=.01)
        if split:
            for o in h.children:
                if o.name.startswith("ear"):
                    o.location.z = .37 + split / 2
    return h


def drawer(p, z, open_, shell, papers=False):
    d = empty("drawer", (0, -open_, z), p)
    box("front", (.86, .06, .36), (0, -.47, 0), shell, d, .035)
    box("pull", (.3, .045, .035), (0, -.52, -.08), DARK(), d, .016)
    box("card", (.24, .012, .09), (0, -.503, .06), PAPER(), d, .006)
    for i, w in enumerate((.16, .1)):
        box("line", (w, .004, .009), ((w - .18) / 2, -.511, .075 - i * .028), INK(), d, 0)
    if open_ > .05:
        for s in (-1, 1):
            box("wall", (.02, .7, .28), (s * .38, -.1, -.02), DARK(), d, .005)
        box("floor", (.76, .7, .02), (0, -.1, -.15), DARK(), d, .005)
        if papers:
            for i in range(11):
                m = BLUE() if i in (3, 7) else PAPER()
                box("sheet", (.68, .014, .33 + random.uniform(-.02, .03) + (.04 if i in (3, 7) else 0)), (random.uniform(-.015, .015), -.41 + i * .045, .03), m, d, .003, (random.uniform(-.07, .02), 0, random.uniform(-.01, .01)))
    return d


def body_profile():
    return spline([(1.42, .40, .33, 2.6), (1.5, .455, .365, 2.5), (1.72, .5, .39, 2.4), (1.95, .5, .385, 2.3), (2.12, .43, .345, 2.2), (2.22, .3, .27, 2)], 60)


def base(p, shell, z=0):
    b = empty("base", (0, 0, z), p)
    loft("plinth", pillow(.09, .3, .62, .56, 3.2, .07), shell, b)
    loft("skirt", pillow(.05, .12, .55, .49, 3.2, .02), DARK(), b)
    for x in (-.36, .36):
        for y in (-.32, .32):
            limb("wheel", (x - .035, y, .065), (x + .035, y, .065), .065, .065, DARK(), b)
    box("sensor", (.16, .02, .035), (0, -.555, .2), GLASS(), b, .015)
    return b


def cabinet(p, shell, z=0, opens=(0, 0, 0)):
    c = empty("cabinet", (0, 0, z), p)
    loft("case", pillow(.3, 1.4, .5, .45, 5, .06), shell, c)
    for i, o in enumerate(opens):
        drawer(c, .52 + i * .36 - .01, o, shell, o > .05)
    return c


def robot(finish="navy", loc=(0, 0, 0), rot=0, pose="rest", look=(0, 0), opens=(0, 0, 0), sc=1):
    sh, kn = FINISH[finish]
    shell, wool = mat("shell_" + sh, sh, .45, 0, .08, 0, .05), knit("knit_" + kn, kn)
    p = empty("robot", loc)
    p.rotation_euler.z = rot
    p.scale = (sc,) * 3
    base(p, shell)
    cabinet(p, shell, 0, opens)
    loft("torso", body_profile(), wool, p, 72)
    loft("collar", pillow(2.17, 2.33, .29, .265, 2, .055), knit("knit_collar", "#183968" if finish != "navy" else "#cbbfa9"), p, 44)
    limb("neck", (0, 0, 2.25), (0, 0, 2.42), .17, .17, DARK(), p)
    head_parts(p, 2.38, shell, look)
    if pose == "rest":
        for s in (-1, 1):
            arm(p, s, (s * .66, .02, 1.6), (s * .68, -.1, 1.2), (s * .03, -.1, -1), wool)
    elif pose == "carry":
        for s in (-1, 1):
            arm(p, s, (s * .7, -.12, 1.62), (s * .47, -.62, 1.52), (-s * .75, -.5, -.05), wool, (0, 0, 1), .1)
        stack(p, (0, -.78, 1.55), 9)
    elif pose == "page":
        arm(p, -1, (-.7, -.05, 1.62), (-.4, -.6, 1.72), (.6, -.4, .35), wool, (0, -1, 0), .2)
        arm(p, 1, (.7, -.05, 1.62), (.4, -.6, 1.72), (-.6, -.4, .35), wool, (0, -1, 0), .2)
        page(p, (0, -.74, 1.8), (math.radians(-18), 0, 0))
    elif pose == "wave":
        arm(p, -1, (-.66, .02, 1.6), (-.68, -.1, 1.2), (-.03, -.1, -1), wool)
        arm(p, 1, (.92, -.05, 1.86), (1.06, -.14, 2.32), (.12, -.05, 1), wool, (0, -1, 0), .05)
    elif pose == "point":
        arm(p, -1, (-.72, -.05, 1.66), (-.5, -.42, 1.5), (.3, -.8, .1), wool, (0, 0, 1))
        arm(p, 1, (.84, -.16, 1.9), (1.13, -.42, 2.18), (.7, -.5, .5), wool, (0, 0, -1), .05)
    elif pose == "table":
        for s in (-1, 1):
            arm(p, s, (s * .72, -.12, 1.62), (s * .52, -.58, 1.45), (-s * .2, -1, -.12), wool, (0, 0, -1), .15)
    return p


def stack(p, loc, n, w=.62):
    e = empty("stack", loc, p)
    for i in range(n):
        m = BLUE() if i == 4 else PAPER()
        box("doc", (w, .44, .026), (random.uniform(-.015, .015), random.uniform(-.015, .015), .05 + i * .029), m, e, .006, (0, 0, random.uniform(-.05, .05)))
    lines(e, .05 + n * .029 - .012, flat=True)
    return e


def lines(e, d, flat):
    for i, w in enumerate((.26, .44, .4, .44, .3)):
        y = .14 - i * .055
        if flat:
            box("l", (w, .012, .002), ((w - .46) / 2, y, d), INK(), e, 0)
        else:
            box("l", (w, .002, .014), ((w - .4) / 2, d, y + .04), INK() if i else BLUE(), e, 0)


def page(p, loc, rot):
    e = empty("page", loc, p)
    e.rotation_euler = rot
    box("sheet", (.56, .012, .72), (0, 0, 0), PAPER(), e, .004)
    lines(e, -.008, False)
    return e


# ---------- scene helpers ----------
def area(loc, target, size, power, color="#ffffff"):
    l = bpy.data.lights.new("a", "AREA")
    l.shape, l.size, l.energy, l.color = "DISK", size, power, lin(color)[:3]
    o = bpy.data.objects.new("a", l)
    COL.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def sun(rot, power, color="#fff2dc", angle=1.5):
    l = bpy.data.lights.new("s", "SUN")
    l.energy, l.color, l.angle = power, lin(color)[:3], math.radians(angle)
    o = bpy.data.objects.new("s", l)
    COL.objects.link(o)
    o.rotation_euler = tuple(math.radians(r) for r in rot)
    return o


def world(color, power):
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    b = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    b.inputs[0].default_value, b.inputs[1].default_value = lin(color), power
    S.world = w


def cam(loc, target, lens, w, h, fstop=0, focus=None):
    c = bpy.data.cameras.new("c")
    c.lens = lens
    o = bpy.data.objects.new("c", c)
    COL.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if fstop:
        c.dof.use_dof, c.dof.aperture_fstop = True, fstop
        c.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    S.camera = o
    S.render.resolution_x, S.render.resolution_y = int(w * SCALE), int(h * SCALE)
    return o


def render(name, transparent=False):
    S.render.film_transparent = transparent
    S.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    S.render.filepath = f"{out}/{name}.png"
    bpy.ops.render.render(write_still=True)


def tree(o):
    return [o] + [c for k in o.children for c in tree(k)]


def studio():
    world("#e1e5eb", .55)
    area((-3.5, -4, 5), (0, 0, 1.5), 3, 330, "#fff8ee")
    area((4, -2.5, 3), (0, 0, 1.4), 2.5, 110, "#e6f2ff")
    area((1.5, 4, 4), (0, 0, 1.8), 2, 260)


def archive_wall(y=2.2, cols=13, rows=6, z0=0, ajar=.1):
    """The room: a wall of the same drawers the robot is built from."""
    blue = mat("wall", "#284269", .75, 0, 0, 0, .04)
    W, H = .98, .66
    box("back", (cols * W + 4, .1, 7), (0, y + .5, 3.4), mat("gap", "#141e2e", .8), None, 0)
    for r in range(rows):
        for c in range(cols):
            x = (c - (cols - 1) / 2) * W
            z = z0 + .42 + r * H
            o = random.random() < ajar and abs(x) > 1.2
            d = random.uniform(.12, .3) if o else random.uniform(0, .008)
            box("dr", (W - .035, .5, H - .035), (x, y + .25 - d, z), blue, None, .02)
            box("pl", (.26, .05, .03), (x, y - .02 - d, z - .13), STEEL(), None, .013)
            box("cd", (.22, .012, .1), (x, y - .006 - d, z + .08), PAPER(), None, .004)
            if o:
                for i in range(4):
                    box("sh", (.72, .012, .5), (x + random.uniform(-.03, .03), y + .02 - d + .06 * i, z + .1 + random.uniform(-.02, .05)), PAPER(), None, .003)


def room_floor(color="#8f9399", rough=.22):
    box("ground", (30, 24, .1), (0, -4, -.05), mat("ground", color, rough, 0, 0, 0, .02), None, 0)


def window_light(power=5):
    """Sun through mullions, so the wall gets long window shapes."""
    sun((52, 0, -52), power)
    m = mat("mull", "#101010", .9)
    for i in range(7):
        o = box("mul", (.16, .16, 9), (-7.5, -8 + i * 1.9, 4), m, None, 0)
        o.visible_camera = False
    for z in (2.4, 5.2):
        o = box("mul", (.16, 14, .16), (-7.5, -2.5, z), m, None, 0)
        o.visible_camera = False


# ---------- shots ----------
if shot == "hero":
    world("#d3dbe7", .3)
    archive_wall(rows=8, cols=15)
    room_floor()
    window_light(6.5)
    area((-4, -5, 4.5), (0, 0, 1.6), 2, 190, "#fff4e4")
    area((3.5, -3, 3), (0, 0, 1.5), 2.5, 60, "#e2f0ff")
    p = robot("stone", pose="carry", look=(math.radians(-7), 0), opens=(0, .2, 0))
    cam((0, -9.6, 1.75), (0, 0, 1.62), 62, 2400, 1500)
    for o in tree(p):
        o.visible_camera = False
    render("hero-room")
    for o in COL.objects:
        o.visible_camera = o in set(tree(p))
    render("hero-robot", True)

elif shot == "trio":
    studio()
    cam((0, -11, 1.75), (0, 0, 1.56), 118, 1000, 1700)
    for f, lk in (("stone", -.12), ("navy", 0), ("graphite", .12)):
        p = robot(f, look=(lk, 0))
        render("trio-" + f, True)
        for o in tree(p):
            bpy.data.objects.remove(o)

elif shot == "roles":
    studio()
    cam((-1.2, -8.6, 2.2), (0, -.1, 2.12), 145, 1000, 1000)
    for f, name in (("navy", "frontend"), ("graphite", "backend"), ("clay", "qa"), ("fog", "product")):
        p = robot(f, pose="page", look=(0, .2))
        render("role-" + name, True)
        for o in tree(p):
            bpy.data.objects.remove(o)

elif shot == "exploded":
    studio()
    sh, kn = FINISH["stone"]
    shell, wool = mat("shell_" + sh, sh, .45, 0, .08, 0, .05), knit("knit_" + kn, kn)
    p = empty("robot")
    A = {}
    base(p, shell, -.55)
    A["base"] = (.6, -.2, -.33)
    c = cabinet(p, shell, -.2, (.0, .34, 0))
    A["drawers"] = (-.4, -.8, .75)
    # tray scanner
    t = empty("scanner", (0, 0, 1.46), p)
    loft("bed", pillow(0, .1, .46, .4, 5, .035), DARK(), t)
    box("glass", (.7, .55, .012), (0, -.02, .104), GLASS(), t, .01)
    box("beam", (.66, .03, .012), (0, -.12, .112), mat("beam", "#9ed2ff", .4, 0, 0, 6), t, .004)
    pg = empty("pg", (0, -.02, .26), t)
    box("sheet", (.56, .46, .01), (0, 0, 0), PAPER(), pg, .003)
    lines(pg, .007, True)
    A["scanner"] = (.42, -.2, 1.53)
    # core: vector cells in a frame
    k = empty("core", (0, 0, 2.0), p)
    for x in (-.3, .3):
        for y in (-.22, .22):
            limb("post", (x, y, 0), (x, y, .5), .02, .02, STEEL(), k)
    for z in (0, .5):
        box("plate", (.72, .56, .035), (0, 0, z), DARK(), k, .015)
    cell = mat("cell", "#5192f5", .35, 0, .5, .25)
    for i in range(5):
        for j in range(3):
            for q in range(3):
                if random.random() < .82:
                    box("cell", (.085, .085, .085), (-.2 + i * .1, -.15 + j * .15, .1 + q * .14), cell if random.random() < .45 else STEEL(), k, .015)
    A["core"] = (-.34, -.25, 2.25)
    o = loft("torso", body_profile(), wool, p, 72)
    o.location.z = 1.3
    A["torso"] = (.47, -.1, 3.12)
    o = loft("collar", pillow(0, .16, .29, .265, 2, .055), knit("knit_collar", "#183968"), p, 44)
    o.location.z = 3.68
    A["collar"] = (-.27, -.1, 3.76)
    limb("neck", (0, 0, 3.92), (0, 0, 4.04), .17, .17, DARK(), p)
    h = head_parts(p, 4.12, shell, (0, 0), .3)
    A["face"] = (.4, -.42, 4.64)
    for s in (-1, 1):
        # arms pulled apart
        off = Vector((s * .42, 0, 1.18))
        D = DARK()
        ball("shoulder", Vector((s * .72, 0, 3.26)), .125, D, p)
        a, b = Vector((s * .98, 0, 3.18)), Vector((s * 1.1, 0, 2.76))
        limb("upper", a, b, .125, .105, wool, p, 30)
        ball("elbow", (s * 1.14, 0, 2.58), .085, D, p)
        limb("fore", (s * 1.17, 0, 2.42), (s * 1.24, -.05, 2.02), .108, .088, wool, p, 28)
        limb("cuff", (s * 1.25, -.05, 1.9), (s * 1.26, -.05, 1.8), .055, .05, D, p)
        hand((s * 1.26, -.05, 1.8), (s * .05, -.1, -1), s, p)
    A["hands"] = (1.28, -.1, 1.62)
    co = cam((0, -15, 2.2), (0, 0, 2.16), 84, 1500, 2300)
    bpy.context.view_layer.update()
    json.dump({k: [round(world_to_camera_view(S, co, Vector(v)).x, 4), round(1 - world_to_camera_view(S, co, Vector(v)).y, 4)] for k, v in A.items()}, open(f"{out}/anchors.json", "w"))
    render("exploded", True)

elif shot == "payments":
    # a wall-sized settings panel; the robot slots a payment card into place
    world("#dde2e9", .5)
    room_floor("#aaaeb2", .35)
    box("wall", (14, .1, 8), (0, 1.5, 4), mat("plaster", "#c6c9cf", .9, 0, 0, 0, .1), None, 0)
    window_light(3.2)
    area((-4, -5, 4.5), (0, 0, 1.6), 3, 260, "#fff4e4")
    P = mat("panel", "#e9ebed", .5)
    box("panel", (3.3, .12, 3.1), (1.25, 1.3, 2.0), P, None, .05)
    rows = [("#1d509f", 2.95), ("#2c2e31", 2.05)]
    for c, z in rows:
        box("cc", (1.25, .07, .78), (.55, 1.2, z), mat("cc" + c, c, .4, 0, .4), None, .03)
        box("chip", (.16, .02, .12), (.13, 1.16, z + .08), mat("gold", "#cba35c", .3, 1), None, .01)
        box("num", (.7, .01, .035), (.42, 1.162, z - .18), PAPER(), None, 0)
    box("slot", (1.25, .03, .78), (.55, 1.235, 1.15), mat("slot", "#caced2", .8), None, .03)
    for i in range(4):
        z = 3.1 - i * .55
        box("t", (.62, .01, .04), (1.75, 1.235, z + .05), INK(), None, 0)
        box("t", (.4, .01, .03), (1.64, 1.235, z - .06), mat("ink2", "#91969d", .8), None, 0)
        on = i != 2
        limb("sw", (2.35, 1.22, z), (2.62, 1.22, z), .1, .1, BLUE() if on else mat("off", "#9ca0a6", .6), None, r=.098)
        x = 2.6 if on else 2.37
        ball("kn", (x, 1.14, z), .085, PAPER(), None)
    p = robot("stone", (-.72, .1, 0), math.radians(52), "point", (math.radians(35), 0))
    # card between the fingers
    box("held", (.95, .03, .6), (.33, .72, 2.18), mat("ccb", "#a4583c", .4, 0, .4), None, .025, (0, math.radians(-10), math.radians(6)))
    box("chip", (.13, .02, .1), (.04, .698, 2.18), mat("gold", "#cba35c", .3, 1), None, .01, (0, math.radians(-10), math.radians(6)))
    cam((-.4, -8.4, 2.0), (.45, .4, 1.72), 58, 1300, 1500)
    render("payments")

elif shot == "classroom":
    world("#d2d6dd", .32)
    room_floor("#7d7466", .4)
    box("wall", (14, .1, 8), (0, 1.8, 4), mat("plaster", "#a1a6ad", .9, 0, 0, 0, .1), None, 0)
    area((-4, -4, 4.5), (0, 0, 1.8), 2.5, 330, "#ffe9cc")
    area((4, -2, 3.5), (0, 1, 1.8), 2, 90, "#d5e6ff")
    board = mat("board", "#1f304b", .85, 0, 0, 0, .12)
    box("frame", (4.3, .1, 2.35), (.55, 1.72, 2.45), mat("wood", "#9a7650", .55), None, .03)
    box("board", (4.1, .06, 2.15), (.55, 1.66, 2.45), board, None, .01)
    CH = mat("chalk", "#e7eae9", 1)
    def seg(a, b, w=.018):
        a, b = Vector((a[0], 1.62, a[1])), Vector((b[0], 1.62, b[1]))
        limb("ch", a, b, w, w, CH, None, r=w * .9)
    def rect(x, z, w, h):
        c = [(x - w / 2, z - h / 2), (x + w / 2, z - h / 2), (x + w / 2, z + h / 2), (x - w / 2, z + h / 2)]
        for i in range(4):
            seg(c[i], c[(i + 1) % 4])
    # a component tree
    rect(1.25, 3.15, .8, .3)
    for x in (.55, 1.25, 1.95):
        rect(x, 2.45, .5, .28)
        seg((1.25, 3.0), (x, 2.6))
    for x in (1.65, 2.2):
        rect(x, 1.8, .36, .25)
        seg((1.95, 2.31), (x, 1.93))
    seg((.98, 3.15), (1.5, 3.15), .014)
    for i, w in enumerate((.7, .5, .85, .6)):
        seg((-1.2 + (i % 3) * .12, 3.2 - i * .2), (-1.2 + (i % 3) * .12 + w, 3.2 - i * .2), .014)
    robot("navy", (-.62, .55, 0), math.radians(22), "point", (math.radians(-22), .04))
    for i, (x, f) in enumerate(((-.95, "graphite"), (.35, "stone"), (1.6, "clay"))):
        robot(f, (x, -2.6 - (i % 2) * .25, -.32), math.pi + random.uniform(-.12, .12), "rest", (random.uniform(-.1, .1), 0), sc=.52)
    cam((.25, -8.6, 2.35), (.3, .4, 1.72), 54, 1300, 1500, 4, (-.6, .5, 2))
    render("classroom")

elif shot == "planning":
    world("#707b90", .22)
    room_floor("#3f4248", .3)
    archive_wall(2.6, 11, 8, ajar=.06)
    area((0, -.6, 4.3), (0, -.4, 1), .9, 260, "#ffd9a0")
    area((-4.5, -4, 3.5), (0, 0, 1.5), 2.5, 130, "#cfe2ff")
    area((3.5, 1.5, 4), (0, 0, 1.8), 1.5, 90, "#cfe2ff")
    limb("shade", (0, -.6, 3.95), (0, -.6, 3.65), .12, .5, mat("lamp", "#183968", .4, 0, .3), None, r=.02)
    limb("cord", (0, -.6, 3.9), (0, -.6, 6), .012, .012, DARK(), None)
    box("top", (3.2, 1.35, .08), (0, -.95, 1.28), mat("oak", "#b08d62", .5, 0, .1), None, .03)
    for x in (-1.4, 1.4):
        for y in (-1.45, -.45):
            limb("leg", (x, y, 0), (x, y, 1.26), .04, .05, DARK(), None)
    # wireframes on the table
    for x, y, r, w in ((-.95, -1.0, .12, .7), (0, -1.05, -.04, .85), (.95, -1.0, -.16, .7)):
        e = empty("wf", (x, y, 1.325), None)
        e.rotation_euler.z = r
        box("sh", (w, .62, .006), (0, 0, 0), PAPER(), e, 0)
        box("a", (w * .86, .09, .003), (0, .22, .005), BLUE(), e, 0)
        for i in range(3):
            box("b", (w * .25, .2, .003), ((i - 1) * w * .3, .03, .005), mat("grey", "#abafb5", .8), e, 0)
        for i in range(3):
            box("c", (w * (.8 - i * .15), .018, .003), (-w * .03 - i * w * .07, -.14 - i * .05, .005), INK(), e, 0)
    robot("navy", (0, .25, 0), 0, "table", (0, .2))
    robot("stone", (-1.5, .2, 0), math.radians(28), "table", (math.radians(8), .18), sc=.92)
    robot("graphite", (1.5, .2, 0), math.radians(-28), "table", (math.radians(-8), .18), sc=.92)
    cam((.0, -8.2, 2.9), (0, 0, 1.75), 50, 1300, 1500)
    render("planning")

elif shot == "wave":
    world("#707b90", .25)
    archive_wall(rows=8, cols=17, ajar=.05)
    room_floor("#4f545b", .22)
    area((-4, -5, 4.5), (0, 0, 1.8), 2.5, 420, "#ffe6c4")
    area((3.5, 1.2, 4), (0, 0, 2), 1.5, 160, "#cfe2ff")
    robot("navy", (1.35, 0, 0), math.radians(-8), "wave", (math.radians(-10), -.04))
    cam((0, -9, 1.95), (0, 0, 1.9), 60, 2400, 1200)
    render("wave")

elif shot == "verity":
    # the flagship: a wall of candidates, one lifted out into the light
    world("#5b6f94", .3)
    room_floor("#2b3444", .25)
    box("wall", (18, .1, 9), (0, 1.8, 4.4), mat("deep", "#17335f", .8, 0, 0, 0, .08), None, 0)
    area((-3.5, -5, 4.8), (.6, .6, 1.8), 2, 480, "#ffe8c8")
    area((4.5, -3, 3.6), (1.5, 1, 2), 2, 170, "#cfe0ff")
    area((-3.6, 1.3, 4), (-2, 0, 2), 1.2, 130, "#bcd2ff")
    CARD = mat("card", "#e9edf4", .6)
    TINT = [mat("tint" + str(i), c, .7) for i, c in enumerate(("#9db8e0", "#c9bca6", "#6f86ab", "#d8a48c"))]
    LINE = mat("cardline", "#8b97aa", .8)
    ACCENT = mat("accent", "#2f6fd6", .4, 0, .3, .5)

    def candidate(x, y, z, finish, tint, lift=False):
        e = empty("cand", (x, y, z))
        box("card", (.98, .07, 1.24), (0, 0, 0), CARD, e, .05)
        box("photo", (.82, .02, .74), (0, -.04, .17), tint, e, .03)
        b = empty("bust", (0, -.1, -.03), e)
        b.scale = (.46, .3, .46)
        sh, kn = FINISH[finish]
        head_parts(b, .16, mat("shell_" + sh, sh, .45, 0, .08, 0, .05), (random.uniform(-.25, .25), 0))
        loft("collar", pillow(-.2, .1, .34, .28, 2, .06), knit("knit_" + kn, kn), b, 40)
        for i, w in enumerate((.5, .74, .62)):
            box("l", (w, .012, .032), ((w - .8) / 2, -.04, -.32 - i * .09), (ACCENT if lift else INK()) if i == 0 else LINE, e, 0)
        if lift:
            box("ring", (1.08, .05, 1.34), (0, .03, 0), ACCENT, e, .06)
            limb("seal", (.4, -.03, .52), (.4, -.1, .52), .13, .13, ACCENT, e, r=.02)
            box("t1", (.05, .02, .025), (.365, -.11, .5), PAPER(), e, 0, (0, math.radians(45), 0))
            box("t2", (.11, .02, .025), (.418, -.11, .52), PAPER(), e, 0, (0, math.radians(-50), 0))
        return e
    fin = ["graphite", "stone", "fog", "clay", "stone", "clay", "graphite", "fog"]
    for i in range(8):
        c, r = i % 4, i // 4
        if i == 4:
            continue
        candidate(-.25 + c * 1.16, 1.68, 3.02 - r * 1.42, fin[i], TINT[(i * 3 + r) % 4])
    pick = candidate(-.2, .55, 1.72, "clay", TINT[0], True)
    pick.rotation_euler = (math.radians(-4), 0, math.radians(-12))
    robot("navy", (-1.9, -.1, 0), math.radians(40), "point", (math.radians(14), 0))
    cam((.2, -9.8, 2.0), (.3, .4, 1.78), 50, 2400, 1350)
    render("verity")
