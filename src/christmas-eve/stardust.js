import * as T from 'three';
import {mulberry32} from '../utils/random.js';

// Distribute light along a stem and paired shoots on each individual bough.
// The clear spaces between tiers are as important as the density at their tips.
function growLights(){
 const random=mulberry32(241210),points=[],seeds=[];
 for(let tier=0;tier<27;tier++){
  const level=tier/27,rotation=random()*6.283,branches=Math.round(12-6*level);
  for(let j=0;j<branches;j++){
   const heading=rotation+(j+random()*.32)*6.283/branches;
   const radius=1.94*(1-level)**.876*(.85+.19*random());
   const base=.62+level*3.88+random()*.093,tilt=.24+random()*.147,bend=(random()-.5)*.36;
   for(let k=0;k<Math.round(520*(1-level*.60));k++){
    const f=random()**.74,side=random()>.5?1:-1,shoot=random(),fork=Math.round(f*17)/17;
    const along=radius*(fork*.91+shoot*.16*(1-fork));
    const across=side*radius*(.08+.20*Math.sin(fork*Math.PI))*(1-.55*fork)*shoot;
    const angle=heading+bend*f,x=along*Math.cos(angle)-across*Math.sin(angle),z=along*Math.sin(angle)+across*Math.cos(angle);
    const fluff=(random()+random()+random()-1.5)*(.025+.082*(1-level));
    const y=base-radius*tilt*Math.sin(fork*1.75)+radius*.12*fork**5+radius*(.065*shoot-.095*shoot*shoot)+fluff;
    points.push(x+fluff*.57,Math.max(.026+Math.abs(fluff)*.35,y),z+fluff*.72);seeds.push(random(),random(),f)
   }
  }
 }
 // Fine lower sprays curl inwards where the branches meet the lake.
 for(let i=0;i<5100;i++){
  const t=random()**.67,a=(i%23+random()*.8)*Math.PI*2/23;
  const r=t*(1.55+.22*Math.sin(a*5)),y=.028+.42*(1-t)**1.25+random()*.15;
  points.push(Math.cos(a)*r,y,Math.sin(a)*r);
  seeds.push(random()*.99,random()*.85,t*.7)
 }
 return {points:new Float32Array(points),seeds:new Float32Array(seeds)}
}
const vertex=`
 attribute vec3 seed;
 uniform float seconds,spin,scale,solid,cutoff;
 varying float intensity,colour,flare;
 void main(){
  float a=seconds*spin,cs=cos(a),sn=sin(a);
  vec3 p=vec3(position.x*cs+position.z*sn,position.y,position.z*cs-position.x*sn);
  p+=.008*vec3(sin(seconds*.8+seed.x*58.),cos(seconds*.62+seed.y*53.),0.);
  vec4 view=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*view;
  float nearSide=smoothstep(-1.1,1.2,dot(p.xz,vec2(.193,.981)));
  float wave=pow(.5+.5*cos(position.y*8.-seconds*1.45+length(position.xz)*3.+seed.y*.6),5.);
  float flicker=.5+.5*sin(seconds*(1.2+seed.x*2.)+seed.y*70.);
  flare=step(.988,seed.x)*(.28+.72*pow(flicker,4.));
  float size=.77+seed.y*1.48+wave*.73+flare*6.4;
  gl_PointSize=clamp(scale*size*10./(-view.z),1.,38.);
  intensity=(1.-smoothstep(cutoff-.10,cutoff+.06,position.y))*(.26+.48*nearSide)*(.46+seed.z*.57)*(.76+.88*wave+flare);
  colour=clamp(seed.y*.77+wave*.38+flare*.55,0.,1.);
  if(solid>.5 && (seed.x<.975 || nearSide<.55)){gl_Position=vec4(2.,2.,2.,1.);}
 }`;
const fragment=`
 uniform vec3 velvet,silk,pearl;
 varying float intensity,colour,flare;
 void main(){
  vec2 p=(gl_PointCoord-.5)*2.;float r=length(p);
  float core=exp(-5.*r*r);
  float rays=exp(-13.*min(abs(p.x),abs(p.y)))*max(0.,1.-r);
  float alpha=(core+flare*rays*.85)*intensity;
  vec3 rgb=mix(mix(velvet,silk,smoothstep(.06,.65,colour)),pearl,smoothstep(.60,.97,colour));
  gl_FragColor=vec4(rgb,min(alpha,1.));
 }`;
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);

