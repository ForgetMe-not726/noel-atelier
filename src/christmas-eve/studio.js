import {navigateStudio} from './chapters.js';
import {filmStudio} from './film.js';
import {drawPhotos,paintPhotos,setupPhotos,wallVisible} from './photos.js';
import atlasURL from '../../christmas-studio/ornaments.png';
import {sceneArt,paintSpruce} from './plates.js';
import {starField} from './stardust.js';
import {illuminateOrbit,crownGlow,orbitSample} from './luminous-orbit.js';
import {camera,palettes,bulbs,hangers,aspect,orbitProjector} from './model.js';
import {landscape,haze} from './paper.js';
import {mulberry32} from '../utils/random.js';
const $=s=>document.querySelector(s),stage=$('.scene'),rng=mulberry32(1984);
const software={willReadFrequently:true};
let fx=$('#weather'),rear=$('#orbit-back'),land=$('#land');
let g=fx.getContext('2d',software),back=rear.getContext('2d',software),repaint=false;
let stars,art,shore=0;
function loadScene(){
 if(stars)return;
 stars=starField(camera,orbitProjector);
 art=sceneArt();
 art.ready.then(()=>{if(document.body.dataset.page!=='home')fit(d)}).catch(error=>{
  console.error('无法载入冬夜场景',error);
  if(document.body.dataset.page!=='home')fit(d)
 });
}
let toScreen,ignitedAt=null,growth=1;
let model=$('#model');
let solid=false,scheme=0,orn=[0],time=0,last=null,frame=0,w=0,h=0,d=1,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let lamps=[],previous=null,transitionAt=0;
const snow=Array.from({length:96},(_,i)=>({x:rng(),y:rng(),stage:i%3,p:rng()*6}));
function circle(x,y,r,col){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()}
function fit(pixelRatio){
 const width=stage.clientWidth,height=stage.clientHeight;if(!width||!height)return;
 // Bound interactive canvas allocations independently of the export resolution.
 w=width;h=height;d=pixelRatio??Math.min(devicePixelRatio,1.6,Math.sqrt(1600000/(w*h)));
 loadScene();
 aspect(w,h,wallVisible(),stage.parentElement.id==='portrait');
 toScreen=orbitProjector(w,h);
 shore=landscape(land,w,h,d,looks[scheme],art.lake,toScreen);
 paintPhotos(document.getElementById('photo-layer'),w,h,d);
 fx.width=w*d;fx.height=h*d;g.setTransform(d,0,0,d,0,0);
 rear.width=w*d;rear.height=h*d;back.setTransform(d,0,0,d,0,0);
 stars.resize(w,h,d);
 lamps=bulbs.map((v,i)=>{
  const point={};toScreen(v.x,v.y,v.z,point);
  return {...point,level:v.y,p:i*2.25+.3,front:v.z*.981+v.x*.193}
 });
 renderTree();draw(performance.now())
}
const orbitPoint={x:0,y:0};

