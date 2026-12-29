/* Opens an activity the way a person would: the right page, the right view, then its own button. */
const q=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,ms=45000)=>{const t=performance.now();while(performance.now()-t<ms){const v=f();if(v)return v;await wait(90)}return null};
const GAMES=['courier','flow','evidence','rescue','train','biogas','manager','arena','sorter','leak'];
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const put=e=>e?.scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'});
let job=0;
export async function openView(way){
 const mine=++job;window.tab?.('studio');const b=q(`[data-option="${way}"]`);if(b&&!b.classList.contains('active'))b.click();put(q('.stage'));
 try{await window.pomeLoad3D?.(way?'reactor':'ponds')}catch{}
 const v=await until(()=>{if(mine!==job||q('.g3-stop'))return true;const x=q(way?'.reactor-view:not(.ponds-view):not([hidden])':'.ponds-view:not([hidden])');return x&&!x.hasAttribute('aria-busy')&&x.querySelector('.reactor-controls [data-skills]')&&x});
 if(!v||v===true||mine!==job)return null;v.querySelector('.tips3d button')?.click();v.querySelector('.opening-skip')?.click();return v
}
const press=(way,sel)=>async()=>{const v=await openView(way),b=v?.querySelector(sel);if(!b)return false;if(b.getAttribute('aria-pressed')!=='true')b.click();return true};
const way=()=>+(q('[data-option].active')?.dataset.option??1);
const lab=press(1,'.lab-visit');
const PLACES={
 clues:press(0,'[data-clues]'),river:press(0,'[data-river]'),incident:press(0,'[data-route]'),'trail-ponds':press(0,'.learn-trail-btn'),
 tour:press(1,'[data-tour]'),recovery:press(2,'[data-recovery]'),'trail-reactor':press(1,'.learn-trail-btn'),versus:press(1,'[data-versus]'),
 lab,trust:lab,treated:lab,viva:lab,shift:press(1,'.shift-launch'),adventure:press(1,'.voy-launch'),
 millshift:async()=>{const m=await window.pomeMill?.(q('.mill-entry button'));m?.shift.start();return !!m},
 bunch:async()=>{const m=await window.pomeMill?.(q('.mill-entry button'));m?.trip.start();return !!m},
 days:async()=>!!await window.pomeRiver?.(document.activeElement),
 case:async()=>!!await window.pomeCase?.(document.activeElement),
 live:async()=>{const v=await openView(way()||1);q('.live-dock .ld-go')?.click();return !!v},
 runs:async()=>{window.tab?.('studio');put(q('.sc-out'));return true},
 conclude:async()=>{window.tab?.('studio');put(q('.mg-end:not([hidden])')||q('.sc-out'));return true},
 meeting:async()=>{window.tab?.('challenge');document.dispatchEvent(new CustomEvent('decide-step',{detail:0}));await wait(60);put(q('.ds-bar')||q('.meet'));return true},
 decision:async()=>{window.tab?.('challenge');document.dispatchEvent(new CustomEvent('decide-step',{detail:1}));await wait(60);put(q('.ds-bar')||q('#challenge .grid'));return true}
};
export const inArcade=id=>GAMES.includes(id)||id==='trail-arcade';
export async function go(id){
 dispatchEvent(new Event('pome-begin'));
 const here=!!q('#roleGames'),there=inArcade(id);
 // The other page opens the activity itself, see arrive().
 if(here!==there){location.href=(there?'./arcade.html':'./index.html')+'?go='+id;return true}
 if(!there)return PLACES[id]?.()||false;
 if(id==='trail-arcade'){const b=await until(()=>q('.mill-gpu .learn-trail-btn'));if(!b)return false;put(q('.layout'));if(b.getAttribute('aria-pressed')!=='true')b.click();return true}
 const b=await until(()=>q(`.games button[data-id="${id}"]`));if(!b)return false;b.click();put(q('.layout'));return true
}
// ?go=clues, once: the address is cleaned so that a reload does not open it again.
export function arrive(open=go){
 const u=new URL(location.href),id=u.searchParams.get('go');if(!id)return null;
 u.searchParams.delete('go');const run=()=>{history.replaceState(null,'',u.pathname+u.search+u.hash);setTimeout(()=>open(id),350)};if(document.readyState==='complete')run();else addEventListener('load',run,{once:true});return id
}
