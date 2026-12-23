/*
 A school computer is shared. Each learner has a number, never a name, and their own saved
 progress. Learner 1 uses the original keys, so progress saved before this existed is kept.
 A browser tab remembers its own learner, so two tabs can belong to two learners.
*/
export const SLOTS=4,SLOT='pome-learner-slot';
// Progress that belongs to a learner. Sound, language and picture settings belong to the device.
export const OWN=['pome.evidence.v1','pome.evidence.backup','pome.field-shift.v1','pome.route-case.v1','pome.skills.v1','pome-learner','pome-poster','pome-lesson','pome-learn-reactor','pome-learn-ponds','pome-learn-arcade'];
const valid=n=>Number.isInteger(+n)&&+n>=1&&+n<=SLOTS?+n:0;
export function learners(local,session){
 const read=(s,k)=>{try{return s?.getItem(k)??null}catch{return null}},write=(s,k,v)=>{try{s?.setItem(k,v);return !!s}catch{return false}};
 let slot=valid(read(session,SLOT))||valid(read(local,SLOT))||1;write(session,SLOT,String(slot));
 const at=(k,n=slot)=>n===1?k:k+'@'+n;
 return {
  get slot(){return slot},
  choose(n){n=valid(n);if(!n)return false;slot=n;write(session,SLOT,String(n));write(local,SLOT,String(n));return true},
  used:n=>OWN.some(k=>read(local,at(k,n))!==null),
  // Same three methods as localStorage. A full or blocked store throws, as the callers expect.
  store:{getItem:k=>local.getItem(at(k)),setItem:(k,v)=>local.setItem(at(k),v),removeItem:k=>local.removeItem(at(k))},
  // Clears this learner only.
  clear(){let n=0;for(const k of OWN)try{if(local.getItem(at(k))!==null){local.removeItem(at(k));n++}}catch{}return n}
 }
}
const box=name=>{try{return globalThis[name]??null}catch{return null}};
export const learner=learners(box('localStorage'),box('sessionStorage')),store=learner.store;
