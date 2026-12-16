/* santoor: plays recorded santur notes, pitch-shifted across the strings, struck twice like the real hammers.
   The notes are cut from one recording on Wikimedia Commons (see SRC). If they can't load, a synth takes over. */
Koshur.register('santoor',el=>{
  const {$}=Koshur, board=$('.s-board',el);
  const names=['Sa','Re','ga','Ma','Pa','dha','ni','Sa','Re','ga','Ma','Pa','dha','ni','Sa'], semis=[0,1,3,5,7,8,10,12,13,15,17,19,20,22,24];
  const SRC='https://upload.wikimedia.org/wikipedia/commons/9/96/Santur_by_Mohammad_R_Azadehfar.wav', PAGE='https://commons.wikimedia.org/wiki/File:Santur_by_Mohammad_R_Azadehfar.wav', SR=44100, HEAD=44;
  const NOTES=[{t:30.36,d:2.9,f:191},{t:26.08,d:3.0,f:242},{t:11.86,d:1.9,f:485}];   /* start (s), length (s), pitch (Hz) of three clean single notes */
  const foot=document.createElement('div'); foot.className='s-foot'; foot.innerHTML='<span class="s-src" aria-live="polite">Sound: synth</span><button type="button" class="s-tog" hidden>Use the synth</button>'; el.appendChild(foot);
  const srcEl=$('.s-src',foot), tog=$('.s-tog',foot);
  let raw=null, real=null, useReal=true, asked=false;
  function label(){ if(real&&useReal){srcEl.innerHTML='Sound: recorded santur notes, from <a href="'+PAGE+'">a recording by Mohammad R Azadehfar</a>, CC BY-SA 4.0, retuned to each string';tog.textContent='Use the synth'}else{srcEl.textContent=real?'Sound: synth':'Sound: synth (recorded notes not loaded)';tog.textContent='Use the recorded notes'} tog.hidden=!real }
  async function fetchRaw(){ if(asked) return; asked=true;
    try{ raw=await Promise.all(NOTES.map(async n=>{const a=HEAD+Math.round(n.t*SR), b=a+Math.round(n.d*SR); const r=await fetch(SRC,{headers:{Range:'bytes='+a+'-'+(b-1)}}); if(!r.ok) throw new Error(r.status); let u=new Uint8Array(await r.arrayBuffer()); if(r.status===200) u=u.subarray(a,b); return u})) }catch(e){ raw=null }
  }
  function buildReal(ctx){ if(!raw||real) return;
    real=raw.map((u,k)=>{ const x=new Float32Array(u.length); let pk=0; for(let i=0;i<u.length;i++){x[i]=(u[i]-128)/128; const a=Math.abs(x[i]); if(a>pk)pk=a}
      let st=0; const lim=Math.min(u.length,Math.round(SR*.08)); let pk0=0; for(let i=0;i<lim;i++)pk0=Math.max(pk0,Math.abs(x[i])); for(let i=0;i<lim;i++){ if(Math.abs(x[i])>pk0*.5){st=Math.max(0,i-140);break} }
      const len=u.length-st, b=ctx.createBuffer(1,len,SR), d=b.getChannelData(0); let lp=0; const g=.9/(pk||1);
      for(let i=0;i<len;i++){ lp+=.55*(x[st+i]-lp); let v=lp*g; if(i<130)v*=i/130; const tail=len-i; if(tail<SR*.25)v*=tail/(SR*.25); d[i]=v }
      return {buf:b,f:NOTES[k].f} });
    label() }
  tog.addEventListener('click',()=>{useReal=!useReal;label()});
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();fetchRaw()}},{rootMargin:'300px'}).observe(el);
  let bufs=null;
  function build(ctx){ const sr=ctx.sampleRate;
    bufs=semis.map(s=>{const f=146.83*Math.pow(2,s/12),len=Math.floor(sr*2.6),b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);
      const voice=det=>{const N=Math.max(2,Math.round(sr/(f*det))),buf=new Float32Array(N);for(let i=0;i<N;i++)buf[i]=(Math.random()*2-1)*(i<N*.5?1:.5);
        let p=0;for(let i=0;i<len;i++){const nx=(p+1)%N,v=.4985*(buf[p]+buf[nx]);d[i]+=buf[p]*.5;buf[p]=v;p=nx}};
      voice(1);voice(1.0025);for(let i=0;i<60;i++)d[i]*=i/60;return b}) }
  function pluck(i,vel=1){ const ctx=Koshur.audio(); if(!ctx) return; if(raw&&!real) buildReal(ctx);
    const mark=()=>{const s=board.children[board.children.length-1-i];s.classList.remove('hit');void s.offsetWidth;s.classList.add('hit')};
    if(real&&useReal){ const f=146.83*Math.pow(2,semis[i]/12); let best=real[0]; for(const r of real) if(Math.abs(Math.log(f/r.f))<Math.abs(Math.log(f/best.f))) best=r;
      const hit=(t,g)=>{const s=ctx.createBufferSource();s.buffer=best.buf;s.playbackRate.value=f/best.f;const gn=ctx.createGain();gn.gain.value=.5*g*vel;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6500;s.connect(lp).connect(gn).connect(ctx.destination);s.start(t)};
      hit(ctx.currentTime,1);hit(ctx.currentTime+.09,.4);mark();return }
    if(!bufs) build(ctx);
    const hit=(t,g)=>{const s=ctx.createBufferSource();s.buffer=bufs[i];const gn=ctx.createGain();gn.gain.value=.28*g*vel;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=120;s.connect(hp).connect(gn).connect(ctx.destination);s.start(t)};
    hit(ctx.currentTime,1);hit(ctx.currentTime+.09,.55);mark() }
  for(let i=semis.length-1;i>=0;i--){const b=document.createElement('button');b.type='button';b.className='str';b.dataset.i=i;b.setAttribute('aria-label','String '+(i+1)+', '+names[i]);b.innerHTML='<span>'+names[i]+'</span>';
    b.addEventListener('pointerdown',()=>pluck(i));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pluck(i)}});board.appendChild(b)}
  let last=-1,down=false,woke=false;
  board.addEventListener('pointerdown',()=>{down=true;woke=true});addEventListener('pointerup',()=>{down=false;last=-1});
  board.addEventListener('pointermove',e=>{ if(e.pointerType==='mouse'?!woke:!down) return;
    const hit=document.elementFromPoint(e.clientX,e.clientY),s=hit&&hit.closest('.str'); if(s&&+s.dataset.i!==last){last=+s.dataset.i;pluck(last,.8)} });
  board.addEventListener('pointerleave',()=>{last=-1});
  label();
});
