/*
 An invented class, so that a teacher can see the pages before a real lesson. The names and every
 answer are made up; the page says so all the time and nothing of it is saved. Always the same class.
*/
import {SETS,SKILLS,best} from './think-state.mjs?v=lab116';
import {ORDER} from './goal-model.mjs?v=lab107';
import {FACES,STAGES,repairResult} from './class-card.mjs?v=lab123';
const NAMES=['Aina','Badrul','Chong Wei','Devi','Emir','Farah','Gopal','Hana','Irfan','Jia Yi','Kavitha','Luqman','Mei Ling','Nabil','Olivia','Priya','Qistina','Rahim','Siti','Thivya','Umar','Vincent','Wani','Xin Yi','Yusof','Zara'];
// The wrong answers that this invented class gives. They follow ideas that learners often have.
const WRONG={a:[[{oxygen:6,fish:2},{oxygen:2,fish:4}],[['waste','low','eat','gasp'],['waste','gasp','eat','low']],[['trap','air','deep','test'],['deep','trap','air','test']],['air','air','river','mid'],[2,2,0],[['clear','cost'],['gas','land'],['near','cost']]],
 b:[[{oxygen:1,fish:3},{oxygen:3,fish:2}],[['waste','low','eat','gasp']],[['inlet','aerate','tank','sample']],['aerate','aerate','last'],[1,1,0],[['clear','gas'],['cost','land']]]};
export function sampleRoom(){
 let seed=20261230;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},one=l=>l[Math.floor(rnd()*l.length)];
 const t0=Date.UTC(2026,11,30,1,5),iso=m=>new Date(t0+m*60000).toISOString(),room={code:'4827',name:'2 Amanah',size:NAMES.length,names:{},notes:{},results:{},made:iso(0),sample:true};
 // How hard each task is for this class, before and after.
 const EASY={a:[.5,.38,.42,.22,.36,.3],b:[.86,.72,.78,.5,.66,.6]};
 NAMES.forEach((name,k)=>{
  const no=k+1;room.names[no]=name;if([11,21,24].includes(no))return;const skill=(rnd()-.5)*.5,stage=[5,18].includes(no)?'mission':no===14?'post':no===23?'reflect':no===9?'pre':'done',top=STAGES.indexOf(stage);
  const round=(set,plus)=>({v:1,set,at:iso(set==='a'?8:34),items:SETS[set].map((t,i)=>{const p=EASY[set][i]+skill+plus,x=rnd();if(x<p)return {a:best(t),s:rnd()<p*.45?3:rnd()<.6?2:1};if(set==='a'&&rnd()<.35)return {a:null,s:0};return {a:one(WRONG[set][i]),s:i===3?(rnd()<.6?3:2):rnd()<.3?3:rnd()<.6?2:1}})});
  const list=top<1?[]:Object.values(ORDER).flatMap((l,g)=>l.slice(0,3).filter((_,i)=>rnd()<.88-i*.22-g*.05)).slice(0,stage==='mission'?3:9);
  const proof=list.map(id=>{const of=id==='clues'?5:id==='days'||id==='live'?3:id==='bunch'?8:id==='sorter'?1:id==='versus'?5:id==='courier'?1:id==='runs'?1:4,first=Math.min(of,Math.max(0,Math.round(of*(.62+skill*.7+(rnd()-.5)*.5))));return {id,first,last:Math.max(first,Math.round(of*(.75+rnd()*.3))),of}}).map(p=>({...p,last:Math.min(p.of,p.last)}));
  const post=top>=3?round('b',list.length*.012):null,at={start:iso(rnd()*3),...(top>0?{pre:iso(7+rnd()*3)}:{}),...(top>1?{mission:iso(28+rnd()*3)}:{}),...(top>2?{post:iso(33+rnd()*4)}:{}),...(top>3?{reflect:iso(37+rnd()*5)}:{})};
  const ASK={3:'Berapa lama sungai mengambil masa untuk pulih?',8:'Mengapa tidak semua kilang guna tangki tertutup?',12:'Metana itu boleh meletupkah?',19:'Siapa yang menguji air sungai di tempat kita?'};
  room.results[no]=repairResult({id:(0xa0000000+no*7919).toString(16),no,cls:room.name,code:room.code,face:FACES[(k*5+2)%8][0],at,saved:iso(43),stage,rounds:{pre:top>0?round('a',0):null,post},mill:{before:null,after:null},proof,said:{idea:top>3?Math.floor(rnd()*SKILLS.length):null,teach:top>3?(rnd()<.2?0:rnd()<.6?1:2):null,ask:top>3?ASK[no]||'':''}})
 });
 room.notes[4]='Tolong minta Devi terangkan graf kepada Badrul.';return room
}
