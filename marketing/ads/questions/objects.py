import bpy,sys,math,os,random
from mathutils import Vector,Euler
K=sys.argv[1];SC=float(sys.argv[2]);SPP=int(sys.argv[3]);OUT=sys.argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
def mat(n,c,r=.4,m=0,e=0,coat=0,tr=0,al=1):
    x=bpy.data.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=(*c,1);I['Roughness'].default_value=r;I['Metallic'].default_value=m;I['Coat Weight'].default_value=coat;I['Transmission Weight'].default_value=tr
    if e:I['Emission Color'].default_value=(*c,1);I['Emission Strength'].default_value=e
    return x
DK=mat('dk',(.012,.05,.056),.32,.1,coat=.5);TL=mat('tl',(.018,.13,.145),.35,coat=.5);GL=mat('gl',(.12,.45,.41),.35,coat=.4);LIT=mat('lit',(.16,.74,.63),.42,e=.38);PP=mat('pp',(.86,.84,.79),.55);WH=mat('wh',(.95,.95,.93),.5,e=.3);BK=mat('bk',(.004,.008,.009),.22,.4,coat=1);ST=mat('st',(.55,.6,.6),.22,1);GS=mat('gs',(.6,.95,.9),.04,tr=1);INK=mat('ink',(.01,.05,.06),.6)
def link(o,m):
    C.objects.link(o)
    if m:o.data.materials.append(m)
    return o
def box(p,s,m,r=.06,rot=(0,0,0),par=None):
    x,y,z=[v/2 for v in s];v=[(a*x,b*y,c*z) for a in(-1,1) for b in(-1,1) for c in(-1,1)];f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    me=bpy.data.meshes.new('b');me.from_pydata(v,[],f);o=link(bpy.data.objects.new('b',me),m);o.location=p;o.rotation_euler=rot;b=o.modifiers.new('b','BEVEL');b.width=min(r,min(s)*.49);b.segments=6;o.modifiers.new('n','WEIGHTED_NORMAL')
    for q in me.polygons:q.use_smooth=True
    if par:o.parent=par
    return o
