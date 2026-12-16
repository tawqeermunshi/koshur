/* valley: a drawn view of the valley that changes with the four seasons.
   The season cards inside the module are the controls; their text is the caption. */
Koshur.register('valley',el=>{
  const {$,$$,RM}=Koshur, stage=$('.mod-stage',el), cards=$$('.season',el);
  stage.innerHTML='<div class="v-wrap"><canvas class="v-scene" role="img" aria-label="A drawn view of the valley: mountains, a lake and a chinar tree"></canvas><canvas class="fx v-fx" data-fx="snow" aria-hidden="true"></canvas><p class="v-cap"><b></b><span></span></p></div>';
  const cv=$('.v-scene',stage), g=cv.getContext('2d'), fx=$('.v-fx',stage), cap=$('.v-cap',stage);
  Koshur.mountFx(fx);
  const P={
    sonth:{sky1:'#8fbde2',sky2:'#f6dcdc',far:'#6f86a8',mid:'#4f7a6a',floor:'#8fbf62',field:'#e6cf4a',lake:'#7fb2cf',leaf:'#9ccf6a',snow:.5,bare:0,fx:'petals'},
    retkol:{sky1:'#3f8bd0',sky2:'#cfe8f5',far:'#587694',mid:'#2f6b4c',floor:'#3f9a4c',field:'#7cc456',lake:'#3f8fc0',leaf:'#2f7d3c',snow:.16,bare:0,fx:'motes'},
    harud:{sky1:'#d39a55',sky2:'#f7e2b8',far:'#8a7480',mid:'#8a6a3c',floor:'#c9a24a',field:'#8f5fb8',lake:'#b98a5a',leaf:'#d4472a',snow:.3,bare:0,fx:'leaves'},
    wande:{sky1:'#8496a8',sky2:'#e3eaf0',far:'#b9c6d3',mid:'#93a5b5',floor:'#eef3f7',field:'#dfe7ee',lake:'#b6c7d4',leaf:'#3b2f2a',snow:1,bare:1,fx:'snow'}};
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const num=p=>{const o={};for(const k in p){if(k==='fx')continue;o[k]=typeof p[k]==='string'?rgb(p[k]):p[k]}return o};
  const mix=(a,b,t)=>{const o={};for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((v,i)=>v+(b[k][i]-v)*t):a[k]+(b[k]-a[k])*t;return o};
  const css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
  let W=1,H=1,cur=null,dpr=Math.min(2,devicePixelRatio||1);
  function ridge(base,amp,seed,col,snow){
    const top=base-amp; g.beginPath(); g.moveTo(0,H);
    for(let x=0;x<=W+6;x+=6){const u=x/W*6+seed; const n=.5*Math.abs(Math.sin(u*1.1))+.3*Math.abs(Math.sin(u*2.3+1.7))+.2*Math.abs(Math.sin(u*5.1+.4)); g.lineTo(x,base-amp*n)}
    g.lineTo(W,H); g.closePath(); g.fillStyle=css(col); g.fill();
    if(snow>0.01){g.save();g.clip();const gr=g.createLinearGradient(0,top,0,top+amp*snow*1.25);gr.addColorStop(0,'rgba(255,255,255,.96)');gr.addColorStop(.75,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,top,W,amp*snow*1.25);g.restore()}
  }
  function draw(s){
    const sky=g.createLinearGradient(0,0,0,H*.62);sky.addColorStop(0,css(s.sky1));sky.addColorStop(1,css(s.sky2));g.fillStyle=sky;g.fillRect(0,0,W,H);
    g.fillStyle='rgba(255,250,230,.85)';g.beginPath();g.arc(W*.74,H*.17,Math.max(10,W*.028),0,7);g.fill();
    ridge(H*.6,H*.44,.3,s.far,s.snow); ridge(H*.63,H*.24,2.1,s.mid,Math.max(0,s.snow-.45)*1.7);
    g.fillStyle=css(s.floor);g.fillRect(0,H*.62,W,H*.38);
    g.fillStyle=css(s.field,.85);g.beginPath();g.moveTo(0,H*.66);g.quadraticCurveTo(W*.4,H*.62,W,H*.67);g.lineTo(W,H*.71);g.quadraticCurveTo(W*.45,H*.675,0,H*.715);g.fill();
    g.fillStyle=css(s.lake);g.beginPath();g.ellipse(W*.4,H*.86,W*.52,H*.115,0,0,7);g.fill();
    g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=1.2;for(let i=0;i<5;i++){const y=H*(.8+i*.028),x=W*(.12+i*.07);g.beginPath();g.moveTo(x,y);g.lineTo(x+W*(.16-i*.015),y);g.stroke()}
    /* shikara */
    const bx=W*.3,by=H*.845,bw=Math.max(40,W*.09);g.fillStyle='rgba(40,28,20,.9)';g.beginPath();g.moveTo(bx-bw/2,by);g.quadraticCurveTo(bx,by+bw*.14,bx+bw/2,by-bw*.03);g.quadraticCurveTo(bx,by+bw*.05,bx-bw/2,by);g.fill();
    g.fillRect(bx-bw*.14,by-bw*.16,bw*.28,bw*.025);g.fillRect(bx-bw*.13,by-bw*.15,bw*.012,bw*.17);g.fillRect(bx+bw*.12,by-bw*.15,bw*.012,bw*.17);
    /* chinar */
    const tx=W*.85,tb=H*.99,th=H*.5;g.strokeStyle='#3a2a20';g.lineCap='round';g.lineWidth=Math.max(5,W*.012);g.beginPath();g.moveTo(tx,tb);g.quadraticCurveTo(tx-W*.004,tb-th*.5,tx,tb-th*.62);g.stroke();
    g.lineWidth=Math.max(2,W*.005);[[-.09,-.3],[.08,-.32],[-.05,-.4],[.04,-.42],[0,-.45]].forEach(([dx,dy])=>{g.beginPath();g.moveTo(tx,tb-th*.6);g.quadraticCurveTo(tx+W*dx*.5,tb-th*.62+H*dy*.5,tx+W*dx,tb-th*.62+H*dy);g.stroke()});
    const lf=1-s.bare; if(lf>.02){g.fillStyle=css(s.leaf,lf*.95);[[0,-.3,.1],[-.085,-.2,.075],[.075,-.22,.08],[-.04,-.36,.07],[.04,-.38,.065],[0,-.14,.07]].forEach(([dx,dy,r])=>{g.beginPath();g.arc(tx+W*dx,tb-th*.62+H*dy,H*r*1.15,0,7);g.fill()})}
    else{g.fillStyle='rgba(255,255,255,.9)';}
    g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,H*.97,W,H*.03);
  }
  function size(){const r=cv.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0);if(cur)draw(cur)}
  let anim=0;
  function show(key){
    const card=cards.find(c=>c.dataset.s===key); cards.forEach(c=>{c.classList.toggle('on',c===card);c.setAttribute('aria-pressed',c===card)});
    cap.querySelector('b').textContent=$('.s-name',card).textContent; cap.querySelector('span').textContent=$('p',card).textContent;
    stage.style.setProperty('--s',card.style.getPropertyValue('--s'));
    fx.koshurFx.set(P[key].fx);
    const to=num(P[key]); if(!cur||RM){cur=to;draw(cur);return}
    const from=cur,t0=performance.now(),id=++anim;
    (function step(t){if(id!==anim)return;const k=Math.min(1,(t-t0)/900),e=k*k*(3-2*k);cur=mix(from,to,e);draw(cur);if(k<1)requestAnimationFrame(step)})(t0);
  }
  cards.forEach(c=>{const key=$('.s-name',c).textContent.trim().toLowerCase();c.dataset.s=key;c.tabIndex=0;c.setAttribute('role','button');
    c.addEventListener('click',()=>show(key));c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(key)}})});
  size(); if(window.ResizeObserver)new ResizeObserver(size).observe(cv);
  show(P[Koshur.season()]?Koshur.season():'sonth');
});
