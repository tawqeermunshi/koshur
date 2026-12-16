/* mohalla: a street of houses, one for each habit in the list below it. */
Koshur.register('mohalla',el=>{
  const {$,$$}=Koshur, stage=$('.mod-stage',el), ways=$$('.way',el), n=ways.length; if(!n) return;
  const W=n*100; let hs='';
  for(let i=0;i<n;i++){const x=i*100+8,w=84,h=[112,138,104,146,120,132][i%6],top=190-h,roof=[26,34,22,30,36,24][i%6];
    let win='';const cols=3,rws=Math.floor((h-46)/30);
    for(let r=0;r<rws;r++)for(let c=0;c<cols;c++)win+=`<rect class="mh-win" x="${x+12+c*22}" y="${top+12+r*30}" width="14" height="19" rx="1" style="--w:${(r*cols+c)%5}"/>`;
    hs+=`<g class="mh-h" data-i="${i}" tabindex="0" role="button" aria-label="${$('b',ways[i]).textContent}"><path class="mh-roof" d="M${x-4},${top}L${x+w/2},${top-roof}L${x+w+4},${top}Z"/><rect class="mh-body" x="${x}" y="${top}" width="${w}" height="${h}"/>${win}<rect class="mh-door" x="${x+w/2-9}" y="162" width="18" height="28" rx="1"/><text class="mh-n" x="${x+w/2}" y="${top-roof-8}">${String(i+1).padStart(2,'0')}</text></g>`}
  stage.innerHTML=`<div class="mh"><svg viewBox="0 0 ${W} 214" role="group" aria-label="A street of ${n} houses">${Array.from({length:26},(_,i)=>`<circle class="mh-star" cx="${(i*97)%W}" cy="${(i*37)%60+4}" r="${i%3?0.8:1.3}"/>`).join('')}<path class="mh-link" d=""/>${hs}<rect class="mh-street" x="0" y="190" width="${W}" height="24"/></svg></div>`;
  const houses=$$('.mh-h',stage), link=$('.mh-link',stage); let cur=-1, auto=0, touched=false;
  function pick(i,user){cur=i; houses.forEach((h,k)=>{h.classList.toggle('on',k===i);h.classList.toggle('near',Math.abs(k-i)===1)}); ways.forEach((w,k)=>w.classList.toggle('on',k===i));
    const a=Math.max(0,i-1),b=Math.min(n-1,i+1); link.setAttribute('d',`M${a*100+50},197L${b*100+50},197`);
    if(user){touched=true;if(auto){clearInterval(auto);auto=0}}}
  houses.forEach((h,i)=>{h.addEventListener('click',()=>pick(i,true));h.addEventListener('mouseenter',()=>pick(i,true));h.addEventListener('focus',()=>pick(i,true));h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i,true)}})});
  ways.forEach((w,i)=>{w.addEventListener('mouseenter',()=>pick(i,true));w.addEventListener('click',()=>pick(i,true))});
  pick(0);
  if(!Koshur.RM) new IntersectionObserver(es=>{if(es[0].isIntersecting){if(!auto&&!touched)auto=setInterval(()=>pick((cur+1)%n),2600)}else if(auto){clearInterval(auto);auto=0}},{threshold:.3}).observe(stage);
});
