/* santoor: plucked-string synthesis (Karplus-Strong), struck twice like the real hammers. */
Koshur.register('santoor',el=>{
  const {$}=Koshur, board=$('.s-board',el);
  const names=['Sa','Re','ga','Ma','Pa','dha','ni','Sa','Re','ga','Ma','Pa','dha','ni','Sa'], semis=[0,1,3,5,7,8,10,12,13,15,17,19,20,22,24];
  let bufs=null;
  function build(ctx){ const sr=ctx.sampleRate;
    bufs=semis.map(s=>{const f=146.83*Math.pow(2,s/12),len=Math.floor(sr*2.6),b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);
      const voice=det=>{const N=Math.max(2,Math.round(sr/(f*det))),buf=new Float32Array(N);for(let i=0;i<N;i++)buf[i]=(Math.random()*2-1)*(i<N*.5?1:.5);
        let p=0;for(let i=0;i<len;i++){const nx=(p+1)%N,v=.4985*(buf[p]+buf[nx]);d[i]+=buf[p]*.5;buf[p]=v;p=nx}};
      voice(1);voice(1.0025);for(let i=0;i<60;i++)d[i]*=i/60;return b}) }
  function pluck(i,vel=1){ const ctx=Koshur.audio(); if(!ctx) return; if(!bufs) build(ctx);
    const hit=(t,g)=>{const s=ctx.createBufferSource();s.buffer=bufs[i];const gn=ctx.createGain();gn.gain.value=.28*g*vel;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=120;s.connect(hp).connect(gn).connect(ctx.destination);s.start(t)};
    hit(ctx.currentTime,1);hit(ctx.currentTime+.09,.55);
    const s=board.children[board.children.length-1-i];s.classList.remove('hit');void s.offsetWidth;s.classList.add('hit') }
  for(let i=semis.length-1;i>=0;i--){const b=document.createElement('button');b.type='button';b.className='str';b.dataset.i=i;b.setAttribute('aria-label','String '+(i+1)+', '+names[i]);b.innerHTML='<span>'+names[i]+'</span>';
    b.addEventListener('pointerdown',()=>pluck(i));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pluck(i)}});board.appendChild(b)}
  let last=-1,down=false,woke=false;
  board.addEventListener('pointerdown',()=>{down=true;woke=true});addEventListener('pointerup',()=>{down=false;last=-1});
  board.addEventListener('pointermove',e=>{ if(e.pointerType==='mouse'?!woke:!down) return;
    const hit=document.elementFromPoint(e.clientX,e.clientY),s=hit&&hit.closest('.str'); if(s&&+s.dataset.i!==last){last=+s.dataset.i;pluck(last,.8)} });
  board.addEventListener('pointerleave',()=>{last=-1});
});
