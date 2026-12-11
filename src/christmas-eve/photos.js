import {mulberry32} from '../utils/random.js';
const $=id=>document.getElementById(id);
const photos=[];
let visible=false,busy=false,selected=null;
export const wallVisible=()=>visible;
const inscriptions=['Christmas Eve','Noël','December','Winter light','Merry & bright','Under the stars','Joy','With love'];
const grain=document.createElement('canvas');
grain.width=grain.height=144;
const texture=grain.getContext('2d'),r=mulberry32(1217);
for(let i=0;i<5400;i++){
 texture.fillStyle=i%3?'#6c57301a':'#ffffffab';texture.fillRect(r()*144,r()*144,.5+r(),.44+r()*.64)
}
export function paintPhotos(canvas,w,h,d){
 canvas.width=visible?Math.round(w*d):1;canvas.height=visible?Math.round(h*d):1;
 if(!visible)return;
 const g=canvas.getContext('2d',{willReadFrequently:true});g.scale(d,d);
 drawPhotos(g,w,h)
}

// The print, the ink and the emulsion share one local coordinate system
// across the live wall, the exported PNG and the portrait film.
function print(g,photo,i,size){
 const unit=400;
 g.scale(size/unit,size/unit);g.translate(-200,-244);
 const paper=g.createLinearGradient(12,0,367,485);
 paper.addColorStop(0,'#faf8ee');paper.addColorStop(.32,'#fffef6');paper.addColorStop(.85,'#f0ece0');paper.addColorStop(1,'#e2dece');
 g.shadowColor='#000716a3';g.shadowOffsetY=size*.045;g.shadowOffsetX=-size*.018;g.shadowBlur=size*.077;
 g.fillStyle='#cec7b7';g.fillRect(0,3,400,487);
 g.shadowColor='transparent';g.fillStyle=paper;g.fillRect(0,0,400,487);
 g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,400,487);
 g.strokeStyle='#fffef9';g.lineWidth=2;g.strokeRect(2,2,396,482);
 g.fillStyle='#adaaa1';g.fillRect(21,22,358,358);
 g.drawImage(photo.tile,23,24,354,354);
 const gloss=g.createLinearGradient(24,19,284,388);
 gloss.addColorStop(0,'#fff9ed28');gloss.addColorStop(.44,'#fff9ed0d');gloss.addColorStop(.46,'#f2ebce04');gloss.addColorStop(1,'#07142212');
 g.fillStyle=gloss;g.fillRect(23,24,354,354);
 g.strokeStyle='#160c0d36';g.lineWidth=2.6;g.strokeRect(24,25,352,352);
 g.save();g.translate(179,449);g.rotate(i%2?.015:-.025);
 g.font='52px Keepsake, KaiTi, STKaiti, cursive';g.textAlign='center';g.fillStyle='#26344a';
 const line=photo.caption||photo.defaultCaption;
 if(g.measureText(line).width>440){
  const chars=Array.from(line),cut=Math.ceil(chars.length/2);
  g.font='33px Keepsake, KaiTi, STKaiti, cursive';
  g.fillText(chars.slice(0,cut).join(''),0,-24,294);g.fillText(chars.slice(cut).join(''),0,11,294)
 }else g.fillText(line,0,0,287);
 g.restore();
 g.font='21px Georgia,serif';g.fillStyle='#806f59';g.textAlign='right';
 g.fillText(String(i+1).padStart(2,'0'),370,455)
}

