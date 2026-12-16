/* drums: three synthesized pads named for the folk percussion in the chapter. */
Koshur.register('drums',el=>{
  const {$,$$}=Koshur, stage=$('.mod-stage',el);
  const pads=[['tumbak','Tumbaknaer','clay drum','A'],['noot','Noot','clay pitcher','S'],['chimta','Chimta','iron tongs','D']];
  stage.innerHTML=`<div class="dr"><div class="dr-pads">${pads.map(([k,n,g,key])=>`<button type="button" class="dr-p" data-k="${k}"><b>${n}</b><span>${g}</span><kbd>${key}</kbd></button>`).join('')}</div><button type="button" class="pill dr-loop" aria-pressed="false">Play a simple beat</button></div>`;
  let noise=null;
  function hit(k,when){const ctx=Koshur.audio(); if(!ctx) return; const t=when||ctx.currentTime, out=ctx.destination;
    if(!noise){noise=ctx.createBuffer(1,ctx.sampleRate*.4,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const env=(peak,dur)=>{const g=ctx.createGain();g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);g.connect(out);return g};
    if(k==='tumbak'){const o=ctx.createOscillator();o.frequency.setValueAtTime(165,t);o.frequency.exponentialRampToValueAtTime(68,t+.2);o.connect(env(.9,.4));o.start(t);o.stop(t+.42);
      const n=ctx.createBufferSource();n.buffer=noise;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=900;n.connect(f).connect(env(.25,.05));n.start(t);n.stop(t+.06)}
    else if(k==='noot'){[[430,.5,.26],[990,.18,.14]].forEach(([fr,p,d])=>{const o=ctx.createOscillator();o.type='triangle';o.frequency.setValueAtTime(fr,t);o.frequency.exponentialRampToValueAtTime(fr*.9,t+d);o.connect(env(p,d));o.start(t);o.stop(t+d+.02)})}
    else{[0,.055].forEach(dt=>{const n=ctx.createBufferSource();n.buffer=noise;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=6500;f.Q.value=1.6;const g=ctx.createGain();g.gain.setValueAtTime(.35,t+dt);g.gain.exponentialRampToValueAtTime(.001,t+dt+.11);n.connect(f).connect(g).connect(out);n.start(t+dt);n.stop(t+dt+.12)})}
    if(!when||true){const b=$(`.dr-p[data-k="${k}"]`,stage);setTimeout(()=>{b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')},when?Math.max(0,(when-ctx.currentTime)*1000):0)}}
  $$('.dr-p',stage).forEach(b=>b.addEventListener('pointerdown',()=>hit(b.dataset.k)));
  $$('.dr-p',stage).forEach(b=>b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hit(b.dataset.k)}}));
  const keys={a:'tumbak',s:'noot',d:'chimta'};
  addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||/input|textarea|select/i.test(e.target.tagName))return;const k=keys[e.key.toLowerCase()];if(!k)return;const r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;hit(k)});
  /* loop: eight steps, scheduled a bar at a time */
  const pat=['tumbak',null,'noot','chimta','tumbak','tumbak','noot','chimta'], loop=$('.dr-loop',stage); let timer=0,next=0;
  function bar(){const ctx=Koshur.audio();if(!ctx)return;const step=.27;if(next<ctx.currentTime)next=ctx.currentTime+.05;pat.forEach((k,i)=>{if(k)hit(k,next+i*step)});next+=pat.length*step}
  loop.addEventListener('click',()=>{const on=!timer;loop.setAttribute('aria-pressed',on);loop.textContent=on?'Stop the beat':'Play a simple beat';if(on){next=0;bar();timer=setInterval(bar,pat.length*270)}else{clearInterval(timer);timer=0}});
  new IntersectionObserver(es=>{if(!es[0].isIntersecting&&timer)loop.click()}).observe(el);
});