const atlas=new Image();atlas.onload=()=>draw(performance.now());atlas.src=atlasURL;
const spinSpeed=.28;
const looks=[
 {base:'#d782a7',mid:'#ffb5ce',ice:'#fff1ed'},
 {base:'#5ea38b',mid:'#b8e6bc',ice:'#fff2cf'},
 {base:'#b95170',mid:'#ff9b99',ice:'#fff0cb'},
 {base:'#77a6d7',mid:'#b5deff',ice:'#f0fbff'}
];
function polarStar(){
 toScreen(.012,4.55,0,orbitPoint);const x=orbitPoint.x,y=orbitPoint.y;toScreen(.012,4.834,0,orbitPoint);const r=Math.min(y-orbitPoint.y,w*.062);
 const l=looks[scheme];crownGlow(g,x,y,r,l,time);
 g.save();g.translate(x,y);
 const facet=['#ffffff',l.mid,'#fffdf8',l.ice];const vertices=[];
 for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2;
  const len=i%2?.255:i%4===0?(i%8===0?1.46:1.07):.48;vertices.push([Math.cos(a)*r*len,Math.sin(a)*r*len])}
 vertices.forEach((p,i)=>{g.fillStyle=facet[i%4];g.beginPath();g.moveTo(0,0);g.lineTo(...p);g.lineTo(...vertices[(i+1)%16]);g.fill()});
 g.restore()
}
function lampWave(ctx,r,phase){
 const l=looks[scheme],pulse=.53+.35*Math.sin(phase);
 ctx.save();ctx.globalAlpha*=pulse;haze(ctx,0,0,r*2,r*2,l.mid+'ac');ctx.restore();
 ctx.save();ctx.beginPath();ctx.arc(0,0,r*.97,0,Math.PI*2);ctx.clip();
 for(let band=-1;band<=1;band++){
  ctx.beginPath();for(let n=0;n<=16;n++){const x=n/8-1,y=band*.54+.24*Math.sin(phase+x*3.1)+.12*x*x;
   if(n===0)ctx.moveTo(x*r,y*r);else ctx.lineTo(x*r,y*r)}
  ctx.strokeStyle=l.ice;ctx.lineWidth=Math.max(.65,r*.13);ctx.stroke()
 }ctx.restore()
}function decorations(){
 if(!atlas.naturalWidth)return;
 const phase=time*spinSpeed,cs=Math.cos(phase),sn=Math.sin(phase);
 const items=hangers.map((p,i)=>{
  const x=p.x*cs+p.z*sn,z=p.z*cs-p.x*sn;
  return {p,i,x,z,depth:x*.193+z*.981};
 }).sort((a,b)=>a.depth-b.depth);
 for(const {p,i,x,z,depth} of items){
  if(p.y>growth*4.8||(!p.bauble && !orn.length))continue;
  const context=depth<0?back:g;
  toScreen(x,p.y,z,orbitPoint);const px=orbitPoint.x,py=orbitPoint.y;
  toScreen(x,p.y+p.size,z,orbitPoint);const radius=Math.min(py-orbitPoint.y,w*.024)*(wallVisible()?.84:1);
  const side=Math.round((phase+i*.61)*16/(2*Math.PI))%16;
  context.save();context.globalAlpha=depth<0?.77:1;
  context.translate(px,py);context.rotate(.035*Math.sin(time*.73+i*1.28));
  context.beginPath();context.moveTo(0,-radius*.93);context.lineTo(0,-radius*1.55);
  context.strokeStyle='#bfaf88';context.lineWidth=Math.max(.5,radius*.06);context.stroke();

  context.drawImage(atlas,64*side,64*(p.bauble?scheme:4+orn[(i>>1)%orn.length]),64,64,-radius*1.65,-radius*1.65,radius*3.3,radius*3.3);if(p.bauble)lampWave(context,radius,time*1.9+i*.72);context.restore();
 }
}
function draw(now){
 const l=looks[scheme];if(!w||!h||!stars)return;
 growth=ignitedAt===null?1:Math.min(1,(time-ignitedAt)/5.6);
 if(growth>=1)ignitedAt=null;
 const cutoff=.02+4.52*growth;
 if(solid&&growth<1){
  toScreen(0,cutoff,0,orbitPoint);
  model.style.maskImage='linear-gradient(to bottom,transparent '+(orbitPoint.y-12)+'px,black '+(orbitPoint.y+12)+'px)'
 }else if(model.style.maskImage)model.style.maskImage='';
 g.clearRect(0,0,w,h);stars.draw(time,solid,l,cutoff);
 illuminateOrbit(g,back,w,h,time,l,toScreen,growth,shore);
 for(const b of lamps){if(b.front<.10||b.level>cutoff)continue;const alpha=.76+.15*Math.sin(time*.62+b.p)+.07*Math.sin(time*.27+b.p*2);g.globalAlpha=alpha;const r=Math.max(.7,Math.min(h,w*1.5)*.0020);if(solid||b.p%3<1){haze(g,b.x,b.y,r*6,r*6,l.mid+'90');circle(b.x,b.y,r,l.ice)}}
 g.globalAlpha=1;
 decorations();
 if(growth>=1)polarStar();
 else{
  orbitSample(1-growth,time,toScreen,orbitPoint);
  const size=Math.max(8,h*.028);crownGlow(g,orbitPoint.x,orbitPoint.y,size,l,time)
 }
 for(const f of snow){const speed=[.012,.023,.047][f.stage],y=((f.y+speed*time)%1)*h,x=((f.x+speed*time*.27)%1)*w+Math.sin(time*.38+f.p)*4,r=[.55,1.02,2.75][f.stage]*Math.max(.65,h/620);
 if(f.stage===2)haze(g,x,y,r*1.6,r*1.6,l.ice+'60');else circle(x,y,r,f.stage?l.ice+'90':l.mid+'66')}
 if(previous){const k=Math.min(1,(now-transitionAt)/460);g.globalAlpha=1-k*k*(3-2*k);g.drawImage(previous,0,0,w,h);g.globalAlpha=1;if(k>=1)previous=null}
}
function step(now){if(document.body.dataset.page==='home')return;if(!paused && last!==null)time+=Math.min(.09,(now-last)/1000);last=now;draw(now);if(!document.hidden&&(!paused||previous))frame=requestAnimationFrame(step)}
function run(){cancelAnimationFrame(frame);last=null;if(document.body.dataset.page==='home')return;if(!document.hidden&&(!paused||previous))frame=requestAnimationFrame(step)}
function treeLayers(){return solid?[rear,model,stars.canvas,fx]:[rear,stars.canvas,model,fx]}
function orderTree(){
 if(!stars)return;
 if(solid)model.after(stars.canvas);else model.before(stars.canvas)
}
function snapshot(){
 if(!stars||!w||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const copy=document.createElement('canvas');copy.width=fx.width;copy.height=fx.height;const c=copy.getContext('2d',software);
 for(const surface of [$('#land'),...treeLayers()])c.drawImage(surface,0,0,copy.width,copy.height);
 previous=copy;transitionAt=performance.now()
}
function choices(id,items,change){
 const box=$(id);items.forEach((item,i)=>{const b=document.createElement('button');b.type='button';b.textContent=item.name??item;b.setAttribute('aria-pressed',i===0);
 if(item.swatch){const s=document.createElement('i');s.style.setProperty('--swatch',item.swatch);b.prepend(s)}
 if(id==='#decor'){const icon=document.createElement('i');icon.setAttribute('aria-hidden','true');icon.style.setProperty('--row',-(4+i)*25+'px');b.prepend(icon)}
 b.onclick=()=>{if(id==='#decor'){
   snapshot();orn=orn.includes(i)?orn.filter(v=>v!==i):[...orn,i].slice(0,2);
   Array.from(box.children).forEach((item,k)=>{item.setAttribute('aria-pressed',orn.includes(k));item.disabled=orn.length===2&&!orn.includes(k)});
   document.getElementById('decor-count').textContent=orn.length+' / 2';draw(performance.now());run();return
  }if(b.getAttribute('aria-pressed')==='true')return;snapshot();change(i);for(const other of box.children)other.setAttribute('aria-pressed',other===b);
  if(w&&h){if(id==='#themes')fit();else renderTree();draw(performance.now())}run()};box.append(b)})
}
function sync(){const b=$('.play');b.dataset.paused=paused;b.setAttribute('aria-label',paused?'播放动画':'暂停动画');b.title=b.getAttribute('aria-label');b.querySelector('span').textContent=paused?'播放':'暂停';run()}
const focusButton=document.getElementById('focus');
function focusMode(active){
 document.body.classList.toggle('focus',active);
 focusButton.setAttribute('aria-pressed',active);
 focusButton.textContent=active?'退出观赏':'沉浸观赏'
}
document.getElementById('ignite').onclick=()=>{
 if(paused){paused=false;sync()}
 ignitedAt=time;draw(performance.now());run()
};
focusButton.onclick=()=>focusMode(!document.body.classList.contains('focus'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('focus'))focusMode(false)});
function renderTree(){
 orderTree();
 paintSpruce(model,art.spruce,w,h,d,toScreen,solid)
}
// Browsers may lose the 2D backing stores along with WebGL. Recreate the
// canvases so the next paint also restores their transforms and draw order.
function recoverCanvas(layer){
 layer.addEventListener('contextlost',event=>{
  event.preventDefault();
  const replacement=layer.cloneNode(false);
  layer.replaceWith(replacement);
  if(layer===land)land=replacement;
  else if(layer===model)model=replacement;
  else if(layer===rear){rear=replacement;back=rear.getContext('2d',software)}
  else{fx=replacement;g=fx.getContext('2d',software)}
  recoverCanvas(replacement);
  if(!repaint){repaint=true;setTimeout(()=>{repaint=false;fit(d)},0)}
 },{once:true})
}
for(const layer of [land,model,rear,fx])recoverCanvas(layer);
orderTree();choices('#forms',['星尘','云杉'],i=>{solid=i===1;orderTree()});choices('#themes',palettes,i=>scheme=i);choices('#decor',['金铃','雪晶','丝绒结','糖杖','松果']);
const greetings=['圣诞快乐','愿你平安喜乐','愿美好如期而至'];
let greeting=greetings[0];
function writeDedication(){
 const name=$('#recipient').value.trim();
 $('output').textContent=name?name+'，'+greeting:greeting
}
for(const text of greetings){
 const option=document.createElement('button');option.type='button';option.textContent=text;
 option.setAttribute('aria-pressed',String(text===greeting));
 option.onclick=()=>{greeting=text;for(const other of $('#greetings').children)other.setAttribute('aria-pressed',String(other===option));writeDedication()};
 $('#greetings').append(option)
}
$('#recipient').oninput=writeDedication;
$('.play').onclick=()=>{paused=!paused;sync()};document.addEventListener('visibilitychange',run);
document.fonts.load('52px Keepsake').then(refreshPrints).catch(error=>console.warn('题字将使用系统字体',error));
function refreshPrints(){
 if(w&&h)paintPhotos(document.getElementById('photo-layer'),w,h,d)
}
document.getElementById('photo-layer').addEventListener('contextrestored',refreshPrints);
setupPhotos(inkOnly=>inkOnly?refreshPrints():fit(),async()=>{
 await Promise.all([document.fonts.ready,atlas.decode(),art.ready,document.fonts.load('52px Keepsake'),document.fonts.load('50px Pinyon')]);
 const ratio=Math.min(2400/Math.max(w,h),Math.sqrt(1600000/(w*h)));
 const W=Math.round(w*ratio),H=Math.round(h*ratio);
 const canvas=document.createElement('canvas');
 canvas.width=W;canvas.height=H;
 // Paint and snapshot a single frame without resizing any live layers.
 cancelAnimationFrame(frame);
 try{
  const ink=canvas.getContext('2d',software);
  for(const layer of [land,...treeLayers()])ink.drawImage(layer,0,0,W,H);
  ink.save();ink.scale(W/w,H/h);drawPhotos(ink,w,h);ink.restore();
  ink.textAlign='center';
  ink.fillStyle=looks[scheme].ice;ink.font=(H*.053)+'px Pinyon, cursive';ink.fillText('Merry Christmas',W/2,H*.931,W*.85);
  ink.font=(H*.021)+'px SimSun,serif';ink.fillText($('output').textContent,W/2,H*.972,W*.87);
  if(ink.isContextLost()||!ink.getImageData(0,0,1,1).data[3])throw Error('Scene canvas unavailable');
  const png=canvas.toDataURL('image/png');
  if(!png.startsWith('data:image/png;base64,'))throw Error('PNG encoder failed');
  const bytes=Uint8Array.from(atob(png.slice(22)),ch=>ch.charCodeAt(0));
  return new Blob([bytes],{type:'image/png'})
 }finally{run()}
});new ResizeObserver(()=>{if(document.body.dataset.page!=='home'&&(stage.clientWidth!==w||stage.clientHeight!==h))fit()}).observe(stage);sync();

