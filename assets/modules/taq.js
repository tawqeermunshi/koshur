/* taq: a brick wall laced with timber bands. Shake the ground and watch it flex and settle. */
Koshur.register('taq',el=>{
  const {$}=Koshur, stage=$('.mod-stage',el);
  let rows='', y=236; const order=['b','b','t','b','b','b','t','b','b','b','t','b'];
  order.forEach((k,i)=>{const h=k==='t'?9:17; y-=h; const lvl=(i+1)/order.length;
    if(k==='t') rows+=`<g class="tq-row" style="--l:${lvl.toFixed(2)}"><rect class="tq-timber" x="34" y="${y}" width="232" height="${h-1}" rx="1.5"/>${[44,92,140,188,236].map(x=>`<circle class="tq-end" cx="${x+10}" cy="${y+4}" r="2"/>`).join('')}</g>`;
    else{let b='';const off=i%2?0:14;for(let x=40-off;x<260;x+=29){const x0=Math.max(40,x),x1=Math.min(260,x+27);if(x1-x0>4)b+=`<rect class="tq-brick" x="${x0}" y="${y}" width="${x1-x0}" height="${h-2}"/>`}rows+=`<g class="tq-row" style="--l:${lvl.toFixed(2)}">${b}</g>`}});
  stage.innerHTML=`<div class="tq-wrap"><svg class="tq-svg" viewBox="0 0 300 262" role="img" aria-label="A wall of brick courses with three horizontal timber bands"><g class="tq-wall">${rows}<g class="tq-row" style="--l:1.05"><path class="tq-roof" d="M22,${y}L150,${y-34}L278,${y}Z"/></g></g><rect class="tq-ground" x="0" y="236" width="300" height="26"/></svg>
    <div class="tq-side"><ul class="tq-key"><li><i class="k-t"></i>Timber band, running the length of the wall</li><li><i class="k-b"></i>Brick or stone between the bands</li></ul><p class="tq-say" aria-live="polite">Standing still.</p><button type="button" class="pill tq-btn">Shake the ground</button><p class="tq-note">A sketch of the idea, not an engineering model.</p></div></div>`;
  const wrap=$('.tq-wrap',stage), btn=$('.tq-btn',stage), say=$('.tq-say',stage);
  btn.addEventListener('click',()=>{ if(wrap.classList.contains('shake')) return;
    if(Koshur.RM){say.textContent='It moved with the ground. It is still standing.';return}
    wrap.classList.add('shake'); say.textContent='Moving with the ground...'; setTimeout(()=>{wrap.classList.remove('shake');say.textContent='It moved. It is still standing.'},2700)});
});
