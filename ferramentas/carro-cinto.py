# Gera as duas imagens do carro da NAND (dist/circuitos/img/cinto-*.webp). Não faz parte do site.
# Uso: pip install bpy pillow; python carro-cinto.py <1 com cinto | 0 sem cinto> 1440 72 saida.png
# Também grava saida.png.json com as posições (em 640x340) do cinto e dos rostos. Depois, converta para webp.
import bpy, sys, math, random
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
from mathutils.bvhtree import BVHTree
preso = sys.argv[1]=='1'; W=int(sys.argv[2]); S=int(sys.argv[3]); out=sys.argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
def hexc(h,a=1):
    h=h.lstrip('#'); f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(a,)
def mat(cor,r=.6,m=0,emit=0,sss=0,bump=0,bs=300,coat=0):
    M=bpy.data.materials.new('m'); M.use_nodes=True; n=M.node_tree; b=n.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=hexc(cor); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    if emit: b.inputs['Emission Color'].default_value=hexc(cor); b.inputs['Emission Strength'].default_value=emit
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.03,.012,.008); b.inputs['Subsurface Scale'].default_value=.5
    if coat: b.inputs['Coat Weight'].default_value=coat
    if bump:
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bs; t.inputs['Detail'].default_value=3
        c=n.nodes.new('ShaderNodeTexCoord'); n.links.new(c.outputs['Object'],t.inputs['Vector'])
        u=n.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.002
        n.links.new(t.outputs['Fac'],u.inputs['Height']); n.links.new(u.outputs['Normal'],b.inputs['Normal'])
    return M
def poe(o,M=None,sm=True):
    if M: o.data.materials.clear(); o.data.materials.append(M)
    if sm and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    return o
def bola(p,e,M,rot=(0,0,0),seg=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=p,rotation=rot); o=bpy.context.object; o.scale=e if hasattr(e,'__len__') else (e,)*3; return poe(o,M)
def caixa(p,e,M,r=.02,rot=(0,0,0),seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=e; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=r; b.segments=seg; b.limit_method='NONE'
    n=o.modifiers.new('n','WEIGHTED_NORMAL'); return poe(o,M)
def almofada(p,e,M,rot=(0,0,0),lev=3,macio=.35):
    # caixa subdividida: fofinha
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=e; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=min(e)*macio; b.segments=2; s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=lev; return poe(o,M)
def tubo(pts,r,M,raios=None,ciclo=False):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.resolution_u=20; c.use_fill_caps=True
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u=ciclo
    for i,(b,p) in enumerate(zip(s.bezier_points,pts)): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'; b.radius=raios[i] if raios else 1
    o=bpy.data.objects.new('t',c); col.objects.link(o); c.materials.append(M); return o
def malha(o):
    dg=bpy.context.evaluated_depsgraph_get(); m=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); n=bpy.data.objects.new('mm',m); n.matrix_world=o.matrix_world.copy(); col.objects.link(n); bpy.data.objects.remove(o); return n
def une(objs,M,vox=.008,suav=8,fat=.5):
    objs=[malha(o) for o in objs]; bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.join(); o=bpy.context.object; bpy.ops.object.transform_apply()
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; r.use_smooth_shade=True
    s=o.modifiers.new('s','SMOOTH'); s.iterations=suav; s.factor=fat
    o=malha(o); return poe(o,M)

# ---------- materiais ----------
banco=mat('#7d8da3',.8,bump=.35,bs=260); bancoC=mat('#b9c3cf',.85,bump=.35,bs=260); costura=mat('#f2a33a',.7)
forro=mat('#e9e4da',.95,bump=.2,bs=400); painel=mat('#a9b4c1',.7,bump=.15,bs=300); escuro=mat('#20262f',.45); borracha=mat('#14181e',.8); metal=mat('#d5dbe2',.25,1)
fita=mat('#1d2530',.75,bump=.6,bs=700); plast=mat('#2a313c',.4)

