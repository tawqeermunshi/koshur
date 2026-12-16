/* crafts: filter chips over the cards, mirrored in the chapter's side list. */
Koshur.register('crafts',el=>{
  const {$,$$,RM}=Koshur, chips=$$('.chip',el), cards=$$('.card',el), toc=$('.a-toc',el.closest('.chapter'));
  let tocs=[];
  if(toc&&!toc.children.length){ chips.filter(c=>c.dataset.f!=='all').forEach(c=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.dataset.f=c.dataset.f;b.textContent=c.firstChild.textContent.trim();li.appendChild(b);toc.appendChild(li);tocs.push(b)}) }
  function filt(f){
    chips.forEach(c=>{const on=c.dataset.f===f;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on)});
    cards.forEach(c=>{const show=f==='all'||c.dataset.g===f;c.classList.toggle('hide',!show);if(show&&!RM){c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}});
    tocs.forEach(t=>t.classList.toggle('on',t.dataset.f===f))}
  chips.forEach(c=>c.addEventListener('click',()=>filt(c.dataset.f)));
  tocs.forEach(t=>t.addEventListener('click',()=>{filt(t.dataset.f);el.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})}));
  const first=chips.find(c=>c.dataset.f!=='all'); if(first){filt(first.dataset.f);cards.forEach(c=>c.classList.remove('pop'))}   /* open on the first group, not the whole list */
});
