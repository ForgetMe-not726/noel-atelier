import * as T from 'three';
import {mulberry32} from '../utils/random.js';

export const palettes=[
 {name:'玫瑰粉',swatch:'#d99dab'},
 {name:'深松绿',swatch:'#377356'},
 {name:'勃艮第红',swatch:'#8d2841'},
 {name:'冰川蓝',swatch:'#84b6d4'}
];

// Place the lights in space without rebuilding the offline needle meshes.
// The star and contact point anchor the composition even on very tall screens.
export const camera=new T.PerspectiveCamera(32,1,.1,40);
camera.position.set(2.05,2.82,10.2);
camera.lookAt(0,2.28,0);
camera.updateMatrixWorld();

export function aspect(w,h,wall=false,film=false){
 const mobile=w/h<.71,view=document.body.dataset.page==='tree';
 const tip=film?.16:wall?.132:mobile&&view?.128:view?.10:.139;
 const foot=film?.76:wall?.808:mobile&&view?.785:view?.855:.834;
 const span=foot-tip;
 camera.aspect=w/h;
 camera.updateProjectionMatrix();
 const m=camera.projectionMatrix.elements;
 const upper=new T.Vector3(0,4.55,0).project(camera).y;
 const lower=new T.Vector3(0,0,0).project(camera).y;
 const zoom=2*span/(upper-lower);
 // Wider canvases keep a natural perspective. In portrait the outer boughs
 // narrow gradually to leave the photos, tree base and polar star on screen.
 m[0]=Math.min(m[0]*zoom*1.035,(wall?.572:film?.915:.955)*10.4/2.07);
 m[5]*=zoom;m[9]=upper*zoom-(1-2*tip);
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}
// Cache the perspective transform once per viewport. Orbiting points share
// the same world origin and perspective camera as the rendered branches.
export function orbitProjector(width,height){
 const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements;
 return (x,y,z,out)=>{
  const invW=1/(m[3]*x+m[7]*y+m[11]*z+m[15]);
  out.x=width*(.5+.5*(m[0]*x+m[4]*y+m[8]*z+m[12])*invW);
  out.y=height*(.5-.5*(m[1]*x+m[5]*y+m[9]*z+m[13])*invW);
 }
}

const random=mulberry32(241222),turn=Math.PI*2;
export const bulbs=[],hangers=[];
for(let i=0;i<280;i++){
 const u=Math.pow(random(),1.36),angle=random()*turn;
 const radius=(1.8*(1-u)**.85+.018)*(.65+random()*.36);
 bulbs.push(new T.Vector3(radius*Math.cos(angle),.29+4.04*u,radius*Math.sin(angle)))
}
for(let i=0;i<34;i++){
 const u=(i+.75)/34,angle=i*2.39996+.17*random();
 const radius=(.029+1.69*(1-u)**.94)*(.90+.107*random());
 hangers.push({x:radius*Math.cos(angle),y:.47+u*3.64,z:radius*Math.sin(angle),
  size:.053+.034*(1-u),bauble:i%2===0})
}
