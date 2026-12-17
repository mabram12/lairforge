# Builds the Sovereign showpiece models in Blender and exports one GLB.
# Run: python3 blender/build_models.py  (uses the bpy module)
import bpy, bmesh, math, random, sys, os
from mathutils import Matrix, Vector, Euler
random.seed(7)
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'sovereign', 'assets', 'sovereign.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)
SC = bpy.context.scene

MATS = {}
def mat(name, col, metal=0.0, rough=0.7, emit=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 3
    MATS[name] = m; return m

def link(o):
    SC.collection.objects.link(o); return o

def empty(name, loc=(0,0,0), parent=None, rot=(0,0,0)):
    e = bpy.data.objects.new(name, None); e.empty_display_size = .1
    link(e); e.parent = parent; e.location = loc; e.rotation_euler = rot; return e

def bm_shape(kind, seg=16):
    bm = bmesh.new()
    if kind == 'cube': bmesh.ops.create_cube(bm, size=1)
    elif kind == 'sphere': bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(8, seg//2), radius=.5)
    elif kind == 'cyl': bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=.5, radius2=.5, depth=1)
    elif kind == 'cone': bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=.5, radius2=0.001, depth=1)
    elif kind in ('torus', 'halftorus'):
        # build a torus by revolving a circle
        R, r, U, V = .5, .1, seg*2, 10
        verts = []
        for i in range(U):
            a = i/U*2*math.pi; row=[]
            for j in range(V):
                b = j/V*2*math.pi
                row.append(bm.verts.new(((R + r*math.cos(b))*math.cos(a), (R + r*math.cos(b))*math.sin(a), r*math.sin(b))))
            verts.append(row)
        for i in range(U):
            if kind == 'halftorus' and (i >= U//2): continue
            for j in range(V):
                bm.faces.new((verts[i][j], verts[(i+1)%U][j], verts[(i+1)%U][(j+1)%V], verts[i][(j+1)%V]))
        if kind == 'halftorus':
            for v in [v for v in bm.verts if not v.link_faces]: bm.verts.remove(v)
    return bm

def part(name, kind, size, loc=(0,0,0), rot=(0,0,0), parent=None, m=None, bevel=0.0, sub=0, seg=16, taper=None, fn=None, smooth=True):
    bm = bm_shape(kind, seg)
    if taper:  # taper (tx, ty) scale at +z end relative to -z end
        for v in bm.verts:
            t = v.co.z + .5
            v.co.x *= 1 + (taper[0]-1)*t; v.co.y *= 1 + (taper[1]-1)*t
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if fn:
        for v in bm.verts: v.co = Vector(fn(v.co))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); link(o)
    o.parent = parent; o.location = loc; o.rotation_euler = rot
    if m: me.materials.append(m)
    if bevel > 0:
        bv = o.modifiers.new('bev', 'BEVEL'); bv.width = bevel; bv.segments = 2; bv.limit_method = 'ANGLE'
    if sub > 0:
        s = o.modifiers.new('sub', 'SUBSURF'); s.levels = sub; s.render_levels = sub
    return o

def mirror(fnc):
    for s, side in ((1, 'L'), (-1, 'R')): fnc(s, side)

# ---------------- materials ----------------
STEEL = mat('Steel', (.42, .42, .44), 1, .38)
DARK = mat('DarkSteel', (.11, .11, .12), 1, .5)
GOLD = mat('Gold', (.83, .6, .26), 1, .3)
CLOTH = mat('Cloth', (.22, .2, .17), 0, .95)
CLOTHR = mat('ClothRed', (.33, .07, .06), 0, .9)
LEATHER = mat('Leather', (.16, .1, .06), 0, .75)
BLADE = mat('Blade', (.75, .76, .78), 1, .2)
GLOW = mat('Glow', (1, .75, .3), 0, .5, emit=(1, .62, .2))
STONE = mat('Stone', (.45, .42, .38), 0, .9)
STONEDK = mat('StoneDark', (.3, .29, .27), 0, .92)
MOSS = mat('Moss', (.2, .25, .12), 0, 1)
BARK = mat('Bark', (.13, .1, .08), 0, .95)
LEAF = mat('Leaf', (.95, .7, .25), 0, .8, emit=(.5, .3, .05))
BONE = mat('Bone', (.7, .66, .58), 0, .7)

