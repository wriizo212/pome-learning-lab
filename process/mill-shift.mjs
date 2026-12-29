import * as T from './three.module.min.js';
import {pick} from './words.mjs?v=lab101';
import {SHAPE} from './mill-parts.mjs?v=lab102';
import {JOBS,BUNCHES,PIECES,CLEAN,MOST,OIL,total,worst,boilerNew,boilerStep} from './mill-work.mjs?v=lab90';
import {keep,tried} from './proof-card.mjs?v=lab112';
/*
 One shift in the mill: seven jobs, each with a control of its own. The machine in the picture shows
 what the setting does before the learner decides. What goes wrong ends up in the oil or in the POME,
 and that POME can then be sent to a treatment pathway. The jobs and numbers are in mill-work.mjs.
*/
const {sin,cos,PI,min,max,round}=Math;
const VIEW={grade:{at:[-20.6,.93,5.3],wide:3.25,high:1.0,yaw:0,pitch:.16},drum:{at:[-7.55,2.6,0],wide:3.9,high:2.7,yaw:.10,pitch:.06},press:{at:[-2.2,1.6,0],wide:4.4,high:3.5,yaw:-.06,pitch:.12},skim:{at:[2.35,1.95,0],wide:3.7,high:3.3,yaw:0,pitch:.05},sort:{at:[10.1,1.15,.9],wide:3.0,high:2.0,yaw:0,pitch:.26},fire:{at:[13.6,1.85,-.6],wide:4.2,high:3.4,yaw:0,pitch:.08}};
export function millShift({scene,works,card,view,wholeB,stops,el,press,still,look,stand,leave,treat}){
 const std=o=>new T.MeshStandardMaterial({roughness:.7,...o});
 let on=false,n=0,stage='ask',value=null,done={},redo=false,busy=0,after=0,count=0,runs=0;const all=new T.Group();all.name='shift';all.visible=false;scene.add(all);
 /* ---------- things that only a shift needs ---------- */
 // Six bunches on a table. A ripe one shows the pale places its loose fruits have left.
 let table=null,marks=[];
 function bench(){
  if(table)return table;table=new T.Group();table.position.set(-20.6,0,5.3);const top=new T.Mesh(new T.BoxGeometry(3.5,.05,.62),std({color:0x7d8a86,roughness:.4,metalness:.5}));top.position.y=.68;table.add(top);const leg=new T.BoxGeometry(.05,.68,.05);for(const x of [-1.65,1.65])for(const z of [-.26,.26]){const m=new T.Mesh(leg,top.material);m.position.set(x,.34,z);table.add(m)}
  const shape=works.ripe.shape;shape.computeBoundingBox();const b=shape.boundingBox,h=b.max.y-b.min.y,k=.50/h,ray=new T.Raycaster(),pit=new T.CircleGeometry(.031,18),dark=std({color:0xbd9a60,roughness:1,side:T.DoubleSide}),rim=new T.RingGeometry(.029,.041,18),edge=std({color:0x1a0b05,roughness:1,side:T.DoubleSide}),paint=c=>{const m=works.ripe.material.clone();m.onBeforeCompile=works.ripe.material.onBeforeCompile;m.color=new T.Color(...c);return m},ripe=paint([1.12,1,.94]),raw=paint([.40,.34,.42]);
  BUNCHES.forEach((q,i)=>{const o=new T.Mesh(shape,q.gone?ripe:raw);o.scale.setScalar(k);o.position.set(-1.38+i*.552,.705-b.min.y*k,0);o.rotation.y=i*1.3;table.add(o);o.updateMatrixWorld(true);
   const c=new T.Vector3().copy(o.position),R=max(b.max.x-b.min.x,b.max.z-b.min.z)*k;const keepAt=o.matrixWorld.clone();for(let j=0;j<q.gone;j++){const a=(j-(q.gone-1)/2)*.62+.1*sin(i*3+j),up=.03+.075*cos(j*2.4+i),from=new T.Vector3(c.x+sin(a)*R*2,c.y+up+.12,c.z+cos(a)*R*2);ray.set(from,new T.Vector3(c.x,c.y+up,c.z).sub(from).normalize());const hit=ray.intersectObject(o,false)[0];if(hit){const out=hit.point.clone().sub(new T.Vector3(c.x,hit.point.y-.02,c.z)).normalize();for(const [g,q2,d] of [[pit,dark,.006],[rim,edge,.007]]){const m=new T.Mesh(g,q2);m.position.copy(hit.point).addScaledVector(out,d);m.lookAt(m.position.clone().add(out));m.scale.y=1.2;m.renderOrder=1;table.add(m)}}}
   const r=new T.Mesh(new T.TorusGeometry(.255,.018,8,40),new T.MeshBasicMaterial({color:0xffd39b,toneMapped:false}));r.rotation.x=PI/2;r.position.set(o.position.x,.722,0);r.visible=false;table.add(r);marks.push(r)});
  table.traverse(m=>{if(m.isMesh){m.castShadow=!marks.includes(m);m.receiveShadow=true}});all.add(table);return table}
 const ring=new T.Mesh(new T.TorusGeometry(1.13,.022,10,72),new T.MeshBasicMaterial({color:0xffe14d,toneMapped:false}));ring.rotation.x=PI/2;ring.position.set(2.35,2,0);ring.visible=false;all.add(ring);
 const bit={kernel:new T.Mesh(SHAPE.kernel(.10),std({vertexColors:true})),shell:new T.Mesh(SHAPE.shell(.17),std({vertexColors:true,side:T.DoubleSide}))},HOLD=[10.1,1.62,2.05],BIN={kernel:[9.45,.72,.68],shell:[10.75,.72,.68]};for(const k in bit){bit[k].visible=false;all.add(bit[k])}
 const halo=new T.Mesh(new T.CircleGeometry(.27,40),new T.MeshBasicMaterial({color:0xe6eee2,transparent:true,opacity:.92,toneMapped:false}));halo.position.set(HOLD[0],HOLD[1],HOLD[2]-.24);halo.visible=false;all.add(halo);
 /* ---------- a job ---------- */
 let boiler=null,minutes=0,piece=0,good=0,fly=null,needle=null,clockText=null;
 const job=()=>JOBS[n],calm=()=>{works.job.drum=works.job.juice=1;works.blaze(1);works.yardPace=1;ring.visible=false;halo.visible=false;for(const k in bit)bit[k].visible=false;if(table)table.visible=false};
 const SPEED=v=>v<42?.25+.48*v/42:v<=64?.76+.54*(v-42)/22:1.34+.8*(v-64)/36,HEIGHT=v=>1.15+v*.019;
 function begin(i){
  n=i;stage='ask';busy=0;calm();const j=job();value=j.kind==='pick'?[]:j.start??null;stand(j.at);if(VIEW[j.id])look(VIEW[j.id]);
  if(j.id==='grade'){bench().visible=true;marks.forEach(m=>m.visible=false);works.yard=44.4;works.yardPace=0}
  if(j.id==='steam'){minutes=0;works.yard=58.9;works.yardPace=0}
  if(j.id==='sort'){piece=0;good=0;fly=null;offer()}
  if(j.id==='fire'){boiler=boilerNew()}
  preview();draw(true)}
 function offer(){for(const k in bit)bit[k].visible=k===PIECES[piece];const m=bit[PIECES[piece]];halo.visible=!!m;if(m)m.position.set(...HOLD)}
 function preview(){const j=job();if(j.id==='drum')works.job.drum=SPEED(value);if(j.id==='press')works.job.juice=.25+value*.15;if(j.id==='skim'){ring.visible=true;ring.position.y=HEIGHT(value)}}
 function settle(v){const j=job(),r=j.judge(v);done[j.id]={...r,value:v};stage='told';if(j.id==='steam'){works.yard=71.9;works.yardPace=1}if(j.id==='fire')works.blaze(boiler.p/75);draw('.primary')}
 function next(){if(!redo&&n<JOBS.length-1){begin(n+1);return}finish()}
 function finish(){stage='end';calm();const s=total(done);stand(7);keep('millshift',s.right,s.of,runs>0);runs++;works.mix.c2.value.set(s.pome>.05?0x8a4a1c:0x7a4526);draw(true)}
 function start(){on=true;redo=false;done={};count++;all.visible=true;view.classList.add('following');begin(0)}
 function again(j){redo=true;begin(JOBS.indexOf(j))}
 function end(silent){if(!on)return;on=false;calm();all.visible=false;view.classList.remove('following');stops.forEach(b=>{b.disabled=false;b.classList.remove('seen')});if(!silent)leave()}
 /* ---------- controls ---------- */
 const slider=(j)=>{const w=el('div','mill-slide'),i=el('input');i.type='range';i.min=j.range[0];i.max=j.range[1];i.step=2;i.value=value;i.setAttribute('aria-label',pick(j.name));i.oninput=()=>{value=+i.value;preview()};w.append(i,el('span','',j.ends[0]),el('span','',j.ends[1]));return w};
 const bar=(name,v,cls='')=>{const d=el('div','mill-bar2 '+cls);d.append(el('span','',name));const t=el('div'),i=el('i');i.style.width=round(max(2,min(100,v*100)))+'%';t.append(i);d.append(t);return d};
 const CONTROL={
  pick(j,box,nav){const g=el('div','mill-picks');g.setAttribute('role','group');g.setAttribute('aria-label',pick(j.name));BUNCHES.forEach((b,i)=>{const p=press('',`${i+1}|${i+1}`,()=>{value=value.includes(i)?value.filter(x=>x!==i):[...value,i];p.setAttribute('aria-pressed',String(value.includes(i)));marks[i].visible=value.includes(i);go.disabled=!value.length});p.setAttribute('aria-pressed',String(value.includes(i)));p.setAttribute('aria-label',pick(b.gone?`Bunch ${i+1}, ${b.gone} empty places|Tandan ${i+1}, ${b.gone} tempat kosong`:`Bunch ${i+1}, no empty places|Tandan ${i+1}, tiada tempat kosong`));g.append(p)});box.append(g);const go=press('primary',j.set,()=>settle(value));go.disabled=!value.length;nav.append(go)},
  stop(j,box,nav){clockText=el('b','mill-clock');clockText.textContent=pick(`${round(minutes)} minutes|${round(minutes)} minit`);box.append(clockText);nav.append(busy?press('primary',j.set,()=>{busy=0;settle(round(minutes))}):press('primary',j.go,()=>{busy=1;minutes=0;works.yard=62;works.yardPace=0;draw('.primary')}))},
  slide(j,box,nav){box.append(slider(j));nav.append(press('primary',j.set,()=>settle(value)))},
  steps(j,box,nav){const g=el('div','mill-steps'),less=press('','−|−',()=>move(-1)),more=press('','+|+',()=>move(1)),out=el('output'),a=bar('Oil left in the fibre|Minyak tinggal dalam serat',0),b=bar('Broken nuts|Biji pecah',0);less.setAttribute('aria-label',pick('Less pressure|Kurangkan tekanan'));more.setAttribute('aria-label',pick('More pressure|Tambah tekanan'));
   const show=()=>{out.textContent=pick(`Pressure ${value}|Tekanan ${value}`);a.querySelector('i').style.width=max(2,round(j.left(value)*100))+'%';b.querySelector('i').style.width=max(2,round(j.broken(value)*100))+'%';less.disabled=value<=j.range[0];more.disabled=value>=j.range[1]};const move=d=>{value=max(j.range[0],min(j.range[1],value+d));preview();show()};show();g.append(less,out,more);box.append(g,a,b);nav.append(press('primary',j.set,()=>settle(value)))},
  sort(j,box){const g=el('div','mill-sort'),c=el('p','mill-note');const say=()=>{c.textContent=pick(`Piece ${min(piece+1,PIECES.length)} of ${PIECES.length}, ${good} right|Ketul ${min(piece+1,PIECES.length)} daripada ${PIECES.length}, ${good} betul`)};
   for(const [k,t] of [['kernel','Kernel|Isirong'],['shell','Shell|Tempurung']])g.append(press('',t,()=>{if(fly||stage!=='ask')return;const right=PIECES[piece]===k;if(right)good++;fly={k:PIECES[piece],to:BIN[k],t:0};c.classList.toggle('miss',!right);say();if(!right)c.textContent+=pick('. That was the other one.|. Itu yang satu lagi.')}));say();box.append(g,c)},
  keep(j,box,nav){const g=el('div','mill-gauge');needle=el('i');g.append(el('u'),needle);clockText=el('p','mill-note');box.append(g,clockText);gauge();nav.append(busy?press('primary',j.set,()=>{boiler.fuel=min(45,boiler.fuel+11)}):press('primary',j.go,()=>{busy=1;boiler=boilerNew();draw('.primary')}))}
 };
 function gauge(){if(!needle)return;needle.style.left=boiler.p+'%';clockText.textContent=pick(`${Math.ceil(max(0,JOBS[6].secs-boiler.t))} seconds left|${Math.ceil(max(0,JOBS[6].secs-boiler.t))} saat lagi`)}
 /* ---------- words ---------- */
 const big=v=>v.toLocaleString('en');
 function tray(){const s=total(done),d=el('div','mill-goods');d.append(bar(`Oil kept: ${s.oil} of ${OIL} kg|Minyak disimpan: ${s.oil} daripada ${OIL} kg`,s.oil/OIL,'oil'),bar(`COD of the POME: ${big(s.cod)} mg/L|COD POME: ${big(s.cod)} mg/L`,s.cod/MOST,'cod'));return d}
 function draw(focus){
  const b=el('div','mill-body'),nav=el('nav'),j=job(),h=el('h3','',stage==='end'?'The end of your shift|Tamat syif anda':j.name);if(stage!=='end')h.prepend(el('b','',String(j.at+1)));
  if(stage==='end'){const s=total(done),w=worst(done),extra=s.cod-CLEAN;
   b.append(el('p','mill-say',`${s.right} of ${s.of} jobs were set well.|${s.right} daripada ${s.of} kerja dibuat dengan baik.`),tray(),el('p','mill-why',extra?`Oil that escaped made this POME stronger: COD ${big(s.cod)} mg/L, not ${big(CLEAN)}. The treatment has more to remove.|Minyak yang terlepas menjadikan POME ini lebih pekat: COD ${big(s.cod)} mg/L, bukan ${big(CLEAN)}. Rawatan perlu membuang lebih banyak sisa.`:`No extra oil escaped, so the POME is as usual: COD ${big(CLEAN)} mg/L. It still needs treatment.|Tiada minyak tambahan terlepas, jadi POME seperti biasa: COD ${big(CLEAN)} mg/L. Ia masih perlu dirawat.`));
   if(w)b.append(press('mill-redo',`Do again: ${w.name.split('|')[0]}|Buat semula: ${w.name.split('|')[1]}`,()=>again(w)));b.append(el('p','mill-note','Class numbers for one bunch of 25 kg, not measurements of a real mill.|Nombor untuk kelas bagi satu tandan 25 kg, bukan ukuran kilang sebenar.'));
   nav.append(press('','Whole mill|Seluruh kilang',()=>end()),press('primary','Treat this POME|Rawat POME ini',()=>{const c=s.cod;end(true);treat(c)}))}
  else if(stage==='ask'){b.append(el('p','mill-say',j.ask));const box=el('div','mill-work');b.append(box);CONTROL[j.kind](j,box,nav);if(count===1&&n===0)b.append(el('p','mill-note','Seven jobs. What goes wrong ends up in the oil or in the POME.|Tujuh kerja. Apa yang tersilap akan menjejaskan minyak atau POME.'));b.append(tray());if(!nav.children.length)nav.append(el('p','mill-hint','Choose a bin for every piece.|Pilih tong bagi setiap ketul.'))}
  else{const r=done[j.id],p=el('p','mill-why '+(r.right?'':'poor'),r.say);p.prepend(el('strong','',r.right?'Good. |Baik. ':'Not ideal. |Kurang sesuai. '),' ');b.append(p,tray());nav.append(press('primary',redo||n===JOBS.length-1?'See the result|Lihat hasil':`Next: ${JOBS[n+1].name.split('|')[0]}|Seterusnya: ${JOBS[n+1].name.split('|')[1]}`,next))}
  const held=card.contains(document.activeElement)||document.activeElement===document.body;card.replaceChildren(h,b,nav);if(held&&focus)card.querySelector(focus===true?'.mill-work button,.mill-work input,nav .primary':focus)?.focus({preventScroll:true});
  stops.forEach((x,i)=>{x.disabled=true;x.toggleAttribute('aria-current',i===(stage==='end'?7:j.at));x.classList.toggle('seen',!!done[JOBS[i]?.id]);x.lastChild.textContent=pick(x.dataset.name)});
  wholeB.textContent=pick('Stop the shift|Berhenti syif');wholeB.setAttribute('aria-pressed','false')
 }
 /* ---------- every frame ---------- */
 const A=new T.Vector3(),B=new T.Vector3();
 function step(dt){
  if(!on)return;after+=dt;const j=job();if(stage!=='ask')return;
  if(j.id==='steam'&&busy){minutes=min(130,minutes+dt*13);clockText.textContent=pick(`${round(minutes)} minutes|${round(minutes)} minit`);if(minutes>=130){busy=0;settle(130)}}
  if(j.id==='fire'){if(busy){boilerStep(boiler,dt);gauge();if(boiler.t>=j.secs){busy=0;settle(boiler.good/j.secs);return}}works.blaze(min(1.15,boiler.p/75+boiler.fuel*.012))}
  if(j.id==='sort'){const m=bit[fly?.k||PIECES[piece]];if(!m)return;m.rotation.set(.5+after*.5,after*.9,0);if(fly){fly.t=min(1,fly.t+dt*(still?9:1.9));A.set(...HOLD);B.set(...fly.to);m.position.copy(A).lerp(B,fly.t);m.position.y+=.55*sin(PI*fly.t);if(fly.t>=1){fly=null;piece++;if(piece>=PIECES.length){halo.visible=false;for(const k in bit)bit[k].visible=false;settle(good);return}offer();const c=card.querySelector('.mill-work .mill-note');if(c&&!c.classList.contains('miss'))c.textContent=pick(`Piece ${piece+1} of ${PIECES.length}, ${good} right|Ketul ${piece+1} daripada ${PIECES.length}, ${good} betul`)}}}
 }
 return {start,stop:end,step,draw,settle,next,again,tried:()=>tried('millshift'),get on(){return on},get n(){return n},get stage(){return stage},get value(){return value},set value(v){value=v;preview()},get done(){return done},get total(){return total(done)},get boiler(){return boiler},get minutes(){return minutes},get flying(){return !!fly}}
}
