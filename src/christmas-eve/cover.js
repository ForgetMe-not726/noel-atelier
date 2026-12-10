import {mulberry32} from '../utils/random.js';
const gold='#d2b988';
function ellipse(g,x,y,rx,ry,rotation,color,width=1){
 g.beginPath();g.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);g.strokeStyle=color;g.lineWidth=width;g.stroke()
}
function glass(g,x,y,r,hue,pattern){
 g.save();g.translate(x,y);g.scale(r,r);
 const metal=g.createLinearGradient(-.18,0,.19,0);['#776948','#f4df9f','#997c51','#ead0a1','#66573e'].forEach((c,i)=>metal.addColorStop(i/4,c));
 ellipse(g,0,-1.12,.085,.10,0,'#cfb886',.012);g.strokeStyle='#b5a17c';g.lineWidth=.007;g.beginPath();g.moveTo(0,-1.19);g.lineTo(0,-12);g.stroke();
 const grd=g.createRadialGradient(-.48,-.49,.035,.06,.08,1.14);
 [hue[0],hue[1],hue[2],hue[3],hue[1]].forEach((c,i)=>grd.addColorStop([0,.18,.58,.83,1][i],c));
 g.fillStyle=grd;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();g.save();g.clip();
 for(let i=-8;i<=8;i++){
  if(pattern){ellipse(g,i*.115,0,.08+Math.abs(i)*.10,1.02,-.12,'#efcfa956',.009)}
  else{g.beginPath();for(let k=-42;k<=42;k++){const u=k/40,v=i*.19+.09*Math.cos(u*6+i*.5)+.16*u*u;k===-42?g.moveTo(u,v):g.lineTo(u,v)}g.lineWidth=.014;g.strokeStyle='#f5dcaf94';g.stroke()}
 }
 g.restore();g.fillStyle=metal;g.fillRect(-.16,-1.08,.32,.15);
 for(let j=0;j<7;j++){g.fillStyle='#4e413b66';g.fillRect(-.14+j*.045,-1.05,.009,.10)}
 g.restore()
}
function pine(g,x,y,length,angle,rand){
 g.save();g.translate(x,y);g.rotate(angle);
 for(let i=0;i<65;i++){
  const u=i/65,px=length*u,py=length*.1*u*u;
  for(const side of [-1,1]){
   const len=length*(.20-.13*u)*(.7+.5*rand()),dx=len*.73,dy=len*side;
   g.strokeStyle='#766c48';g.lineWidth=1;g.beginPath();g.moveTo(px,py);g.lineTo(px+dx,py+dy);g.stroke();
   for(let n=0;n<13;n++){const f=n/13,sx=px+dx*f,sy=py+dy*f;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+len*(.14+.16*rand()),sy+side*len*(.12+.14*rand()));g.strokeStyle=['#40533d','#5a6448','#303e2f','#80805a'][Math.floor(rand()*4)];g.stroke()}
  }
 }
 g.restore()
}
// A wide satin ribbon turns edge-on between the two folds.
function satin(g,w,h){
 const point=t=>({x:w*(.70+.52*t-.12*Math.sin(t*Math.PI*2.5)),y:h*(1.13-.23*Math.sin(t*Math.PI*1.65)-.21*t)});
 for(let i=0;i<230;i++){
  const t=i/230,n=(i+1)/230,p=point(t),q=point(n),angle=t*Math.PI*3.3-.6;
  const width=h*.046,dx=Math.sin(angle)*width*.61,dy=Math.cos(angle)*width;
  const dx2=Math.sin(n*Math.PI*3.3-.6)*width*.61,dy2=Math.cos(n*Math.PI*3.3-.6)*width;
  const shine=(.5+.5*Math.cos(angle-.75))**3;
  const shade=g.createLinearGradient(p.x-dx,p.y-dy,p.x+dx+.01,p.y+dy+.01);
  shade.addColorStop(0,'hsl(351,39%,'+(17+shine*11)+'%)');shade.addColorStop(.56,'hsl(352,45%,'+(22+shine*21)+'%)');shade.addColorStop(1,'hsl(348,44%,'+(13+shine*14)+'%)');
  g.fillStyle=shade;g.beginPath();g.moveTo(p.x-dx,p.y-dy);g.lineTo(q.x-dx2,q.y-dy2);g.lineTo(q.x+dx2+.6,q.y+dy2);g.lineTo(p.x+dx,p.y+dy);g.fill();
  g.strokeStyle='#e3bb7248';g.lineWidth=.9;g.beginPath();g.moveTo(p.x+dx,p.y+dy);g.lineTo(q.x+dx2,q.y+dy2);g.stroke()
 }
}export function paintCover(){
 const canvas=document.getElementById('frontispiece'),w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const d=Math.min(1.6,devicePixelRatio);canvas.width=w*d;canvas.height=h*d;const g=canvas.getContext('2d');g.scale(d,d);
 const rand=mulberry32(1821),compact=w<700;
 const wash=g.createRadialGradient(w*.5,h*.43,5,w*.49,h*.42,Math.max(w,h)*.79);wash.addColorStop(0,'#62232f');wash.addColorStop(.52,'#391723');wash.addColorStop(1,'#190f19');g.fillStyle=wash;g.fillRect(0,0,w,h);
 for(let i=0;i<11500;i++){g.fillStyle=rand()>.5?'#ffe1b109':'#1708170d';g.fillRect(rand()*w,rand()*h,.6+rand()*1.4,1)}
 // Long engraved curves trace the arcs of the hanging ornaments.
 for(let j=0;j<2;j++)ellipse(g,w*.5,h*.53,w*(compact?.77:.55)+j*6,h*.68+j*5,-.19,'#bfa37535',.8);
 for(let i=0;i<125;i++){
  const x=rand()*w,y=rand()*h,r=(.4+rand()**4*4)*Math.min(1.3,w/640);g.fillStyle='#f0d59d';g.globalAlpha=.2+rand()*.5;
  g.beginPath();g.moveTo(x,y-r*1.5);g.lineTo(x+r*.16,y-r*.16);g.lineTo(x+r,y);g.lineTo(x+r*.16,y+r*.16);g.lineTo(x,y+r*1.5);g.lineTo(x-r*.16,y+r*.16);g.lineTo(x-r,y);g.lineTo(x-r*.16,y-r*.16);g.fill()
 }g.globalAlpha=1;
 satin(g,w,h);
 const r=Math.min(w*.115,h*.165);
 glass(g,w*.845,h*(compact?.20:.275),r,['#fae2b1','#cda470','#87623e','#40302b'],true);
 glass(g,w*.96,h*(compact?.34:.49),r*.64,['#e9bbc0','#a34d60','#712b43','#291824'],false);
 glass(g,w*.09,h*.71,r*.81,['#e8d1c0','#a97974','#724853','#33232e'],false);
 glass(g,w*.195,h*.82,r*.40,['#d4d6bf','#82907a','#4d5e4c','#272e2c'],true);
 pine(g,-w*.05,h*.98,w*(compact?.44:.31),-.43,rand);pine(g,w*1.05,h*.02,w*(compact?.38:.25),2.71,rand)
}