# ======================================================================
# KNIGHT (player) ~1.8m
# ======================================================================
def build_knight():
    root = empty('Knight')
    hips = empty('K_hips', (0, 0, .98), root)
    spine = empty('K_spine', (0, 0, .12), hips)
    chest = empty('K_chest', (0, 0, .2), spine)
    neck = empty('K_neck', (0, 0, .3), chest)
    head = empty('K_head', (0, 0, .07), neck)
    # torso
    part('K_cuirass', 'sphere', (.42, .28, .46), (0, .01, .08), parent=chest, m=STEEL, seg=24, fn=lambda c: (c.x, c.y*(1.25 if c.y < 0 else 1)*(1-.25*max(0,c.z)), c.z))
    part('K_plackart', 'sphere', (.34, .24, .22), (0, -.04, -.13), parent=spine, m=STEEL, seg=20)
    part('K_gorget', 'cyl', (.24, .22, .09), (0, 0, .26), parent=chest, m=DARK, bevel=.01, sub=1, taper=(.8, .8))
    for i in range(3):
        part(f'K_fauld{i}', 'cyl', (.4-.0*i, .3, .06), (0, 0, -.02-i*.055), parent=hips, m=STEEL if i%2==0 else DARK, sub=1, taper=(1.08, 1.08), seg=20)
    part('K_belt', 'cyl', (.38, .27, .05), (0, 0, .06), parent=hips, m=LEATHER, seg=20)
    part('K_buckle', 'cube', (.07, .02, .05), (0, -.14, .06), parent=hips, m=GOLD, bevel=.006)
    # tabard front/back
    part('K_tabardF', 'cube', (.24, .015, .5), (0, -.16, -.27), (-.08, 0, 0), parent=hips, m=CLOTHR, sub=1, taper=(1.3, 1))
    part('K_tabardB', 'cube', (.28, .015, .55), (0, .15, -.29), (.08, 0, 0), parent=hips, m=CLOTHR, sub=1, taper=(1.3, 1))
    # helm
    part('K_helm', 'cyl', (.25, .27, .3), (0, 0, .12), parent=head, m=STEEL, seg=24, sub=2, bevel=.03, taper=(.85, .85))
    part('K_visor', 'cyl', (.262, .282, .16), (0, -.004, .12), parent=head, m=DARK, seg=24, sub=1, fn=lambda c: (c.x, c.y, c.z) if c.y < 0 else (c.x*.97, c.y*.97, c.z))
    part('K_slit', 'cube', (.17, .04, .018), (0, -.135, .15), parent=head, m=mat('Void', (0, 0, 0), 0, 1), bevel=.004)
    part('K_crest', 'cube', (.025, .26, .12), (0, .02, .3), parent=head, m=GOLD, bevel=.01, sub=1)
    # hood/cape
    part('K_hood', 'sphere', (.36, .36, .26), (0, .07, .03), parent=head, m=CLOTH, seg=20, fn=lambda c: (c.x, max(c.y, -.03), c.z if c.y > -.03 else c.z*.6))
    cape = empty('K_capeRoot', (0, .17, .22), chest)
    bm = bmesh.new()
    W, H, cols, rows = .62, 1.25, 10, 16
    vs = [[bm.verts.new(((i/cols-.5)*W*(1+.35*j/rows), .03*math.sin(i/cols*math.pi)*2 + .015*j, -j/rows*H)) for i in range(cols+1)] for j in range(rows+1)]
    for j in range(rows):
        for i in range(cols):
            if j == rows-1 and i % 3 == 1: continue  # tatter
            bm.faces.new((vs[j][i], vs[j][i+1], vs[j+1][i+1], vs[j+1][i]))
    me = bpy.data.meshes.new('K_cape'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('K_cape', me); link(o); o.parent = cape; me.materials.append(CLOTH)
    o.modifiers.new('sol', 'SOLIDIFY').thickness = .012
    # arms
    def arm(s, side):
        sh = empty(f'K_shoulder{side}', (s*.25, 0, .16), chest)
        part(f'K_pauld{side}', 'sphere', (.24, .24, .2), (s*.04, 0, .02), parent=sh, m=STEEL, seg=20, fn=lambda c: (c.x, c.y, max(c.z, -.03)))
        part(f'K_pauld2{side}', 'sphere', (.25, .25, .14), (s*.05, 0, -.05), parent=sh, m=DARK, seg=20, fn=lambda c: (c.x, c.y, max(c.z, -.02)))
        part(f'K_pauldTrim{side}', 'torus', (.24, .24, .2), (s*.04, 0, -.02), parent=sh, m=GOLD, seg=12)
        part(f'K_upper{side}', 'cyl', (.13, .13, .28), (0, 0, -.16), parent=sh, m=DARK, sub=1, taper=(1.1, 1.1))
        el = empty(f'K_elbow{side}', (0, 0, -.31), sh)
        part(f'K_couter{side}', 'sphere', (.12, .12, .12), (0, .01, 0), parent=el, m=STEEL, seg=14)
        part(f'K_vamb{side}', 'cyl', (.12, .12, .26), (0, 0, -.14), parent=el, m=STEEL, sub=1, taper=(1.25, 1.25), seg=14)
        hd = empty(f'K_hand{side}', (0, 0, -.29), el)
        part(f'K_gaunt{side}', 'cube', (.08, .1, .11), (0, 0, -.04), parent=hd, m=DARK, bevel=.015, sub=1)
        return hd
    hR = arm(-1, 'R'); hL = arm(1, 'L')
    # sword (right hand) along -Y forward? sword points along local +Y after grip
    sw = empty('K_sword', (0, 0, -.06), hR, rot=(math.radians(90), 0, 0))
    part('K_grip', 'cyl', (.035, .035, .18), (0, 0, 0), parent=sw, m=LEATHER, seg=10)
    part('K_pommel', 'sphere', (.06, .06, .06), (0, 0, -.11), parent=sw, m=GOLD, seg=12)
    part('K_guard', 'cube', (.26, .04, .035), (0, 0, .1), parent=sw, m=GOLD, bevel=.008, sub=1, taper=(1, 1))
    part('K_blade', 'cube', (.06, .012, .95), (0, 0, .6), parent=sw, m=BLADE, bevel=.003,
         fn=lambda c: (c.x*(1-max(0, c.z-.38)*2.2), c.y*(1 - abs(c.x)/.04*.6), c.z))
    part('K_fuller', 'cube', (.012, .014, .6), (0, 0, .48), parent=sw, m=DARK)
    # shield (left hand) round parrying buckler
    shd = empty('K_shield', (.06, 0, -.05), hL, rot=(0, math.radians(90), 0))
    part('K_buckler', 'sphere', (.46, .46, .1), (0, 0, 0), parent=shd, m=STEEL, seg=28, fn=lambda c: (c.x, c.y, max(c.z, -.01)))
    part('K_bucklerRim', 'torus', (.46, .46, .3), (0, 0, 0), parent=shd, m=GOLD, seg=20)
    part('K_boss', 'sphere', (.12, .12, .1), (0, 0, .04), parent=shd, m=GOLD, seg=14)
    # legs
    def leg(s, side):
        th = empty(f'K_thigh{side}', (s*.11, 0, -.06), hips)
        part(f'K_cuisse{side}', 'cyl', (.19, .2, .42), (0, 0, -.22), parent=th, m=STEEL, sub=1, taper=(.75, .78), seg=14)
        kn = empty(f'K_knee{side}', (0, 0, -.44), th)
        part(f'K_poleyn{side}', 'sphere', (.13, .14, .12), (0, -.04, 0), parent=kn, m=GOLD, seg=14)
        part(f'K_greave{side}', 'cyl', (.15, .16, .4), (0, 0, -.21), parent=kn, m=STEEL, sub=1, taper=(.8, .8), seg=14)
        ft = empty(f'K_foot{side}', (0, 0, -.45), kn)
        part(f'K_sabaton{side}', 'cube', (.12, .27, .09), (0, -.06, -.01), parent=ft, m=DARK, bevel=.02, sub=1, taper=(.8, .7))
    leg(1, 'L'); leg(-1, 'R')
    return root

# ======================================================================
# BOSS ~4.6m: original "Ashen Regent" demigod knight
# ======================================================================
def build_boss():
    root = empty('Boss')
    S = 2.4  # boss is built as a scaled knight-like rig with its own parts
    hips = empty('B_hips', (0, 0, 2.3), root)
    spine = empty('B_spine', (0, 0, .3), hips)
    chest = empty('B_chest', (0, 0, .5), spine)
    neck = empty('B_neck', (0, 0, .68), chest)
    head = empty('B_head', (0, 0, .14), neck)
    # chest: layered plates
    part('B_breast', 'sphere', (1.15, .76, 1.2), (0, .02, .18), parent=chest, m=DARK, seg=32,
         fn=lambda c: (c.x*(1+.15*max(0,c.z)), c.y*(1.3 if c.y < 0 else .95), c.z))
    for i in range(4):  # gold filigree ribs on the breastplate
        z = .5 - i*.2
        part(f'B_rib{i}', 'torus', (1.06-.02*i, .82, .5), (0, -.02, z-.12), (math.radians(4), 0, 0), parent=chest, m=GOLD, seg=20,
             fn=lambda c: (c.x, c.y*(1.25 if c.y < 0 else .9), c.z))
    part('B_sternum', 'cube', (.12, .1, 1.0), (0, -.52, .12), parent=chest, m=GOLD, bevel=.03, sub=1, taper=(.4, 1))
    part('B_abdomen', 'cyl', (.8, .6, .55), (0, 0, -.15), parent=spine, m=mat('Chain', (.25, .25, .26), 1, .6), sub=1, seg=24, taper=(1.15, 1.15))
    for i in range(3):
        part(f'B_lame{i}', 'cyl', (.9+.06*i, .7+.05*i, .14), (0, 0, .12-i*.15), parent=spine, m=DARK if i%2 else STEEL, sub=1, seg=24, taper=(.95, .95))
    # skirt of long tassets
    for i in range(14):
        a = i/14*2*math.pi
        if abs(math.sin(a)) > .9 and math.cos(a) < .3: pass
        L = 1.35 + .25*random.random()
        part(f'B_tasset{i}', 'cube', (.32, .05, L), (math.sin(a)*.6, -math.cos(a)*.48, -L/2+.05), (math.cos(a)*-.18, math.sin(a)*.18, -a), parent=hips,
             m=DARK, bevel=.02, sub=1, taper=(1.3, 1))
        part(f'B_tasEdge{i}', 'cube', (.34, .06, .07), (math.sin(a)*(.6+.18*L*.5), -math.cos(a)*(.48+.18*L*.5), -L+.12), (math.cos(a)*-.18, math.sin(a)*.18, -a), parent=hips, m=GOLD, bevel=.01)
        part(f'B_tassetTrim{i}', 'cube', (.34, .06, .05), (math.sin(a)*(.6+.24*.18*L*4), -math.cos(a)*(.48+.18*L), -L+.1), (math.cos(a)*-.18, math.sin(a)*.18, -a), parent=hips, m=GOLD, bevel=.01) if False else None
    part('B_belt', 'cyl', (1.0, .78, .16), (0, 0, .08), parent=hips, m=LEATHER, seg=28)
    part('B_beltSigil', 'sphere', (.32, .1, .32), (0, -.4, .08), parent=hips, m=GOLD, seg=20)
    part('B_beltGem', 'sphere', (.12, .06, .12), (0, -.45, .08), parent=hips, m=GLOW, seg=12)
    # robe under-skirt (long cloth to the ground)
    part('B_robe', 'cyl', (1.0, .9, 2.2), (0, .05, -1.1), parent=hips, m=CLOTHR, seg=32, sub=1, taper=(.7, .7),
         fn=lambda c: (c.x*(1+.08*math.sin(math.atan2(c.y, c.x)*7)), c.y*(1+.08*math.sin(math.atan2(c.y, c.x)*7)), c.z))
    # head: tall helm with a slanted visor, crown of thorns and a halo
    part('B_helm', 'sphere', (.5, .56, .66), (0, 0, .2), parent=head, m=DARK, seg=28, fn=lambda c: (c.x, c.y*(1.15 if c.y < 0 else 1), c.z))
    part('B_faceplate', 'sphere', (.44, .3, .5), (0, -.17, .18), parent=head, m=GOLD, seg=28,
         fn=lambda c: (c.x*(1-.5*max(0, -c.z)), min(c.y, .03), c.z))
    part('B_eyeslit', 'cube', (.36, .05, .035), (0, -.33, .26), (0, 0, 0), parent=head, m=GLOW, bevel=.008)
    part('B_gorget', 'cyl', (.95, .85, .55), (0, 0, -.32), parent=head, m=STEEL, sub=1, seg=24, taper=(1.3, 1.3))
    crown = empty('B_crown', (0, 0, .5), head)
    part('B_crownBand', 'torus', (.6, .6, .6), (0, 0, 0), parent=crown, m=GOLD, seg=20)
    for i in range(11):
        a = i/11*2*math.pi; h = .35 + .25*(1-abs(math.sin(a/2)))
        part(f'B_spike{i}', 'cone', (.08, .08, h), (math.sin(a)*.3, math.cos(a)*.3, h/2), (math.cos(a)*-.35, math.sin(a)*.35, 0), parent=crown, m=GOLD, seg=8)
    halo = empty('B_halo', (0, .5, .45), head)
    part('B_haloRing', 'torus', (1.7, 1.7, .5), (0, 0, 0), (math.radians(90), 0, 0), parent=halo, m=GLOW, seg=32)
    for i in range(18):
        a = i/18*2*math.pi
        part(f'B_haloThorn{i}', 'cone', (.07, .07, .45 + .25*(i % 2)), (math.sin(a)*1.02, 0, math.cos(a)*1.02), (0, a, 0), parent=halo, m=GLOW, seg=6,
             fn=lambda c: (c.x, c.y, c.z + .22))
    # mantle / cloak
    part('B_mantle', 'sphere', (1.9, 1.3, .9), (0, .12, .5), parent=chest, m=mat('Fur', (.17, .15, .13), 0, 1), seg=28,
         fn=lambda c: (c.x*(1+.06*math.sin(c.x*40)), c.y, max(c.z, -.05)*(1+.1*math.sin(c.x*30+c.y*20))))
    capeRoot = empty('B_capeRoot', (0, .55, .55), chest)
    bm = bmesh.new(); W, H, cols, rows = 2.2, 3.9, 14, 22
    vs = [[bm.verts.new(((i/cols-.5)*W*(1+.6*j/rows), .25*math.sin(i/cols*math.pi) + .06*j + .04*math.sin(i*1.7+j), -j/rows*H)) for i in range(cols+1)] for j in range(rows+1)]
    for j in range(rows):
        for i in range(cols):
            if j >= rows-3 and (i*7+j*3) % 5 == 0: continue
            if j == rows-1 and i % 2: continue
            bm.faces.new((vs[j][i], vs[j][i+1], vs[j+1][i+1], vs[j+1][i]))
    me = bpy.data.meshes.new('B_cape'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('B_cape', me); link(o); o.parent = capeRoot; me.materials.append(CLOTHR)
    o.modifiers.new('sol', 'SOLIDIFY').thickness = .02
    def arm(s, side):
        sh = empty(f'B_shoulder{side}', (s*.95, 0, .42), chest)
        for i, (sc, z, mm) in enumerate(((1.0, .1, DARK), (.95, -.08, STEEL), (.9, -.24, DARK))):
            part(f'B_pauld{i}{side}', 'sphere', (.95*sc, .85*sc, .7*sc), (s*.12, 0, z), (0, s*math.radians(12+8*i), 0), parent=sh, m=mm, seg=24,
                 fn=lambda c: (c.x, c.y, max(c.z, -.06)))
        part(f'B_pauldTrim{side}', 'torus', (.95, .85, .4), (s*.12, 0, .07), (0, s*math.radians(12), 0), parent=sh, m=GOLD, seg=20)
        for k in range(3):
            part(f'B_pauldSpike{k}{side}', 'cone', (.09, .09, .5), (s*(.2+.15*k), -.15+.15*k, .42), (0, s*math.radians(25), 0), parent=sh, m=GOLD, seg=8)
        part(f'B_upper{side}', 'cyl', (.5, .5, .8), (0, 0, -.45), parent=sh, m=mat('Chain', (.25, .25, .26), 1, .6), sub=1, taper=(1.1, 1.1))
        part(f'B_rere{side}', 'cyl', (.56, .56, .5), (0, 0, -.55), parent=sh, m=STEEL, sub=1, taper=(1.15, 1.15), seg=20)
        el = empty(f'B_elbow{side}', (0, 0, -.9), sh)
        part(f'B_couter{side}', 'sphere', (.56, .56, .5), (0, .04, 0), parent=el, m=DARK, seg=18)
        part(f'B_couterSpike{side}', 'cone', (.12, .12, .4), (0, .28, 0), (math.radians(-90), 0, 0), parent=el, m=GOLD, seg=8)
        part(f'B_vamb{side}', 'cyl', (.44, .44, .8), (0, 0, -.42), parent=el, m=STEEL, sub=1, taper=(1.35, 1.35), seg=20)
        part(f'B_vambTrim{side}', 'torus', (.46, .46, .45), (0, 0, -.8), parent=el, m=GOLD, seg=14)
        hd = empty(f'B_hand{side}', (0, 0, -.88), el)
        part(f'B_gaunt{side}', 'cube', (.38, .42, .4), (0, 0, -.12), parent=hd, m=DARK, bevel=.05, sub=1)
        for f in range(4):
            part(f'B_finger{f}{side}', 'cube', (.06, .08, .22), (-.11+f*.075, -.06, -.33), parent=hd, m=DARK, bevel=.02, sub=1)
        return hd
    hR = arm(-1, 'R'); arm(1, 'L')
    # greatsword: held in right hand, blade along local +Z of the sword node
    sw = empty('B_sword', (0, 0, -.14), hR, rot=(math.radians(90), 0, 0))
    part('B_grip', 'cyl', (.12, .12, .9), (0, 0, -.1), parent=sw, m=LEATHER, seg=12, fn=lambda c: (c.x*(1+.12*math.sin(c.z*60)), c.y*(1+.12*math.sin(c.z*60)), c.z))
    part('B_pommel', 'sphere', (.26, .26, .3), (0, 0, -.62), parent=sw, m=GOLD, seg=16)
    part('B_pommelGem', 'sphere', (.12, .14, .12), (0, 0, -.62), parent=sw, m=GLOW, seg=10, fn=lambda c: (c.x, c.y*1.6, c.z))
    part('B_guard', 'cube', (1.3, .16, .16), (0, 0, .4), parent=sw, m=GOLD, bevel=.03, sub=2,
         fn=lambda c: (c.x, c.y, c.z + .9*c.x*c.x))
    part('B_guardCore', 'sphere', (.36, .24, .4), (0, 0, .42), parent=sw, m=GOLD, seg=16)
    part('B_ricasso', 'cube', (.3, .1, .5), (0, 0, .72), parent=sw, m=DARK, bevel=.02)
    part('B_blade', 'cube', (.36, .07, 3.6), (0, 0, 2.75), parent=sw, m=BLADE, bevel=.006,
         fn=lambda c: (c.x*(1-max(0, c.z-1.2)*1.4), c.y*(1-abs(c.x)/.18*.65), c.z + (.06*math.sin(c.z*2) if abs(c.x)>.17 else 0)))
    part('B_rune', 'cube', (.06, .08, 2.6), (0, 0, 2.3), parent=sw, m=GLOW,
         fn=lambda c: (c.x*(1+.6*math.sin(c.z*12)), c.y, c.z))
    # legs
    def leg(s, side):
        th = empty(f'B_thigh{side}', (s*.38, 0, -.1), hips)
        part(f'B_cuisse{side}', 'cyl', (.48, .5, 1.0), (0, -.04, -.5), parent=th, m=STEEL, sub=1, taper=(.8, .8), seg=20)
        kn = empty(f'B_knee{side}', (0, 0, -1.05), th)
        part(f'B_poleyn{side}', 'sphere', (.42, .42, .4), (0, -.1, 0), parent=kn, m=GOLD, seg=18)
        part(f'B_greave{side}', 'cyl', (.38, .42, 1.0), (0, 0, -.5), parent=kn, m=DARK, sub=1, taper=(.8, .75), seg=20)
        ft = empty(f'B_foot{side}', (0, 0, -1.08), kn)
        part(f'B_sabaton{side}', 'cube', (.38, .8, .26), (0, -.22, -.04), parent=ft, m=DARK, bevel=.06, sub=1, taper=(.8, .6))
    leg(1, 'L'); leg(-1, 'R')
    return root

# ======================================================================
# ARENA: a sunken ruined amphitheatre courtyard (radius 24)
# ======================================================================
def build_arena():
    root = empty('Arena')
    pieces = {}  # material -> list of objects
    def add(o): pieces.setdefault(o.data.materials[0].name, []).append(o); return o
    # flagstone floor: concentric rings of individual slabs
    r = 2.0
    add(part('A_centre', 'cyl', (4.2, 4.2, .3), (0, 0, -.15), parent=root, m=STONE, seg=48, bevel=.05))
    add(part('A_sigil', 'torus', (3.2, 3.2, .15), (0, 0, .02), parent=root, m=GOLD, seg=40))
    while r < 25:
        n = int(2*math.pi*r/1.3)
        for i in range(n):
            if random.random() < .07: continue
            a0 = i/n*2*math.pi; a1 = (i+1)/n*2*math.pi - .02
            rr = r + 2.1
            bm = bmesh.new()
            pts = [(r, a0), (rr, a0), (rr, a1), (r, a1)]
            top = [bm.verts.new((p*math.cos(a), p*math.sin(a), .0)) for p, a in pts]
            bot = [bm.verts.new((p*math.cos(a), p*math.sin(a), -.3)) for p, a in pts]
            bm.faces.new(top); bm.faces.new(bot[::-1])
            for k in range(4): bm.faces.new((top[k], bot[k], bot[(k+1)%4], top[(k+1)%4]))
            me = bpy.data.meshes.new('slab'); bm.to_mesh(me); bm.free(); me.materials.append(STONE if random.random() > .25 else STONEDK)
            o = bpy.data.objects.new('slab', me); link(o); o.parent = root
            o.location = (0, 0, random.uniform(-.06, .04)); o.rotation_euler = (random.uniform(-.015, .015), random.uniform(-.015, .015), random.uniform(-.01, .01))
            bv = o.modifiers.new('b', 'BEVEL'); bv.width = .06; bv.segments = 1
            add(o)
        r += 2.15
    # surrounding tiers (amphitheatre steps)
    for k in range(5):
        rin = 24.6 + k*1.7
        bm = bmesh.new(); N = 96; top = []; bot = []
        for i in range(N):
            a = i/N*2*math.pi
            ci, si = math.cos(a), math.sin(a)
            top.append((bm.verts.new((ci*rin, si*rin, (k+1)*.75)), bm.verts.new((ci*33.5, si*33.5, (k+1)*.75))))
            bot.append((bm.verts.new((ci*rin, si*rin, -.3)), bm.verts.new((ci*33.5, si*33.5, -.3))))
        for i in range(N):
            j = (i+1) % N
            bm.faces.new((top[i][0], top[j][0], top[j][1], top[i][1]))
            bm.faces.new((bot[i][0], top[i][0], top[j][0], bot[j][0]))
        me = bpy.data.meshes.new(f'A_tier{k}'); bm.to_mesh(me); bm.free(); me.materials.append(STONEDK if k % 2 else STONE)
        o = bpy.data.objects.new(f'A_tier{k}', me); link(o); o.parent = root
        bv = o.modifiers.new('b', 'BEVEL'); bv.width = .05; bv.segments = 1
        add(o)
    # ring of broken columns at radius 21
    for i in range(16):
        a = i/16*2*math.pi
        h = random.choice([9, 9, 7, 4.5, 2.5])
        x, y = math.cos(a)*21, math.sin(a)*21
        add(part(f'A_base{i}', 'cube', (2.2, 2.2, .7), (x, y, .35), (0, 0, a), parent=root, m=STONE, bevel=.08))
        add(part(f'A_col{i}', 'cyl', (1.5, 1.5, h), (x, y, .7+h/2), parent=root, m=STONE, seg=20, bevel=.02,
                 fn=lambda c, h=h: (c.x*(1+.06*math.cos(math.atan2(c.y, c.x)*10)) * (1 - .05*(c.z/h+.5)),
                                    c.y*(1+.06*math.cos(math.atan2(c.y, c.x)*10)) * (1 - .05*(c.z/h+.5)),
                                    c.z + (random.uniform(-.25, .25) if c.z > h/2-.01 and h < 9 else 0))))
        if h >= 9:
            add(part(f'A_cap{i}', 'cube', (2.0, 2.0, .6), (x, y, .7+h+.3), (0, 0, a), parent=root, m=STONE, bevel=.1, taper=(1.25, 1.25)))
        if random.random() < .5:  # fallen drum
            add(part(f'A_drum{i}', 'cyl', (1.4, 1.4, 1.6), (math.cos(a+.12)*18.5, math.sin(a+.12)*18.5, .55), (math.radians(90), 0, a+random.random()), parent=root, m=STONEDK, seg=18, bevel=.03))
    # arches over the tall column pairs
    for i in range(0, 16, 4):
        a = (i+.5)/16*2*math.pi
        x, y = math.cos(a)*21, math.sin(a)*21
        add(part(f'A_arch{i}', 'halftorus', (8.4, 8.4, 9), (x, y, 9.9), (math.radians(90), 0, a+math.pi/2), parent=root, m=STONE, seg=24))
    # outer wall with crenellations, broken in places
    for i in range(48):
        a = i/48*2*math.pi
        if i % 11 in (3, 4): continue
        h = 11 + random.uniform(-1, 1) - (4 if i % 7 == 0 else 0)
        add(part(f'A_wall{i}', 'cube', (4.3, 2.0, h), (math.cos(a)*34.5, math.sin(a)*34.5, h/2), (0, 0, a), parent=root, m=STONEDK, bevel=.1))
        if i % 2 == 0:
            add(part(f'A_cren{i}', 'cube', (1.6, 2.2, 1.4), (math.cos(a)*34.5, math.sin(a)*34.5, h+.7), (0, 0, a), parent=root, m=STONEDK, bevel=.08))
    # buttress towers
    for i in range(6):
        a = (i+.25)/6*2*math.pi
        add(part(f'A_tower{i}', 'cyl', (6, 6, 20), (math.cos(a)*36, math.sin(a)*36, 10), parent=root, m=STONE, seg=16, bevel=.06))
        add(part(f'A_spire{i}', 'cone', (7, 7, 9), (math.cos(a)*36, math.sin(a)*36, 24.5), parent=root, m=STONEDK, seg=16))
    # rubble
    for i in range(140):
        a = random.random()*2*math.pi; d = random.uniform(15, 25)
        s = random.uniform(.2, .9)
        add(part(f'A_rub{i}', 'cube', (s*random.uniform(.7, 1.6), s, s*random.uniform(.5, 1)), (math.cos(a)*d, math.sin(a)*d, s*.25),
                 (random.random(), random.random(), random.random()), parent=root, m=STONEDK if i % 3 else STONE, bevel=.05*s))
    # great dead tree with golden leaves at the far side (behind the boss start)
    tree = empty('A_tree', (0, 27, 3.5), root)
    def branch(p, d, L, rad, depth, name):
        if depth == 0 or L < .6: return
        end = p + d*L
        mid = (p + end)/2
        rot = d.to_track_quat('Z', 'Y').to_euler()
        add(part(name, 'cyl', (rad*2, rad*2, L*1.05), tuple(mid), tuple(rot), parent=tree, m=BARK, seg=10, taper=(.62, .62),
                 fn=lambda c: (c.x*(1+.12*math.sin(c.z*9)), c.y*(1+.12*math.cos(c.z*7)), c.z)))
        if depth <= 2:
            for k in range(6):
                s = random.uniform(.9, 1.6)
                add(part(f'{name}_leaf{k}', 'sphere', (s*1.3, s*1.3, s*.8), tuple(end + Vector((random.uniform(-1.6, 1.6), random.uniform(-1.6, 1.6), random.uniform(-.6, .7)))),
                         (random.random(), random.random(), random.random()), parent=tree, m=LEAF, seg=7,
                         fn=lambda c: (c.x*(1+.45*math.sin(c.z*19+c.y*7)), c.y*(1+.45*math.cos(c.x*17)), c.z*(1+.4*math.sin(c.x*23)))))
        for k in range(2 if depth > 3 else 3):
            nd = (d + Vector((random.uniform(-.8, .8), random.uniform(-.8, .8), random.uniform(.1, .6)))).normalized()
            branch(end, nd, L*.72, rad*.62, depth-1, f'{name}{k}')
    add(part('A_trunk', 'cyl', (2.6, 2.6, 7), (0, 0, 0), parent=tree, m=BARK, seg=14, taper=(.55, .55),
             fn=lambda c: (c.x*(1+.18*math.sin(c.z*5+math.atan2(c.y, c.x)*3)), c.y*(1+.18*math.cos(c.z*4)), c.z)))
    branch(Vector((0, 0, 3.4)), Vector((0, 0, 1)), 5, .9, 5, 'A_br')
    for k in range(7):  # roots
        a = k/7*2*math.pi
        add(part(f'A_root{k}', 'cone', (1.2, 1.2, 5), (math.cos(a)*1.8, math.sin(a)*1.8, -2.6), (math.cos(a)*1.25, math.sin(a)*-1.25, 0)[::-1] if False else (math.sin(a)*1.2, -math.cos(a)*1.2, 0), parent=tree, m=BARK, seg=8))
    # join per material to keep draw calls low
    bpy.context.view_layer.update()
    for mname, objs in pieces.items():
        # apply modifiers by converting via depsgraph
        dg = bpy.context.evaluated_depsgraph_get()
        bm = bmesh.new()
        for o in objs:
            ev = o.evaluated_get(dg)
            me = bpy.data.meshes.new_from_object(ev)
            me.transform(o.matrix_world)
            bm.from_mesh(me); bpy.data.meshes.remove(me)
        me = bpy.data.meshes.new('Arena_'+mname); bm.to_mesh(me); bm.free()
        me.materials.append(MATS[mname])
        o = bpy.data.objects.new('Arena_'+mname, me); link(o); o.parent = root
        for ob in objs: bpy.data.objects.remove(ob)
        # box-project UVs in world space (scaled) for tiling textures
        uv = me.uv_layers.new(name='UVMap')
        for poly in me.polygons:
            n = poly.normal
            ax = max(range(3), key=lambda k: abs(n[k]))
            for li in poly.loop_indices:
                co = me.vertices[me.loops[li].vertex_index].co
                if ax == 2: u, v = co.x, co.y
                elif ax == 0: u, v = co.y, co.z
                else: u, v = co.x, co.z
                uv.data[li].uv = (u/4, v/4)
        for p in me.polygons: p.use_smooth = False
    return root

k = build_knight(); b = build_boss(); a = build_arena()
b.location = (0, 12, 0)
# UVs for character meshes (smart-ish: cube projection via world-space box mapping like above)
for o in list(SC.objects):
    if o.type == 'MESH' and not o.name.startswith('Arena_') and not o.data.uv_layers:
        me = o.data; uv = me.uv_layers.new(name='UVMap')
        for poly in me.polygons:
            n = poly.normal; ax = max(range(3), key=lambda k: abs(n[k]))
            for li in poly.loop_indices:
                co = me.vertices[me.loops[li].vertex_index].co
                uv.data[li].uv = ((co.x, co.y) if ax == 2 else (co.y, co.z) if ax == 0 else (co.x, co.z))
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath(OUT), export_format='GLB', export_apply=True, export_yup=True,
                          export_materials='EXPORT', export_animations=False, export_draco_mesh_compression_enable=False, export_draco_mesh_compression_level=7, export_draco_position_quantization=14, export_draco_normal_quantization=10, export_draco_texcoord_quantization=12)
tris = sum(len(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh().loop_triangles) if False else 0 for o in [])
print('EXPORTED', OUT, os.path.getsize(OUT))
