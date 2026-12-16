/* Ambient effects. Each runs on a <canvas data-fx="name"> and pauses when off screen.
   Add one with Koshur.registerFx('name', api => ({ frame(t){ ...draw with api.g... } })).
   api: g (2D context), W, H, ptr {x,y,dx,inside}, wind. Set keep:true to draw over the last frame. */
(function(){
const K=window.Koshur;
K.mountFx=function(cv){
  const g=cv.getContext('2d'), host=cv.parentElement, dpr=Math.min(2,devicePixelRatio||1);
  let W=1,H=1,run=false,eff=null,name=null,wind=0;
  const ptr={x:-999,y:-999,dx:0,dy:0,inside:false};
  const api={g,cv,ptr,get W(){return W},get H(){return H},get wind(){return wind}};
  function size(){const r=cv.getBoundingClientRect(); if(!r.width) return; W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0); if(eff&&eff.resize)eff.resize(); if(K.RM&&eff){g.clearRect(0,0,W,H);eff.frame(0)}}
  function set(n){ if(n==='season') n=K.seasonFx[K.season()]; if(n===name) return; name=n; const f=K.fx[n]; eff=f?f(api):null; g.clearRect(0,0,W,H); if(K.RM&&eff) eff.frame(0) }
  function loop(t){ if(!run) return; wind*=.95; ptr.dx*=.85; ptr.dy*=.85; if(eff){ if(!eff.keep) g.clearRect(0,0,W,H); eff.frame(t) } requestAnimationFrame(loop) }
  host.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();ptr.x=e.clientX-r.left;ptr.y=e.clientY-r.top;ptr.dx=e.movementX||0;ptr.dy=e.movementY||0;ptr.inside=true;wind=Math.max(-3,Math.min(3,wind+(e.movementX||0)*.02))},{passive:true});
  host.addEventListener('pointerleave',()=>{ptr.inside=false});
  size(); set(cv.dataset.fx);
  if(window.ResizeObserver) new ResizeObserver(size).observe(cv); else addEventListener('resize',size);
  if(!K.RM) new IntersectionObserver(es=>es.forEach(e=>{const was=run; run=e.isIntersecting; if(run&&!was) requestAnimationFrame(loop)})).observe(host);
  cv.koshurFx={set};
};

/* helper for simple particle effects: density is particles per million square pixels */
function particles(api,{density,max=260,make,draw,pre}){
  let ps=[],lastA=0;
  function fill(){const n=Math.min(max,Math.max(6,Math.round(density*api.W*api.H/1e6*(K.RM?.35:1)))); ps=[]; for(let i=0;i<n;i++)ps.push(make(api,true)); lastA=api.W*api.H}
  fill();
  return {resize(){ if(Math.abs(api.W*api.H-lastA)/Math.max(1,lastA)>.25) fill() },
    frame(t){ if(pre)pre(api,t); for(const p of ps){ if(draw(api,p,t)===false) Object.assign(p,make(api,false)) } api.g.globalAlpha=1 }};
}
const R=Math.random, TAU=Math.PI*2;
const out=(a,p,m=60)=>p.y>a.H+m||p.y<-m-20||p.x<-m||p.x>a.W+m;

K.registerFx('snow',api=>particles(api,{density:230,
  make:(a,init)=>({x:R()*a.W,y:init?R()*a.H:-8,r:R()*2.2+.6,v:R()*.6+.35,ph:R()*6}),
  draw:(a,p,t)=>{p.y+=p.v;p.x+=Math.sin(t/1200+p.ph)*.35+a.wind;const g=a.g;g.globalAlpha=.85;g.fillStyle='#fff';g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.fill();return !out(a,p)}}));

function leafShape(g,s){ g.beginPath();
  for(let k=0;k<5;k++){const a=-Math.PI/2+(k-2)*0.62,a1=a-.22,a2=a+.22,r1=s*(k===2?1:k%2?0.86:0.62);
    if(k===0)g.moveTo(Math.cos(a1)*s*.35,Math.sin(a1)*s*.35);
    g.quadraticCurveTo(Math.cos(a1)*r1*.85,Math.sin(a1)*r1*.85,Math.cos(a)*r1,Math.sin(a)*r1);
    g.quadraticCurveTo(Math.cos(a2)*r1*.85,Math.sin(a2)*r1*.85,Math.cos(a2+.18)*s*.38,Math.sin(a2+.18)*s*.38)}
  g.lineTo(0,s*.25);g.closePath() }
