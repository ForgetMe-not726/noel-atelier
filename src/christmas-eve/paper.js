import {mulberry32} from '../utils/random.js';
const gold='#c5ae7c';
export function stationery(){
 const r=mulberry32(198),tile=document.createElement('canvas');tile.width=tile.height=256;
 const g=tile.getContext('2d');for(let i=0;i<19000;i++){g.fillStyle=r()<.5?'rgba(74,50,26,.20)':'rgba(255,255,255,.68)';let x=r()*256,y=r()*256;g.fillRect(x,y,.4+2*r(),.3+1.2*r())}
 document.body.style.setProperty('--fiber','url('+tile.toDataURL()+')');
 const s=document.querySelector('#sprig').getContext('2d');s.strokeStyle=gold;s.lineWidth=1.6;
 s.beginPath();s.moveTo(23,91);s.bezierCurveTo(80,95,155,68,252,18);s.stroke();
 for(const [x,y,turn,size] of [[65,90,-1,37],[100,80,-.7,50],[136,69,.42,44],[163,60,-.80,39],[194,47,.26,32]]){
  s.save();s.translate(x,y);s.rotate(turn);s.scale(size,size);s.lineWidth=.034;
  s.beginPath();s.moveTo(0,0);s.quadraticCurveTo(.3,.03,.38,-.22);s.quadraticCurveTo(.59,-.12,.67,-.32);s.quadraticCurveTo(.80,-.21,1,-.25);s.quadraticCurveTo(.86,-.02,.87,.10);s.quadraticCurveTo(.64,.07,.61,.25);s.quadraticCurveTo(.43,.13,.32,.22);s.quadraticCurveTo(.23,.05,0,0);s.stroke();
  s.beginPath();s.moveTo(.05,0);s.quadraticCurveTo(.54,.02,.92,-.20);s.stroke();s.restore()
 }
 for(const [x,y] of [[123,79],[131,85],[114,87]]){s.beginPath();s.arc(x,y,4,0,Math.PI*2);s.stroke()}
}function haze(g,x,y,rx,ry,color){g.save();g.translate(x,y);g.scale(rx,ry);let grd=g.createRadialGradient(0,0,0,0,0,1);grd.addColorStop(0,color);grd.addColorStop(1,'transparent');g.fillStyle=grd;g.fillRect(-1,-1,2,2);g.restore()}
function northernLights(g,w,h,tint){
 // The lower edge of a curtain is thin and bright. The rays fade upwards.
 const veil=document.createElement('canvas');veil.width=520;veil.height=124;
 const ink=veil.getContext('2d');ink.scale(520/w,124/(h*.31));
 for(let layer=0;layer<2;layer++){
  for(let i=0;i<=360;i++){
   const u=i/360,x=u*w,wing=Math.min(1,Math.abs(u-.5)*3.3);
   const wave=Math.sin(u*9.4+.2)+.38*Math.sin(u*22.3);
   const y=h*(.106+wave*.045+layer*.026),len=h*(.08+.065*wing+.027*Math.cos(u*26));
   const glow=ink.createLinearGradient(x,y-len,x,y+len*.12);
   const c=layer?tint:'#63dcb8';glow.addColorStop(0,c+'00');glow.addColorStop(.68,c+'47');glow.addColorStop(.90,c+'bc');glow.addColorStop(1,c+'00');
   ink.globalAlpha=(.13+.33*wing*wing)*(.72+.28*Math.cos(u*92+wave*4));ink.fillStyle=glow;
   ink.beginPath();ink.moveTo(x,y+len*.12);ink.lineTo(x+len*.4,y-len);ink.lineTo(x+len*.4+w/285,y-len);ink.lineTo(x+w/285,y+len*.12);ink.fill()
  }
 }
 g.save();g.globalCompositeOperation='screen';g.filter='blur('+Math.max(2,h*.006)+'px)';g.drawImage(veil,0,0,w,h*.31);g.restore()
}
export function landscape(canvas,w,h,d=Math.min(1.6,devicePixelRatio),tint='#dc91ba'){
 const r=mulberry32(1968);canvas.width=w*d;canvas.height=h*d;const g=canvas.getContext('2d');g.scale(d,d);
 const sky=g.createLinearGradient(0,0,0,h);for(const [n,c] of [[0,'#080b1c'],[.38,'#10172c'],[.64,'#253446'],[.78,'#384c5b'],[1,'#788694']])sky.addColorStop(n,c);g.fillStyle=sky;g.fillRect(0,0,w,h);
 northernLights(g,w,h,tint);haze(g,w*.16,h*.52,w*.38,h*.21,'#ac927532');
 for(let i=0;i<60;i++){g.fillStyle='rgba(239,225,192,'+(.11+r()*.30)+')';g.fillRect(r()*w,r()*h*.36,.6+r(),.7)}
 g.save();g.filter='blur('+Math.max(1,h*.0035)+'px)';
 for(let row=0;row<2;row++){const floor=h*(.63+row*.06);for(let i=0;i<105;i++){const x=r()*w,hh=(.025+r()*.18)*h,ww=hh*(.14+r()*.07);g.fillStyle=row?'#31413e':'#495855';g.beginPath();g.moveTo(x,floor-hh);for(let j=1;j<=8;j++){const u=j/8;g.lineTo(x+ww*u,floor-hh*(1-u));g.lineTo(x+ww*u*.55,floor-hh*(1-u)-hh*.025)}g.lineTo(x-ww,floor);for(let j=7;j>=1;j--){const u=j/8;g.lineTo(x-ww*u*.56,floor-hh*(1-u));g.lineTo(x-ww*u,floor-hh*(1-u))}g.fill()}}
 for(const [u,v,z] of [[.14,.66,.072],[.21,.665,.045],[.86,.652,.052]]){const x=u*w,y=v*h,s=z*h;g.fillStyle='#3a403a';g.fillRect(x-s*.62,y-s*.74,s*1.28,s*.66);g.fillStyle='#534b40';g.fillRect(x+s*.24,y-s*1.24,s*.13,s*.33);g.fillStyle='#89918a';g.beginPath();g.moveTo(x-s*.75,y-s*.72);g.lineTo(x-s*.21,y-s*1.14);g.lineTo(x+s*.43,y-s*1.12);g.lineTo(x+s*.82,y-s*.72);g.fill();for(let k=0;k<3;k++){let px=x+s*(k*.34-.38),py=y-s*.47;g.fillStyle='#dbb47e';g.fillRect(px,py,s*.11,s*.20);g.fillStyle='#5c5040';g.fillRect(px+s*.047,py,s*.016,s*.20);g.fillRect(px,py+s*.095,s*.11,s*.016);haze(g,px,py,s*.30,s*.28,'#ffc37b46')}}
 g.restore();
 const drift=g.createLinearGradient(0,h*.62,0,h);drift.addColorStop(0,'#758680');drift.addColorStop(.45,'#acb8ae');drift.addColorStop(1,'#80918b');g.fillStyle=drift;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w+4;x+=4)g.lineTo(x,h*(.672+.021*Math.sin(x/w*6.8)));g.lineTo(w,h);g.fill();
 for(let i=0;i<14;i++){const x=w*(.05+i*.074),y=h*(.70+.012*Math.sin(i*.9));g.fillStyle='#626c63';g.fillRect(x,y,h*.004,h*.027);if(i<13){g.strokeStyle='#748078';g.lineWidth=h*.002;g.beginPath();g.moveTo(x,y+h*.011);g.lineTo(x+w*.074,h*(.711+.012*Math.sin((i+1)*.9)));g.stroke()}}
 // Fir garland dips between fence posts, picking up the nearby window light.
 for(let j=0;j<13;j++){
  const x=w*(.05+j*.074),y=h*(.706+.012*Math.sin(j*.9)),nx=x+w*.074,ny=h*(.706+.012*Math.sin((j+1)*.9));
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+nx)/2,(y+ny)/2+h*.017,nx,ny);g.strokeStyle='#3e554d';g.lineWidth=Math.max(.9,h*.003);g.stroke();
  for(let k=1;k<4;k++){const t=k/4,px=x+(nx-x)*t,py=y+(ny-y)*t+h*.034*t*(1-t);
   haze(g,px,py,h*.0045,h*.0055,'#f2cf8d86');g.fillStyle='#dfc89b';g.fillRect(px,py,h*.0017,h*.0021)}
 } const dusk=g.createLinearGradient(0,h*.43,0,h);dusk.addColorStop(0,'#0e1a2b00');dusk.addColorStop(.47,'#0f2133a1');dusk.addColorStop(1,'#0c1b30cf');g.fillStyle=dusk;g.fillRect(0,h*.43,w,h*.57);
 haze(g,w*.50,h*.86,h*.39,h*.065,tint+'32');
 for(let i=0;i<8000;i++){let x=r()*w,y=h*(.70+r()*.30);g.fillStyle=r()<.55?'#24444010':'#fff4db25';g.fillRect(x,y,.4+r()*1.5,.4+r()*.7)}
}
export {haze};



