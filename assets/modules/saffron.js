/* saffron: a row of crocus flowers to pick. Three threads from each. */
Koshur.register('saffron',el=>{
  const {$,$$}=Koshur, stage=$('.mod-stage',el), N=12;
  const flower=`<svg viewBox="-30 -34 60 70" aria-hidden="true"><path class="stalk" d="M0,10L0,34"/><g class="pet">${[-50,-25,0,25,50].map(a=>`<ellipse cx="0" cy="-10" rx="8.5" ry="20" transform="rotate(${a} 0 10)"/>`).join('')}</g><g class="stig"><path d="M0,6L-8,-14"/><path d="M0,6L0,-18"/><path d="M0,6L8,-14"/></g></svg>`;
  stage.innerHTML=`<div class="saf"><div class="saf-field" role="group" aria-label="Saffron flowers">${Array.from({length:N},(_,i)=>`<button type="button" class="saf-f" aria-label="Pick flower ${i+1}" style="--d:${(i%4)*.12}s">${flower}</button>`).join('')}</div>
  <div class="saf-tally"><p class="saf-count" aria-live="polite"></p><div class="saf-bar"><i></i></div><p class="saf-note"></p><button type="button" class="pill saf-more" hidden>Pick another row</button></div></div>`;
  const fs=$$('.saf-f',stage), count=$('.saf-count',stage), note=$('.saf-note',stage), bar=$('.saf-bar i',stage), more=$('.saf-more',stage);
  let total=0;
  function tell(){count.innerHTML=`<b>${total}</b> flower${total===1?'':'s'} picked. <b>${total*3}</b> thread${total===1?'':'s'}.`;
    bar.style.width=Math.max(.15,total/100000*100)+'%';
    note.textContent= total===0?'A kilogram takes well over a hundred thousand flowers.': total<N?'That bar is your progress toward one kilogram.':'Still at the start of the bar. Now you know why it costs what it costs.';
    more.hidden=!fs.every(f=>f.disabled)}
  fs.forEach(f=>f.addEventListener('click',()=>{f.classList.add('picked');f.disabled=true;total++;tell()}));
  more.addEventListener('click',()=>{fs.forEach(f=>{f.classList.remove('picked');f.disabled=false});tell();fs[0].focus()});
  tell();
});
