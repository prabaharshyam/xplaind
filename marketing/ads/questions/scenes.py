import glob,bpy,sys,math,random,json,os
from mathutils import Vector
KIND=sys.argv[1];shot={'chair':'s3','clock':'s4b','book':'s5','morning':'s8b','keys':'s1'}[KIND]; frames=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 and sys.argv[2]!='all' else None
SC=float(sys.argv[3]) if len(sys.argv)>3 else .667; SPP=int(sys.argv[4]) if len(sys.argv)>4 else 32; OUT=sys.argv[5] if len(sys.argv)>5 else 'fr'
SHOTS=json.load(open('shots.json')); a,b=SHOTS[shot]; N=round((b-a)*24)
MORN=shot in('s8a','s8b','s9')
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection
def mat(n,col,rough=.5,metal=0,emit=None,es=0,bump=0,bs=200,coat=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; p=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if coat:p.inputs['Coat Weight'].default_value=coat
    if emit:p.inputs['Emission Color'].default_value=(*emit,1);p.inputs['Emission Strength'].default_value=es
    if bump:
        tc=t.nodes.new('ShaderNodeTexCoord');nz=t.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=bs;nz.inputs['Detail'].default_value=6;bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.001
        t.links.new(tc.outputs['Object'],nz.inputs['Vector']);t.links.new(nz.outputs['Fac'] if 'Fac' in nz.outputs else nz.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs['Normal'],p.inputs['Normal'])
    return m
def wood():
    m=mat('wood',(.2,.1,.045),.42);t=m.node_tree;p=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED')
    tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.2,22,22);nz=t.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.2;nz.inputs['Detail'].default_value=9;nz.inputs['Distortion'].default_value=.6
    r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.72;r.color_ramp.elements[0].color=(.075,.034,.016,1);r.color_ramp.elements[1].color=(.23,.145,.085,1)
    t.links.new(tc.outputs['Object'],mp.inputs['Vector']);t.links.new(mp.outputs['Vector'],nz.inputs['Vector']);t.links.new(nz.outputs[0],r.inputs['Fac']);t.links.new(r.outputs['Color'],p.inputs['Base Color'])
    bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.12;bp.inputs['Distance'].default_value=.001;t.links.new(nz.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs['Normal'],p.inputs['Normal']);return m
def box(sz,loc,m,bev=.003,seg=3,rot=(0,0,0),par=None,taper=1):
    x,y,z=[v/2 for v in sz];me=bpy.data.meshes.new('b');k=taper
    v=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x*k,-y*k,z),(x*k,-y*k,z),(x*k,y*k,z),(-x*k,y*k,z)]
    me.from_pydata(v,[],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);me.materials.append(m);o=bpy.data.objects.new('b',me);C.objects.link(o);o.location=loc;o.rotation_euler=rot
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=seg;q.limit_method='NONE'
        for f in me.polygons:f.use_smooth=True
    if par:o.parent=par
    return o
def lathe(pts,m,loc,par=None,n=48,rot=(0,0,0)):
    V=[];F=[]
    for i in range(n):
        c,s=math.cos(2*math.pi*i/n),math.sin(2*math.pi*i/n);V+=[(r*c,r*s,z) for r,z in pts]
    k=len(pts)
    for i in range(n):
        for j in range(k-1):F.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    me=bpy.data.meshes.new('l');me.from_pydata(V,[],F);me.materials.append(m);[setattr(f,'use_smooth',True) for f in me.polygons];me.update();o=bpy.data.objects.new('l',me);C.objects.link(o);o.location=loc;o.rotation_euler=rot
    if par:o.parent=par
    return o
def rod(p,q,r,m,par=None):
    p,q=Vector(p),Vector(q);d=q-p;o=lathe([(0,0),(r,0),(r,d.length),(0,d.length)],m,p,par,20);o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');return o
def empty(loc=(0,0,0)):
    o=bpy.data.objects.new('e',None);C.objects.link(o);o.location=loc;return o
def light(kind,loc,col,e,size=.1,tgt=None,spot=60):
    l=bpy.data.lights.new('l',kind);l.energy=e;l.color=col
    if kind=='AREA':l.size=size
    elif kind=='SUN':l.angle=.02
    else:l.shadow_soft_size=size
    if kind=='SPOT':l.spot_size=math.radians(spot);l.spot_blend=.7
    o=bpy.data.objects.new('l',l);C.objects.link(o);o.location=loc
    if tgt:o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
