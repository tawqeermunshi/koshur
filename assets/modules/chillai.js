/* chillai: where today falls in winter's 40 + 20 + 10 days, counted from 21 December. */
Koshur.register('chillai',el=>{
  const {$}=Koshur, now=$('.ch-now',el), mk=$('.ch-mark',el); if(!now) return;
  const t=new Date(), today=new Date(t.getFullYear(),t.getMonth(),t.getDate());
  let start=new Date(today.getFullYear(),11,21); if(today<new Date(today.getFullYear(),2,1)) start=new Date(today.getFullYear()-1,11,21);
  const day=Math.round((today-start)/864e5)+1;
  if(day>=1&&day<=70){
    mk.style.display='block'; mk.style.setProperty('--x',((day-.5)/70*100).toFixed(2)+'%');
    now.textContent= day<=40?`Today is day ${day} of Chillai Kalan's 40.`: day<=60?`Chillai Kalan is over. Today is day ${day-40} of Chillai Khurd.`:`The last stretch: day ${day-60} of Chillai Bachi.`;
  } else {
    const d=Math.round((new Date(today.getFullYear(),11,21)-today)/864e5);
    now.textContent= d===0?'Chillai Kalan begins today.':`Chillai Kalan begins in ${d} day${d===1?'':'s'}.`;
  }
});
