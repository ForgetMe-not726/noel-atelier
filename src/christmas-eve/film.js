import {orbitSample,crownGlow} from './luminous-orbit.js';
const byId=id=>document.getElementById(id);
const duration=8,clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const v=clamp(x);return v*v*(3-2*v)};
const waitFrame=()=>new Promise(requestAnimationFrame);
function download(blob,name){
 const link=document.createElement('a'),url=URL.createObjectURL(blob);link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function makeScore(){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return null;
 const audio=new Audio(),gain=audio.createGain(),bus=audio.createMediaStreamDestination();gain.gain.value=.21;gain.connect(audio.destination);gain.connect(bus);let notes=[];
 function stop(){notes.forEach(n=>{try{n.stop()}catch{}});notes=[]}
 async function play(){
  stop();await audio.resume();const now=audio.currentTime+.035;
  // F. Gruber, STILLE NACHT. Opening melody in C, two bars, played as
  // music-box bells. Public-domain 1925 hymnal, hymnary.org/hymn/HCoB1925/102.
  const phrase=[[0,67],[.93,69],[1.24,67],[1.86,64],[3.72,67],[4.65,69],[4.96,67],[5.58,64]];
  for(const [beat,key] of phrase){const start=now+beat,f=440*2**((key-69)/12);
   for(const [harmonic,level,tail] of [[1,.5,1.14],[2.99,.11,.42]]){const o=audio.createOscillator(),env=audio.createGain();o.frequency.value=f*harmonic;env.gain.setValueAtTime(.0001,start);env.gain.exponentialRampToValueAtTime(level,start+.012);env.gain.exponentialRampToValueAtTime(.0001,start+tail);o.connect(env);env.connect(gain);o.onended=()=>{o.disconnect();env.disconnect()};o.start(start);o.stop(start+tail);notes.push(o)}
  }
 }
 return {play,stop,bus}
}
export function filmStudio({stage,treeLayers,getTime,recipeLink,resize,ready,animation,drawSource,projectAt,look}){
 const dialog=byId('film-dialog'),portrait=byId('portrait'),frame=document.createElement('canvas'),tree=document.createElement('canvas');
 frame.id='storyframe';frame.width=tree.width=720;frame.height=tree.height=1280;
 const options={willReadFrequently:true};
 const g=frame.getContext('2d',options),ink=tree.getContext('2d',options),W=720,H=1280;
 let start=0,elapsed=8,clock=0,score=null,sound=false,rec=null,stream=null,blob=null,kind='',restore=null,ticket=0,opening=null;
 const home=stage.parentNode,anchor=stage.nextSibling,status=byId('film-status'),record=byId('record'),share=byId('send-film');
 const codecs=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
 const codec=window.MediaRecorder&&frame.captureStream?codecs.find(s=>MediaRecorder.isTypeSupported(s)):null;
 function lines(text,max){let out=[''];for(const ch of text){let i=out.length-1;if(g.measureText(out[i]+ch).width>max&&out[i])out.push(ch);else out[i]+=ch}return out}
 function caption(s,t){
  const wish=byId('wish-line').value.trim()||byId('wish-line').placeholder;
  g.save();g.globalAlpha=ease((s-4.9)/1.1);g.textAlign='center';g.fillStyle=t.ice;g.shadowColor='#142924';g.shadowBlur=6;g.font='69px Pinyon, cursive';g.fillText('Merry Christmas',W/2,1071,W*.81);
  g.font='30px SimSun,serif';g.fillText(document.querySelector('output').textContent,W/2,1120,W*.82);g.font='22px SimSun,serif';
  lines(wish.replace(/\s+/g,' '),W*.79).slice(0,3).forEach((s,i)=>g.fillText(s,W/2,1167+i*30));g.restore()
 }
 function paint(s){
  const tint=look(),rise=ease((s-.3)/4.5),moon=projectAt(0,4.55,0),foot=projectAt(0,0,0);
  const top=moon.y*H,bottom=foot.y*H,span=bottom-top,x=W*moon.x,front=bottom-rise*(span+75);
  g.drawImage(byId('land'),0,0,W,H);g.fillStyle='rgba(3,12,30,'+(.50-.31*rise)+')';g.fillRect(0,0,W,H);
  ink.clearRect(0,0,W,H);for(const layer of treeLayers())ink.drawImage(layer,0,0,W,H);
  ink.globalCompositeOperation='destination-in';const mask=ink.createLinearGradient(0,front-18,0,front+54);mask.addColorStop(0,'transparent');mask.addColorStop(1,'white');ink.fillStyle=mask;ink.fillRect(0,0,W,H);ink.globalCompositeOperation='source-over';
  // A single meteor crosses the cold sky before the garland catches light.
  if(s<1.32){
   const k=ease(s/1.32),px=W*(.20+.44*k),py=H*(.13+.16*k),intensity=Math.sin(Math.PI*k);
   const tail=g.createLinearGradient(px-65,py-49,px,py);tail.addColorStop(0,'transparent');tail.addColorStop(1,tint.ice);
   g.save();g.globalAlpha=intensity*.82;g.strokeStyle=tail;g.lineWidth=2;g.beginPath();g.moveTo(px-65,py-49);g.lineTo(px,py);g.stroke();g.fillStyle=tint.ice;g.beginPath();g.arc(px,py,2.6,0,Math.PI*2);g.fill();g.restore()
  }
  g.drawImage(tree,0,0);g.save();g.globalAlpha=ease((s-3.7)/1.2);g.drawImage(byId('photo-layer'),0,0,W,H);g.restore();
  if(s>.22&&s<5.24){const level=ease((s-.22)/.55)*(1-ease((s-4.50)/.74));
   for(let j=24;j>=0;j--){const u=1-clamp(rise-j*.0018),point={};
    orbitSample(u,getTime(),(x,y,z,out)=>{const p=projectAt(x,y,z);out.x=p.x*W;out.y=p.y*H},point);
    const xx=point.x,yy=point.y;g.globalAlpha=level*(1-j/26);
    g.beginPath();g.arc(xx,yy,1.1+(1-j/25)*3,0,Math.PI*2);g.fillStyle=j?tint.mid:tint.ice;g.fill();
    if(j===0){crownGlow(g,xx,yy,18,tint,s);const glow=g.createRadialGradient(xx,yy,0,xx,yy,26);glow.addColorStop(0,tint.mid+'cb');glow.addColorStop(1,'transparent');g.fillStyle=glow;g.fillRect(xx-26,yy-26,52,52)}
   }g.globalAlpha=1
  }
  const dark=g.createLinearGradient(0,H*.71,0,H);dark.addColorStop(0,'transparent');dark.addColorStop(.7,'#041024d9');dark.addColorStop(1,'#041024');g.fillStyle=dark;g.fillRect(0,H*.71,W,H*.29);
  g.textAlign='center';g.fillStyle='#f1ddb4';g.font='34px Instrument, Georgia';g.fillText('Noël Atelier',W/2,87);
  g.strokeStyle='#dfc59977';g.lineWidth=1;g.beginPath();g.moveTo(W*.39,112);g.lineTo(W*.61,112);g.stroke();
  const burst=clamp(1-Math.abs(s-4.86)/.78);
  if(burst>0){g.save();g.translate(x,top);g.strokeStyle=tint.ice;for(let k=0;k<12;k++){g.rotate(Math.PI/6);g.globalAlpha=burst*.77;const reach=(1-burst)*76+24;g.beginPath();g.moveTo(0,-reach*.6);g.lineTo(0,-reach);g.stroke()}g.restore()}
  caption(s,tint);
  byId('act').textContent=s<1?'引光':s<4.9?'绕树点灯':s<6?'极星亮起':'落款';
  dialog.style.setProperty('--progress',String(clamp(s/duration)))
 }
 function tick(now){if(!dialog.open)return;elapsed=Math.min(duration,(now-start)/1000);paint(elapsed);
  if(rec?.state==='recording'&&elapsed>=duration){rec.stop();score?.stop()}
  clock=requestAnimationFrame(tick)
 }
 function reset(){start=performance.now();elapsed=0;if(sound)score?.play().catch(()=>{status.textContent='八音盒暂时无法播放'})}
 function lock(on){for(const id of ['replay','wish-line','music','cover'])byId(id).disabled=on;record.disabled=on||!codec;record.textContent=on?'正在录制…':'保存竖屏短片'}
 function clearShare(){blob=null;share.hidden=true}
 function release(){stream?.getTracks().forEach(t=>t.stop());stream=null;rec=null}
 function abort(){ticket++;if(rec?.state==='recording')rec.stop();release();score?.stop();lock(false)}
 async function open(){
  if(dialog.open)return;
  clearShare();byId('recipe-url').hidden=true;status.textContent='';restore=animation(true);dialog.show();portrait.append(stage);stage.append(frame);
  const pending=(async()=>{await waitFrame();resize();await Promise.all([ready(),document.fonts.ready,document.fonts.load('69px Pinyon')]);drawSource()})();opening=pending;await pending;if(opening!==pending||!dialog.open)return;
  reset();if(matchMedia('(prefers-reduced-motion: reduce)').matches)start-=duration*1000;
  cancelAnimationFrame(clock);clock=requestAnimationFrame(tick);lock(false);
  if(!codec)status.textContent='此浏览器支持保存竖屏封面'
 }
 function close(){if(!dialog.open)return;dialog.close();cleanup()}
 function cleanup(){abort();cancelAnimationFrame(clock);frame.remove();home.insertBefore(stage,anchor);resize();animation(restore);clearShare()};
 byId('close-film').onclick=()=>{location.hash='tree'};
 byId('replay').onclick=()=>{status.textContent='';reset()};
 byId('wish-line').oninput=clearShare;
 byId('music').onclick=async()=>{if(!score)score=makeScore();if(!score){status.textContent='此浏览器无法开启八音盒';return}sound=!sound;byId('music').setAttribute('aria-pressed',String(sound));byId('music').textContent=sound?'关闭八音盒':'开启八音盒';clearShare();if(sound)reset();else score.stop()};
 byId('cover').onclick=async()=>{try{await opening;paint(duration);const image=await new Promise((resolve,reject)=>frame.toBlob(b=>b?resolve(b):reject(Error('PNG'))));download(image,'Noël Atelier · 点灯封面.png');status.textContent='封面已保存'}catch{status.textContent='封面导出失败，请重试'}};
 record.onclick=async()=>{
  if(!codec||rec)return;const current=++ticket;lock(true);clearShare();
  try{
   await opening;if(current!==ticket)return;
   stream=frame.captureStream(24);if(sound&&score)stream.addTrack(score.bus.stream.getAudioTracks()[0].clone());
   const recorder=new MediaRecorder(stream,{mimeType:codec,videoBitsPerSecond:5000000});rec=recorder;const parts=[];
   recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
   recorder.onerror=()=>{if(current===ticket){abort();status.textContent='录制失败，可重试或保存封面'}};
   recorder.onstop=()=>{if(current!==ticket)return;kind=recorder.mimeType.includes('mp4')?'mp4':'webm';const result=new Blob(parts,{type:recorder.mimeType});release();lock(false);
    if(!result.size){status.textContent='短片为空，请重试';return}
    blob=result;download(blob,'Noël Atelier · 点灯.'+kind);status.textContent='短片已保存 · 720 × 1280';
    share.hidden=!navigator.canShare?.({files:[new File([blob],'Christmas Eve.'+kind,{type:blob.type})]})
   };
   reset();paint(0);recorder.start();status.textContent='录制期间请保持此窗口可见'
  }catch{abort();status.textContent='录制未能开始，可重试或保存封面'}
 };
 const copy=byId('copy-recipe');copy.hidden=!/^https?:$/.test(location.protocol);
 copy.onclick=async()=>{const url=recipeLink();try{await navigator.clipboard.writeText(url);status.textContent='同款链接已复制，只包含树形、配色与挂饰'}catch{const field=byId('recipe-url');field.hidden=false;field.value=url;field.select();status.textContent='可复制选中的链接'}}; share.onclick=async()=>{if(!blob)return;try{await navigator.share({files:[new File([blob],'Christmas Eve.'+kind,{type:blob.type})]})}catch(e){if(e.name!=='AbortError')status.textContent='请使用已保存的短片分享'}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&rec){abort();status.textContent='录制已中断，可重新保存短片'}});
 return {open,close};
}