const LEAF=['#e4603f','#c9442a','#e98a3a','#b8331f','#d9a441'];
K.registerFx('leaves',api=>particles(api,{density:34,max:60,
  make:(a,init)=>({x:R()*a.W,y:init?R()*a.H:-40,s:R()*14+12,v:R()*.7+.45,rot:R()*6,vr:(R()-.5)*.03,ph:R()*6,c:LEAF[R()*LEAF.length|0],flip:R()*6}),
  draw:(a,p,t)=>{p.y+=p.v;p.x+=Math.sin(t/1400+p.ph)*.6+a.wind;p.rot+=p.vr+a.wind*.01;p.flip+=.02;const g=a.g;g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.scale(1,Math.max(.15,Math.cos(p.flip)*.6+.4));g.fillStyle=p.c;g.globalAlpha=.9;leafShape(g,p.s);g.fill();g.globalAlpha=.5;g.strokeStyle='rgba(60,15,5,.6)';g.lineWidth=.8;g.beginPath();g.moveTo(0,p.s*.25);g.lineTo(0,-p.s*.9);g.stroke();g.restore();return !out(a,p)}}));

function petalFx(cols,density){return api=>particles(api,{density,max:120,
  make:(a,init)=>({x:R()*a.W,y:init?R()*a.H:-20,s:R()*5+4,v:R()*.5+.3,rot:R()*6,vr:(R()-.5)*.05,ph:R()*6,c:cols[R()*cols.length|0],flip:R()*6}),
  draw:(a,p,t)=>{p.y+=p.v;p.x+=Math.sin(t/1100+p.ph)*.8+a.wind;p.rot+=p.vr;p.flip+=.03;const g=a.g;g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.scale(1,Math.max(.2,Math.abs(Math.cos(p.flip))));g.globalAlpha=.85;g.fillStyle=p.c;g.beginPath();g.ellipse(0,0,p.s*.55,p.s,0,0,TAU);g.fill();g.restore();return !out(a,p)}})}
K.registerFx('petals',petalFx(['#fbe3ea','#f6c1d0','#ffffff','#f3a9be'],70));
K.registerFx('crocus',petalFx(['#b99be9','#8f6fd0','#d3c0f5','#7450b8'],60));

K.registerFx('motes',api=>particles(api,{density:60,max:110,
  make:(a,init)=>({x:R()*a.W,y:init?R()*a.H:a.H+10,r:R()*1.6+.5,v:R()*.25+.08,ph:R()*6}),
  draw:(a,p,t)=>{p.y-=p.v;p.x+=Math.sin(t/2200+p.ph)*.3+a.wind*.5;const g=a.g;g.globalAlpha=.25+.55*Math.abs(Math.sin(t/900+p.ph));g.fillStyle='#f3d99a';g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.fill();return !out(a,p,20)}}));

K.registerFx('embers',api=>particles(api,{density:70,max:120,
  make:(a,init)=>({x:a.W*(.2+R()*.6),y:init?R()*a.H:a.H+10,r:R()*1.8+.6,v:R()*1.3+.5,ph:R()*6,life:1}),
  draw:(a,p,t)=>{p.y-=p.v;p.x+=Math.sin(t/500+p.ph)*.9+a.wind;const k=Math.max(0,p.y/a.H);const g=a.g;g.globalAlpha=k*(.5+.5*Math.sin(t/120+p.ph));g.fillStyle=k>.6?'#ffd27a':k>.3?'#ff8a3a':'#d8421f';g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.fill();return p.y>-10&&p.x>-20&&p.x<a.W+20}}));

K.registerFx('steam',api=>particles(api,{density:12,max:26,
  make:(a,init)=>({x:a.W*(.1+R()*.8),y:init?a.H*(.3+R()*.7):a.H+80,r:R()*90+60,v:R()*.35+.15,ph:R()*6}),
  draw:(a,p,t)=>{p.y-=p.v;p.x+=Math.sin(t/2600+p.ph)*.5+a.wind*.6;const k=Math.max(0,Math.min(1,p.y/a.H));const g=a.g;const gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);gr.addColorStop(0,'rgba(255,248,235,'+(.11*k).toFixed(3)+')');gr.addColorStop(1,'rgba(255,248,235,0)');g.globalAlpha=1;g.fillStyle=gr;g.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2);return p.y>-p.r}}));

