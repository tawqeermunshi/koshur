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

  const chs=$$('.chapter'), bar=$('#bar'), nowN=$('#nowN'), nowT=$('#nowT'), prog=$('#prog'), imgs=$$('.op-img'), hs=$('#hScript'), navP=$('#navPrev'), navN=$('#navNext');
  const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.parentElement.classList.add('seen');seen.unobserve(e.target)}}),{threshold:.2});
  chs.forEach(c=>seen.observe($('.opener',c)));

  /* parts: each chapter body is cut at its sub-headings into parts shown one at a time */
  chs.forEach(ch=>{
    const main=$('.ch-main',ch), kids=[...main.children]; if(!kids.some(k=>k.matches('h3.eyebrow'))) return;
    const parts=[]; let cur=null;
    const open=(label,id)=>{cur=document.createElement('div');cur.className='part';cur.dataset.label=label;if(id)cur.dataset.id=id;parts.push(cur)};
    open('Overview','');
    kids.forEach(k=>{ if(k.matches('h3.eyebrow')) open(k.textContent,k.id); cur.appendChild(k) });
    const tabs=document.createElement('div'); tabs.className='tabs'; tabs.setAttribute('role','tablist'); tabs.setAttribute('aria-label','Parts of this chapter');
    parts.forEach((p,i)=>{ const t=document.createElement('button'); t.type='button'; t.className='tab'; t.setAttribute('role','tab'); t.innerHTML='<i>'+(i+1)+'</i>'+p.dataset.label; t.addEventListener('click',()=>show(i,true)); tabs.appendChild(t);
      p.setAttribute('role','tabpanel');
      if(i<parts.length-1){ const n=document.createElement('button'); n.type='button'; n.className='part-next'; n.innerHTML='<span>Next part</span><b>'+parts[i+1].dataset.label+' &rarr;</b>'; n.addEventListener('click',()=>show(i+1,true)); p.appendChild(n) }
      main.appendChild(p) });
    main.prepend(tabs);
    const toc=$('.a-toc',ch); if(toc) toc.innerHTML='';
    function show(i,user){ parts.forEach((p,k)=>{p.hidden=k!==i}); [...tabs.children].forEach((t,k)=>{t.classList.toggle('on',k===i);t.setAttribute('aria-selected',k===i)});
      ch.classList.toggle('last-part',i===parts.length-1);
      if(user){ history.replaceState(null,'','#'+(parts[i].dataset.id||ch.id)); const r=main.getBoundingClientRect(); if(r.top<70||r.top>innerHeight*.6) scrollTo({top:scrollY+r.top-76,behavior:K.RM?'instant':'smooth'}) } }
    ch._showPart=el=>{const i=parts.findIndex(p=>p===el||p.contains(el)); show(i<0?0:i)};
    ch.classList.add('has-parts'); show(0);
  });

  /* routing: the index, or one chapter at a time */
  function go(first){
    const id=decodeURIComponent(location.hash.slice(1)); const target=id?document.getElementById(id):null; const ch=target?target.closest('.chapter'):null;
    chs.forEach(c=>c.classList.toggle('active',c===ch));
    document.body.classList.toggle('at-home',!ch);
    if(!ch){ root.style.setProperty('--acc','#d8b25e'); nowN.textContent='00'; nowT.textContent='The index'; prog.style.transform='scaleX(0)';
      navP.hidden=true; navN.href='#'+chs[0].id; navN.hidden=false;
      if(target&&target.id!=='top') requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'})); else if(!first) scrollTo({top:0,behavior:'instant'});
      return }
    const i=chs.indexOf(ch);
    root.style.setProperty('--acc',ch.style.getPropertyValue('--acc')); nowN.textContent=ch.dataset.n; nowT.textContent=ch.dataset.title;
    prog.style.transform=`scaleX(${(i+1)/chs.length})`;
    navP.hidden=false; navP.href='#'+(i?chs[i-1].id:'index'); navN.hidden=i===chs.length-1; if(i<chs.length-1) navN.href='#'+chs[i+1].id;
    if(ch._showPart) ch._showPart(target===ch?null:target);
    if(target===ch) scrollTo({top:0,behavior:'instant'}); else requestAnimationFrame(()=>requestAnimationFrame(()=>{const r=target.getBoundingClientRect();scrollTo({top:scrollY+r.top-84,behavior:'instant'})}));
  }
  addEventListener('hashchange',()=>go(false)); go(true);

  let ticking=false;
  function onScroll(){
    bar.classList.toggle('solid',scrollY>80);
    if(!K.RM) imgs.forEach(el=>{const r=el.parentElement.getBoundingClientRect(); if(r.height&&r.bottom>0&&r.top<innerHeight) el.style.setProperty('--py',(r.top*-0.18).toFixed(1)+'px')});
    ticking=false;
  }
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
  onScroll();
  if(!K.RM&&hs) addEventListener('pointermove',e=>{hs.style.setProperty('--mx',((e.clientX/innerWidth-.5)*-30)+'px');hs.style.setProperty('--my',((e.clientY/innerHeight-.5)*-20)+'px')},{passive:true});
  addEventListener('keydown',e=>{ if(e.altKey&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const a=e.key==='ArrowRight'?navN:navP; if(!a.hidden){e.preventDefault();location.hash=a.getAttribute('href')}} });

  /* chapter menu */
  const menu=$('#menu'), mBg=$('#mBg'), mBtn=$('#menuBtn');
  const open=()=>{menu.hidden=false;mBtn.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';$('.m-list a',menu).focus()};
  const shut=(focus)=>{menu.hidden=true;mBtn.setAttribute('aria-expanded','false');document.body.style.overflow='';if(focus)mBtn.focus()};
  mBtn.addEventListener('click',open); $('#menuClose').addEventListener('click',()=>shut(true));
  $$('.m-list a').forEach(a=>{
    const show=()=>{if(a.dataset.bg){mBg.style.backgroundImage=`url("${a.dataset.bg}")`;mBg.style.opacity=.55}else mBg.style.opacity=0};
    a.addEventListener('mouseenter',show);a.addEventListener('focus',show);a.addEventListener('click',()=>shut(false));
  });
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)shut(true)});
}
document.addEventListener('DOMContentLoaded',()=>{K.mount();chrome()});
})();
