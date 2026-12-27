/*
 The loading card for the 3D views: a bar that follows the real build. The first 60 %
 is putting the plant together; the rest is handing it to the graphics card.
*/
const T=(en,ms)=>window.pomeLang?.()==='en'?en:ms;
const from={maps:[.6,.68],link:[.68,.78],draw:[.78,1]};
export function progressCard(){
 const card=document.createElement('div');card.className='load3d';card.hidden=true;card.dataset.noi18n='';
 card.setAttribute('role','progressbar');card.setAttribute('aria-valuemin','0');card.setAttribute('aria-valuemax','100');
 card.innerHTML='<p><b></b><span></span></p><div><i></i></div>';
 const [title,value,bar]=['b','span','i'].map(q=>card.querySelector(q));
 let kind='',part=0;
 const words=()=>{
  const text=part<.6?kind==='river'?T('Building the 3D river','Membina sungai 3D'):kind==='mill'?T('Building the 3D mill','Membina kilang 3D'):T('Building the 3D plant','Membina loji 3D'):T('Getting the picture ready','Menyediakan gambar');
  title.textContent=text;card.setAttribute('aria-label',text);card.setAttribute('aria-valuetext',text+' '+value.textContent)
 };
 const show=()=>{const n=Math.round(part*100);value.textContent=n+'%';bar.style.transform='scaleX('+part.toFixed(3)+')';card.setAttribute('aria-valuenow',n);words()};
 addEventListener('pome-lang',words);
 addEventListener('pome-build',({detail:d})=>{
  if(card.hidden||d.kind&&d.kind!==kind)return;
  const span=from[d.stage]||[0,.6],next=span[0]+(span[1]-span[0])*d.part;
  // Two views can load together; the bar never runs backwards.
  if(next>part){part=next;show()}
 });
 return {card,get kind(){return kind},start(name){kind=name;part=0;card.hidden=false;show()},stop(){card.hidden=true}}
}
