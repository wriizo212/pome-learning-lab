/*
 A school computer is shared. Each learner has a number, never a name, and their own saved
 progress. Learner 1 uses the original keys, so progress saved before this existed is kept.
 A browser tab remembers its own learner, so two tabs can belong to two learners.
*/
export const SLOTS=4,SLOT='pome-learner-slot';
// A person in a trial (trial.html) is P1 to P12. That choice stays in this tab only, so the
// class learners on the same computer are never mixed with a trial.
export const TRIAL=/^P([1-9]|1[0-2])$/;
// Progress that belongs to a learner. Sound, language and picture settings belong to the device.
export const OWN=['pome.evidence.v1','pome.evidence.backup','pome.field-shift.v1','pome.route-case.v1','pome.skills.v1','pome.proof.v1','pome.mill.check','pome.graph.v1','pome.arcade.v1','pome-learner','pome-poster','pome-lesson','pome-learn-reactor','pome-learn-ponds','pome-learn-arcade','pome-easy','pome-home','pome-river-seen','pome-think','pome-letter','pome-class'];
const valid=n=>TRIAL.test(n)?n:Number.isInteger(+n)&&+n>=1&&+n<=SLOTS?+n:0;
export function learners(local,session){
 const read=(s,k)=>{try{return s?.getItem(k)??null}catch{return null}},write=(s,k,v)=>{try{s?.setItem(k,v);return !!s}catch{return false}};
 const own=valid(read(local,SLOT));let slot=valid(read(session,SLOT))||(TRIAL.test(own)?0:own)||1;write(session,SLOT,String(slot));
 const at=(k,n=slot)=>n===1?k:k+'@'+n;
 return {
  get slot(){return slot},
  choose(n){n=valid(n);if(!n)return false;slot=n;write(session,SLOT,String(n));if(!TRIAL.test(n))write(local,SLOT,String(n));return true},
  // Another learner's saved work, to read only.
  peek:n=>({getItem:k=>valid(n)?read(local,at(k,valid(n))):null,setItem(){},removeItem(){}}),
  // The end of a trial: back to the class learner this computer had.
  leave(){const n=valid(read(local,SLOT));slot=n&&!TRIAL.test(n)?n:1;write(session,SLOT,String(slot))},
  used:n=>OWN.some(k=>read(local,at(k,n))!==null),
  get trial(){return TRIAL.test(slot)?+slot.slice(1):0},
  // Same three methods as localStorage. A full or blocked store throws, as the callers expect.
  store:{getItem:k=>local.getItem(at(k)),setItem:(k,v)=>local.setItem(at(k),v),removeItem:k=>local.removeItem(at(k))},
  // Clears this learner only.
  clear(){let n=0;for(const k of OWN)try{if(local.getItem(at(k))!==null){local.removeItem(at(k));n++}}catch{}return n}
 }
}
const box=name=>{try{return globalThis[name]??null}catch{return null}};
// A demonstration (?demo=5, 8 or 10) keeps everything under its own names in this tab, so it
// can never read or change a learner's saved work.
export const DEMO='demo:';
export const demo=(()=>{try{const n=Number(new URLSearchParams(location.search).get('demo'));return [5,8,10].includes(n)?n:0}catch{return 0}})();
export const shadow=s=>({getItem:k=>s?.getItem(DEMO+k)??null,setItem:(k,v)=>s?.setItem(DEMO+k,v),removeItem:k=>s?.removeItem(DEMO+k)});
export const learner=demo?learners(shadow(box('sessionStorage')),null):learners(box('localStorage'),box('sessionStorage')),store=learner.store;
// For short records that end with the tab.
export const tab=demo?shadow(box('sessionStorage')):box('sessionStorage');
if(demo)globalThis.pomeDemo=demo;