blk=mat('blk',(.018,.02,.022),.45,bump=.25,bs=900);cap=mat('cap',(.035,.04,.043),.5,bump=.3,bs=1400);capa=mat('capa',(.07,.34,.31),.45,bump=.25,bs=1400);alu=mat('alu',(.45,.46,.46),.32,1);mesh=mat('mesh',(.02,.03,.033),.85,bump=.9,bs=420);cloth=mat('cloth',(.025,.075,.08),.9,bump=.9,bs=600)
wall=mat('wall',(.42,.41,.37),.9,bump=.15,bs=90);floor=mat('floor',(.09,.085,.08),.7);cer=mat('cer',(.72,.68,.6),.28,coat=.4);teal=mat('teal',(.02,.13,.14),.5);paper=mat('paper',(.82,.79,.71),.85);white=mat('white',(.8,.8,.78),.5);tea=mat('tea',(.16,.05,.015),.15)
# room
D=.74
box((1.7,.78,.035),(0,.03,D-.0175),wood(),.004);[box((.05,.05,.7),(x,y,.35),blk,.004) for x in(-.78,.78) for y in(-.28,.34)]
box((8,8,.02),(0,0,-.01),floor,0)
WY=.95; wx0,wx1,wz0,wz1=-1.25,-.38,.98,2.05
for sz,lo in(((4-1.25,.1,3),(-(1.25+4)/2,WY,1.5)),((4+wx1*-1,.1,3),((4+wx1)/2,WY,1.5)),((wx1-wx0,.1,wz0),((wx0+wx1)/2,WY,wz0/2)),((wx1-wx0,.1,3-wz1),((wx0+wx1)/2,WY,(3+wz1)/2))):box(sz,lo,wall,0)
[box((wx1-wx0+.04,.05,.03),((wx0+wx1)/2,WY-.05,z),white,.003) for z in(wz0,wz1)];[box((.03,.05,wz1-wz0),(x,WY-.05,(wz0+wz1)/2),white,.003) for x in(wx0,wx1)]
for i in range(26):box((wx1-wx0-.04,.036,.002),((wx0+wx1)/2,WY-.06,wz0+.03+i*.04),white,0,rot=(math.radians(20 if MORN else -38),0,0))
box((6,6,.05),(0,-1.5,3),wall,0)
if MORN:
    box((4,.02,3),(-.8,3.2,1.6),mat('sky',(1,1,1),1,emit=(1,.86,.68),es=5),0).visible_shadow=False
else:
    box((4,.02,3),(-.8,3.2,1.6),mat('sky',(0,0,0),1,emit=(.012,.03,.045),es=1),0);random.seed(4)
    for i in range(60):lathe([(0,0),(random.uniform(.015,.035),0)],mat('w',(0,0,0),1,emit=random.choice([(1,.55,.2),(1,.75,.45),(.4,.8,.8)]),es=random.uniform(3,12)),(random.uniform(-2.6,1),3.1,random.uniform(.4,2.4)),n=12,rot=(math.pi/2,0,0))
# monitor
M=empty((0,.27,D));box((.66,.022,.385),(0,0,.345),blk,.006,par=M);box((.05,.03,.2),(0,.03,.11),alu,.006,par=M);box((.24,.18,.012),(0,.03,.006),alu,.006,par=M)
sm=bpy.data.materials.new('scr');sm.use_nodes=True;t=sm.node_tree;t.nodes.clear();ou=t.nodes.new('ShaderNodeOutputMaterial');em=t.nodes.new('ShaderNodeEmission');im=t.nodes.new('ShaderNodeTexImage');em.inputs['Strength'].default_value={'s6':.62}.get(shot,1.7 if not MORN else 1.5);t.links.new(im.outputs['Color'],em.inputs['Color']);t.links.new(em.outputs[0],ou.inputs[0])
me=bpy.data.meshes.new('s');me.from_pydata([(-.32,-.0125,.162),(.32,-.0125,.162),(.32,-.0125,.522),(-.32,-.0125,.522)],[],[(0,1,2,3)]);uv=me.uv_layers.new();[setattr(uv.data[i],'uv',u) for i,u in enumerate([(0,0),(1,0),(1,1),(0,1)])];me.materials.append(sm);o=bpy.data.objects.new('s',me);C.objects.link(o);o.parent=M
# keyboard
K=empty((0,-.13,D));K.rotation_euler=(math.radians(4),0,0);box((.335,.13,.018),(0,0,.011),blk,.005,par=K)
U=.0205;rows=[[1]*13+[2],[1.5]+[1]*12+[1.5],[1.75]+[1]*11+[2.25],[2.25]+[1]*10+[2.75],[1.25,1.25,1.25,6.25,1.25,1.25,1.25,1.25]];keys=[];enter=None
for r,row in enumerate(rows):
    x=-7.5*U
    for i,w in enumerate(row):
        isE=r==2 and i==len(row)-1
        k=box((w*U-.0025,U-.0025,.0105),(x+w*U/2,(2-r)*U,.0262),capa if isE else cap,.0022,4,par=K,taper=.84);x+=w*U
        if isE:enter=k
        else:keys.append(k)
