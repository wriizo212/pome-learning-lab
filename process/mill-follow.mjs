import * as T from './three.module.min.js';
import {pick} from './words.mjs?v=lab101';
import {SHAPE,path,hash,mod} from './mill-parts.mjs?v=lab102';
import {cage,STREAMS} from './mill-model.mjs?v=lab99';
import {STOPS,GOODS,LITRES,POME_L,filling,shuffled,glide} from './mill-trip.mjs?v=lab88';
import {keep,tried} from './proof-card.mjs?v=lab116';
/*
 Follow one bunch. The camera waits at a station, the learner says what will come out, and then the
 camera travels with the bunch, or with the part it has become, to the next station. The words and
 numbers are in mill-trip.mjs. Nothing in the mill is copied: it is the same hall, the same machines.
*/
const {sin,cos,PI,min,max}=Math;
export function followBunch({scene,works,card,view,wholeB,stops,el,press,hex,label,still,see,stand,leave,words,wide}){
 /* ---------- what is followed ---------- */
 const std=(o={})=>new T.MeshStandardMaterial({color:0xffffff,roughness:.5,vertexColors:true,...o}),drop=r=>{const g=new T.SphereGeometry(r,18,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/r;if(y>0){const k=1-.72*y*y;p.setXYZ(i,p.getX(i)*k,p.getY(i)*1.5,p.getZ(i)*k)}}g.computeVertexNormals();return g};
 // A handful instead of a single small piece, so that it can be seen from a few metres away.
 const handful=(make,n,r)=>{const g=new T.Group();const geo=make();for(let i=0;i<n;i++){const m=new T.Mesh(geo,mats.dry),a=i*2.4,y=1-2*(i+.5)/n,s=Math.sqrt(1-y*y);m.position.set(cos(a)*s*r,y*r*.8,sin(a)*s*r);m.rotation.set(i,i*2,0);g.add(m)}return g};
 const liquid=c=>new T.Mesh(drop(.085),std({color:c,vertexColors:false,roughness:.14}));
 const mats={dry:std({side:T.DoubleSide})};
 const ripeMat=works.ripe.material.clone();ripeMat.onBeforeCompile=works.ripe.material.onBeforeCompile;ripeMat.color=new T.Color(1.12,1,.94);
 const solid=(g,m)=>{const o=new T.Mesh(g,m);o.scale.setScalar(1.16);return o};
 const kinds={bunch:solid(works.ripe.shape,ripeMat),empty:solid(SHAPE.empty(),mats.dry),fruit:handful(()=>SHAPE.fruit(.042),7,.075),nut:handful(()=>SHAPE.nut(.036),7,.06),kernel:handful(()=>SHAPE.kernel(.032),7,.055),shell:handful(()=>SHAPE.shell(.05),9,.075),
  oil:liquid(0xe07a12),cond:liquid(STREAMS.cond.color),sludge:liquid(0x7a4526),wash:liquid(STREAMS.wash.color),steam:new T.Mesh(new T.SphereGeometry(.10,16,12),std({vertexColors:false,transparent:true,opacity:.75}))};
 const body=new T.Group();body.name='followed';for(const k in kinds){kinds[k].visible=false;body.add(kinds[k])}
 const ringArt=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.lineWidth=20;g.strokeStyle='#0d3029';g.beginPath();g.arc(128,128,108,0,PI*2);g.stroke();g.lineWidth=11;g.strokeStyle='#d9f58a';g.beginPath();g.arc(128,128,108,0,PI*2);g.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
 const ring=new T.Sprite(new T.SpriteMaterial({map:ringArt,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));ring.renderOrder=11;const name=label();
 const all=new T.Group();all.visible=false;all.add(body,ring,name.sprite);scene.add(all);
 /* ---------- where it is ---------- */
 const pos=new T.Vector3(),want=new T.Vector3(),mid=new T.Vector3(),A=new T.Vector3(),paths=new Map(),slide=path([[-22.4,1.74,.12],[-21.6,1.62,.15],[-20.75,1.42,.12],[-20.1,1.0,.12]]),intoDrum=path([[-10.15,3.62,.1],[-9.6,2.98,.15],[-8.8,2.5,.2],[-8.3,2.2,.3]]);
 // From the bed of the lorry, through the hopper, into the first cage, and later from the cage into the drum.
 function carried(w,out){
  if(w<46.6)return works.spot('bed',out);
  if(w<49){const k=(w-46.6)/2.4;slide.at(k,out);if(k<.25)out.lerp(works.spot('bed',A),1-k*4);if(k>.8)out.lerp(works.spot('cage',A),(k-.8)*5);return out}
  const p=cage(w).p;if(p<34.6)return works.spot('cage',out);
  intoDrum.at((p-34.6)/1.1,out);return p<35?out.lerp(works.spot('cage',A),1-(p-34.6)/.4):out}
 const rest={bunch:out=>carried(works.yard,out),
  drum(out,t){const c=mod(t*.62,1);if(c<.62){const b=-.45+c/.62*2.3;return out.set(-8.0,2.75-cos(b)*.60,-sin(b)*.60)}const k=(c-.62)/.38,b=1.85;return out.set(-8.0,2.75-cos(b)*.60+.12*k-.91*k*k,-sin(b)*.60*(1-k)+.28*k)},
  mash:(out,t)=>out.set(-2.7+cos(t*.9)*.33,3.46,sin(t*.9)*.33),float:(out,t)=>out.set(2.35+.12*sin(t*.5),2.95+.03*sin(t*1.7),1.13),nut:(out,t)=>out.set(8.55,2.66+.015*sin(t*5),.22),shell:(out,t)=>out.set(12.7,3.5+.02*sin(t*3),-.5),none:out=>out.set(22.2,1.6,.1)};
 const KIND={bunch:'bunch',drum:'bunch',mash:'fruit',float:'oil',nut:'nut',shell:'shell',none:null};
 function show(kind,me){for(const k in kinds)kinds[k].visible=k===kind;all.visible=!!kind;name.say(me||'');name.sprite.visible=!!me;if(kind==='bunch')ripeMat.color.setRGB(...(at>1||at===1&&stage==='go'?[.62,.5,.46]:[1.12,1,.94]))}
 /* ---------- the trip ---------- */
 let on=false,at=0,stage='ask',leg=0,since=0,said=null,right=0,tries=0,count=+(sessionStorage.getItem('pome.mill.trip')||0),got=new Set(),fed=new Set(),clock=0;
 const stop=()=>STOPS[at],hold=()=>{stage='ask';said=null;tries=0;const s=stop();if(at===0){works.yard=36.5;works.yardPace=1.5}else if(at===1){works.yard=62;works.yardPace=0}else works.yardPace=1;show(KIND[s.hold],s.me);stand(at);draw()};
 function start(){on=true;at=0;right=0;got.clear();fed.clear();works.tank.level=.04;works.tank.feeds=[0,0,0];view.classList.add('following');hold();card.querySelector('h3')?.focus?.()}
 function finish(){stage='end';show(null);works.tank.level=1;works.tank.feeds=[1,1,1];keep('bunch',right,STOPS.length);sessionStorage.setItem('pome.mill.trip',String(++count));draw()}
 function end(silent){if(!on)return;on=false;all.visible=false;works.yardPace=1;works.tank.level=1;works.tank.feeds=[1,1,1];view.classList.remove('following');stops.forEach(b=>{b.disabled=false;b.classList.remove('seen')});if(!silent)leave()}
 function answer(i){const s=stop();if(said===i)return;said=i;tries++;if(i===0){if(tries===1)right++;stage='told';for(const g of s.give||[])got.add(g);if(s.stream)fed.add(s.stream)}draw(i===0?'.primary':'.mill-answers button:not([disabled])')}
 function travel(){stage='go';leg=0;begin()}
 function begin(){const l=stop().legs[leg];since=0;if(l.yard){works.yard=l.yard[0];works.yardPace=(l.yard[1]-l.yard[0])/l.secs/works.pace}else if(at)works.yardPace=1;show(l.kind==='none'?null:l.kind,l.me);if(l.path&&!paths.has(l))paths.set(l,path(l.path));if(l.fill)stand(at);draw('.skip')}
 function next(){if(stage!=='go')return;const s=stop(),l=s.legs[leg];if(l.yard)works.yardPace=0;if(leg<s.legs.length-1){leg++;begin();return}if(at===STOPS.length-1){finish();return}at++;hold()}
 /* ---------- words ---------- */
 const bar=()=>{const d=el('div','mill-goods'),u=el('ul');d.append(el('h4','','From your bunch of 25 kg|Daripada tandan 25 kg anda'));for(const g of GOODS){const li=el('li',got.has(g.id)?'got':'',g.name);li.append(el('b','',got.has(g.id)?g.much:'?'));u.append(li)}d.append(u);
  const p=el('div','mill-pome'),line=el('div','mill-line'),sum=[...fed].reduce((a,k)=>a+LITRES[k],0);for(const k in STREAMS){const i=el('i');i.style.cssText=`--stream:${hex(STREAMS[k].color)};width:${fed.has(k)?LITRES[k]/POME_L*100:0}%`;line.append(i)}
  p.append(el('span','','POME'),line,el('b','',fed.size?fed.size===3&&(at===7&&stage!=='ask'||stage==='end')?`about ${POME_L} L|kira-kira ${POME_L} L`:`${fed.size} of 3 streams|${fed.size} daripada 3 aliran`:'?'));d.append(p);return d};
 function draw(focus){
  const s=stop(),b=el('div','mill-body'),nav=el('nav'),h=el('h3','',stage==='end'?'What became of your bunch|Apa yang terjadi kepada tandan anda':stationName());if(stage!=='end')h.prepend(el('b','',String(at+1)));
  if(stage==='end'){b.append(el('p','mill-say',`You were right the first time at ${right} of ${STOPS.length} stations.|Anda betul pada cubaan pertama di ${right} daripada ${STOPS.length} stesen.`),bar(),el('p','mill-why','About 5 kg of oil, and about 15 litres of POME. The water comes from the fruit, the steam and the hot water added on the way.|Kira-kira 5 kg minyak dan kira-kira 15 liter POME. Airnya datang daripada buah, stim dan air panas yang ditambah di sepanjang jalan.'),el('p','mill-note','Rounded for class. Studies do not agree whether condensate or sludge is the larger stream, so we draw them equal.|Dibundarkan untuk kelas. Kajian tidak sepakat sama ada kondensat atau enap cemar lebih banyak, jadi kami melukisnya sama banyak.'));
   nav.append(press('','Follow another|Ikut tandan lain',start),press('primary','See the whole mill|Lihat seluruh kilang',()=>end()))}
  else if(stage==='go'){const l=s.legs[leg];b.append(el('p','mill-say mill-now',l.say),bar());nav.append(press('skip','Skip ahead|Langkau',next))}
  else{b.append(el('p','mill-say mill-question',s.ask));const box=el('div','mill-answers');box.setAttribute('role','group');box.setAttribute('aria-label',pick('Your prediction|Ramalan anda'));
   for(const i of shuffled(at,count)){const [t]=s.a[i],o=press(stage==='told'&&i===0?'right':said===i?'wrong':'',t,()=>answer(i));o.disabled=stage==='told'||said===i;box.append(o)}b.append(box);
   if(said!==null){const p=el('p','mill-why',stage==='told'?s.then:s.a[said][1]);p.prepend(el('strong','',stage==='told'?'Correct. |Betul. ':'Not quite. |Belum tepat. '),' ');b.append(p)}b.append(bar());
   if(stage==='told')nav.append(press('primary',at===7?'Fill the tank|Isi tangki':'Follow it|Ikut',travel));else nav.append(el('p','mill-hint','Choose what you think will happen.|Pilih ramalan anda.'))}
  const held=card.contains(document.activeElement)||document.activeElement===document.body;card.replaceChildren(h,b,nav);if(held&&focus)card.querySelector(focus)?.focus({preventScroll:true});
  stops.forEach((x,i)=>{x.disabled=true;x.toggleAttribute('aria-current',i===at&&stage!=='end');x.classList.toggle('seen',i<at||stage==='end');x.lastChild.textContent=stationName(i)});
  wholeB.textContent=pick('Stop following|Berhenti mengikut');wholeB.setAttribute('aria-pressed','false')
 }
 const stationName=(i=at)=>stops[i].dataset.name?pick(stops[i].dataset.name):'';
 /* ---------- every frame ---------- */
 function step(dt,camera){
  if(guest&&!on){clock+=dt;if(!still){mid.copy(guest);mid.y=max(.9,mid.y);see(mid,wide()<1.2?6.4:6,-.35,.24)}pos.copy(guest);place(camera);return}
  if(!on||stage==='end')return;clock+=dt;const t=works.clock,s=stop();
  if(at===0&&stage!=='go'&&works.yard>=44.4){works.yard=44.4;works.yardPace=0}
  if(stage==='go'){const l=s.legs[leg];since+=dt;const d=min(1,since/l.secs);
   if(l.fill){const f=filling(d);works.tank.level=f.level;works.tank.feeds=f.streams}else if(l.yard)carried(works.yard,pos);else paths.get(l).at(glide(d),pos);
   if(!l.fill&&!still){mid.copy(pos);mid.y=max(1.15,mid.y);see(mid,wide()<1.2?5.6:5.2,at<2?.10:.16*sin(clock*.25),.15)}
   if(d>=1){next();return}}
  else rest[s.hold](pos,t);
  if(all.visible)place(camera)
 }
 function place(camera){
  body.position.copy(pos);body.rotation.y=clock*.9;ring.position.copy(pos);
  // The ring and the name keep their size on the screen, near or far.
  const far=camera.position.distanceTo(pos),k=far*Math.tan(camera.fov*PI/360)*2,r=max(.40,k*.085)*(1+.05*sin(clock*3.4));ring.scale.set(r,r,1);const w=k*(wide()<1.2?.50:.36)*min(1,wide());name.sprite.scale.set(w,w*96/512,1);name.sprite.position.set(pos.x,pos.y+r*.56+w*96/512*.55,pos.z)
 }
 // Something else that wants to be followed: a drop of POME on its way to the treatment.
 let guest=null;function carry(at){if(!at){if(guest&&!on)all.visible=false;guest=null;return}if(!guest){guest=new T.Vector3();show('sludge','POME|POME')}guest.copy(at)}
 return {start,stop:end,step,carry,tried:()=>tried('bunch'),draw,next,answer,travel,get on(){return on},get moving(){return on&&stage==='go'},get at(){return at},get stage(){return stage},get right(){return right},get pos(){return pos}}
}
