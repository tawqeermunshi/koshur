/* wheel: the year as twelve arcs. Reads months from the list; the weather over it follows the season. */
Koshur.register('wheel',el=>{
  const {$,$$}=Koshur, arcs=$$('.arc',el), mos=$$('.mo',el), wheel=$('.wheel',el), sea=$('.w-season',el), mon=$('.w-month',el), txt=$('.w-text',el);
  const FX={wande:'snow',sonth:'petals',retkol:'motes',harud:'leaves'};
  const cv=document.createElement('canvas'); cv.className='fx w-fx'; cv.dataset.fx='snow'; cv.setAttribute('aria-hidden','true'); wheel.prepend(cv); Koshur.mountFx(cv);
  function pick(i){arcs.forEach((a,k)=>a.classList.toggle('on',k===i));mos.forEach((m,k)=>m.classList.toggle('on',k===i));
    const m=mos[i],s=$('.mo-s',m).textContent.trim(); sea.textContent=s; mon.textContent=$('b',m).textContent; txt.innerHTML=$('.mo-t',m).innerHTML;
    wheel.style.setProperty('--ws',m.style.getPropertyValue('--s')); cv.koshurFx.set(FX[s.toLowerCase()]||'motes')}
  arcs.forEach(a=>a.addEventListener('click',()=>pick(+a.dataset.i)));
  mos.forEach((m,k)=>{m.addEventListener('click',()=>pick(k));m.addEventListener('mouseenter',()=>pick(k));m.addEventListener('focus',()=>pick(k))});
  pick(new Date().getMonth());
});