KZ=.0262
# lamp
L=(.66,.16,D);lathe([(0,0),(.085,0),(.085,.014),(.08,.018),(0,.018)],blk,L);j=(.74,.2,D+.3);h=(.52,.02,D+.42);rod(Vector(L)+Vector((0,0,.015)),j,.007,alu);rod(j,h,.007,alu)
dr=(Vector((.05,-.13,D))-Vector(h)).normalized();lh=lathe([(.02,-.02),(.028,0),(.075,.085),(.073,.085),(.026,.002)],teal,h);lh.rotation_euler=dr.to_track_quat('Z','Y').to_euler()
bulb=lathe([(0,.03),(.022,.035),(.022,.05),(0,.058)],mat('bulb',(1,1,1),1,emit=(1,.62,.3),es=0 if MORN else 60),h);bulb.rotation_euler=lh.rotation_euler
# mug
mg=(-.3,-.12,D);lathe([(0,.002),(.036,.002),(.04,.008),(.041,.09),(.0385,.092),(.036,.09),(.036,.01),(0,.01)],cer,mg);lathe([(0,.076),(.036,.076)],tea,mg)
import bmesh
cu=bpy.data.curves.new('h','CURVE');cu.dimensions='3D';cu.bevel_depth=.0055;sp=cu.splines.new('BEZIER');sp.bezier_points.add(2)
for p,c in zip(sp.bezier_points,[(-.04,0,.074),(-.07,0,.05),(-.04,0,.022)]):p.co=c;p.handle_left_type=p.handle_right_type='AUTO'
cu.materials.append(cer);o=bpy.data.objects.new('h',cu);C.objects.link(o);o.location=mg
# notebook
B=empty((-.02 if shot=='s5' else -.52,-.13 if shot=='s5' else -.02,D));B.rotation_euler=(0,0,math.radians(-6))
nb=shot=='s5'
if nb:K.location=(0,.13,D);M.location=(0,.6,D)
box((.155,.215,.014),(.08,0,.008),paper,.001,par=B);box((.16,.22,.002),(.08,0,.001),teal,.001,par=B)
pm=bpy.data.materials.new('pg');pm.use_nodes=True;t=pm.node_tree;p=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED');p.inputs['Roughness'].default_value=.9;ti=t.nodes.new('ShaderNodeTexImage')
if os.path.exists('notes.png'):ti.image=bpy.data.images.load(os.path.abspath('notes.png'));t.links.new(ti.outputs['Color'],p.inputs['Base Color'])
def page(par,x0,x1,z,flip=False):
    me=bpy.data.meshes.new('p');me.from_pydata([(x0,-.106,z),(x1,-.106,z),(x1,.106,z),(x0,.106,z)],[],[(0,1,2,3)]);uv=me.uv_layers.new();[setattr(uv.data[i],'uv',u) for i,u in enumerate([(0,0),(1,0),(1,1),(0,1)])];me.materials.append(pm);o=bpy.data.objects.new('p',me);C.objects.link(o);o.parent=par
