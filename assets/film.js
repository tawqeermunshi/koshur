/* film: the scroll-driven opening. One pinned stage; each scene has a wall and floor colour, a few lines that
   light up word by word as you scroll, a framed photo, and a prop. Props are live copies of the chapters'
   interactive modules, driven by scroll position. Scenes come from each chapter's "film" setting. */
(function(){
const K=window.Koshur,{$,$$}=K;
const SLOT=.8;            /* viewport heights of scrolling per line */
K.before.push(()=>{ const f=$('.film'); if(!f) return;
  $$('.f-prop[data-clone]',f).forEach(slot=>{ const src=document.getElementById(slot.dataset.clone); if(!src) return;
    const c=src.cloneNode(true); c.removeAttribute('id'); c.classList.remove('rv','js-only'); $$('.rv',c).forEach(e=>e.classList.remove('rv'));
    slot.dataset.kind=c.dataset.module; slot.appendChild(c) }) });

/* how scroll progress (0 to 1 across a scene's lines) moves each kind of prop */
const DRIVE={
  valley:(el,p,st)=>{const k=['sonth','retkol','harud','wande'][Math.min(3,Math.floor(p*4))]; if(st.k!==k){st.k=k;const c=$('.season[data-s="'+k+'"]',el);if(c)c.click()}},
  leaf:(el,p)=>{const i=$('input',el);if(i){i.value=Math.round(p*100);i.dispatchEvent(new Event('input'))}},
  trami:(el,p,st)=>{const cs=$$('.course',el),k=Math.min(cs.length-1,Math.floor(p*cs.length));if(st.k!==k){st.k=k;cs[k]&&cs[k].click()}},
  saffron:(el,p)=>{const fs=$$('.saf-f',el),n=Math.floor(p*fs.length);fs.forEach((f,i)=>{if(i<n&&!f.disabled)f.click()})},
  pheran:(el,p,st)=>{const k=Math.min(4,Math.floor(p*5));if(st.k!==k){st.k=k;const i=$('input',el);if(i){i.value=k;i.dispatchEvent(new Event('input'))}}},
  kangri:(el,p)=>{const w=$('.kg-wrap',el);if(w)w.style.setProperty('--heat',(.08+p*.92).toFixed(3))},
  taq:(el,p,st)=>{if(p>.55&&!st.done){st.done=1;const b=$('.tq-btn',el);if(b)b.click()} if(p<.2)st.done=0},
  mohalla:(el,p,st)=>{const hs=$$('.mh-h',el),k=Math.min(hs.length-1,Math.floor(p*hs.length));if(st.k!==k){st.k=k;hs[k]&&hs[k].dispatchEvent(new Event('click'))}},
  wheel:(el,p,st)=>{const ms=$$('.mo',el),k=Math.min(ms.length-1,Math.floor(p*ms.length));if(st.k!==k){st.k=k;ms[k]&&ms[k].click()}}
};

K.after.push(()=>{ const f=$('.film'); if(!f) return;
  const stage=$('.f-stage',f), scenes=$$('.f-scene',f), prog=$('#prog'), nowN=$('#nowN'), nowT=$('#nowT'), watch=$('#watchBtn');
  let total=0;
  scenes.forEach(sc=>{ sc._lines=$$('.f-line',sc).map(l=>{const w=l.textContent.trim().split(/\s+/);l.innerHTML=w.map(x=>'<span>'+x+'</span>').join(' ');return {el:l,spans:[...l.children],k:-1}});
    sc._n=sc._lines.length+1; sc._at=total; total+=sc._n; sc._prop=$('.f-prop',sc); sc._kind=sc._prop&&sc._prop.dataset.kind; sc._st={}; sc._term=$('.f-term',sc); sc._more=$('.f-more',sc); sc._print=$('.f-print',sc) });
  let VH=innerHeight, cur=-1;
  const size=()=>{VH=innerHeight; f.style.height=Math.round(total*VH*SLOT+VH)+'px'; frame(true)};
  function frame(force){ if(!document.body.classList.contains('at-home')) return;
    const top=f.getBoundingClientRect().top; const s=Math.max(0,Math.min(total-.0001,-top/(VH*SLOT)));
    let i=scenes.length-1; for(let k=0;k<scenes.length;k++){ if(s<scenes[k]._at+scenes[k]._n){i=k;break} }
    const sc=scenes[i], u=s-sc._at;
    if(i!==cur||force){ cur=i; scenes.forEach((x,k)=>x.classList.toggle('on',k===i));
      stage.style.setProperty('--wall',sc.dataset.wall); stage.style.setProperty('--floor',sc.dataset.floor); stage.dataset.ink=sc.dataset.ink;
      document.documentElement.style.setProperty('--acc',sc.dataset.ink==='dark'?sc.dataset.floor:sc.dataset.floor); nowN.textContent=sc.dataset.n; nowT.textContent=sc.dataset.title }
    if(prog) prog.style.transform='scaleX('+(s/total).toFixed(4)+')';
    stage.classList.toggle('started',s>.15);
    /* the chapter word slides through during the first slot */
    const t=Math.min(1.4,u); sc._term.style.transform='translate3d('+((.6-t)*14).toFixed(2)+'vw,0,0)'; sc._term.style.opacity=u<1?1:Math.max(0,1-(u-1)*3).toFixed(3); sc.classList.toggle('titled',u<1.05);
    sc._lines.forEach((L,j)=>{ const v=u-1-j; const state=v<0?'next':v<1?'cur':v<2?'prev':'past'; if(L.el.dataset.s!==state)L.el.dataset.s=state;
      const k=v<0?0:v>=1?L.spans.length:Math.min(L.spans.length,Math.ceil(Math.min(1,v*1.35)*L.spans.length)); if(k!==L.k){L.k=k;L.spans.forEach((sp,q)=>sp.classList.toggle('lit',q<k))} });
    const pp=Math.max(0,Math.min(1,(u-1)/(sc._n-1)));
    if(sc._prop){ sc._prop.classList.toggle('in',u>.92); const d=DRIVE[sc._kind]; if(d&&u>.92){try{d(sc._prop,pp,sc._st)}catch(e){}} }
    if(sc._print) sc._print.style.setProperty('--py',((.5-pp)*18).toFixed(1)+'px');
    if(sc._more) sc._more.classList.toggle('in',u>sc._n-.75);
  }
  K.filmFrame=frame;
  let tick=false; addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{tick=false;frame()})}},{passive:true});
  addEventListener('resize',size); size();

  /* Watch: let it play by itself */
  let playing=0,last=0;
  const stop=()=>{ if(!playing) return; playing=0; watch.setAttribute('aria-pressed','false'); watch.textContent='Watch' };
  function play(t){ if(!playing) return; const dt=Math.min(64,t-last); last=t; const speed=VH*SLOT/3200;   /* one line every 3.2 seconds */
    scrollBy({top:speed*dt,behavior:'instant'}); if(scrollY+VH>=f.offsetTop+f.offsetHeight-2||!document.body.classList.contains('at-home')){stop();return} requestAnimationFrame(play) }
  if(watch){ watch.addEventListener('click',()=>{ if(playing){stop();return} if(!document.body.classList.contains('at-home')){location.hash='#top'}
      playing=1; watch.setAttribute('aria-pressed','true'); watch.textContent='Pause'; last=performance.now(); requestAnimationFrame(play) });
    ['wheel','touchstart','keydown'].forEach(ev=>addEventListener(ev,e=>{ if(ev==='keydown'&&e.target===watch) return; stop() },{passive:true})) }
});
})();
