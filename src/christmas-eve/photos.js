const $=id=>document.getElementById(id);
const photos=[];
let visible=false,busy=false;
export const wallVisible=()=>visible;
export function paintPhotos(canvas,w,h,d){
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
 if(!visible)return;
 const g=canvas.getContext('2d');g.scale(d,d);
 const rows=Math.ceil(photos.length/2);
 const size=Math.min(w*.19,h*.166,rows>2?h*.46/rows:h*.23);
 const portrait=w/h<1.12;
 // Two hanging threads terminate at the last print in each column.
 for(const side of [-1,1]){
  const count=side<0?rows:Math.floor(photos.length/2);if(!count)continue;
  const x=w*(.5+side*(portrait?.356:.334));
  const end=h*(.20+(count-.5)*.61/count)-size*.61;
  g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+side*size*.10,end*.36,x-side*size*.08,end*.69,x,end);
  g.lineWidth=Math.max(.6,h*.001);g.strokeStyle='#c5af8075';g.stroke()
 }
 photos.forEach((photo,i)=>{
  const side=i%2?1:-1,row=Math.floor(i/2),rowCount=side<0?rows:Math.floor(photos.length/2);
  const x=w*(.5+side*(portrait?.356:.334))+(row%2?-1:1)*size*.07;
  const y=h*(.20+(row+.5)*.61/Math.max(1,rowCount));
  const width=size,height=size*1.22,b=size*.058;
  g.save();g.translate(x,y);g.rotate((side*(row%2?-.042:.065))+.012);
  g.shadowColor='#06101380';g.shadowBlur=size*.08;g.shadowOffsetY=size*.042;
  g.fillStyle='#f6f1e6';g.fillRect(-width/2,-height/2,width,height);g.shadowColor='transparent';
  const imageSize=width-b*2;g.drawImage(photo.tile,-width/2+b,-height/2+b,imageSize,imageSize*.98);
  g.fillStyle='#af9978';g.fillRect(-size*.024,-height/2-size*.025,size*.048,size*.09);
  g.restore()
 })
}
export function setupPhotos(redraw,exportScene){
 const input=$('files'),toggle=$('wall'),save=$('save'),status=$('photo-status');
 function sync(message=''){
  toggle.disabled=!photos.length||busy;save.disabled=!visible||busy;
  toggle.setAttribute('aria-pressed',String(visible));toggle.textContent=visible?'隐藏照片墙':'显示照片墙';
  $('import').disabled=busy||photos.length>=8;document.body.classList.toggle('wall',visible);
  status.textContent=(message?message+' · ':'')+photos.length+' / 8';
  const box=$('thumbs');box.replaceChildren();
  photos.forEach(photo=>{const b=document.createElement('button');b.type='button';b.className='thumb-remove';b.disabled=busy;b.title=b.ariaLabel='移除 '+photo.name;
   const img=new Image();img.src=photo.preview;img.alt='';const cross=document.createElement('span');cross.textContent='×';b.append(img,cross);box.append(b);
   b.onclick=()=>{photos.splice(photos.indexOf(photo),1);if(!photos.length)visible=false;sync();redraw()}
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
    photos.push({name:file.name,tile,preview:mini.toDataURL('image/jpeg',.82)});added++;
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