page(B,.003,.156,.0155);cv=empty((0,0,.016));cv.parent=B;box((.16,.22,.0025),(-.08,0,-.004),teal,.001,par=cv);box((.153,.212,.004),(-.078,0,-.0005),paper,.001,par=cv);page(cv,-.156,-.003,.0018)
if not nb:cv.rotation_euler=(0,math.pi,0)
# chair (faces +y)
CH=empty((0,-.62,0));box((.5,.48,.075),(0,0,.47),cloth,.034,5,par=CH);
bk=[];me=bpy.data.meshes.new('bk');nx,nz=17,21
for iz in range(nz):
    for ix in range(nx):
        u=ix/(nx-1)*2-1;w=iz/(nz-1);hw=.225*(1-.16*w)*(1-.10*max(0,(w-.86)/.14)**2);bk.append((u*hw,-.25-.05*math.sin(w*math.pi*.9+.4)+.05*u*u-.06*w,.56+w*.52-.02*u**4*(w>.9)))
me.from_pydata(bk,[],[(iz*nx+ix,iz*nx+ix+1,(iz+1)*nx+ix+1,(iz+1)*nx+ix) for iz in range(nz-1) for ix in range(nx-1)]);me.materials.append(mesh);[setattr(f,'use_smooth',True) for f in me.polygons];o=bpy.data.objects.new('bk',me);C.objects.link(o);o.parent=CH;q=o.modifiers.new('s','SOLIDIFY');q.thickness=.022;q.offset=0;q=o.modifiers.new('b','BEVEL');q.width=.009;q.segments=3
rod((0,-.2,.44),(0,-.34,.5),.016,blk,CH);rod((0,-.34,.5),(0,-.365,.8),.016,blk,CH);rod((0,0,.1),(0,0,.44),.025,alu,CH)
for s in(-1,1):rod((s*.24,-.05,.47),(s*.285,-.05,.66),.014,blk,CH);box((.07,.26,.028),(s*.285,-.02,.67),blk,.012,4,par=CH)
for i in range(5):
    g=math.radians(72*i+18);e=(math.cos(g)*.31,math.sin(g)*.31,.075);rod((0,0,.115),e,.019,blk,CH);lathe([(0,-.012),(.028,-.012),(.03,0),(.028,.012),(0,.012)],blk,(e[0],e[1],.03),CH,20,(math.pi/2,0,g))
# badge on chair back
rib=mat('rib',(.05,.33,.3),.7)
cu=bpy.data.curves.new('r','CURVE');cu.dimensions='3D';cu.extrude=.006;cu.bevel_depth=.0006;sp=cu.splines.new('BEZIER');sp.bezier_points.add(4)
for p,c in zip(sp.bezier_points,[(.13,-.395,.8),(.10,-.385,1.0),(.115,-.33,1.083),(.135,-.385,1.0),(.134,-.396,.8)]):p.co=c;p.handle_left_type=p.handle_right_type='AUTO'
cu.materials.append(rib);o=bpy.data.objects.new('r',cu);C.objects.link(o);o.parent=CH
box((.06,.003,.088),(.132,-.4,.755),white,.002,par=CH);box((.022,.0034,.026),(.132,-.4005,.772),teal,.001,par=CH);[box((.04,.0034,.004),(.132,-.4005,z),blk,.0005,par=CH) for z in(.745,.735)]
# clock
CK=empty((0,WY-.052,1.55)) if shot.startswith('s4') else empty((.62,WY-.052,1.62));CK.rotation_euler=(math.pi/2,0,0)
lathe([(0,.0),(.15,0),(.155,.01),(.155,.03),(.148,.032),(.146,.014),(0,.014)],blk,(0,0,0),CK,96);lathe([(0,.0145),(.146,.0145)],white,(0,0,0),CK,96)
for i in range(60):
    g=2*math.pi*i/60;big=i%5==0;box((.006 if big else .002,.018 if big else .008,.001),(math.sin(g)*.13,math.cos(g)*.13,.0155),blk,0,rot=(0,0,-g),par=CK)
hh=empty();mh=empty();hh.parent=mh.parent=CK;box((.009,.085,.002),(0,.032,.018),blk,.0008,par=hh);box((.006,.125,.002),(0,.05,.021),teal,.0008,par=mh);lathe([(0,.026),(.008,.026),(.008,.016)],teal,(0,0,0),CK)
def clock(m):mh.rotation_euler=(0,0,-2*math.pi*(m%60)/60);hh.rotation_euler=(0,0,-2*math.pi*m/720)
clock(1427 if not MORN else 492)
# light
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND')
if MORN:
    bg.inputs[0].default_value=(1,.93,.85,1);bg.inputs[1].default_value=.32;light('SUN',(0,0,4),(1,.74,.46),16,tgt=(.82,-1.05,3.3));light('AREA',(1.6,-1.6,2.4),(.85,.93,1),34,1.6,(0,0,.8))
