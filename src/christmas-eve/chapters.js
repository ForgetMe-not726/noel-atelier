import {coverWeather} from './cover.js';
import {mulberry32} from '../utils/random.js';
const pages=[
 ['home','首页','Christmas Eve'],['tree','观树','The Christmas Tree'],['shape','树形','Silhouette'],
 ['palette','配色','Colour Study'],['ornaments','挂饰','The Ornaments'],['dedication','署名','Yours, Always'],
 ['photos','照片墙','Photographs'],['film','点灯短片','Light a Wish']
];
export function navigateStudio({film,onPage}){
 const body=document.body,menu=document.getElementById('chapter-menu'),opener=document.getElementById('directory');
 const showCover=coverWeather();
 const glitter=document.createElement('canvas');glitter.width=166;glitter.height=205;
 const g=glitter.getContext('2d'),random=mulberry32(607);
 for(let layer=0;layer<15;layer++){
  const t=(layer+1)/15,r=t*73;
  for(let i=0;i<48+t*192;i++){
   const a=random()*Math.PI*2,dist=Math.sqrt(random());
   const x=Math.cos(a)*dist*r,y=layer*11+22+r*(dist*.21+Math.sin(a)*.12);
   g.fillStyle=random()>.82?'#fff2d8':'#eebfc889';const size=.9+random()**3*2.3;
   g.fillRect(83+x,y,size,size)
  }
 }
 g.fillStyle='#fff4cd';g.beginPath();
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,r=i%2?3:13;g.lineTo(83+Math.cos(a)*r,15+Math.sin(a)*r)
 }
 g.fill();
 const mini=document.createElement('i');mini.style.backgroundImage='url('+glitter.toDataURL()+')';document.querySelector('#forms button').prepend(mini);
 document.querySelectorAll('#forms button')[1].prepend(document.createElement('i')); const links=pages.map(([slug,name,en])=>{
  const a=document.createElement('a');a.href='#'+slug;a.append(document.createTextNode(name));
  const italic=document.createElement('i');italic.textContent=en;a.append(italic);menu.append(a);return a
 });
 function openMenu(on){
  menu.hidden=!on;opener.setAttribute('aria-expanded',String(on));body.classList.toggle('menu-open',on);
  if(on)links.find(a=>a.hasAttribute('aria-current'))?.focus()
 }
 opener.onclick=()=>openMenu(menu.hidden);
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!opener.contains(e.target)&&!menu.contains(e.target))openMenu(false)});
 menu.addEventListener('click',e=>{if(e.target.closest('a'))openMenu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){openMenu(false);opener.focus()}});
 let current=null;
 function route(){
  const hash=location.hash.slice(1),slug=hash.startsWith('noel=')?'tree':hash;
  const index=Math.max(0,pages.findIndex(p=>p[0]===slug));const [page,name,en]=pages[index];
  if(current===page)return;
  if(current==='film')film.close();
  current=page;body.dataset.page=page;openMenu(false);
  body.classList.remove('focus');const focus=document.getElementById('focus');focus.setAttribute('aria-pressed','false');focus.textContent='沉浸观赏';
  links.forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  document.querySelectorAll('[data-panel]').forEach(el=>el.hidden=el.dataset.panel!==page);
  document.title=(index===0?'Christmas Eve':name)+' · Noël Atelier';
  document.getElementById('chapter-en').textContent=en;document.getElementById('chapter-cn').textContent=name;
  for(const [selector,offset] of [['previous-page',-1],['next-page',1]]){
   const a=document.getElementById(selector),target=pages[(index+offset+pages.length)%pages.length];a.href='#'+target[0];a.textContent=offset<0?'← '+target[1]:target[1]+' →'
  }
  window.scrollTo(0,0);onPage(page);
  showCover(page==='home');
  if(page==='film')film.open();
  const main=document.querySelector('main');main.setAttribute('tabindex','-1');main.focus({preventScroll:true});
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const target=page==='film'?document.querySelector('.cinema'):page==='home'?document.querySelector('.cover-title'):page==='tree'?document.querySelector('.window'):document.querySelector('.desk');
   const frames=page==='tree'?[{opacity:.18,clipPath:'inset(0 9% 0 9%)'},{opacity:1,clipPath:'inset(0)'}]:
    page==='home'?[{opacity:.2,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}]:
    [{opacity:.15,translate:'0 14px'},{opacity:1,translate:'0 0'}];
   target.animate(frames,{duration:page==='tree'?820:520,easing:'cubic-bezier(.18,.8,.18,1)'})
  }
 }
 window.addEventListener('hashchange',route);route()
}
