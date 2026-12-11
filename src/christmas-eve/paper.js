import {mulberry32} from '../utils/random.js';

export function haze(g,x,y,rx,ry,color){
 g.save();g.translate(x,y);g.scale(rx,ry);
 const glow=g.createRadialGradient(0,0,0,0,0,1);
 glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00');
 g.fillStyle=glow;g.fillRect(-1,-1,2,2);g.restore()
}

// Separate the sky, the thin band of mountains and the lake at the true
// shoreline. This keeps cabins in proportion even in a 9:16 film.
export function landscape(canvas,w,h,d,look,image,project){
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
 const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 g.scale(d,d);
 const base={};project(0,0,0,base);
 const shore=Math.min(.695,base.y/h-.133)*h;
 const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#020719');sky.addColorStop(.68,'#0b1f37');sky.addColorStop(1,'#010918');
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 if(image.naturalWidth){
  const W=image.naturalWidth,H=image.naturalHeight;
  const ridge=Math.min(h*.21,Math.max(h*.081,w*.114));
  const parts=[[0,.55,0,shore-ridge],[.55,.754,shore-ridge,shore],[.754,1,shore,h]];
  for(const [a,b,top,bottom] of parts){
   g.drawImage(image,0,H*a,W,H*(b-a),0,top,w,bottom-top+.45)
  }
 }
 const veil=g.createLinearGradient(0,0,0,h);
 for(const [v,c] of [[0,'#01031d23'],[.47,'#02071816'],[.69,'#00051224'],[1,'#0105104a']])veil.addColorStop(v,c);
 g.fillStyle=veil;g.fillRect(0,0,w,h);
 const size=Math.min(w*.52,h*.42);
 haze(g,w*.5,h*.46,size*.9,h*.50,look.base+'24');
 haze(g,w*.5,base.y,size*1.15,h*.072,look.mid+'43');
 haze(g,w*.5,base.y+1,size*.89,h*.033,'#010718da');
 return shore
}

const random=mulberry32(5319);
const mist=Array.from({length:2},(_,k)=>{
 const strip=document.createElement('canvas');strip.width=480;strip.height=180;
 const ink=strip.getContext('2d',{willReadFrequently:true});
 for(let i=0;i<480;i++){
  const t=i/480,y=109+22*Math.sin(t*5.3+2*k)+16*Math.sin(t*11+2*k)+4*Math.cos(31*t);
  const color=k?'#a6ffe7':'#ca87ff';
  const gradient=ink.createLinearGradient(i,y-123,i,y+17);
  gradient.addColorStop(0,color+'00');gradient.addColorStop(.66,color+'33');
  gradient.addColorStop(.86,color+'ae');gradient.addColorStop(1,color+'00');
  ink.fillStyle=gradient;ink.globalAlpha=(.57+.38*random())*Math.sin(t*Math.PI)**.7;
  ink.fillRect(i,0,1,180)
 }
 return strip
});
export function aurora(g,w,h,time,shore,look){
 g.save();g.globalCompositeOperation='screen';
 for(let i=0;i<2;i++){
  g.save();
  if(i){g.translate(w,0);g.scale(-1,1)}
  const phase=time*.26+i*4,shift=w*(.058*Math.sin(phase)-.12);
  const y=h*(-.089+.061*Math.cos(phase*.72));
  const length=w*.58,depth=h*.59;
  g.globalAlpha=.42+.13*Math.sin(phase);
  g.drawImage(mist[i],shift,y,length,depth);
  g.globalAlpha=.32+.1*Math.cos(phase*1.38);
  haze(g,w*(.15+.035*Math.cos(phase)),h*.225,w*.235,h*.28,look.mid+'7e');
  // Throw the drifting curtain onto the lake. Each slice has an independent
  // phase and a shorter amplitude towards the distant shore.
  const span=h-shore;
  for(let n=0;n<22;n++){
   const u=n/22,dx=w*u*(.012*Math.sin(n*2.31+time*1.3)+.011*Math.sin(n*.93-time*.75));
   g.globalAlpha=(.09+.13*Math.cos(n*.85+time*.65)**2)*(.4+.6*u);
   g.drawImage(mist[i],0,159-u*133,480,7,shift+dx,shore+u*span,length,span/22+.6)
  }
  g.restore()
 }
 g.restore()
}