const GLYPH=['ک','ش','ر','ا','و','ن','م','ل','ب','گ','ہ','ی','ژ','ٹ','ۆ'];
K.registerFx('letters',api=>particles(api,{density:22,max:36,
  make:(a,init)=>({x:R()*a.W,y:init?R()*a.H:a.H+40,s:R()*34+18,v:R()*.25+.1,ph:R()*6,ch:GLYPH[R()*GLYPH.length|0],rot:(R()-.5)*.5}),
  draw:(a,p,t)=>{p.y-=p.v;p.x+=Math.sin(t/2400+p.ph)*.25+a.wind*.4;const g=a.g;g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.globalAlpha=.1+.18*Math.abs(Math.sin(t/2000+p.ph));g.fillStyle='#93b9ee';g.font='500 '+p.s+'px "Noto Nastaliq Urdu","Noto Naskh Arabic",serif';g.textAlign='center';g.fillText(p.ch,0,0);g.restore();return p.y>-60}}));

K.registerFx('glint',api=>particles(api,{density:26,max:44,
  make:(a)=>({x:R()*a.W,y:R()*a.H,s:R()*7+3,ph:R()*6,sp:R()*.0016+.0008,born:performance.now()}),
  draw:(a,p,t)=>{const k=Math.sin((t-p.born)*p.sp+p.ph);if(k<-.98&&t-p.born>3000)return false;const al=Math.max(0,k);const g=a.g,s=p.s*(.5+al*.5);g.globalAlpha=al*.9;g.fillStyle='#f6dfa6';g.beginPath();g.moveTo(p.x,p.y-s);g.quadraticCurveTo(p.x,p.y,p.x+s,p.y);g.quadraticCurveTo(p.x,p.y,p.x,p.y+s);g.quadraticCurveTo(p.x,p.y,p.x-s,p.y);g.quadraticCurveTo(p.x,p.y,p.x,p.y-s);g.fill();return true}}));

/* music: strings that hum, and jump when the pointer crosses them */
K.registerFx('waves',api=>{ const N=7, amp=new Array(N).fill(0);
  return {frame(t){const g=api.g,W=api.W,H=api.H; for(let i=0;i<N;i++){const y0=H*(.18+i*.1);
      if(api.ptr.inside&&Math.abs(api.ptr.y-y0)<H*.05) amp[i]=Math.min(26,amp[i]+Math.abs(api.ptr.dx)*.6+Math.abs(api.ptr.dy)*.6);
      amp[i]*=.965; const a=2+amp[i]; g.beginPath();
      for(let x=0;x<=W;x+=8){const env=Math.sin(Math.PI*x/W);const y=y0+Math.sin(x*.012*(1+i*.18)+t*.004*(1+i*.2))*a*env; x?g.lineTo(x,y):g.moveTo(x,y)}
      g.globalAlpha=.22+Math.min(.5,amp[i]/30); g.strokeStyle='#f3d2c4'; g.lineWidth=1.1; g.stroke()} g.globalAlpha=1}} });

/* crafts: a gold running stitch that follows the pointer, or wanders by itself */
K.registerFx('thread',api=>{ let pts=[],lx=0,ly=0,auto=0;
  return {frame(t){const g=api.g,W=api.W,H=api.H; let x,y;
      if(api.ptr.inside){x=api.ptr.x;y=api.ptr.y;auto=0}
      else{auto+=.012;x=W*(.5+.38*Math.sin(auto*1.3)*Math.cos(auto*.4));y=H*(.45+.3*Math.sin(auto*2.1+1))}
      if(Math.hypot(x-lx,y-ly)>7){pts.push({x,y,t});lx=x;ly=y}
      const life=K.RM?1e12:4200; pts=pts.filter(p=>t-p.t<life); if(pts.length>600)pts.splice(0,pts.length-600);
      g.lineCap='round'; g.lineWidth=2.2; g.strokeStyle='#e8c877';
      for(let i=1;i<pts.length;i++){ if(i%2) continue; const a=pts[i-1],b=pts[i]; if(Math.hypot(b.x-a.x,b.y-a.y)>60) continue; g.globalAlpha=Math.max(0,1-(t-b.t)/life)*.9; g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.stroke() }
      g.globalAlpha=1}} });
})();