export function starField(camera,projector){
 let canvas=document.querySelector('#stardust'),renderer,ctx,project;
 const {points,seeds}=growLights(),scene=new T.Scene();
 const uniforms={cutoff:{value:5},seconds:{value:0},spin:{value:.28},scale:{value:1},solid:{value:0},
  velvet:{value:new T.Vector3()},silk:{value:new T.Vector3()},pearl:{value:new T.Vector3()}};
 let width,height,ratio,lastLook;
 const lastFrame=[];
 function useCanvas(){
  const replacement=document.createElement('canvas');replacement.id=canvas.id;replacement.setAttribute('aria-hidden','true');
  canvas.replaceWith(replacement);canvas=replacement;renderer?.dispose();renderer=null;
  ctx=canvas.getContext('2d',{willReadFrequently:true});
  canvas.addEventListener('contextlost',event=>{event.preventDefault();recover()},{once:true})
 }
 function recover(){
  useCanvas();
  if(width&&height)resize(width,height,ratio);
  if(lastFrame.length)draw(...lastFrame)
 }
 try{
  const context=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});
  if(!context)throw Error('WebGL unavailable');
  renderer=new T.WebGLRenderer({canvas,context,alpha:true,preserveDrawingBuffer:true});
  renderer.setClearColor(0,0);
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(points,3));geometry.setAttribute('seed',new T.BufferAttribute(seeds,3));
  const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:true,depthTest:false,depthWrite:false});
  material.blending=T.CustomBlending;material.blendSrc=T.SrcAlphaFactor;material.blendDst=T.OneFactor;material.blendSrcAlpha=T.OneFactor;material.blendDstAlpha=T.OneFactor;
  scene.add(new T.Points(geometry,material));
  canvas.addEventListener('webglcontextlost',recover,{once:true})
 }catch{useCanvas()}
 function resize(w,h,d){
  width=w;height=h;ratio=d;project=projector(w,h);
  if(renderer){renderer.setDrawingBufferSize(w,h,d);uniforms.scale.value=Math.max(.68,Math.min(h,w*1.52)/665)*d}
  else{canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)}
 }
 function draw(time,solid,look,cutoff){
  if(!width||!height)return;
  lastFrame[0]=time;lastFrame[1]=solid;lastFrame[2]=look;lastFrame[3]=cutoff;
  if(renderer){
   if(look!==lastLook){uniforms.velvet.value.fromArray(rgb(look.base));uniforms.silk.value.fromArray(rgb(look.mid));uniforms.pearl.value.fromArray(rgb(look.ice));lastLook=look}
   uniforms.solid.value=Number(solid);uniforms.seconds.value=time;uniforms.cutoff.value=cutoff;renderer.render(scene,camera);return
  }
  ctx.clearRect(0,0,width,height);const screen={},cs=Math.cos(time*.28),sn=Math.sin(time*.28);
  project(0,4.45,0,screen);const top=screen.y;project(0,.35,0,screen);
  const scale=Math.max(.61,Math.min(screen.y-top,width*1.13)/595);
  ctx.globalCompositeOperation='lighter';
  for(let layer=0;layer<3;layer++){
   ctx.fillStyle=[look.base,look.mid,look.ice][layer];ctx.globalAlpha=[.32,.51,.83][layer];
   for(let i=layer*3;i<points.length;i+=21){
    const x=points[i]*cs+points[i+2]*sn,z=points[i+2]*cs-points[i]*sn;
    if(points[i+1]>cutoff)continue;
    if(solid&&(seeds[i]<.958||x*.193+z*.981<0))continue;
    project(x,points[i+1],z,screen);
    const pulse=Math.max(0,Math.cos(points[i+1]*8-time*1.45+seeds[i+1]*2));
    const s=scale*(.46+seeds[i+1]*1.05+pulse*.48);
    ctx.fillRect(screen.x,screen.y,s,s)
   }
  }
  ctx.globalAlpha=1
 }
 return {resize,draw,get canvas(){return canvas}}
}
