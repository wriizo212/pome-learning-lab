/*
 A simple daily balance for the integrated plant. It is a teaching model: the flow, the COD
 and the gas capture come from the sliders on the page, everything in ASSUME is an invented
 class value. Whatever goes in must come out once, so nothing can be counted twice.
*/
export const ASSUME={
 toGas:.7,          // share of the COD that becomes gas (same as the page)
 methane:.25,       // m³ of methane for each kg of that COD (same as the page)
 content:10,        // kWh held in 1 m³ of methane
 power:3.5,         // kWh of electricity from 1 m³ in the engine (same as the page)
 upgrade:.02,       // methane lost while cleaning gas into vehicle fuel
 waterLoss:.05,     // water that leaves with sludge and as vapour
 membrane:.75,      // share of the membrane feed that comes out clean
 nitrogen:.5,       // kg of nitrogen in 1 m³ of POME
 nSludge:.3,nAir:.25 // where that nitrogen ends up; the rest stays in the water
};
export const start={gas:'power',water:'release',cake:'store'};
export const options={gas:['power','fuel'],water:['release','reuse'],cake:['store','compost']};
// Round to whole numbers without losing the total.
export function whole(parts,total){
 const floor=parts.map(p=>({...p,exact:p.value,value:Math.floor(p.value+1e-9)}));
 let left=Math.round(total)-floor.reduce((s,p)=>s+p.value,0);
 for(const p of [...floor].sort((a,b)=>(b.exact%1)-(a.exact%1))){if(left<=0)break;if(p.exact>0){p.value++;left--}}
 return floor
}
/*
 kind: product = kept and used, out = leaves the site, hold = kept but not used.
 A loop goes round inside the plant. It is listed apart and never added to the total.
*/
export function balance({flow,cod,capture,reuse=50},choice=start,k=ASSUME){
 const treated=flow*(1-k.waterLoss),reused=choice.water==='reuse'?treated*Math.min(100,Math.max(0,reuse))/100:0,share=treated?reused/treated:0;
 const loop=reused/k.membrane-reused;
 const made=flow*cod/1000*k.toGas*k.methane,caught=made*capture/100,fuel=choice.gas==='fuel';
 const n=flow*k.nitrogen,nWater=n*(1-k.nSludge-k.nAir);
 const pack=(unit,total,parts,loops=[])=>({unit,in:Math.round(total),parts:whole(parts,total),loops:loops.map(l=>({...l,value:Math.round(l.value)}))});
 return {
  water:pack('m³',flow,[
   {id:'reused',kind:'product',value:reused},{id:'released',kind:'out',value:treated-reused},{id:'vapour',kind:'out',value:flow*k.waterLoss}],
   [{id:'reject',value:loop}]),
  energy:pack('kWh',made*k.content,[
   {id:'power',kind:'product',value:fuel?0:caught*k.power},{id:'fuel',kind:'product',value:fuel?caught*(1-k.upgrade)*k.content:0},
   {id:'heat',kind:'out',value:fuel?caught*k.upgrade*k.content:caught*(k.content-k.power)},{id:'escaped',kind:'out',value:(made-caught)*k.content}]),
  nutrient:pack('kg',n,[
   {id:'compost',kind:'product',value:choice.cake==='compost'?n*k.nSludge:0},{id:'stored',kind:'hold',value:choice.cake==='compost'?0:n*k.nSludge},
   {id:'nReused',kind:'hold',value:nWater*share},{id:'nReleased',kind:'out',value:nWater*(1-share)},{id:'nAir',kind:'out',value:n*k.nAir}])
 }
}
// What one choice changed, row by row.
export function changes(before,after){
 const out=[];for(const r in after)after[r].parts.forEach((p,i)=>{const was=before[r].parts[i].value;if(was!==p.value)out.push({resource:r,id:p.id,was,now:p.value})});
 for(const r in after)after[r].loops.forEach((p,i)=>{const was=before[r].loops[i].value;if(was!==p.value)out.push({resource:r,id:p.id,was,now:p.value,loop:true})});
 return out
}
