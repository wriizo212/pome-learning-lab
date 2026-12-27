import {WAYS,wayOf,changedKeys} from './compare-model.mjs?v=lab98';
/*
 "My graph": the learner's own runs, what was expected before each one, and a conclusion made of a
 claim, two runs that prove it and a reason. No page code here, so node can check every rule.
 The numbers come only from saved runs. Text is 'English|Bahasa Melayu'.
*/
export const KEY='pome.graph.v1';
export const BARS=[
 {id:'residual',unit:'mg/L COD',name:'Waste in the water leaving|Sisa dalam air keluar',best:'Shorter is better|Lebih pendek lebih baik'},
 {id:'gas',unit:'m³/day|m³/hari',name:'Methane caught|Metana ditangkap',best:'Taller is better|Lebih tinggi lebih baik'},
 {id:'water',unit:'m³/day|m³/hari',name:'Water used again|Air diguna semula',best:'Taller is better|Lebih tinggi lebih baik'}];
// What changed since the run before, in one or two words under the bar.
const WORD={scenario:'mill|kilang',pathway:'treatment|rawatan',flow:'flow|aliran',cod:'COD|COD',capture:'gas cover|penutup gas',reuse:'reuse|guna semula'};
export function columns(runs){
 const last=runs.slice(-3),first=runs.length-last.length;
 return last.map((v,i)=>{const n=first+i+1,keys=n>1?changedKeys(runs[n-2],v):[],w=WAYS[wayOf(v.pathway)];
  return {n,v,way:w.key,wayName:w.name,keys,label:n===1?'start|asal':!keys.length?'same|sama':keys.length===1?WORD[keys[0]]:`${keys.length} changes|${keys.length} ubahan`,mixed:keys.length>1}})
}
/* ---- a prediction before run 2 and run 3 ---- */
export const ASK={
 2:{q:'Predict first: if the POME going in is dirtier, the water that leaves will be…|Ramal dahulu: jika POME yang masuk lebih kotor, air yang keluar akan…',
  a:[['up','dirtier|lebih kotor'],['same','the same|sama sahaja'],['down','cleaner|lebih bersih']],then:'Now move only the COD slider, look at the picture, and save.|Sekarang gerakkan gelangsar COD sahaja, lihat gambar, kemudian simpan.'},
 3:{q:'Predict first: which treatment will leave the cleanest water?|Ramal dahulu: rawatan manakah akan meninggalkan air paling bersih?',
  a:[['ponds','ponds|kolam'],['uasb','UASB|UASB'],['full','integrated recovery|pemulihan bersepadu']],then:'Now change only the treatment and save.|Sekarang tukar cara rawatan sahaja, kemudian simpan.'}};
// ok: the runs agree, no: they do not, null: these runs cannot tell.
export function verdict(n,guess,runs){
 const a=runs[n-2],b=runs[n-1];if(!a||!b||!guess)return null;const keys=changedKeys(a,b);
 if(n===2){if(keys.length!==1||keys[0]!=='cod')return null;const d=(b.residual-a.residual)*(b.cod-a.cod);return (d>0?'up':d<0?'down':'same')===guess?'ok':'no'}
 if(keys.length!==1||keys[0]!=='pathway')return null;const ways=[a,b].map(v=>WAYS[wayOf(v.pathway)].key);if(!ways.includes(guess))return null;
 return ways[a.residual<b.residual?0:1]===guess?'ok':'no'
}
/* ---- the conclusion ---- */
export const CLAIMS=[
 {id:'cod',key:'cod',text:'Dirtier POME going in makes the water that leaves dirtier.|POME yang lebih kotor menjadikan air yang keluar lebih kotor.',fits:(a,b)=>(b.cod-a.cod)*(b.residual-a.residual)>0},
 {id:'way',key:'pathway',text:'The treatment changes how clean the water that leaves is.|Cara rawatan mengubah kebersihan air yang keluar.',fits:(a,b)=>a.residual!==b.residual},
 {id:'flow',key:'flow',text:'More POME makes every litre that leaves dirtier.|Lebih banyak POME menjadikan setiap liter air keluar lebih kotor.',fits:(a,b)=>(b.flow-a.flow)*(b.residual-a.residual)>0}];
