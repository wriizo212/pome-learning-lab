import {pick} from './words.mjs?v=lab101';
/*
 Pictures for the key words in the Learning guide. Each picture was taken from the site's own 3D
 models. Pressing one opens the card: the same model moves, can be turned, and a button leads to the
 real place in the simulator. The 3D part loads only when the first card is opened.
*/
export const WORDS=[
 ['pome','Brown water pours in hot. Oil floats on it, and tiny solids hang in it.|Air perang yang panas mengalir masuk. Minyak terapung di atasnya, dan pepejal halus terampai di dalamnya.','mill8'],
 ['bunch','Each fruit has orange flesh with oil, a hard shell and a white kernel.|Setiap buah ada isi jingga yang berminyak, tempurung keras dan isirong putih.','mill1'],
 ['steriliser','The door shuts, steam fills the drum, and brown water drips out below.|Pintu ditutup, stim memenuhi silinder, dan air perang menitis keluar di bawah.','mill2'],
 ['settle','Yellow oil drops rise. Brown dirt sinks.|Titisan minyak kuning naik. Kotoran perang tenggelam.','mill5'],
 ['bod','Bacteria eat the waste. The oxygen bar falls at the same time.|Bakteria makan sisa. Pada masa yang sama, bar oksigen menurun.','river'],
 ['cod','The dirtier the water, the greener the tube and the higher the reading.|Semakin kotor air, semakin hijau tabung uji dan semakin tinggi bacaannya.','lab'],
 ['anaerobic','The tank is closed. Gas bubbles rise from the bacteria at the bottom.|Tangki ini tertutup. Gelembung gas naik daripada bakteria di dasar.','unit1'],
 ['aerobic','A pump blows air in. The bacteria use its oxygen.|Pam menghembus udara masuk. Bakteria menggunakan oksigennya.','unit2'],
 ['biogas','Follow the yellow dots: from the gas store, to the engine, to the lamp.|Ikut titik kuning: dari takungan gas, ke enjin, ke lampu.','unit3'],
 ['methane','One carbon atom holds four hydrogen atoms.|Satu atom karbon memegang empat atom hidrogen.','ponds'],
 ['sludge','Solids sink and form a layer. Later they can become compost.|Pepejal tenggelam dan membentuk lapisan. Kemudian ia boleh dijadikan kompos.','unit4']
];
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const icon=n=>window.PomeIcons?.svg(n)||'';
const press=(cls,text,act)=>{const b=el('button',cls,text);b.type='button';b.onclick=act;return b};
let on=null,stage=null,loading=null;
const film=()=>loading??=import('./word-film.mjs?v=lab111').catch(e=>{loading=null;throw e});
async function visit(place){
 const from=document.activeElement;
 if(place.startsWith('mill'))return window.pomeMill?.(from,+place.slice(4));
 if(place==='river')return window.pomeRiver?.(from);
 const {go,openView}=await import('./goal-go.mjs?v=lab112');if(place==='lab')return go('lab');
 const view=await openView(place==='ponds'?0:1),box=view?.querySelector('.reactor-controls select');
 if(box&&place.startsWith('unit')){box.value=place.slice(4);box.dispatchEvent(new Event('change'))}
}
function close(card,back=false){
 if(!card)return;card.classList.remove('on');card.querySelector('.wc-live')?.remove();card.querySelector('.wc-more')?.remove();const b=card.querySelector('.wc-pic');b.hidden=false;b.setAttribute('aria-expanded','false');stage?.stop();on=null;if(back)b.focus({preventScroll:true})
}
async function open(card,id,quiet=false){
 close(document.querySelector('.glossary .on'));on=id;const [,watch,place]=WORDS.find(w=>w[0]===id),b=card.querySelector('.wc-pic');card.classList.add('on');b.setAttribute('aria-expanded','true');
 const live=el('dd','wc-live'),still=b.querySelector('img').cloneNode();still.loading='eager';live.append(still);b.parentElement.after(live);b.hidden=true;
 const more=el('dd','wc-more'),see=el('p');see.append(el('b','','Watch: |Perhatikan: '),document.createTextNode(pick(watch)));const row=el('div','wc-row'),shut=press('wc-shut','Close|Tutup',()=>close(card,true));row.append(press('wc-go','See it in 3D|Lihat dalam 3D',()=>visit(place)),shut);more.append(see,row);card.append(more);
 if(!quiet){shut.focus({preventScroll:true});card.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 try{stage=(await film()).stage();if(on===id&&live.isConnected)await stage.play(id,live,pick('A moving model. Drag to turn it.|Model yang bergerak. Seret untuk memusingkannya.'))}catch(e){console.info('Moving picture not shown.',e?.message)}
}
// Called again whenever the list of words has been written anew, for example in the other language.
export function wordCards(page){
 const list=page.querySelector('.glossary');if(!list||list.classList.contains('has-cards'))return;list.classList.add('has-cards');stage?.stop();
 [...list.children].forEach((card,i)=>{const id=WORDS[i]?.[0];if(!id)return;card.dataset.word=id;const name=card.querySelector('dt').textContent,box=el('dd','wc-box'),b=press('wc-pic','',()=>open(card,id)),img=new Image(640,480);img.alt='';img.loading='lazy';img.decoding='async';img.src=`./process/words/${id}.webp`;b.append(img);b.insertAdjacentHTML('beforeend',`<span class="wc-play" aria-hidden="true">${icon('play')}</span>`);b.setAttribute('aria-expanded','false');b.setAttribute('aria-label',pick(`${name}: show it moving|${name}: tunjukkan pergerakannya`));box.append(b);card.append(box);if(id===on)open(card,id,true)})
}