else:
    bg.inputs[0].default_value=(.1,.3,.36,1);bg.inputs[1].default_value=.05
    lp=Vector(h)+dr*.075;light('SPOT',lp,(1,.62,.32),17 if not shot.startswith('s4') else 0,.03,(.05,-.13,D),115);light('AREA',(-2.2,-1.7,2.2),(.3,.75,.8),16,1.2,(0,-.5,.8));light('AREA',(1.5,-1.9,1.9),(1,.66,.4),{'s2':7,'s3':15}.get(shot,3),.7,(0,-.7,.8))
    if shot=='s5':light('AREA',(.25,.1,D+.8),(1,.68,.4),5,.25,(0,-.1,D))
    if shot.startswith('s4'):light('AREA',(.7,.1,1.0+.35),{'s4a':(1,.55,.25),'s4b':(.45,.8,.95),'s4c':(1,.72,.45)}[shot],7,.3,(0,WY,1.55));light('AREA',(-1.2,-.4,2),(.3,.7,.75),4,.8,(0,WY,1.55))
# camera
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);C.objects.link(cam);S.camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=36;cd.dof.use_dof=True;cd.clip_start=.005
ease=lambda x:x*x*(3-2*x)
mix=lambda p,q,k:tuple(p[i]+(q[i]-p[i])*k for i in range(3))
CAM={ # from,to,look from,look to,lens,fstop,focus point
's1':((-.13,-.27,.835),(-.05,-.262,.832),(-.055,-.12,.765),(.025,-.115,.765),50,8,(0,-.13,.77)),
's2':((.3,-.95,1.3),(.62,-1.85,1.55),(.02,.15,.98),(.05,-.12,.86),36,5.6,(0,.1,.95)),
's3':((.95,-2.35,1.32),(.8,-2.15,1.27),(-.03,-.35,.76),(-.05,-.4,.76),37,5.6,(0,-.7,.85)),
's4a':((.1,-.35,1.5),(.1,-.33,1.5),(0,WY,1.55),(0,WY,1.55),62,8,(0,WY,1.55)),
's5':((0,-.16,1.5),(0,-.15,1.46),(0,-.01,D),(0,-.01,D),42,8,(0,-.1,D)),
's6':((.1,-1.1,1.14),(.04,-1.0,1.12),(0,.26,1.0),(0,.26,1.01),44,8,(0,.26,1.07)),
's7':((-.26,-1.06,1.14),(.03,-1.0,1.12),(0,.26,1.0),(0,.26,1.01),43,8,(0,.26,1.07)),
's8a':((.2,-.33,.86),(.185,-.315,.85),(.13,-.13,.765),(.13,-.13,.765),50,5.6,(.13,-.13,.77)),
's9':((-.13,-.27,.835),(-.03,-.26,.83),(-.055,-.12,.765),(.045,-.115,.765),50,8,(0,-.13,.77))}
CAM['s4b']=CAM['s4c']=CAM['s4a'];CAM['s8b']=CAM['s2']
p0,p1,l0,l1,lens,fs,fp=CAM[shot]
if shot not in('s1','s2','s8b'):
    if shot=='s9':p0,l0=p0,l0
    else:p0,l0=p1,l1
    p1,l1=p0,l0;cd.lens=lens;cd.dof.aperture_fstop=fs
