import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {mulberry32} from '../utils/random.js';

export const palettes=[
 {name:'玫瑰粉',swatch:'#c999a0',glass:'#b76e7e',paper:'#915466',silk:'#d1ab8e'},
 {name:'深松绿',swatch:'#395a49',glass:'#527e66',paper:'#3b5144',silk:'#bb9d78'},
 {name:'勃艮第红',swatch:'#762f42',glass:'#8a3744',paper:'#653641',silk:'#bf9b72'},
 {name:'冰川蓝',swatch:'#839ba6',glass:'#7895a4',paper:'#596f7c',silk:'#c0beb0'}
];
const rand=mulberry32(251224),tau=Math.PI*2,vec=(x,y,z)=>new T.Vector3(x,y,z);
const mat=(color,roughness=.75,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
function mesh(parent,geometry,material,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m
}
export const camera=new T.PerspectiveCamera(32,1,.1,40);
camera.position.set(2.05,3.05,10.2);camera.lookAt(0,2.22,0);camera.updateMatrixWorld();
export function project(p,w,h){const q=p.clone().project(camera);return [(q.x*.5+.5)*w,(.5-q.y*.5)*h,q.z]}
export function aspect(w,h,wall=false,portraitFilm=false){camera.aspect=w/h;const exhibition=document.body.dataset.page==='tree'&&!wall;camera.fov=Math.max(exhibition?31.9:36,2*Math.atan((wall?2.95:portraitFilm?2.42:exhibition?1.99:2.04)/(10.4*camera.aspect))*180/Math.PI);camera.updateProjectionMatrix()}
// Cache the perspective transform once per viewport. Orbiting points share
// the same world origin and perspective camera as the rendered branches.
export function orbitProjector(width,height){
 const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements;
 return (x,y,z,out)=>{
  const invW=1/(m[3]*x+m[7]*y+m[11]*z+m[15]);
  out.x=width*(.5+.5*(m[0]*x+m[4]*y+m[8]*z+m[12])*invW);
  out.y=height*(.5-.5*(m[1]*x+m[5]*y+m[9]*z+m[13])*invW);
 }
}const scene=new T.Scene(),spruce=new T.Group();scene.add(spruce);
scene.add(new T.HemisphereLight(0xf8eee2,0x535b51,1.05));
for(const [x,y,z,color,intensity] of [[-4,7,5,0xffdfa9,2.45],[3,5,-3,0xc4dbe6,1.65],[2,2,5,0xffead7,.65]]){
 const light=new T.DirectionalLight(color,intensity);light.position.set(x,y,z);scene.add(light)
}
const gold=mat('#c6a26d',.25,.88),glass=new T.MeshPhysicalMaterial({color:palettes[0].glass,roughness:.38,metalness:.24,clearcoat:.25,clearcoatRoughness:.32}),velvet=mat('#681e32',.94);
const paper=mat(palettes[0].paper,.91),silk=mat(palettes[0].silk,.4,.38),cream=mat('#ccb99b',.9),wine=mat('#643c46',.95);
const weaveNoise=mulberry32(1988),fiberData=new Uint8Array(64*64*4);
for(let i=0;i<64*64;i++){const v=128+Math.round((weaveNoise()-.5)*63);fiberData.set([v,v,v,255],i*4)}
const fiber=new T.DataTexture(fiberData,64,64,T.RGBAFormat);fiber.wrapS=fiber.wrapT=T.RepeatWrapping;fiber.repeat.set(4,4);fiber.magFilter=T.LinearFilter;fiber.needsUpdate=true;
// Keep UVs for the unbatched velvet loops. Scatter the key light across their nap.
for(const m of [paper,cream,wine,velvet]){m.bumpMap=fiber;m.bumpScale=.003}export const grains=[],bulbs=[],footprints=[{p:vec(0,0,0),radius:1.45}];
const needles=[],colors=[],axes=[],tips=[],leafCores=[],coreColors=[];
const vcolor=new T.Color();
function needle(origin,delta,width,light){
 const tip=origin.clone().add(delta),across=vec(delta.z,0,-delta.x).normalize().multiplyScalar(width);
 const mid=origin.clone().lerp(tip,.24);
 const a=mid.clone().add(across),b=mid.clone().sub(across);
 needles.push(...origin.toArray(),...a.toArray(),...tip.toArray(),...origin.toArray(),...tip.toArray(),...b.toArray());
 vcolor.setRGB(light*.48,light,light*.72);
 for(let i=0;i<6;i++){const v=i===2||i===4?1.36:1;colors.push(vcolor.r*v,vcolor.g*v,vcolor.b*v)}
}
mesh(spruce,new T.CylinderGeometry(.018,.094,4.22,10),mat('#463e32'),0,2.13);
for(let tier=0;tier<27;tier++){
 const u=(tier+.65)/27,level=.66+u*3.72,offset=rand()*tau,count=6+Math.round(5*(1-u));
 for(let j=0;j<count;j++){
  const angle=offset+tau*(j+rand()*.34)/count,dir=vec(Math.cos(angle),0,Math.sin(angle)),side=vec(-dir.z,0,dir.x);
  const radius=(.045+1.90*(1-u)**.86)*(.76+rand()*.31),drop=(.08+.48*(1-u))*(.65+rand()*.55);
  const base=vec(.037*Math.sin(4*u),level+(rand()-.5)*.10,.035*Math.cos(7*u));
  function stem(f){return base.clone().addScaledVector(dir,radius*f).addScaledVector(side,.04*Math.sin(f*3+angle)*f).add(vec(0,-drop*Math.sin(f*1.98)+.10*f**4,0))}
  for(let k=1;k<=9;k++)axes.push(...stem((k-1)/9).toArray(),...stem(k/9).toArray());
  tips.push(stem(.75+rand()*.20));
  for(let k=0;k<15;k++){
   const f=(k+.35)/15,root=stem(f);
   for(const sign of [-1,1]){
    const scale=(.06+.37*(1-u))*(1-.7*f)*(.75+.5*rand());
    const spread=side.clone().multiplyScalar(sign*scale).addScaledVector(dir,scale*.72);
    spread.y=-scale*(.15+.55*rand());
    const shade=.024+.038*rand()+.035*f+.012*(dir.z+1);
    const end=root.clone().add(spread),center=root.clone().lerp(end,.45);
    const width=vec(-spread.z,0,spread.x).normalize().multiplyScalar((.023+.067*(1-u))*(1-.5*f));
    const ridge=center.clone();ridge.y+=width.length()*.48;
    for(const sign of [-1,1]){
     const edge=center.clone().addScaledVector(width,sign);
     leafCores.push(...root.toArray(),...edge.toArray(),...ridge.toArray(),...ridge.toArray(),...edge.toArray(),...end.toArray());
     for(let c=0;c<6;c++)coreColors.push(shade*.21,shade*.65,shade*.36)
    }
    for(let n=0;n<18;n++){
     const v=(n+rand()*.5)/18,shoot=root.clone().addScaledVector(spread,v);
     shoot.y+=.04*Math.sin(Math.PI*v)*(1-u);
     const twist=n*2.4+angle,L=(.045+.083*(1-u))*(1-.43*v)*(.65+.6*rand());
     const needleDir=dir.clone().multiplyScalar(.56+.43*Math.cos(twist)).addScaledVector(side,sign*(.54+.64*Math.sin(twist)));
     needleDir.y=.25+.73*Math.cos(twist);needleDir.normalize().multiplyScalar(L);
     needle(shoot,needleDir,.004+.005*rand(),shade*(.7+.48*rand()));
     if(rand()<.091)grains.push(shoot.clone().addScaledVector(needleDir,rand()));
    }
   }
  }
 }
}
const core=new T.BufferGeometry();core.setAttribute('position',new T.Float32BufferAttribute(leafCores,3));core.setAttribute('color',new T.Float32BufferAttribute(coreColors,3));core.computeVertexNormals();mesh(spruce,core,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(needles,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
mesh(spruce,geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
const twigs=new T.BufferGeometry();twigs.setAttribute('position',new T.Float32BufferAttribute(axes,3));spruce.add(new T.LineSegments(twigs,new T.LineBasicMaterial({color:'#574839'})));
function lathe(points,n=28){return new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),n)}
function ribbon(parent,curve,width,material,angle=.15){
 const verts=[],indices=[];
 for(let n=0;n<=30;n++){const u=n/30,p=curve.getPoint(u),t=curve.getTangent(u),v=vec(-t.y,t.x,angle*Math.cos(u*Math.PI)).normalize().multiplyScalar(width*(.83+.17*Math.sin(u*Math.PI)));
 verts.push(...p.clone().sub(v).toArray(),...p.clone().add(v).toArray());if(n){let i=n*2;indices.push(i-2,i-1,i,i-1,i+1,i)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(indices);const uv=[];for(let n=0;n<=30;n++)uv.push(0,n/30,1,n/30);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();material.side=T.DoubleSide;mesh(parent,g,material)
}
function bow(parent,size,material){
 const group=new T.Group();group.scale.setScalar(size);parent.add(group);
 for(const s of [-1,1]){
  ribbon(group,new T.CubicBezierCurve3(vec(0,0,0),vec(s*.7,1.24,-.08),vec(s*1.84,.37,.28),vec(.04*s,.02,.04)),.16,material,.7);
  ribbon(group,new T.CubicBezierCurve3(vec(0,0,0),vec(.54*s,-.06,.25),vec(.36*s,-.67,.21),vec(.67*s,-1.04,.35)),.17,material)
 }
 mesh(group,new T.SphereGeometry(.22,12,8),material);return group
}
const sphere=new T.SphereGeometry(1,24,18),bell=lathe([[.01,.93],[.30,.87],[.47,.54],[.53,-.13],[.67,-.44],[.82,-.59],[.84,-.72],[.73,-.74],[.60,-.48],[.50,.22],[.01,.54]]);
export const hangers=[];
for(let i=0;i<32;i++){
 const u=(i+.5)/32,target=vec(1.76*(1-u)*Math.cos(i*2.4),.48+3.68*u,1.76*(1-u)*Math.sin(i*2.4));
 const anchor=tips.reduce((best,p)=>p.distanceToSquared(target)<best.distanceToSquared(target)?p:best,tips[0]);
 hangers.push({x:anchor.x,y:anchor.y-.10,z:anchor.z,size:.060+.033*(1-u),bauble:i%2===0});
}
// Sample the actual ornament materials around one turn. The animation can then
// composite near and far ornaments without redrawing all of the spruce needles.
export function makeOrnamentAtlas(){
 const stage=new T.Scene(),canvas=document.createElement('canvas'),cell=64;
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(cell,cell,false);
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.setClearColor(0,0);
 scene.children.filter(o=>o.isLight).forEach(o=>stage.add(o.clone()));
 const room=new RoomEnvironment(),gen=new T.PMREMGenerator(renderer),env=gen.fromScene(room,.04);
 stage.environment=env.texture;stage.environmentIntensity=.66;
 const lens=new T.OrthographicCamera(-1.65,1.65,1.65,-1.65,.01,20);lens.position.set(0,.28,6);lens.lookAt(0,0,0);
 const sheet=document.createElement('canvas');sheet.width=cell*16;sheet.height=cell*9;const ink=sheet.getContext('2d');
 for(let row=0;row<9;row++){
  const node=new T.Group();stage.add(node);
  if(row<4){glass.color.set(palettes[row].glass);mesh(node,sphere,glass);mesh(node,new T.CylinderGeometry(.26,.34,.26,12),gold,0,1.02)}
  if(row===4){mesh(node,bell,gold).scale.setScalar(1.22);mesh(node,sphere,gold,0,-.88).scale.setScalar(.20)}
  if(row===5){for(let j=0;j<6;j++){const limb=new T.Group();limb.rotation.z=j*Math.PI/3;node.add(limb);mesh(limb,new T.OctahedronGeometry(.22),cream,0,.52).scale.y=3;for(const sign of [-1,1]){const spur=mesh(limb,new T.OctahedronGeometry(.14),cream,sign*.19,.50);spur.scale.y=2;spur.rotation.z=-sign*.65}}}
  if(row===6)bow(node,1,velvet);
  if(row===7){
   const curve=new T.CatmullRomCurve3([vec(-.33,-1.15,0),vec(-.33,.38,0),vec(-.27,.78,0),vec(.07,.94,0),vec(.40,.77,0),vec(.48,.42,0)]);
   const tube=new T.TubeGeometry(curve,64,.15,10,false);
   const color=[];for(let j=0;j<=64;j++)for(let k=0;k<=10;k++){const c=new T.Color(((j/7+k/10)%1)<.43?'#a03543':'#f3dfbb');color.push(c.r,c.g,c.b)}
   tube.setAttribute('color',new T.Float32BufferAttribute(color,3));mesh(node,tube,new T.MeshStandardMaterial({vertexColors:true,roughness:.34}))
  }
  if(row===8){
   const copper=mat('#a77849',.65,.24);
   for(let j=0;j<6;j++)for(let k=0;k<8;k++){const a=k*tau/8+j*.39,r=.52*Math.sin((j+.65)*Math.PI/6.8);const flake=mesh(node,new T.SphereGeometry(1,8,5),copper,r*Math.cos(a),.80-j*.29,r*Math.sin(a));flake.scale.set(.27,.32,.17);flake.rotation.y=-a+Math.PI*.5;flake.rotation.x=-.36}
  }
  for(let k=0;k<16;k++){node.rotation.y=k*tau/16;renderer.render(stage,lens);ink.drawImage(canvas,k*cell,row*cell)}
  stage.remove(node);
 }
 env.dispose();room.dispose();gen.dispose();renderer.dispose();return sheet.toDataURL('image/png');
}for(let i=0;i<310;i++){const p=grains[Math.floor(rand()*grains.length)];bulbs.push(p)}
const ground=new T.Group();scene.add(ground);
for(const [x,z,s,height,turn,wrap] of [[-.94,1.14,.65,.44,-.28,wine],[-1.32,.78,.39,.58,.32,paper],[.78,1.18,.63,.32,.12,paper],[1.12,.90,.45,.62,-.28,cream],[.39,1.38,.33,.27,.25,cream]]){
 footprints.push({p:vec(x,0,z),radius:s*.73});const box=new T.Group();box.position.set(x,height/2,z);box.rotation.y=turn;ground.add(box);
 mesh(box,new T.BoxGeometry(s,height,s*.82),wrap);
 mesh(box,new T.BoxGeometry(s*1.025,height*.14,s*.845),wrap,0,height*.43);
 mesh(box,new T.BoxGeometry(s*.13,height+.014,s*.85),silk);
 mesh(box,new T.BoxGeometry(s*1.03,height+.021,s*.092),silk);
 const seam=mesh(box,new T.BoxGeometry(s*1.029,.011,s*.849),gold,0,height*.37);seam.rotation.y=.002;
 const tag=mesh(box,new T.BoxGeometry(s*.27,.014,s*.19),cream,s*.22,height*.524,s*.17);tag.rotation.y=-.29;
 const seal=mesh(box,new T.CylinderGeometry(.028,.032,.014,14),wine,s*.15,height*.548,s*.15);
 for(let j=0;j<7;j++){for(let k=0;k<3;k++){
  const dot=mesh(box,new T.OctahedronGeometry(.008),gold,(j-3)*s*.126,(k-1)*height*.24,s*.411);dot.scale.y=1.6
 }}
 const knot=bow(box,s*.20,silk);knot.position.set(0,height*.55,0);knot.rotation.x=-.55
}
function batch(group){
 const buckets=new Map();group.updateWorldMatrix(true,true);const inv=group.matrixWorld.clone().invert(),parts=[];
 group.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(g);parts.push(o)});
 parts.forEach(o=>o.removeFromParent());for(const [m,gs] of buckets){mesh(group,mergeGeometries(gs),m);gs.forEach(g=>g.dispose())}
}
batch(ground);
export function plateScale(){return Math.tan(Math.PI/10)/Math.tan(camera.fov*Math.PI/360)}
needles.length=colors.length=axes.length=leafCores.length=coreColors.length=0;
export function createRenderer(canvas){
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true});
 if(!context)throw Error('WebGL 2 unavailable');
 const r=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,preserveDrawingBuffer:true});
 r.setClearColor(0,0);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.0;
 const room=new RoomEnvironment(),pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(room,.04).texture;scene.environmentIntensity=.66;room.dispose();pm.dispose();
 return (w,h,solid,palette,d=Math.min(1.65,devicePixelRatio))=>{r.setDrawingBufferSize(w,h,d);spruce.visible=solid;glass.color.set(palette.glass);paper.color.set(palette.paper);silk.color.set(palette.silk);r.render(scene,camera)}
}










