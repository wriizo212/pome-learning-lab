import {pick} from './words.mjs?v=lab101';
import {store,demo} from './learner.mjs?v=lab116';
import {shown} from './proof.mjs?v=lab104';
import {goals} from './align.mjs?v=lab116';
import {advise} from './goal-model.mjs?v=lab107';
/*
 One next step at the top of Compare, Your decision and the learning guide. The simulator and the
 arcade have the goal bar for this. It reads what is saved and never counts anything itself.
*/
const press=(text,act)=>{const b=document.createElement('button');b.type='button';b.className='primary';b.textContent=pick(text);b.onclick=act;return b};
const saved=()=>typeof runs==='undefined'?0:runs.length,sim=()=>{window.tab?.('studio');document.querySelector('.sc-change,.stage')?.scrollIntoView({block:'center'})};
const PAGES={
 compare(){const n=saved();return n<3?[n?`Next: save ${3-n} more run${n<2?'s':''}. Then compare them here.|Seterusnya: simpan ${3-n} larian lagi. Kemudian banding di sini.`:'Next: save three runs in the simulator. Then compare them here.|Seterusnya: simpan tiga larian di simulator. Kemudian banding di sini.','Go to the simulator|Pergi ke simulator',sim]:['Next: use your runs to choose a pathway for the mill.|Seterusnya: guna larian anda untuk memilih laluan bagi kilang.','Make your decision|Buat keputusan',()=>window.tab?.('challenge')]},
 challenge(){const done=shown(store).find(a=>a.id==='decision')?.result?.last>=4;return !saved()?['Next: save at least one run. Its numbers become your evidence.|Seterusnya: simpan sekurang-kurangnya satu larian. Nombornya menjadi bukti anda.','Go to the simulator|Pergi ke simulator',sim]:done?['Your answer has all four parts. Next: look at your learning record.|Jawapan anda ada keempat-empat bahagian. Seterusnya: lihat rekod pembelajaran.','My record|Rekod saya',()=>window.pomeRecord?.()]:['Next: make a proposal, answer three people, then write your decision.|Seterusnya: buat cadangan, jawab tiga orang, kemudian tulis keputusan anda.']},
 learn(){const n=advise(shown(store),goals);return n?[['Next: ','Seterusnya: '].map((t,i)=>t+n.name.split('|')[i]+'.').join('|'),'Start|Mula',()=>window.pomeGoals?.start(n.id)]:['You reached all three goals.|Anda mencapai ketiga-tiga matlamat.','My record|Rekod saya',()=>window.pomeRecord?.()]}
};
if(!demo)for(const id in PAGES){
 const page=document.getElementById(id);if(!page)continue;const box=document.createElement('aside');box.className='next-step';box.dataset.noi18n='';
 const head=page.querySelector('h1');head.after(box);let last='';
 const draw=()=>{const [say,name,act]=PAGES[id](),now=pick(say)+(name||'');if(now===last)return;last=now;const p=document.createElement('p');p.textContent=pick(say);const held=box.contains(document.activeElement);box.setAttribute('aria-label',pick('Next step|Langkah seterusnya'));box.replaceChildren(p,...(name?[press(name,act)]:[]));if(held)box.querySelector('button')?.focus({preventScroll:true})};
 draw();addEventListener('pome-lang',draw);for(const e of ['pome-proof','focus','pageshow'])addEventListener(e,draw);
 new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))draw()}).observe(box);
 const list=document.getElementById('runs');if(list)new MutationObserver(draw).observe(list,{childList:true})
}