export function drawPhotos(g,w,h){
 if(!visible)return;
 const angles=[-.108,.073,.063,-.084,-.054,.117,.091,-.05];
 photos.forEach((photo,i)=>{
  const side=i%2?1:-1,row=i>>1,rows=side===-1?Math.ceil(photos.length/2):Math.floor(photos.length/2);
  const start=Math.min(.194,Math.max(.103,60/h)),step=(.867-start)/rows;
  const size=Math.min(w*(w/h<.8?.222:.206),h*.246,h*step*.703);
  const y=rows===1?(side<0?.426:.489):start+(row+.5)*step+.005*side*(row%2?-1:1);
  const offset=Math.min(.47-size*.58/w,.29+y*.118+(row%2?.015:-.006));
  const x=.5+side*offset;
  g.save();g.translate(x*w,y*h);g.rotate(angles[i]);print(g,photo,i,size);g.restore()
 })
}
export function setupPhotos(redraw,exportScene){
 const input=$('files'),toggle=$('wall'),save=$('save'),status=$('photo-status');
 const editor=$('caption-editor'),caption=$('print-caption');
 caption.oninput=()=>{
  if(!selected)return;
  selected.caption=caption.value.trim();
  redraw(true)
 };
 function sync(message=''){
  toggle.disabled=!photos.length||busy;save.disabled=!visible||busy;
  toggle.setAttribute('aria-pressed',String(visible));toggle.textContent=visible?'隐藏照片墙':'显示照片墙';
  $('import').disabled=busy||photos.length>=8;document.body.classList.toggle('wall',visible);
  status.textContent=(message?message+' · ':'')+photos.length+' / 8';
  const box=$('thumbs');box.replaceChildren();
  if(!photos.includes(selected))selected=photos[0]||null;
  editor.hidden=!selected;caption.disabled=busy;
  if(selected){
   $('caption-label').textContent='照片 '+String(photos.indexOf(selected)+1).padStart(2,'0')+' 题字';
   caption.placeholder=selected.defaultCaption;caption.value=selected.caption
  }
  photos.forEach((photo,index)=>{
   const holder=document.createElement('span');holder.className='print-tile';
   const pick=document.createElement('button');pick.type='button';pick.className='thumb';pick.disabled=busy;
   pick.setAttribute('aria-pressed',String(selected===photo));pick.setAttribute('aria-label','编辑第 '+(index+1)+' 张照片题字');
   const img=new Image();img.src=photo.preview;img.alt='';pick.append(img);
   pick.onclick=()=>{selected=photo;sync();caption.focus()};
   const remove=document.createElement('button');remove.type='button';remove.className='thumb-remove';remove.disabled=busy;
   remove.setAttribute('aria-label','移除第 '+(index+1)+' 张照片');remove.textContent='×';
   remove.onclick=()=>{photos.splice(index,1);if(!photos.length)visible=false;sync();redraw()};
   holder.append(pick,remove);box.append(holder)
  })
 }
 $('import').onclick=()=>input.click();
 input.onchange=async()=>{
  const files=Array.from(input.files);input.value='';if(!files.length)return;
  busy=true;sync('正在读取');let failed=0,added=0;
  for(const file of files){
   if(photos.length>=8)break;
   let bitmap;
   try{
    bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});
    const tile=document.createElement('canvas'),crop=Math.min(bitmap.width,bitmap.height);
    tile.width=tile.height=Math.min(1100,crop);const ctx=tile.getContext('2d');ctx.fillStyle='#eee8da';ctx.fillRect(0,0,tile.width,tile.height);
    ctx.drawImage(bitmap,(bitmap.width-crop)/2,(bitmap.height-crop)/2,crop,crop,0,0,tile.width,tile.height);
    const mini=document.createElement('canvas');mini.width=mini.height=96;mini.getContext('2d').drawImage(tile,0,0,96,96);
    selected={tile,preview:mini.toDataURL('image/jpeg',.82),caption:'',defaultCaption:inscriptions[photos.length]};
    photos.push(selected);added++;
   }catch{failed++}finally{bitmap?.close()}
  }
  busy=false;if(added)visible=true;
  const msg=[];if(failed)msg.push(failed+' 张无法读取');if(files.length>added+failed)msg.push('已达 8 张上限');
  sync(msg.join('，'));redraw()
 };
 toggle.onclick=()=>{visible=!visible;sync();redraw()};
 save.onclick=async()=>{busy=true;sync('正在导出');
  try{const blob=await exportScene();const link=document.createElement('a'),url=URL.createObjectURL(blob);link.href=url;link.download='Noël Atelier · 照片墙.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);busy=false;sync('已导出')}
  catch(err){busy=false;sync('导出失败，请重试');console.error(err)}
 };
 sync()
}