const NAME={scenario:'the mill|kilang',pathway:'the treatment|cara rawatan',flow:'the POME flow|aliran POME',cod:'the COD going in|COD masuk',capture:'the methane capture|tangkapan metana',reuse:'the water reuse|guna semula air'};
export const pairs=runs=>{const c=columns(runs),out=[];for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++)out.push([c[i].n,c[j].n]);return out};
const two=(a,b)=>a+'|'+b,side=(s,i)=>s.split('|')[i];
export function judge(claim,pair,runs){
 const c=CLAIMS.find(x=>x.id===claim),[a,b]=(pair||[]).map(n=>runs[n-1]);if(!c||!a||!b)return null;
 const keys=changedKeys(a,b),n=pair.join(' and '),m=pair.join(' dan ');
 if(!keys.length)return {ok:false,why:two(`Runs ${n} have the same settings, so they cannot show a cause.`,`Larian ${m} mempunyai tetapan yang sama, jadi ia tidak dapat menunjukkan punca.`)};
 if(keys.length>1)return {ok:false,why:two(`Between runs ${n}, ${keys.length} things changed: ${keys.map(k=>side(NAME[k],0)).join(', ')}. You cannot tell which one was the cause.`,`Antara larian ${m}, ${keys.length} perkara berubah: ${keys.map(k=>side(NAME[k],1)).join(', ')}. Anda tidak tahu yang mana satu puncanya.`)};
 if(keys[0]!==c.key)return {ok:false,why:two(`Runs ${n} changed ${side(NAME[keys[0]],0)}. Your claim is about ${side(NAME[c.key],0)}.`,`Larian ${m} mengubah ${side(NAME[keys[0]],1)}. Dakwaan anda tentang ${side(NAME[c.key],1)}.`)};
 if(!c.fits(a,b))return {ok:false,why:two(`The numbers do not support this claim: ${line(pair,runs,0)}`,`Nombor tidak menyokong dakwaan ini: ${line(pair,runs,1)}`)};
 return {ok:true,why:two(`Only ${side(NAME[c.key],0)} changed, so the cause is clear.`,`Hanya ${side(NAME[c.key],1)} berubah, jadi puncanya jelas.`)}
}
const fmt=n=>Math.round(n).toLocaleString('en');
// The evidence, written from the two runs.
export function line(pair,runs,i){
 return pair.map(n=>{const v=runs[n-1],w=side(WAYS[wayOf(v.pathway)].name,i);return i?`larian ${n} (${w}, COD masuk ${fmt(v.cod)}) → ${fmt(v.residual)} mg/L`:`run ${n} (${w}, COD in ${fmt(v.cod)}) → ${fmt(v.residual)} mg/L`}).join('; ')+'.'
}
export const evidence=(pair,runs)=>{const up=s=>s[0].toUpperCase()+s.slice(1);return two(up(line(pair,runs,0)),up(line(pair,runs,1)))};
// Is there any fair pair for any claim that the numbers support?
export const provable=runs=>CLAIMS.some(c=>pairs(runs).some(p=>judge(c.id,p,runs).ok));
export const words=t=>String(t||'').trim().split(/\s+/).filter(w=>/[\p{L}\d]/u.test(w)).length;
export const ENOUGH=6;
/* ---- what is kept for the learning record ---- */
const run=v=>v&&typeof v==='object'&&typeof v.pathway==='string'&&['small','medium','large'].includes(v.scenario)&&['flow','cod','capture','reuse','residual','gas','water'].every(k=>Number.isFinite(v[k])&&v[k]>=0&&v[k]<1e7)?{scenario:v.scenario,pathway:WAYS[wayOf(v.pathway)].name.split('|')[0],...Object.fromEntries(['flow','cod','capture','reuse','residual','gas','water'].map(k=>[k,v[k]]))}:null;
export function readGraph(store){
 let g=null;try{g=JSON.parse(store.getItem(KEY)||'null')}catch{}
 if(!g||g.v!==1||!Array.isArray(g.runs))return null;const runs=g.runs.slice(0,12).map(run);if(runs.some(r=>!r)||runs.length<2)return null;
 const pair=Array.isArray(g.pair)&&g.pair.length===2&&g.pair.every(n=>Number.isInteger(n)&&runs[n-1])?g.pair:null,claim=CLAIMS.find(c=>c.id===g.claim);if(!pair||!claim||!judge(claim.id,pair,runs).ok)return null;
 return {runs,pair,claim:claim.id,because:String(g.because||'').slice(0,600)}
}
export function keepGraph(store,{runs,pair,claim,because}){try{store.setItem(KEY,JSON.stringify({v:1,runs:runs.slice(0,12).map(run),pair,claim,because:String(because).slice(0,600)}));return true}catch{return false}}
