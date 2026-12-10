import {paintCover} from './cover.js';
const pages=[
 ['home','首页','Christmas Eve'],['tree','观树','The Christmas Tree'],['shape','树形','Silhouette'],
 ['palette','配色','Colour Study'],['ornaments','挂饰','The Ornaments'],['dedication','署名','Yours, Always'],
 ['photos','照片墙','Photographs'],['film','点灯短片','Light a Wish']
];
export function navigateStudio({film,onPage}){
 const body=document.body,menu=document.getElementById('chapter-menu'),opener=document.getElementById('directory');
 const dust=document.querySelector('.cover-dust');
 for(let i=0;i<26;i++){
  const spark=document.createElement('i');
  spark.style.left=((i*61.74+4)%100)+'%';spark.style.top=((i*47.26+5)%100)+'%';
  spark.style.animationDelay=-(i*.73)+'s';spark.style.animationDuration=(3.6+i%4)+'s';dust.append(spark)
 }
 const glitter=document.createElement('canvas');glitter.width=200;glitter.height=118;
 const g=glitter.getContext('2d');
 for(let i=1;i<=1800;i++){const u=Math.sqrt((i*.61803398875)%1),a=i*2.399963;
  g.fillStyle=i%5?'#ebc8a69e':'#fff8e9';g.fillRect(100+45*u*Math.cos(a),8+93*u+5*u*Math.sin(a),.7+i%3*.3,1)}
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
  if(page==='home')paintCover();
  if(page==='film')film.open();
  const main=document.querySelector('main');main.setAttribute('tabindex','-1');main.focus({preventScroll:true});
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const target=page==='film'?document.querySelector('.cinema'):page==='home'?document.querySelector('.cover-title'):page==='tree'?document.querySelector('.window'):document.querySelector('.desk');
   target.animate([{opacity:.2,transform:'translateY(13px)'},{opacity:1,transform:'translateY(0)'}],{duration:460,easing:'cubic-bezier(.2,.75,.2,1)'})
  }
 }
 new ResizeObserver(()=>{if(current==='home')paintCover()}).observe(document.getElementById('cover-page'));
 window.addEventListener('hashchange',route);route()
}

