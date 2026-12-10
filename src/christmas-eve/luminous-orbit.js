import {mulberry32} from '../utils/random.js';

const random=mulberry32(901),tau=Math.PI*2,count=600;
const sparks=Array.from({length:500},()=>({u:random(),side:random()-.5,lift:random()-.5,seed:random()}));
const floorDust=Array.from({length:1450},(_,i)=>({angle:random()*tau,r:[1.55,1.92,2.27][i%3]+(random()+random()-1)*.069,seed:random()}));
const samples=Array.from({length:count+1},()=>({x:0,y:0,depth:0}));
const screen={};
const sparkleCache=new Map();
function jewel(look){
 if(sparkleCache.has(look))return sparkleCache.get(look);
 const sprite=document.createElement('canvas');sprite.width=sprite.height=100;const ink=sprite.getContext('2d');
 ink.translate(50,50);const halo=ink.createRadialGradient(0,0,0,0,0,48);
 halo.addColorStop(0,'#ffffff');halo.addColorStop(.07,look.ice);halo.addColorStop(.18,look.mid+'bb');halo.addColorStop(.47,look.base+'49');halo.addColorStop(1,look.base+'00');
 ink.fillStyle=halo;ink.fillRect(-48,-48,96,96);
 for(let i=0;i<8;i++){ink.save();ink.rotate(i*Math.PI/4);const reach=i%2?21:46;
  const beam=ink.createLinearGradient(0,0,reach,0);beam.addColorStop(0,'#ffffff');beam.addColorStop(.24,look.ice+'e0');beam.addColorStop(1,look.mid+'00');
  ink.fillStyle=beam;ink.beginPath();ink.moveTo(0,-2);ink.lineTo(reach,0);ink.lineTo(0,2);ink.fill();ink.restore()}
 sparkleCache.set(look,sprite);return sprite
}
function stroke(ctx,path,color,width){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(path)}
export function orbitSample(u,time,project,out){
 const r=.025+1.92*u**.87,a=u*tau*4.75-time*.54;
 const x=r*Math.cos(a),z=r*Math.sin(a);
 project(x,4.42-4.03*u,z,out);out.depth=x*.193+z*.981
}
export function illuminateOrbit(g,back,w,h,time,look,project,growth){
 const unit=Math.max(.62,h/690),flare=jewel(look),front=new Path2D(),rear=new Path2D(),filament=new Path2D();
 back.clearRect(0,0,w,h);back.save();g.save();g.lineCap=back.lineCap='round';
 // Two irregular powdered tracks on the snow, with moving pools of reflected light.
 for(let j=0;j<3;j++){
  const radius=1.55+.36*j;
  for(let k=0;k<3;k++){
   const arc=new Path2D(),offset=time*.22+k*tau/3+j*.72;
   for(let n=0;n<34;n++){
    const a=offset+n*.032,r=radius+.025*Math.sin(a*4+time*.34);
    project(r*Math.cos(a),.018,r*Math.sin(a),screen);
    if(n===0)arc.moveTo(screen.x,screen.y);else arc.lineTo(screen.x,screen.y)
   }
   stroke(back,arc,look.mid+'1c',3.9*unit);stroke(back,arc,look.ice+'64',.73*unit)
  }
 }
 for(const p of floorDust){
  const radius=p.r+.047*Math.sin(4*p.angle+time*.34),a=p.angle+time*.085;
  project(radius*Math.cos(a),.015+Math.sin(p.angle*7)*.009,radius*Math.sin(a),screen);
  const crest=(.5+.5*Math.cos(a*3-time*.74))**3;
  back.fillStyle=p.seed>.70?look.ice:look.mid;back.globalAlpha=(.12+.56*crest)*(.32+.68*p.seed);
  back.fillRect(screen.x,screen.y,(.5+p.seed*1.8)*unit,.65*unit)
 }
 back.globalAlpha=1;
 for(let i=0;i<=count;i++){
  const p=samples[i],u=i/count;orbitSample(u,time,project,p);
  if(!i||u<1-growth)continue;
  const prev=samples[i-1],line=p.depth>0?front:rear;
  if(i===1||i===Math.ceil((1-growth)*count)||(prev.depth>0)!==(p.depth>0))line.moveTo(prev.x,prev.y);
  line.lineTo(p.x,p.y);
  if(p.depth>0){const flutter=Math.sin(u*63+time*.77);if(i===1||i===Math.ceil((1-growth)*count)||prev.depth<=0)filament.moveTo(prev.x,prev.y);
   filament.lineTo(p.x+unit*Math.cos(u*76-time*.52)*2.5,p.y+unit*(2.4+4.1*flutter))}
 }
 const tint=g.createLinearGradient(w*.4,h*.95,w*.58,h*.12);
 tint.addColorStop(0,look.base);tint.addColorStop(.29,look.mid);tint.addColorStop(.48,look.ice);tint.addColorStop(.69,look.mid);tint.addColorStop(1,look.ice);
 stroke(back,rear,look.mid+'44',3*unit);stroke(back,rear,look.ice+'98',.78*unit);
 // Translucent outer fibres remain visible between the sharply lit moving heads.
 stroke(g,front,look.base+'1e',12*unit);stroke(g,front,look.mid+'42',5.5*unit);
 stroke(g,front,tint,1.65*unit);stroke(g,filament,look.mid+'9a',.78*unit);
 const phase=time*.104;
 for(const s of sparks){
  const u=(s.u+1-(phase*.19)%1)%1,p=samples[Math.round(u*count)];
  if(u<1-growth)continue;
  const ctx=p.depth<0?back:g,crest=(.5+.5*Math.cos((u+phase)*tau*4))**4;
  const spread=(3+9*u)*unit,px=p.x+s.side*spread,py=p.y+s.lift*spread;
  ctx.globalAlpha=(.22+.78*crest)*(.3+.7*s.seed);ctx.fillStyle=s.seed>.48?look.ice:look.mid;
  const size=(.55+1.28*s.seed)*unit;ctx.fillRect(px,py,size,size)
 }
 g.globalAlpha=back.globalAlpha=1;
 for(let head=0;head<4;head++){
  const u=(head*.25+.93-phase%1+1)%1,fade=Math.min(1,u/.026,(1-u)/.033);
  if(u<1-growth)continue;
  // Reconstruct each tail on the helix itself so that it turns behind the tree.
  for(let j=15;j>=0;j--){
   const index=Math.round((u+j*.0023)*count);if(index+2>count)continue;
   const p=samples[index],q=samples[index+2],ctx=p.depth>=0?g:back,k=1-j/16;
   ctx.globalAlpha=k*fade;ctx.strokeStyle=look.ice;ctx.lineWidth=(.75+2.2*k)*unit;
   ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()
  }
  const p=samples[Math.round(u*count)],ctx=p.depth>=0?g:back;
  const r=(head===2?35:20+head*3)*unit;ctx.globalAlpha=fade*(p.depth>=0?1:.63);ctx.drawImage(flare,p.x-r,p.y-r,r*2,r*2);
  g.globalAlpha=back.globalAlpha=1
 }
 back.restore();g.restore()
}

export function crownGlow(ctx,x,y,r,look,time){
 const size=r*(2.4+.12*Math.sin(time*.82));
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.77;
 ctx.drawImage(jewel(look),x-size*1.25,y-size,size*2.5,size*2);ctx.restore()
}
