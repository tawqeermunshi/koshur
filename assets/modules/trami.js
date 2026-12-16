/* trami: the wazwan platter. Reads the courses from the list beside it. */
Koshur.register('trami',el=>{
  const {$,$$}=Koshur, pos=$$('.pos',el), items=$$('.course',el), ring=$('.ring',el), num=$('.p-num',el), name=$('.p-name',el), n=pos.length;
  if(!n) return;
  pos.forEach((p,i)=>{const a=(i/n)*Math.PI*2-Math.PI/2;p.setAttribute('transform',`translate(${(Math.cos(a)*139).toFixed(1)},${(Math.sin(a)*139).toFixed(1)})`)});
  let cur=0;
  function serve(i){cur=(i+n)%n;
    pos.forEach((p,k)=>{p.classList.toggle('on',k===cur);p.classList.toggle('done',k<cur);$('text',p).setAttribute('transform',`rotate(${cur*360/n})`)});
    items.forEach((b,k)=>b.classList.toggle('on',k===cur));
    num.textContent=String(cur+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'); name.textContent=$('b',items[cur]).textContent;
    ring.style.transform=`rotate(${-cur*360/n}deg)`}
  items.forEach((b,k)=>b.addEventListener('click',()=>serve(k)));
  pos.forEach((p,k)=>{p.style.cursor='pointer';p.addEventListener('click',()=>serve(k))});
  $('.serve',el).addEventListener('click',()=>serve(cur+1));
  serve(0);
});
