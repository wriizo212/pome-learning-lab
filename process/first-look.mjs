/*
 The first picture of a 3D view. The plant takes a few seconds to build, longer on a first visit or
 a slow network, so the page opens with a still picture of the finished plant, taken from the same
 place as the moving one. The still stands in the page itself (index.html), at the size of the 3D
 picture: nothing below it moves when the plant takes over. A learner who turns the plant early sees
 the part that is built so far. If the 3D cannot start, the flat diagram comes back.
*/
const NAME=['ponds','uasb','full'],at=n=>new URL('./first/'+n+'.webp',import.meta.url).href;
export function firstLook(stage,{way,failed}){
 const fig=stage?.querySelector(':scope>.first-look'),flat=stage?.querySelector(':scope>svg:not(.ico)');if(!fig)return {box:()=>null,sync(){}};
 const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,watch=new MutationObserver(()=>sync());let named=1,leaving=0;
 const viewOf=w=>stage.querySelector(w===0?':scope>.ponds-view':':scope>.reactor-view:not(.ponds-view)');
 function picture(w){if(named===w)return;named=w;const n=NAME[w];fig.querySelector('source').srcset=at(n+'-s');fig.querySelector('img').src=at(n)}
 function follow(){watch.disconnect();watch.observe(stage,{childList:true});for(const v of stage.querySelectorAll(':scope>.reactor-view'))watch.observe(v,{attributes:true,attributeFilter:['hidden','aria-busy']})}
 function sync(){
  const w=way(),view=viewOf(w),seen=!!view&&!view.hidden,ready=seen&&!view.hasAttribute('aria-busy'),off=ready||failed(w===0?'ponds':'reactor')||!!stage.querySelector(':scope>.g3-stop');
  if(off){
   stage.classList.remove('has-first');clearTimeout(leaving);
   // The still melts into the first moving picture, unless the learner has already turned the plant.
   if(ready&&fig.parentElement!==stage&&!fig.hidden&&!calm()&&!('turned' in view.dataset)){fig.classList.add('leaving');leaving=setTimeout(rest,800)}else rest()
  }else{
   clearTimeout(leaving);fig.classList.remove('leaving');fig.hidden=false;picture(w);stage.classList.add('has-first');
   if(seen){const frame=view.querySelector(':scope>.reactor-frame');if(fig.parentElement!==frame)frame.append(fig)}else if(fig.parentElement!==stage)flat.before(fig);
   fig.classList.toggle('for-ponds',w===0)
  }
  follow()
 }
 function rest(){fig.hidden=true;fig.classList.remove('leaving');if(fig.parentElement!==stage)flat.before(fig)}
 return {sync,box:()=>stage.classList.contains('has-first')&&fig.parentElement===stage?fig:null}
}
