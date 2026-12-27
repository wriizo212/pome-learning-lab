import * as T from './three.module.min.js';
import {X,Y,Z} from './lab-plan.mjs?v=lab99';
import {pick,malay,lines,caption} from './words.mjs?v=lab101';

// The panel, captions, voice and body language shared by the evidence book and
// stations 11 to 14. Each lesson supplies only its own model and questions.
const over=[0,.04,0],high=[0,.16,0],raised=[0,.02,0];
export function stationPanel({ui,play,operator,contact,quiet,speak,hush},kind,title){
 const deck=ui.querySelector('.ho-counter'),head=deck.querySelector('b'),original='07 \u00a0 / \u00a0 SAMPLE RECEPTION',script=lines[kind];
 const panel=document.createElement('div');panel.hidden=true;panel.className='ho-card st-panel '+kind+'-panel';panel.dataset.noi18n='';
 panel.innerHTML='<small></small><h3></h3><div class="st-body"></div><div class="ho-name"><b></b><button class="ho-voice"></button></div><p aria-live="polite"></p><div class="ho-choices"></div><div class="ho-status" role="status"></div>';
 ui.append(panel);
 const find=s=>panel.querySelector(s),menu=find('.ho-choices'),status=find('.ho-status'),body=find('.st-body'),voice=find('.ho-voice'),spots=[];
 // Every string keeps both languages, so the switch also works half way through.
 const bound=new Map(),kept=new WeakSet();
 function text(el,value,attribute){
  const key=attribute??'text';let entry=bound.get(el);if(!entry)bound.set(el,entry={});entry[key]=value;
  if(attribute)el.setAttribute(attribute,pick(value));else el.textContent=pick(value);return el
 }
 function translate(){for(const [el,entry] of bound){if(!el.isConnected&&!kept.has(el)){bound.delete(el);continue}for(const k in entry)if(k==='text')el.textContent=pick(entry[k]);else el.setAttribute(k,pick(entry[k]))}}
 const make=(tag,value,cls='')=>{const e=document.createElement(tag);e.className=cls;if(value!=null)text(e,value);return e};
 let phase='',line=-1,from='',repaint=()=>{},point=0,response=0,right=false,explain=0,aim=null,centre=.34,goal=.34,placed=false;
 const spot=new T.Vector3(),target=new T.Vector3(),fingers={flat:[1,1],point:0,wrap:0},pose={grip:0,tilt:0,desk:fingers};
 // A Malay caption is spoken by the device's own Malay voice when it has one.
 // Otherwise the recorded English clip plays and the button says so.
 const device=()=>malay()?play.sound.deviceVoice('ms','id'):null;
 function label(){text(voice,device()||!malay()?'Listen|Dengar':'Listen|Dengar (Inggeris)')}
 function utter(n){
  const using=device();
  if(!using){speak(kind,n);return}
  hush();if(play.sound.enabled)play.sound.say(caption(pick(script[n])),{using,onstart:()=>operator.talk(true),onend:()=>operator.talk(false)})
 }
 function say(n,mood){
  line=n;text(find('p[aria-live]'),caption(script[n]));label();utter(n);
  if(mood!=null){response=1;right=mood;operator.react(mood?'good':'fix')}
 }
 voice.onclick=()=>{if(!play.sound.enabled)play.setSound(true);if(line>=0)say(line)};
 const relabel=()=>{if(panel.hidden)return;hush();translate();label();repaint()};
 addEventListener('pome-lang',relabel);
 const close=ui.querySelector('.ho-close');
 function stage(next,heading){
  if(menu.contains(document.activeElement)||body.contains(document.activeElement)||spots.some(s=>s.el===document.activeElement))close.focus({preventScroll:true});
  phase=next;ui.dataset.phase=next;text(find('h3'),heading);menu.replaceChildren();text(status,'');status.className='ho-status';panel.scrollTop=0;
  for(const s of spots)s.el.hidden=!s.when?.includes(next)
 }
 const button=(value,fn,cls='')=>{const b=make('button',value,cls);b.type='button';b.onclick=()=>fn(b);menu.append(b);return b};
 const good=()=>play.sound.fx.success(),bad=()=>play.sound.fx.click();
 const st={
  panel,body,menu,deck,spots,text,make,button,say,stage,translate,
  // Controls that leave the page and come back keep both languages.
  keep(...list){for(const root of list)for(const el of [root,...root.querySelectorAll('*')])kept.add(el)},
  get phase(){return phase},get active(){return !panel.hidden},set repaint(f){repaint=f},
  tell(value,tone=''){text(status,value);status.className='ho-status'+(tone?' '+tone:'')},
  miss(b,n,value){b?.classList.add('miss');bad();if(n!=null)say(n,false);else{response=1;right=false;operator.react('fix')}if(value)st.tell(value,'warn')},
  right(n){good();if(n!=null)say(n,true);else{response=1;right=true;operator.react('good')}},
  // A live button over a part of the 3D model.
  spot(cls,name,when,at,size,fn){
   const el=document.createElement('button');el.type='button';el.className='st-spot '+cls;el.hidden=true;el.dataset.noi18n='';text(el,name,'aria-label');if(fn)el.onclick=()=>fn(el);
   deck.append(el);const s={el,when,at,size};spots.push(s);return s
  },
  resize(cam){
   const w=deck.clientWidth,h=deck.clientHeight,put=(x,y,z)=>{spot.set(X-2.12+z,Y+y,Z+2.75-x).project(cam);return [(1+spot.x)*w/2,(1-spot.y)*h/2]};
   for(const s of spots){
    const [x,y,z]=s.at,[sw,sh]=s.size,[l,t]=put(x-sw/2,y+sh/2,z),[r,b]=put(x+sw/2,y-sh/2,z),W=Math.max(30,r-l),H=Math.max(30,b-t);
    Object.assign(s.el.style,{left:(l+r-W)/2+'px',top:(t+b-H)/2+'px',width:W+'px',height:H+'px'})
   }
  },
  show(number,name,label){
   panel.hidden=false;text(find('small'),number+'   /   '+name.split('|')[0]+'|'+number+'   /   '+name.split('|')[1]);text(find('b'),'Nadia · Analyst|Nadia · Juruanalisis');
   head.dataset.noi18n='';text(head,title);text(ui,label??title,'aria-label');translate()
  },
  hide(){
   hush();panel.hidden=true;phase='';line=-1;menu.replaceChildren();body.replaceChildren();for(const s of spots)s.el.hidden=true;
   bound.delete(head);bound.delete(ui);delete head.dataset.noi18n;head.textContent=original;ui.setAttribute('aria-label','Sample handover');
   operator.gazeX=operator.gazeY=null;point=response=explain=0;aim=null;placed=false
  },
  // Nadia points at a place on the model, talks with an open hand, or waits.
  point(at){aim=at},stand(x){goal=x;if(!placed){centre=x;placed=true}},
  attend(dt,clock,{hold=null,share=0,look=0}={}){
   const talking=operator.talkingNow,pointing=aim&&!hold;
   centre+=(goal-centre)*(1-Math.exp(-dt*5));
   point+=((pointing?1:0)-point)*(1-Math.exp(-dt*6));
   explain+=((talking&&!pointing&&!hold?1:0)-explain)*(1-Math.exp(-dt*7));
   if(aim){if(point<.03){target.set(aim[0],aim[1],aim[2]);from=aim[3]}else target.lerp(spot.set(aim[0],aim[1],aim[2]),1-Math.exp(-dt*7))}
   const reach=hold?share:point,x=centre+.012*reach;
   operator.g.position.set(-2.365+.04*reach,0,2.75-x);operator.g.rotation.y=-Math.PI/2-.17*reach;
   play.sound.voice(operator,talking);
   operator.gazeX=.005*(hold?look:point);operator.gazeY=-.003*(hold?.8*share:point*.4);
   fingers.point=hold?0:T.MathUtils.smoothstep(point,.1,.6);fingers.wrap=hold?contact.close(share):0;fingers.open=hold?contact.open(share):0;fingers.fit=hold?.fit;
   pose.grip=reach;pose.tilt=hold?-.42:-.6+.56*T.MathUtils.clamp((target.y-.6)/.34,0,1);
   operator.pose(clock,0,explain>.5?'talk':'guide',clock,pose);
   contact.touch(0,contact.rest(0,Math.min(.45,x+.12)));
   const touch=hold?contact.touch(1,contact.rest(1,x-.12),contact.cap(...hold.at),contact.travel(share),1,hold.arc??over)
    :explain>.01&&point<.02?contact.touch(1,contact.rest(1,x-.12),contact.explain(x-.15,clock),explain,1,raised)
    :contact.touch(1,contact.rest(1,x-.12),from==='top'?contact.key(target.x,target.y,target.z):contact.glass(target.x,target.y,0,target.z),point,1,from==='top'?high:over);
   operator.contactMiss=touch.miss;
   if(explain>.5)operator.head.rotation.y*=.5;
   response=Math.max(0,response-dt);
   if(response&&!quiet.matches){const k=.105*Math.sin(response*Math.PI*3)*Math.sin(response*Math.PI);if(right)operator.head.rotation.x-=k;else operator.head.rotation.y+=k}
  },
  leave(book,exit){const row=make('div',null,'st-grid');menu.append(row);row.append(button('Evidence book|Buku bukti',book),button('Back to lab|Kembali ke makmal',exit))},
  pick(n){menu.querySelectorAll('button')[n]?.click()}
 };
 return st
}
