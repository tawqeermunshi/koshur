/* glossary: one flip card per chapter, built from each chapter's own word. New chapters appear by themselves. */
Koshur.register('glossary',el=>{
  const {$,$$}=Koshur, stage=$('.mod-stage',el);
  stage.innerHTML='<div class="gl">'+$$('.chapter').map(c=>`<div class="gl-c" style="--acc:${c.style.getPropertyValue('--acc')}"><button type="button" class="gl-b" aria-pressed="false"><span class="gl-f"><i>${c.dataset.n}</i><b>${c.dataset.term}</b><em>tap</em></span><span class="gl-k"><i>${c.dataset.term}</i><b>${c.dataset.gloss}</b></span></button><a class="gl-a" href="#${c.id}">${c.dataset.title} &rarr;</a></div>`).join('')+'</div>';
  $$('.gl-b',stage).forEach(b=>b.addEventListener('click',()=>{const on=!b.classList.contains('on');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}));
});
