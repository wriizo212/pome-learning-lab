// Station 13. Paired practice readings, in and out of the same invented process.
// The percentage is only worked out when both readings exist and belong together.
import {rotate} from './bag.mjs?v=lab55';
const seeds=[
 {basin:1,in:1200,out:300},{basin:2,in:800,out:600},{basin:3,in:400,out:500},{basin:4,in:900,out:null},
 {basin:5,in:0,out:40},{basin:null,in:420,out:680},{basin:6,in:1000,out:350}
];
export const count=seeds.length;
export function change(a,b,same=true){
 if(!same)return {ok:false,why:'unrelated'};
 if(!Number.isFinite(a)||!Number.isFinite(b))return {ok:false,why:'missing'};
 if(a===0)return {ok:false,why:'zero'};
 if(a<0||b<0)return {ok:false,why:'invalid'};
 const percent=(a-b)/a*100;return {ok:true,percent,kind:percent>0?'less':percent<0?'more':'same'}
}
export function flowCase(i){
 const s=seeds[i],same=s.basin!=null,result=change(s.in,s.out,same);
 // Card order varies, so the inlet has to be read from its tag.
 const cards=same?rotate([{end:'in',value:s.in},{end:'out',value:s.out}],i%2):[{end:'A',value:s.in},{end:'B',value:s.out}];
 const task={id:'F-'+String(i+1).padStart(2,'0'),basin:s.basin,same,in:s.in,out:s.out,result,cards,inlet:same?cards.findIndex(c=>c.end==='in'):-1};
 if(result.ok){
  const p=Math.round(result.percent*10)/10,other=Math.round(Math.abs(s.in-s.out)/s.out*1000)/10;
  task.percent=p;task.options=rotate([p,-p,p<0?-other:s.out/s.in*100===p?other:Math.round(s.out/s.in*1000)/10],(i+1)%3)
 }
 return Object.freeze(task)
}
export const rules=['yes','missing','zero','unrelated'];
export const rule=t=>t.result.ok?'yes':t.result.why;
export const ruleOptions=t=>t.same?['yes','missing','zero']:rules;
