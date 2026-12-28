import {T,maker,pick,clamp,onScreen,calm} from './game-kit.mjs?v=lab102';
import {figure,POSE} from './figures.mjs?v=lab70';
/*
 Shared parts for the four newer Mill Arcade places: the numbered markers a learner chooses from,
 panels with written words that stay sharp, and people borrowed from the plant.
*/
const TONE={open:'#e6ff9a',read:'#ffe08a',held:'#ffffff',right:'#8dff9c',wrong:'#ff8a76',hint:'#ffd34d'};
const faces=new Map();
function face(n,state){
 const key=n+state;if(faces.has(key))return faces.get(key);
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d',{willReadFrequently:true}),tone=TONE[state]||TONE.open;
 g.shadowColor='#000a';g.shadowBlur=16;g.shadowOffsetY=5;g.fillStyle=tone;g.beginPath();g.arc(128,116,92,0,7);g.fill();g.beginPath();g.moveTo(90,190);g.lineTo(166,190);g.lineTo(128,244);g.fill();
 g.shadowColor='transparent';g.lineWidth=9;g.strokeStyle='#17342a';g.beginPath();g.arc(128,116,78,0,7);g.stroke();
 // Right and wrong are a shape as well as a colour.
 g.strokeStyle=g.fillStyle='#10271f';if(state==='right'||state==='wrong'){g.lineWidth=20;g.lineCap=g.lineJoin='round';g.beginPath();if(state==='right'){g.moveTo(90,120);g.lineTo(118,148);g.lineTo(168,88)}else{g.moveTo(98,86);g.lineTo(158,146);g.moveTo(158,86);g.lineTo(98,146)}g.stroke()}
 else{g.font='800 112px "Segoe UI",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,128,122)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;faces.set(key,t);return t
}
// place(id,i) gives [x,y,z] of the marker and the height of the thing it stands on.
export function pins(scene,place,{count=4,size=.95,tall=8}={}){
 const ringGeo=new T.RingGeometry(.42,.5,56).rotateX(-Math.PI/2),stemGeo=new T.CylinderGeometry(.014,.014,1,8).translate(0,-.5,0);
 const all=Array.from({length:count},(_,i)=>{const sprite=new T.Sprite(new T.SpriteMaterial({map:face(i+1,'open'),transparent:true,depthTest:false,depthWrite:false}));sprite.renderOrder=9;sprite.center.set(.5,.06);
  const mat=new T.MeshBasicMaterial({color:TONE.open,transparent:true,opacity:.7,depthWrite:false}),ring=new T.Mesh(ringGeo,mat),stem=new T.Mesh(stemGeo,mat);scene.add(sprite,ring,stem);for(const o of [sprite,ring,stem])o.visible=false;return {sprite,ring,stem,mat,id:null,state:'open',k:0}});
 let hot=null,locked=false;const live=p=>p.id!==null&&p.state!=='wrong'&&!locked;
 return {
  all,get hot(){return hot},
  set(spots=[],lock=false){locked=lock;all.forEach((p,i)=>{const s=spots[i];if((s?.id??null)!==p.id)p.k=0;p.id=s?.id??null;if(!s)return;p.state=s.state||'open';p.n=s.n||i+1;p.at=place(s.id,i);p.sprite.material.map=face(p.n,p.state);p.mat.color.set(TONE[p.state]||TONE.open)})},
  step(dt,t,px){const e=1-Math.exp(-dt*9),still=calm();for(const p of all){const on=p.id!==null;p.k+=((on?1:0)-p.k)*e;const v=p.k>.03&&!!p.at;p.sprite.visible=v;p.ring.visible=p.stem.visible=v&&p.at[3]!==undefined;if(!v)continue;
    const [x,y,z,foot]=p.at,big=p.id===hot||p.state==='held'||p.state==='hint',s=clamp(54*tall/px,size*.8,size*1.7)*p.k*(p.state==='wrong'?.72:big?1.16:1);p.sprite.scale.set(s,s,1);const bob=still?0:Math.sin(t*2.2+x)*.04;p.sprite.position.set(x,y+bob,z);p.sprite.material.opacity=p.state==='wrong'?.75:1;
    if(foot!==undefined){p.stem.position.set(x,y+bob+.03,z);p.stem.scale.y=Math.max(.01,y+bob-foot);const pulse=still?.4:(t*.7+z)%1;p.ring.position.set(x,foot+.02,z);p.ring.scale.setScalar(.8+pulse*.8);p.mat.opacity=(p.state==='wrong'?.2:.8)*(1-pulse*.6)}}},
  // Chosen by distance on the picture, so a small marker is still easy to touch.
  near(p,camera,reach=.15){let best=null,d=reach;for(const q of all){if(!live(q)||!q.sprite.visible)continue;const v=q.sprite.position.clone();v.y+=q.sprite.scale.y*.5;v.project(camera);const r=Math.hypot((v.x-p.at.x)*camera.aspect,v.y-p.at.y);if(r<d){d=r;best=q.id}}return best},
  can:id=>all.some(p=>p.id===id&&live(p)),hover(id){hot=id},
  screen(id,camera){const p=all.find(q=>q.id===id);if(!p?.at)return null;const v=p.sprite.position.clone();v.y+=p.sprite.scale.y*.5;return onScreen(camera,v)}
 }
}
// Splits words over lines that fit; the size goes down until all of them do.
export function write(g,text,x,y,w,h,{size=60,least=26,weight=700,color='#15342a',align='left',lead=1.24}={}){
 let rows=[],s=size;for(;s>=least;s-=2){g.font=weight+' '+s+'px "Segoe UI",system-ui,sans-serif';rows=[];let row='';for(const word of String(text).split(' ')){const next=row?row+' '+word:word;if(g.measureText(next).width>w&&row){rows.push(row);row=word}else row=next}rows.push(row);if(rows.length*s*lead<=h&&rows.every(r=>g.measureText(r).width<=w))break}
 g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';const at=align==='center'?x+w/2:x;rows.forEach((r,i)=>g.fillText(r,at,y+(i+.5)*s*lead));return rows.length*s*lead
}
// A panel that is drawn again only when what it shows has changed.
export function panel(w,h,draw,{px=512,light=false}={}){
 const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);const g=c.getContext('2d',{willReadFrequently:true}),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let was=null;
 const mat=light?new T.MeshBasicMaterial({map:t,toneMapped:false}):new T.MeshStandardMaterial({map:t,roughness:.86,side:T.DoubleSide}),mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
 return {mesh,mat,show(key,...rest){if(key===was)return;was=key;draw(g,c.width,c.height,...rest);t.needsUpdate=true}}
}
export {pick};
// Someone from the plant in a fixed pose, or a simple figure when the plant has no people.
export function person(staff,F,{vest=0xf2f5f0,hat=0x2f78b7,who=0,pose='stand'}={}){
 const g=new T.Group();if(staff?.length){g.add(figure(staff[who%Math.max(1,staff.length-1)],{bend:POSE[pose],paint:{vest,hat}}));return g}
 const m=maker(g);for(const x of [-.075,.075])m.cyl(.055,.065,.42,F.dark,x,.05,0,16);m.lathe([[0,.5],[.1,.48],[.15,.4],[.155,.12],[.14,0]],F.paint(vest,.6,0),0,.45,0,26);for(const x of [-1,1]){const a=m.put(new T.CapsuleGeometry(.042,.34,4,12),F.paint(vest,.6,0),x*.185,.72,.03);a.rotation.set(-.35,0,x*.14)}m.put(new T.SphereGeometry(.1,24,16),F.paint(0x9a6846,.7,0),0,1.05,0);m.put(new T.SphereGeometry(.118,24,12,0,6.283,0,1.571),F.paint(hat,.4,0),0,1.08,0);return g
}