# ---------- carro ----------
for x in (-.38,.38):
    almofada((x,.17,.27),(.60,.17,.62),banco,(-.14,0,0),4,.42)
    almofada((x,.09,.27),(.34,.07,.52),bancoC,(-.14,0,0),4,.45)
    for l in (-1,1): almofada((x+l*.235,.085,.24),(.11,.13,.5),banco,(-.14,l*.0,0),3,.45)
    almofada((x,.235,.655),(.27,.11,.17),banco,(-.1,0,0),4,.42)
    for l in (-1,1): tubo([(x+l*.06,.22,.5),(x+l*.06,.235,.62)],.007,metal)
    almofada((x,-.14,-.07),(.66,.56,.17),banco,(.05,0,0),4,.4); almofada((x,-.16,.005),(.36,.46,.06),bancoC,(.05,0,0),4,.45)
almofada((0,.2,.2),(.16,.12,.5),bancoC,(-.14,0,0),3,.4)
almofada((0,-.12,-.09),(.2,.5,.14),bancoC,(.05,0,0),3,.4)
caixa((0,.47,.42),(2.2,.42,.05),painel,.02)      # prateleira de trás
# moldura do vidro de trás
Y=.72
def quadro(pts,r,M): return tubo([(x,y,z) for x,y,z in pts],r,M,ciclo=False)
v=[(-.74,Y,.46),(-.63,Y+.12,.93),(.63,Y+.12,.93),(.74,Y,.46)]
bpy.ops.mesh.primitive_plane_add(size=1); bpy.data.objects.remove(bpy.context.object)
def placa(vs,fs,M,esp=0):
    m=bpy.data.meshes.new('p'); m.from_pydata(vs,[],fs); o=bpy.data.objects.new('p',m); col.objects.link(o); m.materials.append(M)
    if esp: s=o.modifiers.new('s','SOLIDIFY'); s.thickness=esp; b=o.modifiers.new('b','BEVEL'); b.width=.015; b.segments=3
    return o
ext=[(-1.5,Y-.01,.3),(-1.5,Y+.16,1.4),(1.5,Y+.16,1.4),(1.5,Y-.01,.3)]
placa(v+ext,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],forro,.05)
tubo([(-.735,Y-.02,.47),(-.70,Y+.02,.66),(-.655,Y+.085,.86),(-.58,Y+.10,.925),(0,Y+.105,.94),(.58,Y+.10,.925),(.655,Y+.085,.86),(.70,Y+.02,.66),(.735,Y-.02,.47)],.016,borracha)
# linhas do desembaçador
fino=mat('#6f7f92',.5)
for k in range(0):
    z=.56+k*.075; t=(z-.46)/.47; tubo([(-.72+.1*t,Y+.12*t+.01,z),(.72-.1*t,Y+.12*t+.01,z)],.0006,fino)
placa([(-1.6,Y+.2,1.02),(1.6,Y+.2,1.02),(1.6,-1.2,1.1),(-1.6,-1.2,1.1)],[(0,1,2,3)],forro)  # teto
# laterais: painel da porta, janela e coluna
for l in (-1,1):
    x=l*.90
    almofada((x,-.1,.1),(.1,1.5,.62),painel,(0,0,0),3,.3); almofada((l*.83,-.12,.24),(.09,.6,.07),banco,(0,0,0),3,.4)
    tubo([(x,-1.2,.42),(x,.45,.43)],.022,borracha)
    tubo([(l*.93,.62,.36),(l*.90,.50,.62),(l*.84,.40,.96),(l*.82,.36,1.06)],.075,forro)
    tubo([(l*.86,-1.2,1.02),(l*.84,.42,1.0)],.05,forro)
# console do teto: a luz do aviso é desenhada por cima, no site
almofada((0,-.42,.785),(.27,.13,.25),plast,(.12,0,0),4,.35)

# ---------- paisagem ----------
verde=mat('#79c267',.95); verde2=mat('#5dab57',.95); asf=mat('#7d8794',.9); tronco=mat('#8d6243',.9); faixa=mat('#f4f1e4',.8)
placa([(-60,2,-1.0),(60,2,-1.0),(60,90,-1.0),(-60,90,-1.0)],[(0,1,2,3)],verde)

cal=mat('#d9d3c4',.9)
def estrada(l,h,M,z,liso=True):
    vs=[];fs=[]
    for i in range(61):
        y=2+i*1.0; cx=.9*math.sin(max(0,y-8)/13)*max(0,(y-8)/12); vs+=[(cx-l,y,z),(cx+l,y,z)]
        if i and (liso or i%4<2): k=2*i; fs.append((k-2,k-1,k+1,k))
    placa(vs,fs,M)