// The recipe fragment contains visual choices only and stays out of HTTP requests.
function restoreRecipe(){
const recipe=new URLSearchParams(location.hash.slice(1)).get('noel');
const match=recipe?.match(/^([01])-([0-3])-([0-4]{0,2})$/);
if(match){
 byIdChoice('forms',Number(match[1]));byIdChoice('themes',Number(match[2]));
 const wanted=new Set([...match[3]].map(Number));
 for(const k of [...orn])if(!wanted.has(k))byIdChoice('decor',k);
 for(const k of wanted)if(!orn.includes(k))byIdChoice('decor',k)
}
}
restoreRecipe();window.addEventListener('hashchange',restoreRecipe);
function byIdChoice(id,i){document.getElementById(id).children[i].click()}const film=filmStudio({
 stage,treeLayers,getTime:()=>time,recipeLink:()=>{const url=new URL(location.href);url.hash='noel='+Number(solid)+'-'+scheme+'-'+orn.join('');return url.href},resize:()=>stage.parentElement.id==='portrait'?fit(Math.max(1,720/stage.clientWidth)):fit(),ready:()=>Promise.all([art.ready,atlas.decode()]),
 animation:play=>{const wasPlaying=!paused;paused=!play;sync();return wasPlaying},
 drawSource:()=>draw(performance.now()),look:()=>looks[scheme],
 projectAt:(x,y,z)=>{const screen={};toScreen(x,y,z,screen);return {x:screen.x/w,y:screen.y/h}}
});

navigateStudio({film,onPage:page=>{
 ignitedAt=null;growth=1;model.style.maskImage='';
 if(page!=='home'&&page!=='film')fit();
 if(page!=='film')run()
}});
