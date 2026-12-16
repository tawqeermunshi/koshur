/* kangri: press and hold to blow on the embers. */
Koshur.register('kangri',el=>{
  const {$}=Koshur, stage=$('.mod-stage',el);
  const weave=Array.from({length:7},(_,i)=>`<path d="M${52+i*2.6},${132+i*17}Q150,${146+i*17} ${248-i*2.6},${132+i*17}"/>`).join('')+Array.from({length:9},(_,i)=>`<path d="M${62+i*22},128L${78+i*18},252"/>`).join('');
  stage.innerHTML=`<div class="kg-wrap"><div class="kg-pot"><div class="kg-halo"></div><svg viewBox="0 0 300 280" role="img" aria-label="A kangri: a clay pot of embers in a willow basket">
    <path class="kg-handle" d="M92,112C80,10 220,10 208,112"/>
    <path class="kg-basket" d="M50,118L250,118L226,252Q150,270 74,252Z"/><g class="kg-weave">${weave}</g>
    <ellipse class="kg-rim" cx="150" cy="116" rx="104" ry="24"/><ellipse class="kg-ash" cx="150" cy="116" rx="90" ry="17"/>
    <ellipse class="kg-glow" cx="150" cy="116" rx="90" ry="17"/>
    <g class="kg-coals">${[[110,114,9],[136,120,11],[164,112,10],[190,118,9],[150,108,8],[122,106,7],[178,106,7]].map(([x,y,r],i)=>`<circle cx="${x}" cy="${y}" r="${r}" style="--k:${i}"/>`).join('')}</g></svg></div>
    <div class="kg-side"><p class="kg-say" aria-live="polite"></p><div class="kg-meter"><i></i></div><button type="button" class="pill kg-btn">Hold to blow</button><p class="kg-note">No electricity. It costs very little. It goes under your pheran.</p></div></div>`;
  const wrap=$('.kg-wrap',stage), say=$('.kg-say',stage), btn=$('.kg-btn',stage), pot=$('.kg-pot',stage);
  let heat=.08, blow=false, raf=0, shown='';
  const line=h=>h<.25?'Embers banked under the ash.':h<.6?'Glowing.':'Warm enough to tuck under your pheran.';
  function tick(){heat=Math.max(.06,Math.min(1,heat+(blow?.014:-.0035)));wrap.style.setProperty('--heat',heat.toFixed(3));const l=line(heat);if(l!==shown){shown=l;say.textContent=l}
    if(blow||heat>.07) raf=requestAnimationFrame(tick); else raf=0}
  const on=e=>{e&&e.preventDefault&&e.type!=='keydown'&&e.preventDefault();blow=true;wrap.classList.add('blow');if(!raf)raf=requestAnimationFrame(tick)}, off=()=>{blow=false;wrap.classList.remove('blow')};
  [btn,pot].forEach(t=>{t.addEventListener('pointerdown',on);t.addEventListener('pointerup',off);t.addEventListener('pointerleave',off);t.addEventListener('pointercancel',off)});
  btn.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();on()}});btn.addEventListener('keyup',off);btn.addEventListener('blur',off);
  wrap.style.setProperty('--heat',heat); say.textContent=shown=line(heat);
});