estrada(3.1,0,cal,-.995); estrada(2.5,0,asf,-.99); estrada(.07,0,faixa,-.98,False)
for x,y,r_ in ((-17,72,9),(3,84,10),(20,76,9),(-36,74,11),(38,78,12)): bola((x,y,-1-r_*.62),(r_*1.8,r_,r_),verde2 if x%2 else mat('#8fcf86',.95))
random.seed(4)
folha=[mat(c,.95) for c in ('#4f9e4a','#6bb957','#3f8a48')]
for x,y,h in ((-3.6,11,2.3),(4.0,12,2.5),(-5.2,17,2.6),(-6.5,24,3),(6.6,20,2.8),(-6.2,46,2.8),(8.2,50,3),(8.4,34,3.2),(-9,40,3.2),(-12,30,3.2),(12,28,3.2)):
    tubo([(x,y,-1),(x,y,h*.4)],.12,tronco)
    for _ in range(7): bola((x+random.uniform(-.6,.6),y+random.uniform(-.5,.5),h*.42+random.uniform(-.3,.75)),random.uniform(.5,.85),random.choice(folha),seg=24)
par=[mat(c,.9) for c in ('#f3cf8f','#f3efe6','#ef9f86','#a9d3e6')]; tel=mat('#c25a40',.85); jan=mat('#7fb4dc',.2); por=mat('#8a5a3c',.8)
for i,(x,y) in enumerate(((-3.6,42),(5.6,46),(-8.6,36),(10.4,38))):
    caixa((x,y,.15),(3.0,2.4,2.3),par[i],.04)
    placa([(x-1.75,y-1.45,1.25),(x+1.75,y-1.45,1.25),(x+1.75,y+1.45,1.25),(x-1.75,y+1.45,1.25),(x-1.75,y,2.35),(x+1.75,y,2.35)],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4),(0,3,2,1)],tel)
    for d in (-.9,.9): caixa((x+d,y-1.22,.45),(.62,.06,.62),mat('#ffffff',.5),.01); caixa((x+d,y-1.25,.45),(.5,.06,.5),jan,.01)
    caixa((x,y-1.22,-.35),(.55,.06,1.25),por,.01)
nuvem=mat('#ffffff',1,emit=.7)
for x,y,z in ((-13,80,14),(6.5,80,17),(24,80,14),(-30,80,17)):
    for d,q in ((-2.6,1.2),(0,2),(2.4,1.4),(1,1.7)): bola((x+d,y,z+q*.3),(q*1.3,q,q*.7),nuvem,seg=24)

