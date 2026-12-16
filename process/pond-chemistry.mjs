import {chemistry,seeds,smooth} from './molecules.mjs?v=shift26';

// These are representative pathways, not a kinetic model or literal atom counts.
const species={
 cod:['Organics','Organic load','Fragments represent biodegradable material. COD is a measure of oxygen demand, not a molecule.',1],
 acetate:['CH₃COO⁻','Acetate','One of the intermediates formed when microbes break down organic matter. It can be converted to methane and carbon dioxide.',1],
 ch4:['CH₄','Methane','Methane rises from oxygen-poor sludge and escapes through the uncovered surface.',1],
 co2:['CO₂','Carbon dioxide','Both anaerobic digestion and aerobic respiration release carbon dioxide. Algae take some up in sunlight.',2],
 h2s:['H₂S','Hydrogen sulphide','A trace gas from oxygen-free zones. It can escape alongside methane and contribute to odour.',1],
 o2:['O₂','Dissolved oxygen','Algae release oxygen in sunlight near the surface. Paddles mix air into the last pond. Microbes consume oxygen as they break down waste.',3],
 nh4:['NH₄⁺','Ammonium','Breakdown of nitrogen-containing material releases ammonium. In oxygenated water it can be oxidised via nitrite to nitrate.',3],
 no3:['NO₃⁻','Nitrate','The oxygen-rich pond supports nitrification. Conversion to nitrate changes the form of nitrogen and does not remove it from the water.',3],
 floc:['Floc','Microbial flocs','These clusters of microbes and particles can settle to form sludge. Notice how the lower layer differs from the sunlit layer.',2],
 oil:['Oil','Free oil','Less dense oil floats between the baffles. Skim the surface with the rake to reduce the load moving downstream.',0],
 h2o:['H₂O','Water','Follow the transfers across the banks and the final cascade. The storm speeds up the flow in this illustration.',4]
};
export function chemistryLens({scene,view,ponds,works,tier,inspect,walking}){
 const C=chemistry(scene,{},1.22,{density:1,detail:tier.detail});
 C.show(false);
 const panel=document.createElement('section');panel.className='pond-lens';panel.hidden=true;
 panel.innerHTML='<div><strong>Molecular view</strong><small>Enlarged · illustrative pathways</small><button type="button" aria-pressed="false">Slow motion</button></div><nav aria-label="Isolate a molecule"></nav><p aria-live="polite"></p>';
 view.querySelector('.reactor-controls').after(panel);
 let filter='',t=0,slow=false,flowTime=0;
 panel.querySelector('button').onclick=e=>{slow=!slow;e.target.setAttribute('aria-pressed',slow)};
 const nav=panel.querySelector('nav');
 for(const [key,[name]] of Object.entries({'':['All'],...species})){
  const b=document.createElement('button');b.textContent=name;nav.append(b);b.dataset.kind=key;
  b.onclick=()=>choose(key,true)
 }
 function choose(key,focus){
  filter=key;
  for(const b of nav.children)b.setAttribute('aria-pressed',b.dataset.kind===key);
  const data=species[key];
  panel.querySelector('p').textContent=data?data[1]+' · '+data[2]:'Select a molecule to isolate it. Follow the changes from the oil trap to the river.';
  if(focus&&data&&!walking())inspect(data[3],true);
 }
 choose('',false);
 function show(on){
  C.show(on);panel.hidden=!on;
  for(const p of ponds)p.surf.material.opacity=on?.29:1;
 }
 // Cull fixed source slots, never arbitrary reaction products as they change type.
 const slots=(n,seed)=>seeds(Math.max(5,Math.round(n*tier.molecules)),3,seed);
 const organic=slots(49,201),gas=slots(37,203),fac=slots(43,207),air=slots(48,211),nit=slots(23,217),water=slots(46,222);
 const fade=f=>smooth(f*10)*smooth((1-f)*10);
 function put(k,x,y,z,r,a){if(!filter||filter===k)C.put(k,x,y,z,r*(filter?1.38:1),a)}
 function step(dt,storm){
  if(!C.root.visible)return;
  const tick=dt*(slow?.24:1);t+=tick;flowTime+=tick*(.33+.17*storm);C.begin();
  const h=ponds[0].surf.position.y;
  for(const [a,b,c] of organic){
   const f=(a+t*.058)%1,x=-6.1+3.7*f,y=h-.14-.21*f+.035*Math.sin(t+b*7),z=(c-.5)*2.82+.1*Math.sin(t*.8+a*9);
   const mix=smooth((f-.36)*8);
   put('cod',x,y,z,.056*fade(f)*(1-mix),t*.5+a*6);put('acetate',x,y,z,.06*mix*fade(f),t*.6+b)
  }
  for(const [a,b,c] of gas){
   const f=(a+t*.127)%1,u=Math.max(0,f-.42),x=-4.2+(b-.5)*3.8+.04*Math.sin(t*2+c*12);
   put(c<.12?'h2s':c<.45?'co2':'ch4',x,h-.35+f*.84+u*1.82,(c-.5)*2.8+u*.95,.082*fade(f),t+a*5)
  }
  for(const [a,b,c] of fac){
   const f=(a+t*.067)%1,x=1.4+(b-.5)*3.28+.13*Math.sin(f*6.28),z=(c-.5)*2.85;
   if(a<.42)put('o2',x,h-.045-.11*f,z,.066*fade(f),t*.75+a*4);
   else if(a<.73)put('floc',x,h-.08-.31*f,z,.067*fade(f),t*.3+a*6);
   else put('co2',x,h-.24+.44*f,z,.057*fade(f),t+a*6)
  }
  for(const [a,b,c] of air){
   const f=(a+t*.22)%1,p=works.aerators[b<.5?0:1].g.position,ang=a*6.283+t*.54,r=.18+f*.57;
   put('o2',p.x+Math.cos(ang)*r,h-.04-.24*Math.sin(f*2.75),p.z+Math.sin(ang)*r,.073*fade(f),t+a*3)
  }
  for(const [a,b,c] of nit){
   const f=(a+t*.069)%1,x=5.2+2.45*f,z=(c-.5)*2.8+.14*Math.sin(t*.7+b*4),mix=smooth((f-.42)*7);
   put('nh4',x,h-.18,z,.072*(1-mix)*fade(f),t+a*5);put('no3',x,h-.18,z,.072*mix*fade(f),t+a*5)
  }
  for(const o of works.oil)if(o.visible)put('oil',o.position.x,.584,o.position.z,.73*o.scale.x,t);
  for(const [a,b,c] of water){
   const f=(a+flowTime)%1;
   if(b<.6)put('h2o',(b<.3?-1.99:3.3)+1.64*f,.895-.26*f*f,.8+.15*(c-.5),.054*fade(f),t+a);
   else put('h2o',8.9+1.24*f,.75-.65*f,1.6+.22*(c-.5),.06*fade(f),t+a)
  }
  C.end()
 }
 return {show,step,C}
}
