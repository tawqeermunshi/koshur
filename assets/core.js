/* Koshur core: a small registry plus the page chrome.
   A module is a function that receives its element:  Koshur.register('name', el => { ... })
   It runs on every element with data-module="name".
   An ambient effect is registered in fx.js and runs on every <canvas data-fx="name">. */
(function(){
const root=document.documentElement; root.classList.add('js');
const K=window.Koshur={
  mods:{}, fx:{}, before:[], after:[],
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

  /* steps: each chapter body is cut at its sub-headings. The whole site is one ordered line of steps. */
  chs.forEach(ch=>{
    const main=$('.ch-main',ch), kids=[...main.children]; ch._parts=[main];
    if(!kids.some(k=>k.matches('h3.eyebrow'))) return;
    const parts=[]; let cur=null;
    const open=(label,id)=>{cur=document.createElement('div');cur.className='part';cur.dataset.label=label;if(id)cur.dataset.id=id;parts.push(cur)};
    open(ch.dataset.title,'');
    kids.forEach(k=>{ if(k.matches('h3.eyebrow')) open(k.textContent,k.id); cur.appendChild(k) });
    const where=document.createElement('div'); where.className='where'; where.innerHTML='<span class="w-dots">'+parts.map(()=>'<i></i>').join('')+'</span><span class="w-l"></span>';
    parts.forEach(p=>main.appendChild(p)); main.prepend(where);
    const toc=$('.a-toc',ch); if(toc) toc.innerHTML='';
    ch._parts=parts;
    ch._show=i=>{ parts.forEach((p,k)=>{p.hidden=k!==i}); [...where.firstChild.children].forEach((d,k)=>{d.classList.toggle('on',k===i);d.classList.toggle('done',k<i)}); where.lastChild.textContent='Part '+(i+1)+' of '+parts.length+' · '+parts[i].dataset.label };
    ch.classList.add('has-parts'); ch._show(0);
  });
  const steps=[]; chs.forEach(ch=>ch._parts.forEach((p,i)=>steps.push({ch,i,el:p,hash:p.dataset.id||ch.id,label:p.dataset.label||ch.dataset.title})));
  steps.forEach((st,k)=>{ const nx=steps[k+1], a=document.createElement('a'); a.className='onward';
    if(!nx){ a.href='#top'; a.classList.add('big'); a.innerHTML='<em>'+(st.ch.dataset.bridge||'')+'</em><span>The end</span><b>Back to the beginning</b>' }
    else if(nx.ch!==st.ch){ a.href='#'+nx.hash; a.classList.add('big'); a.style.setProperty('--acc',nx.ch.style.getPropertyValue('--acc'));
      a.innerHTML='<em>'+(st.ch.dataset.bridge||'')+'</em><span>Continue · '+nx.ch.dataset.n+' of '+chs.length+'</span><b>'+nx.ch.dataset.title+'</b>' }
    else { a.href='#'+nx.hash; a.innerHTML='<span>Continue</span><b>'+nx.label+'</b>' }
    st.el.appendChild(a) });

  /* moving through the story */
  const curtain=$('#curtain'); let curStep=-1, busy=0;
  function locate(){ const id=decodeURIComponent(location.hash.slice(1)); const target=id?document.getElementById(id):null; const ch=target?target.closest('.chapter'):null; if(!ch) return {k:-1,target};
    let i=0; if(target!==ch){const j=ch._parts.findIndex(p=>p===target||p.contains(target)); if(j>0)i=j}
    return {k:steps.findIndex(s=>s.ch===ch&&s.i===i),target,inner:target!==ch&&!target.matches('h3.eyebrow')} }
  function apply(loc,first){ const k=loc.k, st=steps[k];
    chs.forEach(c=>c.classList.toggle('active',!!st&&c===st.ch));
    document.body.classList.toggle('at-home',!st); document.body.classList.toggle('at-end',k===steps.length-1);
    navP.hidden=k<0; navN.hidden=k===steps.length-1;
    navP.href=k>0?'#'+steps[k-1].hash:'#top'; if(k<steps.length-1) navN.href='#'+steps[k+1].hash;
    if(k>=0) prog.style.transform=`scaleX(${(k+1)/steps.length})`;
    if(!st){ root.style.setProperty('--acc','#d8b25e'); if(!first) scrollTo({top:0,behavior:'instant'}); if(K.filmFrame) K.filmFrame(true); return }
    root.style.setProperty('--acc',st.ch.style.getPropertyValue('--acc')); nowN.textContent=st.ch.dataset.n; nowT.textContent=st.ch.dataset.title;
    if(st.ch._show) st.ch._show(st.i);
    requestAnimationFrame(()=>{ let top=0;
      if(loc.inner) top=scrollY+loc.target.getBoundingClientRect().top-84;
      else if(st.i>0) top=scrollY+$('.ch-main',st.ch).getBoundingClientRect().top-76;
      scrollTo({top,behavior:'instant'}) });
  }
  function go(first){ const loc=locate(), prev=steps[curStep], next=steps[loc.k], id=++busy;
    const done=()=>{curStep=loc.k};
    if(first||K.RM||!next||loc.k===curStep){ apply(loc,first); done(); return }
    if(!prev||prev.ch!==next.ch){   /* new chapter: a curtain in its colour, with its word */
      curtain.style.setProperty('--acc',next.ch.style.getPropertyValue('--acc')); curtain.firstChild.textContent=next.ch.dataset.n+' of '+chs.length; curtain.lastChild.textContent=next.ch.dataset.term;
      curtain.classList.add('on'); setTimeout(()=>{ if(id!==busy) return; apply(loc); done(); setTimeout(()=>{ if(id===busy) curtain.classList.remove('on') },520) },430);
    } else {                        /* next part of the same chapter: a quick fade */
      const main=$('.ch-main',next.ch); main.classList.add('swap'); setTimeout(()=>{ if(id!==busy){main.classList.remove('swap');return} apply(loc); done(); requestAnimationFrame(()=>main.classList.remove('swap')) },200);
    }
  }
  addEventListener('hashchange',()=>go(false)); go(true);
  addEventListener('keydown',e=>{ if(e.metaKey||e.ctrlKey||e.altKey||(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')) return; const t=document.activeElement; if(t&&t!==document.body&&!t.matches('a.onward,a.arr')) return;
    const a=e.key==='ArrowRight'?navN:navP; if(!a.hidden){e.preventDefault();location.hash=a.getAttribute('href')} });

  let ticking=false;
  function onScroll(){
    bar.classList.toggle('solid',scrollY>80);
    if(!K.RM) imgs.forEach(el=>{const r=el.parentElement.getBoundingClientRect(); if(r.height&&r.bottom>0&&r.top<innerHeight) el.style.setProperty('--py',(r.top*-0.18).toFixed(1)+'px')});
    ticking=false;
  }
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
  onScroll();
  if(!K.RM&&hs) addEventListener('pointermove',e=>{hs.style.setProperty('--mx',((e.clientX/innerWidth-.5)*-30)+'px');hs.style.setProperty('--my',((e.clientY/innerHeight-.5)*-20)+'px')},{passive:true});

  /* chapter menu */
  const menu=$('#menu'), mBg=$('#mBg'), mBtn=$('#menuBtn');
  const open=()=>{menu.hidden=false;mBtn.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';$('.m-list a',menu).focus()};
  const shut=(focus)=>{menu.hidden=true;mBtn.setAttribute('aria-expanded','false');document.body.style.overflow='';if(focus)mBtn.focus()};
  mBtn.addEventListener('click',open); const hm=$('#heroMenu'); if(hm) hm.addEventListener('click',open); $('#menuClose').addEventListener('click',()=>shut(true));
  $$('.m-list a').forEach(a=>{
    const show=()=>{if(a.dataset.bg){mBg.style.backgroundImage=`url("${a.dataset.bg}")`;mBg.style.opacity=.55}else mBg.style.opacity=0};
    a.addEventListener('mouseenter',show);a.addEventListener('focus',show);a.addEventListener('click',()=>shut(false));
  });
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)shut(true)});
}
document.addEventListener('DOMContentLoaded',()=>{(K.before||[]).forEach(f=>{try{f()}catch(e){console.error(e)}});K.mount();chrome();(K.after||[]).forEach(f=>{try{f()}catch(e){console.error(e)}})});
})();