def slab(p,w,h,d,rad,m,rot=(0,0,0),par=None):
    c=bpy.data.curves.new('s','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=d/2;c.bevel_depth=min(.025,d*.3);c.bevel_resolution=3;sp=c.splines.new('POLY');P=[]
    for cx,cy,a0 in((w/2-rad,h/2-rad,0),(-w/2+rad,h/2-rad,90),(-w/2+rad,-h/2+rad,180),(w/2-rad,-h/2+rad,270)):
        for i in range(13):a=math.radians(a0+90*i/12);P.append((cx+rad*math.cos(a),cy+rad*math.sin(a),0,1))
    sp.points.add(len(P)-1);sp.use_cyclic_u=True
    for q,z in zip(sp.points,P):q.co=z
    o=link(bpy.data.objects.new('s',c),m);o.location=p;o.rotation_euler=rot
    if par:o.parent=par
    return o
F=bpy.data.fonts.load(os.path.abspath('cab.ttf'))
def txt(t,p,size,m,rot=(0,0,0),par=None,al='CENTER',d=.004):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.font=F;c.size=size;c.align_x=al;c.align_y='CENTER';c.extrude=d;o=link(bpy.data.objects.new('t',c),m);o.location=p;o.rotation_euler=rot
    if par:o.parent=par
    return o
def tube(P,r,m,bez=False):
    c=bpy.data.curves.new('u','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.resolution_u=24;c.use_fill_caps=True
    sp=c.splines.new('BEZIER' if bez else 'POLY')
    if bez:
        sp.bezier_points.add(len(P)-1)
        for q,z in zip(sp.bezier_points,P):q.co=z;q.handle_left_type=q.handle_right_type='AUTO'
    else:
        sp.points.add(len(P)-1)
        for q,z in zip(sp.points,P):q.co=(*z,1)
    return link(bpy.data.objects.new('u',c),m)
def prim(op,m,**k):
    getattr(bpy.ops.mesh,op)(**k);o=bpy.context.object;o.data.materials.append(m)
    for q in o.data.polygons:q.use_smooth=True
    return o
def emp(p,rot):o=bpy.data.objects.new('e',None);C.objects.link(o);o.location=p;o.rotation_euler=rot;return o
def light(p,c,e,s,t=(0,0,.8)):
    l=bpy.data.lights.new('l','AREA');l.color=c;l.energy=e;l.size=s;o=bpy.data.objects.new('l',l);C.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
def phone(p,rot,img,s=1):
    e=emp(p,rot);e.scale=(s,s,s);slab((0,0,0),1.06,2.2,.09,.17,ST,par=e);slab((0,0,.02),1.04,2.18,.09,.16,BK,par=e)
    me=bpy.data.meshes.new('q');w,h=.485,1.05;me.from_pydata([(-w,-h,0),(w,-h,0),(w,h,0),(-w,h,0)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for l,c in zip(uv.data,[(0,0),(1,0),(1,1),(0,1)]):l.uv=c
    m=bpy.data.materials.new('sc');m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');em=t.nodes.new('ShaderNodeEmission');i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.abspath(img));em.inputs[1].default_value=1.12;t.links.new(i.outputs[0],em.inputs[0]);t.links.new(em.outputs[0],o.inputs[0])
    q=link(bpy.data.objects.new('q',me),m);q.location=(0,0,.093);q.parent=e;return e
X=math.pi/2;cam=((0,-7.2,3.0),(0,0,.95),50);fl=True
if K=='layers':
    fl=False;e=emp((0,0,.95),(math.radians(-62)+X,0,0));e.rotation_euler=(0,0,math.radians(38))
    for i,(n,m,tm) in enumerate([('Deploy',DK,WH),('Tests',TL,WH),('Model',DK,WH),('Data',TL,WH),('Ask anything',LIT,INK)]):
        z=-1.0+i*.56;slab((0,0,z),2.7,2.0,.13,.22,m,par=e);txt(n,(-1.18,-.78,z+.095),.27,tm,par=e,al='LEFT')
    cam=((0,-6.6,4.3),(0,0,1.05),50)
elif K=='bubbles':
    fl=False
    a=emp((.42,.35,1.75),(X,0,math.radians(-14)));slab((0,0,0),2.9,1.15,.3,.4,DK,par=a);tri=slab((1.15,-.6,0),.34,.34,.28,.05,DK,rot=(0,0,math.radians(45)),par=a);txt('30 days',(0,0,.2),.62,WH,par=a,d=.02)
    a=emp((-.42,-.35,.45),(X,0,math.radians(12)));slab((0,0,0),2.7,1.15,.3,.4,LIT,par=a);slab((-1.05,-.6,0),.34,.34,.28,.05,LIT,rot=(0,0,math.radians(45)),par=a);txt('7 days',(0,0,.2),.62,INK,par=a,d=.02)
    cam=((0,-7.4,1.9),(0,0,1.08),52)
elif K=='plug':
    fl=False;a=emp((-.98,0,1.05),(0,math.radians(-12),math.radians(14)))
    b=box((0,0,0),(1.15,.95,.95),DK,.2,par=a);box((.62,0,0),(.2,.7,.7),TL,.07,par=a)
    for y in(-.2,.2):box((.95,y,0),(.55,.1,.2),ST,.03,par=a)
    b=emp((1.12,0,1.05),(0,math.radians(-12),math.radians(14)));box((0,0,0),(.95,1.15,1.15),GL,.22,par=b);box((-.48,0,0),(.05,.82,.82),INK,.02,par=b)
    for y in(-.2,.2):box((-.505,y,0),(.03,.14,.26),LIT,.01,par=b)
    tube([(-1.5,-.1,.95),(-2.1,-.25,.75),(-2.7,-.5,.35),(-3.6,-.3,.3)],.09,DK,True);tube([(1.6,.1,1.15),(2.2,.2,1.35),(2.9,.1,1.1),(3.8,0,1.2)],.09,GL,True)
    cam=((-1.6,-7,2.7),(0.05,0,1.0),64)
elif K=='switches':
    fl=False
    for i,(n,on) in enumerate([('Yes',1),('Why?',0),('No',0)]):
        z=2.0-i*.95;a=emp((0,0,z),(X,0,math.radians(-16)));slab((.72,0,0),1.45,.72,.24,.35,LIT if on else DK,par=a);k=prim('primitive_uv_sphere_add',PP,segments=48,ring_count=24,radius=.29,location=(1.07 if on else .37,0,.2));k.scale=(1,1,.55);k.parent=a;txt(n,(-.25,0,.05),.55,WH,par=a,al='RIGHT',d=.03)
    cam=((0,-7.2,1.9),(0,0,1.05),52)
elif K=='send':
    box((0,0,.16),(3.0,2.1,.34),DK,.14);box((0,0,.42),(2.2,1.25,.4),LIT,.17);txt('Send',(0,0,.625),.62,INK,d=.004)
    # open safety cover
    a=emp((0,.86,.42),(math.radians(62),0,0));o=box((0,.75,.1),(2.55,1.5,.42),GS,.12,par=a);h=box((0,.0,0),(2.6,.16,.16),ST,.06,par=a)
    cam=((-1.3,-6.2,4.0),(0,.25,.75),52)
elif K=='letter':
    fl=False;a=emp((0,0,1.05),(X-math.radians(18),0,math.radians(-14)));slab((0,0,0),2.3,2.75,.05,.06,PP,par=a);txt('Declined',(-.95,1.0,.06),.38,INK,par=a,al='LEFT')
    for i,w in enumerate((1.7,1.4)):slab((-.95+w/2,.55-i*.24,.04),w,.08,.02,.035,TL,par=a)
    txt('Reason:',(-.95,-.25,.06),.26,INK,par=a,al='LEFT')
    b=emp((.62,-.55,.62),(X-math.radians(18),0,math.radians(-14)));t=prim('primitive_torus_add',LIT,major_radius=.62,minor_radius=.085,major_segments=96,minor_segments=24);t.parent=b;txt('?',(0,0,.0),.95,TL,par=b,d=.02);h=prim('primitive_cylinder_add',DK,radius=.1,depth=1.1,vertices=48,location=(.86,-.86,0),rotation=(X,0,math.radians(45)));h.parent=b
    cam=((0,-7.2,1.9),(.1,0,1.0),52)
elif K=='coins':
    random.seed(4)
    for i in range(5):
        for j in range(4):
            hit=(i,j)==(3,1);o=prim('primitive_cylinder_add',LIT if hit else (DK if (i+j)%2 else TL),radius=.36,depth=.14,vertices=96,location=((i-2)*.92,(j-1.5)*.92,.42 if hit else .08));b=o.modifiers.new('b','BEVEL');b.width=.03;b.segments=4;txt('₹1' if hit else '₹',(o.location.x,o.location.y,o.location.z+.075),.34,INK if hit else GL)
    cam=((-.6,-5.6,4.8),(0,-.1,.1),45)
elif K=='bars':
    H=[2.1,2.12,2.05,1.95,1.75,1.5,1.15,.85,.55,.32]
    for i,h in enumerate(H):box(((i-4.5)*.46,0,h/2),(.36,.36,h),LIT if i<3 else TL if i<6 else DK,.07)
    cam=((-2.6,-7,2.6),(0,0,.95),50)
elif K=='lock':
    box((0,0,.72),(1.9,.75,1.45),DK,.24);tube([(-.56,0,1.35),(-.56,0,1.9)]+[(.56*-math.cos(a),0,1.9+.56*math.sin(a)) for a in [math.pi*i/24 for i in range(1,24)]]+[(.56,0,1.9),(.56,0,1.62)],.13,ST)
    k=prim('primitive_cylinder_add',LIT,radius=.17,depth=.05,vertices=64,location=(0,-.385,.85),rotation=(X,0,0));box((0,-.385,.58),(.15,.05,.45),LIT,.02)
    a=emp((1.35,-.7,1.75),(X,0,math.radians(-16)));slab((0,0,0),1.75,.72,.18,.26,LIT,par=a);slab((-.62,-.38,0),.24,.24,.17,.04,LIT,rot=(0,0,math.radians(45)),par=a);txt('Trust me.',(0,0,.12),.32,INK,par=a)
    cam=((-1.9,-6.6,2.3),(.35,0,1.15),50)
elif K=='pipes':
    P={'App':(-1.75,.5,DK),'Search':(-.35,-.75,TL),'Model':(.55,.75,LIT),'Answer':(1.95,-.45,TL)}
    for a,b in(('App','Search'),('App','Model'),('Search','Model'),('Model','Answer'),('Search','Answer')):tube([(P[a][0],P[a][1],.2),(P[b][0],P[b][1],.2)],.045,GL)
    for n,(x,y,m) in P.items():
        h=1.15 if n=='Model' else .7;box((x,y,h/2),(1.12,1.0,h),m,.12);txt(n,(x,y,h+.005),.27,INK if m is LIT or n=='Answer' else WH)
    cam=((-1.2,-5.8,4.9),(0,0,.35),50)
elif K=='phones':
    fl=False
    for i,(x,z,ry) in enumerate([(-1.98,1.0,14),(-.67,1.2,5),(.67,1.2,-5),(1.98,1.0,-14)]):phone((x,-.0+abs(x)*.0,z),(X,0,math.radians(ry)),f'p{i+1}.png',1.08)
    cam=((0,-7.6,1.35),(0,0,1.08),50)
elif K=='report':
    fl=False;phone((-.55,0,1.1),(X-.05,math.radians(-7),math.radians(20)),'p4.png',1.32)
    prim('primitive_uv_sphere_add',GS,segments=96,ring_count=48,radius=.5,location=(1.35,-.35,1.55));prim('primitive_uv_sphere_add',LIT,segments=64,ring_count=32,radius=.24,location=(1.35,-.3,1.55))
    for i in range(9):h=.12+.42*abs(math.sin(i*1.4+.6));box((.78+i*.15,-.35,.62),(.075,.075,h),GL,.035)
    cam=((0,-7.4,1.5),(.1,0,1.1),52)
elif K=='price':
    fl=False;a=emp((0,0,1.05),(X,0,math.radians(-13)));txt('₹13',(0,.05,0),2.0,LIT,par=a,d=.2)
    cam=((0,-7.2,1.7),(0,0,1.05),52)
elif K=='resume':
    fl=False;a=emp((0,0,1.05),(X-math.radians(14),0,math.radians(14)));slab((0,0,0),2.35,2.85,.05,.06,PP,par=a);txt('Resume',(-.95,1.08,.06),.32,INK,par=a,al='LEFT')
    for y,w in((.75,1.5),(-.55,1.9),(-.8,1.6),(-1.05,1.75)):slab((-.95+w/2,y,.04),w,.07,.02,.03,TL,par=a)
    slab((.18,.12,.24),2.75,.62,.12,.14,LIT,par=a);txt('Built it. Tested it.',(.18,.12,.33),.29,INK,par=a)
    cam=((0,-7.2,1.8),(.05,0,1.05),52)
# light, camera
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.25,.5,.55,1);w.node_tree.nodes['Background'].inputs[1].default_value=.35
light((-3.5,-3.5,5.5),(1,.96,.9),420,2.6);light((4,2.5,3.5),(.35,.95,.85),300,2.2);light((-4,2.8,2),(.4,.8,1),200,2);light((1.5,-6,1.5),(1,1,1),60,3)
if fl:
    me=bpy.data.meshes.new('f');me.from_pydata([(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[],[(0,1,2,3)]);f=link(bpy.data.objects.new('f',me),DK);f.is_shadow_catcher=True
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);C.objects.link(co);S.camera=co;co.location=cam[0];co.rotation_euler=(Vector(cam[1])-Vector(cam[0])).to_track_quat('-Z','Y').to_euler();cd.lens=cam[2]
S.render.engine='CYCLES';y=S.cycles;y.samples=SPP;y.use_adaptive_sampling=True;y.adaptive_threshold=.05;y.use_denoising=True;y.denoiser='OPENIMAGEDENOISE';y.max_bounces=8;y.transmission_bounces=8;y.sample_clamp_indirect=4;y.film_transparent_glass=True
S.render.film_transparent=True;S.render.resolution_x=1300;S.render.resolution_y=1000;S.render.resolution_percentage=int(SC*100);S.view_settings.view_transform='Standard';S.view_settings.exposure=-.25
try:pass
except Exception:pass
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.filepath=os.path.abspath(f'{OUT}/{K}.png');bpy.ops.render.render(write_still=True)
