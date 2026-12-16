/* leaf: one chinar leaf, turned from summer green to the end of autumn with a slider. */
Koshur.register('leaf',el=>{
  const {$}=Koshur, stage=$('.mod-stage',el);
  /* build a five-lobed outline from a polar curve */
  const lobes=[[-90,1,17],[-52,.84,15],[-128,.84,15],[-8,.6,14],[-172,.6,14]];
  let d='';const tips=[];
  for(let a=-205;a<=25;a+=1.5){let r=.3;for(const [c,L,w] of lobes){const k=Math.max(0,1-Math.abs(a-c)/w);r=Math.max(r,.3+(L-.3)*Math.pow(k,.75))}
    r*=1+.035*Math.sin(a*.9);const x=Math.cos(a*Math.PI/180)*r*100,y=Math.sin(a*Math.PI/180)*r*100;d+=(d?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}
  d+='L4,22L-4,22Z';
  lobes.forEach(([c,L])=>tips.push([Math.cos(c*Math.PI/180)*L*88,Math.sin(c*Math.PI/180)*L*88]));
  stage.innerHTML=`<div class="leaf-wrap"><svg class="leaf-svg" viewBox="-115 -115 230 190" role="img" aria-label="A chinar leaf"><g class="leaf-g"><path class="leaf-p" d="${d}"/>${tips.map(t=>`<path class="leaf-v" d="M0,18L${t[0].toFixed(1)},${t[1].toFixed(1)}"/>`).join('')}<path class="leaf-stem" d="M0,20L3,62"/></g></svg>
  <div class="leaf-side"><p class="leaf-say" aria-live="polite"></p><label class="rng"><span>Summer</span><input type="range" min="0" max="100" value="0" aria-label="Season, from summer to the end of autumn"><span>Fallen</span></label></div></div>`;
  const leaf=$('.leaf-p',stage), g=$('.leaf-g',stage), say=$('.leaf-say',stage), inp=$('input',stage);
  const stops=[[0,[63,125,74]],[32,[201,164,58]],[62,[212,87,42]],[84,[163,40,28]],[100,[96,62,40]]];
  const lines=[[14,'Summer. Deep shade, and tea under the tree.'],[42,'Early autumn. Green gives way to gold.'],[74,'Late autumn. Whole avenues look lit.'],[94,'The darkest red, just before the fall.'],[101,'Fallen. Swept up and burned into charcoal for the kangri.']];
  function set(v){let c=stops[0][1];for(let i=1;i<stops.length;i++){if(v<=stops[i][0]){const [a,ca]=stops[i-1],[b,cb]=stops[i],t=(v-a)/(b-a);c=ca.map((x,k)=>Math.round(x+(cb[k]-x)*t));break}}
    leaf.style.fill=`rgb(${c})`; g.style.transform=`rotate(${v>94?(v-94)*6:-6+v*.06}deg) translateY(${v>94?(v-94)*3:0}px)`; say.textContent=lines.find(l=>v<l[0])[1]}
  inp.addEventListener('input',()=>set(+inp.value));
  const m=new Date().getMonth(); inp.value=({8:35,9:62,10:86,11:100})[m]??(m<8&&m>3?5:100); set(+inp.value);
});
