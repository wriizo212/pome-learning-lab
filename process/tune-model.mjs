import * as T from './three.module.min.js';
import {soft,palette,chassis,sheet,fit,ease} from './bench-kit.mjs?v=lab55';
import {tolerance,scale,detent} from './tune-state.mjs?v=lab55';
import {pick} from './words.mjs?v=lab101';

// Station 11. A free-standing optical trainer: a dial, one trim knob and a port.
export const base=.598,knobAt=[.036,.077,.136],pivot=[-.21,.196,-.012],reach=.13,port=[.036,.146,-.03],parks=[[.15,.003,-.005],[.25,.003,-.005]],capHeight=.106;
const angle=v=>T.MathUtils.degToRad(72-(v-scale[0])*1.2);
// The right edge of the dial at the height of the green band.
export const bandPoint=[-.034,base+.292,-.04];
export function tuneModel(desk,mats,finish,texture,panel,print){
 const root=new T.Group();root.name='Calibration trainer';root.visible=false;desk.add(root);root.position.y=base;
 const b=finish(root,mats);chassis(b,-.15,.476,.13,.236);
 soft(b,palette.trim,-.21,.275,-.052,.352,.244,.058,0,.014);soft(b,palette.steel,-.21,.275,-.0225,.336,.228,.006,1,.003);
 soft(b,palette.ink,-.21,.158,-.04,.24,.03,.05,0,.005);
 // Louvred lamp hood and the sensor block around the sample port.
 for(const s of [-1,1])soft(b,palette.trim,port[0]+s*.064,.182,port[2],.026,.072,.084,0,.006);
 b.cyl(palette.steel,port[0],.151,port[2],.09,.006,1);b.cyl(palette.ink,port[0],.153,port[2],.08,.005);
 for(let i=0;i<4;i++)b.box(palette.teal,port[0]-.0775,.164+i*.012,port[2],.0012,.005,.06);
 b.cyl(palette.mint,port[0]-.0505,.19,port[2],.02,.003,2,0,Math.PI/2);b.cyl(palette.ink,port[0]+.0505,.19,port[2],.02,.003,0,0,Math.PI/2);
 // Two parking rings on the trolley for the control samples.
 for(const p of parks){b.cyl(palette.trim,p[0],.002,p[2],.094,.004);b.cyl(palette.teal,p[0],.0035,p[2],.084,.003)}
 b.bake();
 const face=sheet(texture,960,632),fascia=sheet(texture,560,300),plate=sheet(texture,420,420);
 panel(root,-.21,.275,-.019,.32,.2107,face.map,0);
 panel(root,-.212,.083,.1185,.224,.12*.9,fascia.map,0);
 panel(root,knobAt[0],knobAt[1],.1186,.142,.142,plate.map,0).material.transparent=true;
 const needle=new T.Group();root.add(needle);needle.position.set(...pivot);
 const n=finish(needle,mats);n.box(0xff5a36,0,reach*.52,0,.0042,reach*1.02,.002,2);n.box(0xfff3d6,0,reach*.97,.0004,.0022,reach*.14,.002,2);
 n.box(0x7c2413,0,-.016,0,.007,.034,.002);n.bake();
 const hub=finish(root,mats);hub.cyl(palette.ink,pivot[0],pivot[1],pivot[2]+.004,.03,.01,0,Math.PI/2);hub.cyl(palette.steel,pivot[0],pivot[1],pivot[2]+.0098,.013,.003,1,Math.PI/2);
 hub.bake();
 const glass=new T.Mesh(new T.PlaneGeometry(.326,.217),new T.MeshStandardMaterial({color:0xcffff6,transparent:true,opacity:.07,roughness:.06,metalness:.25,depthWrite:false}));glass.position.set(-.21,.275,.0045);glass.renderOrder=6;root.add(glass);
 const knob=new T.Group();root.add(knob);knob.position.set(...knobAt);
 const k=finish(knob,mats),up=Math.PI/2;
 k.cyl(palette.trim,0,0,-.002,.098,.03,0,up);k.cyl(0x1d4650,0,0,.017,.086,.014,0,up);k.cyl(palette.steel,0,0,.0245,.074,.003,1,up);k.cyl(0x24515b,0,0,.0262,.066,.003,0,up);
 for(let i=0;i<30;i++){const a=i*Math.PI/15;k.box(0x2b616b,.0492*Math.sin(a),.0492*Math.cos(a),-.001,.0045,.004,.026,0,0,0,-a)}
 k.box(palette.lime,0,.0225,.0282,.006,.029,.002,2);k.bake();
 // Lights up while the knob can be turned. A CSS ring here cost a 46 ms frame.
 const halo=new T.Mesh(new T.RingGeometry(.0365,.0405,72),new T.MeshBasicMaterial({color:0xdcfc97,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
 halo.position.set(knobAt[0],knobAt[1],knobAt[2]+.0284);halo.renderOrder=5;halo.visible=false;root.add(halo);
 function guide(k){halo.visible=k>.01;halo.material.opacity=k}
 const flask=colour=>{
  const g=new T.Group();root.add(g);const v=finish(g,mats);
  v.cyl(0xcff6f2,0,.048,0,.066,.082,3);v.cyl(colour,0,.036,0,.058,.056);v.cyl(0xeafffb,0,.0648,0,.058,.002,2);
  v.cyl(palette.steel,0,.0895,0,.05,.008,1);v.cyl(palette.teal,0,capHeight,0,.083,.03);v.cyl(0x2c9c90,0,capHeight+.0155,0,.074,.003);
  for(let i=0;i<26;i++){const a=i*Math.PI/13;v.box(0x0b4949,.0415*Math.sin(a),capHeight,.0415*Math.cos(a),.003,.024,.003,0,0,a)}
  v.bake();const tag=sheet(texture,256,176);panel(g,0,.044,.0338,.056,.0385,tag.map,0);return {g,tag}
 };
 const flasks=[flask(0x9fdfe0),flask(0xffd489)];
 const beam=new T.Mesh(new T.CylinderGeometry(.007,.007,.1,20),new T.MeshBasicMaterial({color:0x8affe6,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
 beam.rotation.z=Math.PI/2;beam.position.set(port[0],.19,port[2]);beam.renderOrder=5;root.add(beam);
 function dial(target){
  face.paint((c,w,h)=>{
   const g=c.createRadialGradient(w/2,h*.9,60,w/2,h*.8,h);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#e3e7d6');c.fillStyle=g;c.fillRect(0,0,w,h);
   const px=w/.32,cx=w/2,cy=h/2+(.275-pivot[1])*px,R=reach*px,at=v=>-Math.PI/2-angle(v);
   if(target!=null){
    c.beginPath();c.arc(cx,cy,R+6,at(target-tolerance),at(target+tolerance));c.arc(cx,cy,R*.5,at(target+tolerance),at(target-tolerance),true);c.closePath();c.fillStyle='#5fdc6c';c.fill();c.strokeStyle='#12702e';c.lineWidth=4;c.stroke();
    // A tab outside the arc keeps the narrow band easy to find on a phone.
    c.beginPath();c.arc(cx,cy,R+34,at(target-tolerance),at(target+tolerance));c.lineWidth=46;c.strokeStyle='#5fdc6c';c.stroke()
   }
   c.strokeStyle='#14313a';c.lineWidth=5;c.beginPath();c.arc(cx,cy,R+8,at(scale[0]),at(scale[1]));c.stroke();
   for(let v=scale[0];v<=scale[1];v+=2){
    const a=at(v),big=v%20===0,mid=v%10===0,r=R+(big?40:mid?32:20);
    c.lineWidth=big?6:mid?4:2;c.beginPath();c.moveTo(cx+(R+8)*Math.cos(a),cy+(R+8)*Math.sin(a));c.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));c.stroke();
    if(big){c.textAlign='center';fit(c,v,cx+(R+68)*Math.cos(a),cy+(R+68)*Math.sin(a)+15,44,90,v?'#14313a':'#b3390f',800)}
   }
   c.textAlign='center';fit(c,pick('LIGHT UNITS|UNIT CAHAYA'),cx,cy-R*.26,28,240,'#48656a',700,'monospace')
  })
 }
 function words(task){
  fascia.paint((c,w,h)=>{
   c.fillStyle='#0f2b33';c.fillRect(0,0,w,h);fit(c,pick('11  TRAINER|11  ALAT LATIH'),26,74,56,w-52,'#d9f7a0',800,'monospace');
   fit(c,pick('Game band  ± |Jalur permainan  ± ')+tolerance,26,146,44,w-52,'#a7efe2',700);fit(c,pick('Demonstration only|Tunjuk cara sahaja'),26,212,34,w-52,'#ffd18a',600);fit(c,pick('Not REF 80|Bukan REF 80'),26,262,32,w-52,'#9ab7b7',500)
  });
  plate.paint((c,w)=>{
   c.clearRect(0,0,w,w);c.translate(w/2,w/2);
   for(let i=-10;i<=10;i++){const a=i*detent*Math.PI/180-Math.PI/2,big=i%5===0;c.strokeStyle=i?'#234c55':'#d9560f';c.lineWidth=big?7:4;c.beginPath();c.moveTo(154*Math.cos(a),154*Math.sin(a));c.lineTo((big?184:172)*Math.cos(a),(big?184:172)*Math.sin(a));c.stroke()}
   c.textAlign='center';fit(c,'−',-150,176,74,60,'#234c55',800);fit(c,'+',150,176,74,60,'#234c55',800)
  });
  flasks.forEach(({tag},i)=>tag.paint((c,w,h)=>{
   c.fillStyle='#fffbed';c.fillRect(0,0,w,h);c.fillStyle=i?'#ffcf82':'#9fe4e4';c.fillRect(0,0,w,46);
   c.textAlign='center';fit(c,pick('CONTROL|KAWALAN'),w/2,35,31,w-20,'#12343a',800);fit(c,i?task.second:task.control,w/2,152,116,w-20,'#0b252b',800,'monospace')
  }))
 }
 const spot=new T.Vector3();
 // f: 0 on its ring, 1 in the port. Lift clear, cross, then lower.
 function carry(i,f){
  const from=parks[i],up=ease(f/.3)*ease((1-f)/.3),across=ease((f-.22)/.56);
  spot.set(from[0]+(port[0]-from[0])*across,from[1]+(port[1]-from[1])*ease((f-.1)/.5)+.075*up,from[2]+(port[2]-from[2])*across);
  flasks[i].g.position.copy(spot);return spot
 }
 function set({needle:v,trim,power}){
  needle.rotation.z=angle(v);knob.rotation.z=-trim*detent*Math.PI/180;
  beam.material.opacity=power*.85;beam.visible=power>.01
 }
 function reset(task,target=null){
  root.visible=true;dial(target);words(task);carry(0,0);carry(1,0);set({needle:task.error,trim:0,power:0});guide(0)
 }
 return {root,reset,dial,words,set,carry,guide}
}