NC={'chair':((.72,-2.3,1.28),(.02,-.4,.95),36,5.6,(0,-.85,.85),0),'clock':((.1,-.75,1.5),(.06,WY,1.70),62,8,(0,WY,1.55),0),'book':((.03,-.17,1.66),(.03,-.035,D),42,8,(0,-.1,D),0),'morning':((.62,-1.75,1.5),(.04,-.1,.93),36,5.6,(0,.1,.95),0),'keys':((-.098,-.385,.93),(-.094,-.14,.775),56,8,(-.09,-.16,.775),0)}[KIND]
p0=p1=NC[0];l0=l1=NC[1];cd.lens=NC[2];cd.dof.aperture_fstop=NC[3];fp=NC[4];cd.shift_y=NC[5]
ev=json.load(open('typing.json')) if os.path.exists('typing.json') else [];random.seed(11)
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SPP;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.07;S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=4;S.cycles.diffuse_bounces=2;S.cycles.glossy_bounces=3;S.cycles.sample_clamp_indirect=4;S.cycles.caustics_reflective=False;S.cycles.caustics_refractive=False;S.render.use_persistent_data=True
S.render.resolution_x=1080;S.render.resolution_y=1350;S.render.resolution_percentage=round(SC*100);S.view_settings.view_transform='AgX';S.view_settings.exposure=.75 if MORN else .8
try:S.view_settings.look='AgX - Medium High Contrast'
except Exception as e:print(e)
S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=96
os.makedirs(OUT,exist_ok=True)
for m in bpy.data.materials:
    if m.name.startswith('w.') or m.name=='w' or (m.name=='sky' and not MORN):m.cycles.emission_sampling='NONE'
from bpy_extras.object_utils import world_to_camera_view as wv
for f in(frames or range(N)):
    fn=f'{OUT}/{KIND}.jpg'
    if frames is None and os.path.exists(fn):continue
    k=f/max(1,N-1);T=a+f/24;e=k if shot in('s1','s9') else ease(k)
    pos=Vector(mix(p0,p1,e));look=Vector(mix(l0,l1,e));cam.location=pos;cam.rotation_euler=(look-pos).to_track_quat('-Z','Y').to_euler();cd.dof.focus_distance=(Vector(fp)-pos).length
    for q in keys+[enter]:q.location.z=KZ
    for t0,ki in ev:
        d=T-t0
        if -.045<d<.16:
            q=enter if ki<0 else keys[ki%len(keys)];amt=min(1,(d+.045)/.045) if d<0 else (1 if d<.05 else 1-(d-.05)/.11);q.location.z=KZ-.0036*max(0,amt)
    if KIND=='keys' and not globals().get('_t'):
        _t=1;bpy.context.view_layer.update();font=bpy.data.fonts.load(os.path.abspath(glob.glob('cab.*')[0]))
        tm=bpy.data.materials.new('lit');tm.use_nodes=True;n=tm.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputMaterial');em2=n.nodes.new('ShaderNodeEmission');em2.inputs[0].default_value=(.3,.95,.85,1);em2.inputs[1].default_value=5;n.links.new(em2.outputs[0],o.inputs[0])
        for ki,tx in((52,'Ctrl'),(43,'C'),(44,'V')):
            q=keys[ki];bb=[q.matrix_world@Vector(c) for c in q.bound_box];x=sum(v.x for v in bb)/8;y=sum(v.y for v in bb)/8;z=max(v.z for v in bb)
            cu=bpy.data.curves.new(tx,'FONT');cu.body=tx;cu.font=font;cu.size=.0088 if ki==52 else .0125;cu.align_x='CENTER';cu.align_y='CENTER';cu.materials.append(tm);to=bpy.data.objects.new(tx,cu);C.objects.link(to);to.location=(x,y,z+.0002);print(tx,x,y,z)
    if shot in('s6','s7'):CH.location=(0,-4,0)
    if shot=='s3':
        g=ease(min(1,max(0,(T-5.45)/1.5)));CH.rotation_euler=(0,0,-math.radians(152)*g);CH.location=(.02*g,-.62-.22*g,0)
    if shot=='s8b':CH.rotation_euler=(0,0,math.radians(-14));CH.location=(0,-.60,0)
    if shot.startswith('s4'):clock(1380)
    if shot=='s5':cv.rotation_euler=(0,math.pi*ease(min(1,max(0,(T-11.35)/.62)))**1.2,0)
    sp=f'scr/{shot}_{f:04d}.jpg'
    if not os.path.exists(sp):sp='scr/s1.jpg' if not MORN else 'scr/s9.jpg'
    if os.path.exists(sp):
        old=im.image;im.image=bpy.data.images.load(os.path.abspath(sp))
        if old:bpy.data.images.remove(old)
    if shot in('s6','s7'):
        bpy.context.view_layer.update();q=bpy.data.objects['s'];q=next(o for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==sm)
        json.dump([list(wv(S,cam,q.matrix_world@v.co))[:2] for v in q.data.vertices],open(shot+'_quad.json','w'))
    S.render.filepath=os.path.abspath(fn);bpy.ops.render.render(write_still=True)
