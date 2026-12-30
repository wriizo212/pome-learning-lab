import {pick} from './words.mjs?v=lab101';
import {store} from './learner.mjs?v=lab123';
import {goals} from './align.mjs?v=lab116';
import {shown} from './proof.mjs?v=lab104';
import {NEED,SHORT,advise,standing} from './goal-model.mjs?v=lab107';
import {PICS} from './gallery-pics.mjs?v=lab104';
import {riverGifts} from './river-gifts.mjs?v=lab115';
import {STEPS,FISH,SEEN,ABOUT,NOTE,lookAt,water,myRiver} from './my-river-state.mjs?v=lab115';
/*
 "My river": the 3D river, coloured by what this learner has done. It opens as it was at the last
 visit and then clears to where it is now. The river itself belongs to river-time.mjs; this file
 decides how clean it is, what it has been given and what the card says.
*/
export function myRiverLesson({card,view,el,press,refresh,redraw,stage}){
 const me=myRiver(shown(store),goals),last=(()=>{const n=parseInt(store.getItem(SEEN),10);return n>=0&&n<=STEPS?Math.min(n,me.level):0})(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const gifts=stage.gifts??=riverGifts(stage),mine=me.goals.filter(g=>g.done).map(g=>g.gift.id);gifts.show();gifts.set([],true);
 let level=calm?me.level:last,run=level<me.level,wait=1.1,told=-1,fishNow=null,replay=false;
 const top=el('div','mr-now');top.setAttribute('role','group');view.append(top);view.classList.add('rv-mine');
 const save=()=>{try{store.setItem(SEEN,String(me.level))}catch{}dispatchEvent(new Event(SEEN))};
 function show(){
  const s=lookAt(level),n=Math.round(level);if(n===told&&s.fish===fishNow)return;told=n;fishNow=s.fish;
  const cell=(name,value,part)=>{const d=el('p','mr-cell'),b=el('b','',value),i=el('i','mr-bar'),q=document.createElement('i');q.style.transform=`scaleX(${part.toFixed(3)})`;i.append(q);d.append(el('span','',name),b,i);return d};
  top.setAttribute('aria-label',pick('My river now|Sungai saya sekarang'));
  top.replaceChildren(cell('Water|Air',water(level),1-s.murk),cell('Fish|Ikan',`${s.fish} of ${FISH}|${s.fish} daripada ${FISH}`,s.fish/FISH),cell('Activities|Aktiviti',`${n} of ${STEPS}|${n} daripada ${STEPS}`,n/STEPS))
 }
 const start=id=>{view.closest('dialog')?.close();window.pomeGoals?.start(id)};
 function draw(focus){
  const list=shown(store),next=advise(list,goals),done=me.level>=STEPS,body=el('div','mill-body'),nav=el('nav'),h=el('h3','',done?'Your river is clean|Sungai anda sudah bersih':me.level?'Your river is getting cleaner|Sungai anda semakin bersih':'Help your river|Bantu sungai anda');h.tabIndex=-1;
  body.append(el('p','mill-say',ABOUT));const ul=el('ul','mr-goals');
  for(const g of standing(list,goals)){const m=me.goals.find(x=>x.id===g.id),li=el('li',g.done?'done':''),pips=el('span','mr-pips');pips.setAttribute('aria-hidden','true');for(let i=0;i<NEED;i++){const p=el('i');if(i<g.have)p.className='on';pips.append(p)}
   li.append(el('b','',SHORT[g.id]),el('span','mr-n',g.done?'Reached|Dicapai':`${g.have} of ${NEED}|${g.have} daripada ${NEED}`),pips,el('small','',m.gift.name.split('|').map((t,i)=>g.done?['In your river: ','Di sungai anda: '][i]+t.toLowerCase():['Reach it and you get: ','Capai dan anda dapat: '][i]+t.toLowerCase()).join('|')));ul.append(li)}
  body.append(ul);redraw();
  if(next){const box=el('div','mr-next'),i=el('img'),t=el('p','',done?'Closing mission|Misi penutup':'Next activity|Aktiviti seterusnya');i.src=PICS[next.id]??PICS.live;i.alt='';i.width=96;i.height=54;t.append(el('b','',next.name));box.append(i,t);body.append(box);nav.append(press('primary',next.result?'Try again|Cuba lagi':'Start|Mula',()=>start(next.id)))}
  if(me.level&&!calm)nav.append(press('back mr-again','Watch from the start|Lihat dari mula',()=>{replay=true;level=0;run=true;wait=.9;gifts.set([],true);refresh(true);show()}));
  if(me.level)nav.append(press('back mr-letter','Write a letter|Tulis surat',()=>window.pomeLetter?.()));
  body.append(el('p','mill-note',NOTE));const held=card.contains(document.activeElement);card.replaceChildren(h,body);if(nav.children.length)card.append(nav);told=-1;show();if(focus||held)h.focus({preventScroll:true})
 }
 if(!run)gifts.set(mine,true);save();
 return {draw,name:'My river|Sungai saya',lift:.72,/* no time line below: the water may stand in the middle */get level(){return level},get running(){return run},me,
  // What the river looks like, for river-time.mjs.
  state:()=>lookAt(level),
  tick(dt,time,still){
   if(run){if(wait>0)wait-=dt;else{level=Math.min(me.level,level+dt*(replay?1.15:.8));refresh(false);show();if(level>=me.level){run=false;gifts.set(mine,false)}}}
   return gifts.step(dt,time,still)
  },
  leave(){top.remove();view.classList.remove('rv-mine');gifts.set([],true);gifts.hide()}}
}
