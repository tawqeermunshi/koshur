/* Koshur core: a small registry plus the page chrome.
   A module is a function that receives its element:  Koshur.register('name', el => { ... })
   It runs on every element with data-module="name".
   An ambient effect is registered in fx.js and runs on every <canvas data-fx="name">. */
(function(){
const root=document.documentElement; root.classList.add('js');
const K=window.Koshur={
  mods:{}, fx:{},
  RM:matchMedia('(prefers-reduced-motion: reduce)').matches,
  $:(s,c=document)=>c.querySelector(s),
  $$:(s,c=document)=>[...c.querySelectorAll(s)],
  register(name,fn){this.mods[name]=fn},
  registerFx(name,fn){this.fx[name]=fn},
  season(d=new Date()){const m=d.getMonth();return (m===11||m<=1)?'wande':m<=4?'sonth':m<=7?'retkol':'harud'},
  seasonFx:{wande:'snow',sonth:'petals',retkol:'motes',harud:'leaves'},
  _ac:null,
  audio(){ if(!this._ac){try{this._ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}} if(this._ac.state==='suspended')this._ac.resume(); return this._ac },
  mount(scope=document){
    this.$$('[data-module]',scope).forEach(el=>{ if(el.__k) return; el.__k=1; const f=this.mods[el.dataset.module]; if(f){try{f(el)}catch(e){console.error('module '+el.dataset.module,e)}} });
    if(this.mountFx) this.$$('canvas[data-fx]',scope).forEach(cv=>{ if(cv.koshurFx) return; try{this.mountFx(cv)}catch(e){console.error('fx',e)} });
  }
};
const {$,$$}=K;

function chrome(){
  /* reveal on scroll */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  $$('.rv').forEach(el=>io.observe(el));
  setTimeout(()=>$$('.rv').forEach(el=>el.classList.add('in')),6000);

  /* chapters: accent colour, label in the bar, title letters */
  const chs=$$('.chapter'), bar=$('#bar'), nowN=$('#nowN'), nowT=$('#nowT'), prog=$('#prog'), imgs=$$('.op-img'), hs=$('#hScript');
  const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.parentElement.classList.add('seen');seen.unobserve(e.target)}}),{threshold:.2});
  chs.forEach(c=>seen.observe($('.opener',c)));
  setTimeout(()=>chs.forEach(c=>c.classList.add('seen')),9000);
  function current(){
    const mid=innerHeight*.45; let cur=null;
    for(const c of chs){const r=c.getBoundingClientRect(); if(r.top<=mid&&r.bottom>mid){cur=c;break}}
    if(cur){root.style.setProperty('--acc',cur.style.getPropertyValue('--acc'));nowN.textContent=cur.dataset.n;nowT.textContent=cur.dataset.title}
    else{root.style.setProperty('--acc','#d8b25e');nowN.textContent='00';nowT.textContent='An open introduction'}
  }
  let ticking=false;
  function onScroll(){
    const h=root.scrollHeight-innerHeight; prog.style.transform=`scaleX(${h>0?scrollY/h:0})`;
    bar.classList.toggle('solid',scrollY>innerHeight*.7);
    current();
    if(!K.RM) imgs.forEach(el=>{const r=el.parentElement.getBoundingClientRect(); if(r.bottom>0&&r.top<innerHeight) el.style.setProperty('--py',(r.top*-0.18).toFixed(1)+'px')});
    ticking=false;
  }
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
  onScroll();
  if(!K.RM&&hs) addEventListener('pointermove',e=>{hs.style.setProperty('--mx',((e.clientX/innerWidth-.5)*-30)+'px');hs.style.setProperty('--my',((e.clientY/innerHeight-.5)*-20)+'px')},{passive:true});

  /* chapter menu */
  const menu=$('#menu'), mBg=$('#mBg'), mBtn=$('#menuBtn');
  const open=()=>{menu.hidden=false;mBtn.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';$('.m-list a',menu).focus()};
  const shut=(focus)=>{menu.hidden=true;mBtn.setAttribute('aria-expanded','false');document.body.style.overflow='';if(focus)mBtn.focus()};
  mBtn.addEventListener('click',open); $('#heroMenu').addEventListener('click',open); $('#menuClose').addEventListener('click',()=>shut(true));
  $$('.m-list a').forEach(a=>{
    const show=()=>{if(a.dataset.bg){mBg.style.backgroundImage=`url("${a.dataset.bg}")`;mBg.style.opacity=.55}else mBg.style.opacity=0};
    a.addEventListener('mouseenter',show);a.addEventListener('focus',show);a.addEventListener('click',()=>shut(false));
  });
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)shut(true)});
}
document.addEventListener('DOMContentLoaded',()=>{chrome();K.mount()});
})();