# ---------- crianças ----------
def crianca(cx,L,pele,camisa,manga,calca,cabelo,tipo,estampa):
    """L=+1: a janela fica do lado -x (Ana); L=-1: do lado +x (Caio)"""
    P=lambda x,y,z:(cx+x,y,z)
    mp=mat(pele,.5,sss=.25); mc=mat(camisa,.85,bump=.25,bs=500); mm=mat(manga,.85,bump=.25,bs=500); mj=mat(calca,.85,bump=.3,bs=600); mh=mat(cabelo,.55,bump=0)
    # corpo: camiseta larga, sem forma marcada
    tronco=une([almofada(P(0,-.02,.20),(.285,.2,.42),mc,(-.05,0,0),4,.48),bola(P(0,-.01,.33),(.128,.085,.085),mc),bola(P(-.095,-.01,.355),(.062,.062,.058),mc),bola(P(.095,-.01,.355),(.062,.062,.058),mc),tubo([P(0,0,.36),P(0,0,.42)],.05,mc)],mc,.006,14)
    mangas=[]
    for s in (-1,1):
        mangas.append(une([tubo([P(s*.115,-.01,.355),P(s*.165,-.03,.28),P(s*.178,-.055,.225)],.05,mm,[1.05,1.02,1.08])],mm,.006,4))
        une([tubo([P(s*.17,-.045,.25),P(s*.182,-.10,.16),P(s*.155,-.215,.105)],.033,mp,[1.05,1,.85]),bola(P(s*.148,-.245,.098),(.038,.045,.03),mp),bola(P(s*.128,-.25,.105),(.014,.026,.014),mp,(0,0,s*.6)),*[bola(P(s*(.13+.014*k),-.283,.090),(.0095,.024,.011),mp) for k in range(4)]],mp,.004,5)
        une([tubo([P(s*.075,.0,.03),P(s*.09,-.2,.05),P(s*.098,-.37,.035)],.072,mj,[1.1,1.03,.95]),tubo([P(s*.098,-.36,.03),P(s*.1,-.41,-.1),P(s*.1,-.4,-.3)],.062,mj)],mj,.007,6)
    # gola e estampa
    bpy.ops.mesh.primitive_torus_add(major_radius=.054,minor_radius=.0095,major_segments=48,location=P(0,-.006,.408),rotation=(.22,0,0)); poe(bpy.context.object,mm)
    tubo([P(0,.0,.38),P(0,-.005,.48)],.04,mp)
    # cabeça
    z=.585; y=-.03
    une([bola(P(0,y,z+.012),(.128,.122,.128),mp),bola(P(0,y-.012,z-.045),(.112,.105,.088),mp),bola(P(-.055,y-.05,z-.045),(.052,.05,.046),mp),bola(P(.055,y-.05,z-.045),(.052,.05,.046),mp)],mp,.005,14)
    for s in (-1,1):
        une([bola(P(s*.127,y+.012,z-.012),(.017,.028,.034),mp)],mp,.003,2)
    bola(P(0,y-.131,z-.028),(.0165,.014,.0125),mp)
    preto=mat('#1c1512',.12,coat=1); branco=mat('#ffffff',.25,coat=.6); iris=mat('#5a3a22' if tipo=='longo' else '#3b6b8f',.2,coat=1)
    for s in (-1,1):
        rot=(0,0,s*.36); c=Vector(P(s*.048,y-.108,z+.008)); n=Vector((s*.35,-.94,0)).normalized()
        bola(c,(.0265,.0125,.031),branco,rot); bola(c+n*.0058,(.0205,.0088,.0240),iris,rot); bola(c+n*.0088,(.0145,.0068,.0175),preto,rot); bola(c+n*.0155+Vector((-.0055,0,.0075)),.0036,mat('#ffffff',.3,emit=2))
        up=.012 if not preso else 0
        tubo([P(s*.024,y-.121,z+.058+up*1.5),P(s*.05,y-.115,z+.064+up*1.2),P(s*.078,y-.098,z+.052+up*.6)],.0052,mh,[.6,1,.5])
        ch=mat('#f08a7c',.6); 
        for q in ch.node_tree.nodes:
            if q.type=='BSDF_PRINCIPLED': q.inputs['Alpha'].default_value=.28
        bola(P(s*.079,y-.0905,z-.038),(.02,.008,.014),ch,(0,0,s*.6))
    esc=mat('#6b1f22',.5); 
    if preso:  # sorriso
        tubo([P(-.036,y-.1135,z-.056),P(-.02,y-.1205,z-.0695),P(0,y-.1225,z-.0745),P(.02,y-.1205,z-.0695),P(.036,y-.1135,z-.056)],.0046,esc,[.75,1,1.1,1,.75])
    else: bola(P(0,y-.119,z-.071),(.0125,.008,.0145),esc)
    # cabelo
    if tipo=='longo':
        g=[bola(P(0,y+.02,z+.04),(.142,.132,.122),mh),bola(P(0,y+.045,z-.03),(.138,.105,.13),mh)]
        for s in (-1,1):
            g+=[tubo([P(s*.125,y+.005,z+.05),P(s*.142,y+.0,z-.04),P(s*.135,y-.005,z-.13),P(s*.118,y-.01,z-.185)],.034,mh,[1,1.05,1,.45]),tubo([P(s*.012,y-.075,z+.142),P(s*.065,y-.102,z+.108),P(s*.115,y-.07,z+.05),P(s*.134,y-.03,z-.02)],.026,mh,[1,1,.9,.6])]
        une(g,mh,.0055,5)
        tiara=mat('#ffc93c',.35,coat=.6); tubo([P(-.146,y+.015,z+.02),P(-.115,y-.005,z+.115),P(0,y-.012,z+.168),P(.115,y-.005,z+.115),P(.146,y+.015,z+.02)],.0085,tiara)
    else:
        g=[bola(P(0,y+.022,z+.048),(.138,.128,.112),mh),bola(P(0,y+.05,z-.01),(.134,.095,.1),mh)]
        for i in range(6): 
            a=-.095+i*.036; g.append(tubo([P(a*.75+.02,y+.0,z+.15),P(a+.004,y-.092,z+.135-abs(a)*.28),P(a-.022,y-.118+abs(a)*.32,z+.088-abs(a)*.22)],.025,mh,[1,1,.35]))
        for s in (-1,1): g.append(tubo([P(s*.128,y-.01,z+.05),P(s*.133,y-.012,z+.0)],.014,mh,[1,.5]))
        g+=[tubo([P(.01,y+.03,z+.15),P(.03,y+.0,z+.178),P(.055,y-.01,z+.182)],.018,mh,[1,.8,.2]),tubo([P(-.02,y+.03,z+.15),P(-.01,y+.02,z+.18),P(.012,y+.01,z+.192)],.016,mh,[1,.8,.2])]
        une(g,mh,.0055,4)
    # ---------- cinto ----------
    o=-L  # lado da janela
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); arvs=[BVHTree.FromObject(q,dg) for q in [tronco]+mangas]
    ancora=P(o*.285,.02,.475); fecho=P(-o*.185,-.10,.075)
    almofada(ancora,(.05,.05,.07),plast,(0,0,0),3,.3)
    def frente(q):
        hs=[h[0].y for h in (a.ray_cast(Vector((q.x+dx,-1,q.z+dz)),Vector((0,1,0))) for a in arvs for dx,dz in ((0,0),(.016,.014),(-.016,-.014),(.016,-.014),(-.016,.014))) if h[0] is not None]
        return min(hs) if hs else None
    def fitaPor(pts,larg=.043):
        # fita chata: cada ponto tem posição e normal
        vs=[];fs=[]
        for i,(p,n) in enumerate(pts):
            t=(pts[min(i+1,len(pts)-1)][0]-pts[max(i-1,0)][0]).normalized(); b=t.cross(n).normalized(); vs+=[p-b*larg/2,p+b*larg/2]
            if i: k=2*i; fs.append((k-2,k-1,k+1,k))
        m=bpy.data.meshes.new('f'); m.from_pydata(vs,[],fs); f=bpy.data.objects.new('f',m); col.objects.link(f); m.materials.append(fita); poe(f)
        s=f.modifiers.new('s','SOLIDIFY'); s.thickness=.004; s.offset=0; return f
    def sobre(a,b,n=44,arco=0,folga=.008):
        a,b=Vector(a),Vector(b); r=[]
        for i in range(n+1):
            q=a.lerp(b,i/n); q.z-=arco*math.sin(math.pi*i/n); h=frente(q); yy=q.y
            if h is not None: yy=min(yy,h-folga)
            r.append(Vector((q.x,yy,q.z)))
        for _ in range(26):  # a fita fica esticada: alisa sem entrar no corpo
            n2=[r[0]]+[Vector((c.x,min(c.y,(p.y+d.y)/2),c.z)) if False else Vector((c.x,(p.y+c.y+d.y)/3,c.z)) for p,c,d in zip(r,r[1:],r[2:])]+[r[-1]]
            for j,q in enumerate(n2):
                h=frente(q)
                if h is not None: q.y=min(q.y,h-folga)
            r=n2
        res=[]
        for i,q in enumerate(r):
            d=(r[min(i+2,n)]-r[max(i-2,0)]).normalized(); nn=(Vector((0,-1,.25))-d*Vector((0,-1,.25)).dot(d)).normalized(); res.append((q,nn))
        return res
    caixa(P(-o*.195,-.10,.045),(.036,.026,.09),plast,.007,(.15,0,0)); caixa(P(-o*.195,-.116,.072),(.022,.006,.016),mat('#e23b3b',.4),.002,(.15,0,0))
    pontos={}
    if preso:
        d=sobre(ancora,fecho); fitaPor(d); l=sobre(P(o*.2,-.03,.06),fecho,arco=.012,folga=.02); fitaPor(l,.04)
        caixa(P(-o*.188,-.108,.092),(.05,.007,.03),metal,.003,(.15,0,0))
        pontos['diag']=[d[i][0] for i in range(0,45,4)]; pontos['colo']=[l[i][0] for i in range(0,45,4)]
    else:
        a=Vector(ancora); n=Vector((0,-1,0)); base=Vector(P(o*.275,-.045,.02))
        pts=[(a.lerp(base,i/20)+Vector((o*.004*math.sin(i/20*math.pi),-.03*math.sin(i/20*math.pi)-.012,0)),n) for i in range(21)]; fitaPor(pts)
        q=pts[11][0]; caixa((q.x,q.y-.006,q.z),(.066,.014,.044),mat('#4a5666',.4),.007); caixa((q.x,q.y-.010,q.z-.042),(.038,.006,.052),metal,.003); pontos['solto']=[p[0] for p in pts]
    pontos.update(fecho=[Vector(P(-o*.195,-.115,.07))],cabeca=[Vector(P(0,-.15,.585))],colo0=[Vector(P(0,-.3,.02))])
    return pontos
