import {mulberry32} from '../utils/random.js';

// The print itself never moves. Snow crosses the page at three depths and
// little points of gold light up the actual windows and candles in the art.
export function coverWeather(){
 const page=document.getElementById('cover-page'),canvas=document.getElementById('frontispiece');
 const ink=canvas.getContext('2d',{willReadFrequently:true}),random=mulberry32(241224);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const flakes=Array.from({length:132},(_,i)=>({u:random(),v:random(),z:random()**2,p:i*2.39996}));
 const candles=Array.from({length:62},()=>({x:random()-.5,y:Math.sqrt(random()),p:random()*24}));
 const trail=[];
 let w=0,h=0,scene,starX,starY,portrait=false,request=0,active=false,clock=0,last=0;
 const golden=document.createElement('canvas');golden.width=golden.height=100;
 const c=golden.getContext('2d'),sun=c.createRadialGradient(50,50,0,50,50,50);
 sun.addColorStop(0,'#fffde1');sun.addColorStop(.09,'#ffe8a8ed');sun.addColorStop(.24,'#ffbc5575');sun.addColorStop(1,'#ff9b3500');
 c.fillStyle=sun;c.fillRect(0,0,100,100);
 function glint(x,y,size,alpha){
  ink.globalAlpha=alpha;ink.drawImage(golden,x-size,y-size,size*2,size*2)
 }
 function paint(now){
  if(!active||document.hidden||!w)return;
  const step=last?Math.min(.08,(now-last)/1000):0;
  clock+=step;last=now;
  ink.clearRect(0,0,w,h);
  const unit=Math.max(.7,Math.min(1.6,h/830));
  for(const f of flakes){
   const x=((f.u+clock*.007*(.4+f.z))%1)*w+Math.sin(clock*.45+f.p)*9;
   const y=(f.v+clock*(.022+.063*f.z))%1*h,r=(.38+1.57*f.z)*unit;
   ink.globalAlpha=.24+.43*(.5+.5*Math.sin(clock*.79+f.p));
   ink.fillStyle=f.z>.91?'#ffecd7':'#eef7ff';
   ink.beginPath();ink.arc(x,y,r,0,Math.PI*2);ink.fill()
  }
  ink.globalCompositeOperation='lighter';
  glint(starX,starY,Math.min(w,h)*.083,.57+.29*Math.cos(clock*1.45));
  for(const p of candles){
   const y=starY+p.y*scene.height*(portrait?.317:.61);
   const x=starX+p.x*p.y*scene.width*(portrait?.57:.249);
   glint(x,y,unit*(4+p.y*7),.73*(.5+.5*Math.cos(clock*(1.1+p.y)+p.p))**5)
  }
  for(let i=trail.length-1;i>=0;i--){
   const p=trail[i],life=clock-p.t;
   if(life>.95){trail.splice(i,1);continue}
   glint(p.x+life*p.dx,p.y+life*life*48,p.r*(1-life),.9*(1-life))
  }
  ink.globalAlpha=1;ink.globalCompositeOperation='source-over';
  if(!reduced.matches)request=requestAnimationFrame(paint)
 }
 function refresh(){
  cancelAnimationFrame(request);last=0;
  if(!active||document.hidden)return;
  w=page.clientWidth;h=page.clientHeight;
  portrait=matchMedia('(max-aspect-ratio: 1/1)').matches;
  scene=page.querySelector('picture').getBoundingClientRect();
  starX=scene.left+scene.width*(portrait?.677:.738);
  starY=scene.top+window.scrollY+scene.height*(portrait?.525:.138);
  const ratio=Math.min(1.5,devicePixelRatio,Math.sqrt(1300000/(w*h)));
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  ink.setTransform(ratio,0,0,ratio,0,0);paint(performance.now())
 }
 page.addEventListener('pointermove',event=>{
  if(reduced.matches||event.pointerType==='touch'||trail.length>=45)return;
  trail.push({x:event.clientX,y:event.clientY,t:clock,dx:random()*26-13,r:3+random()*7})
 });
 new ResizeObserver(refresh).observe(page);
 document.addEventListener('visibilitychange',refresh);
 canvas.addEventListener('contextrestored',refresh);
 reduced.addEventListener('change',refresh);
 return visible=>{
  active=visible;trail.length=0;refresh();
  if(!active)canvas.width=canvas.height=1
 }
}
