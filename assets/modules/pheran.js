/* pheran: choose the cloth, then add tilla embroidery stage by stage. */
Koshur.register('pheran',el=>{
  const {$,$$}=Koshur, stage=$('.mod-stage',el);
  const cloth=[['Maroon','#6b1f2a'],['Bottle green','#1f4a3c'],['Navy','#1d2f57'],['Black','#1e1e22'],['Grey tweed','#6c6f73']];
  const paisley=(x,y,s,f)=>`<path d="M${x},${y}c${6*s*f},${-10*s} ${14*s*f},${-2*s} ${8*s*f},${8*s}c${-4*s*f},${7*s} ${-12*s*f},${2*s} ${-8*s*f},${-8*s}" pathLength="1"/>`;
  const T=[
    /* 1 neck */ `<path d="M118,40Q150,62 182,40" pathLength="1"/><path d="M112,44Q150,72 188,44" pathLength="1"/><path d="M143,62L143,150Q150,160 157,150L157,62" pathLength="1"/>`,
    /* 2 chest */ [70,92,114,136].map(y=>paisley(128,y,1,-1)+paisley(172,y,1,1)).join('')+`<path d="M150,160q-10,10 0,20q10,-10 0,-20" pathLength="1"/>`,
    /* 3 cuffs */ `<path d="M243,176L281,161" pathLength="1"/><path d="M238,165L276,150" pathLength="1"/><path d="M57,176L19,161" pathLength="1"/><path d="M62,165L24,150" pathLength="1"/>`,
    /* 4 hem */ `<path d="M77,322Q150,336 223,322" pathLength="1"/><path d="M78,310q9,-9 18,0t18,0t18,0t18,0t18,0t18,0t18,0t18,0" pathLength="1"/>`];
  stage.innerHTML=`<div class="ph-wrap"><svg class="ph-svg" viewBox="0 0 300 356" role="img" aria-label="A pheran">
    <path class="ph-cloth" d="M120,36Q150,54 180,36L232,52L286,170L246,186L214,122L226,332Q150,348 74,332L86,122L54,186L14,170L68,52Z"/>
    <path class="ph-fold" d="M100,140Q104,240 96,330M200,140Q196,240 204,330M150,170L150,338"/>
    ${T.map((t,i)=>`<g class="ph-t" data-s="${i+1}">${t}</g>`).join('')}</svg>
    <div class="ph-side"><div class="ph-sw" role="group" aria-label="Cloth colour">${cloth.map(([n,c],i)=>`<button type="button" class="sw${i?'':' on'}" style="--c:${c}" aria-label="${n}" aria-pressed="${!i}" title="${n}"></button>`).join('')}</div>
    <p class="ph-say" aria-live="polite"></p>
    <label class="rng"><span>Plain</span><input type="range" min="0" max="4" step="1" value="0" aria-label="How much tilla"><span>Full</span></label>
    <p class="ph-note">Each stage is more of the naqash's drawing, and more days of handwork.</p></div></div>`;
  const svg=$('.ph-svg',stage), say=$('.ph-say',stage), inp=$('input',stage), sws=$$('.sw',stage);
  const lines=['Plain. The everyday winter pheran.','Tilla at the neck.','Neck and chest.','Neck, chest and cuffs: a tille-daar pheran.','Neck, chest, cuffs and hem.'];
  const set=v=>{$$('.ph-t',svg).forEach(g=>g.classList.toggle('on',+g.dataset.s<=v));say.textContent=lines[v]};
  inp.addEventListener('input',()=>set(+inp.value));
  sws.forEach(b=>b.addEventListener('click',()=>{sws.forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});svg.style.setProperty('--cloth',b.style.getPropertyValue('--c'))}));
  svg.style.setProperty('--cloth',cloth[0][1]); set(0);
  /* stitch it in the first time it scrolls into view */
  if(!Koshur.RM) new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();let v=0;const id=setInterval(()=>{if(+inp.value!==v){clearInterval(id);return}v++;inp.value=v;set(v);if(v>=3)clearInterval(id)},700)}},{threshold:.6}).observe(svg);
});