R={'Ana':crianca(-.38,1,'#f3c19c','#ffd166','#ef8354','#3f5b94','#4a2a1a','longo',0),'Caio':crianca(.38,-1,'#a86f4a','#4cb5ae','#f4f1ea','#4b5563','#1f1512','curto',1)}

# ---------- luz, câmera ----------
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']
tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); cr=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs['Z'],cr.inputs[0]); nt.links.new(cr.outputs[0],bg.inputs[0])
cr.color_ramp.elements[0].color=hexc('#bfe4fb'); cr.color_ramp.elements[1].color=hexc('#2f93e6'); cr.color_ramp.elements[1].position=.30; bg.inputs[1].default_value=1.15
bg2=nt.nodes.new('ShaderNodeBackground'); bg2.inputs[0].default_value=hexc('#fff6ea'); bg2.inputs[1].default_value=1.25
lp=nt.nodes.new('ShaderNodeLightPath'); mx=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); nt.links.new(bg2.outputs[0],mx.inputs[1]); nt.links.new(bg.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],nt.nodes['World Output'].inputs[0])
def area(p,alvo,tam,forca,cor):
    d=bpy.data.lights.new('a','AREA'); d.size=tam; d.energy=forca; d.color=hexc(cor)[:3]; o=bpy.data.objects.new('a',d); o.location=p; o.rotation_euler=(Vector(alvo)-Vector(p)).to_track_quat('-Z','Y').to_euler(); col.objects.link(o)
