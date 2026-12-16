/* gallery: a row of <figure>s becomes a draggable strip with arrows and a full-screen viewer.
   scroller: the same arrows and dragging for any list (used by the poets timeline). */
(function(){
const K=window.Koshur,{$,$$}=K;
function scroller(host,t){
  const nav=document.createElement('div'); nav.className='g-nav';
  nav.innerHTML='<button type="button" class="g-prev" aria-label="Previous">&#8592;</button><button type="button" class="g-next" aria-label="Next">&#8594;</button>';
  host.appendChild(nav);
  const step=()=>Math.max(t.clientWidth*.8,240), go=d=>t.scrollBy({left:d*step(),behavior:K.RM?'auto':'smooth'});
  $('.g-prev',nav).addEventListener('click',()=>go(-1)); $('.g-next',nav).addEventListener('click',()=>go(1));
  t.tabIndex=0;
  t.addEventListener('keydown',e=>{if(e.target!==t)return;if(e.key==='ArrowRight'){e.preventDefault();go(1)}if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}});
  let down=false,x0=0,s0=0,moved=0;
  t.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;down=true;moved=0;x0=e.clientX;s0=t.scrollLeft});
  addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-x0;moved=Math.abs(dx);if(moved>4)t.classList.add('drag');t.scrollLeft=s0-dx});
  addEventListener('pointerup',()=>{if(!down)return;down=false;setTimeout(()=>t.classList.remove('drag'),0)});
  t.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation()}},true);
}
function lightbox(){
  let lb=$('#lb'); if(lb) return lb;
  lb=document.createElement('dialog'); lb.id='lb'; lb.className='lb'; lb.setAttribute('aria-label','Photo');
  lb.innerHTML='<div class="lb-in"><img alt=""><p></p></div><button class="lb-x" type="button">Close</button>';
  document.body.appendChild(lb);
  $('.lb-x',lb).addEventListener('click',()=>lb.close());
  lb.addEventListener('click',e=>{if(e.target===lb||e.target.classList.contains('lb-in'))lb.close()});
  return lb;
}
K.register('gallery',el=>{
  const track=document.createElement('div'); track.className='g-track'; track.setAttribute('aria-label','Photos, scroll sideways');
  $$('figure',el).forEach(f=>{const im=$('img',f),b=document.createElement('button'); b.type='button'; b.className='zoom'; b.setAttribute('aria-label','Enlarge photo: '+(im.alt||''));
    im.replaceWith(b); b.appendChild(im);
    b.addEventListener('click',()=>{const lb=lightbox(),big=$('img',lb);big.src=im.src;big.alt=im.alt;$('p',lb).innerHTML=$('figcaption',f).innerHTML;try{lb.showModal()}catch(e){}});
    track.appendChild(f)});
  el.appendChild(track); el.classList.add('ready'); scroller(el,track);
});
K.register('scroller',el=>{const t=$('.tl-track',el)||el.firstElementChild; scroller(el,t)});
})();