area((-.9,-2.0,1.0),(0,0,.4),1.3,20,'#fff3df'); area((1.4,-1.7,.7),(0,0,.4),1.2,8,'#e6f1ff')
s=bpy.data.lights.new('s','SUN'); s.energy=2.6; s.angle=.03; s.color=hexc('#fff0d2')[:3]; so=bpy.data.objects.new('s',s); so.rotation_euler=(math.radians(50),math.radians(-18),math.radians(-20)); col.objects.link(so)
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); col.objects.link(cam); cam.location=(0,-2.05,.60); cam.rotation_euler=(Vector((0,0,.45))-cam.location).to_track_quat('-Z','Y').to_euler(); cd.angle=math.radians(46); sc.camera=cam
cd.dof.use_dof=True; cd.dof.focus_distance=1.95; cd.dof.aperture_fstop=6; cd.lens
sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=S; c.use_denoising=True; c.max_bounces=6; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.sample_clamp_indirect=4
sc.render.resolution_x=W; sc.render.resolution_y=round(W*340/640); sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=-.15
sc.render.image_settings.file_format='PNG'; sc.render.filepath=out; sc.render.threads_mode='AUTO'
bpy.context.view_layer.update()
import json
pr=lambda p:[round(v,1) for v in (lambda q:(q.x*640,(1-q.y)*340))(world_to_camera_view(sc,cam,Vector(p)))]
R['luz']={'console':[Vector((0,-.49,.745))]}
json.dump({k:{a:[pr(p) for p in b] for a,b in v.items()} for k,v in R.items()},open(out+'.json','w'))
bpy.ops.render.render(write_still=True)
