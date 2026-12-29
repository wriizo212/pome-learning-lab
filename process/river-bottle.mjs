import * as T from './three.module.min.js';
import {texture,canvas} from './life.mjs?v=lab102';
import {CUT} from './river-world.mjs?v=lab115';
/*
 The bottle of "Letter in a bottle": glass, a rolled letter tied with string, and a cork. It falls
 in, rides the water, drifts away between the lilies and comes back from upstream. Made only when
 the letter is opened.
*/
// Where the bottle goes: across, and how near to the glass wall. It keeps clear of the lily leaves.
const PATH=[[-9,.9],[-4.4,1.35],[-2.6,1.88],[-.9,1.55],[.3,1.30],[1.4,.15],[3,-.20],[4.6,.05],[5.4,.95],[6.6,1.15],[10,1.2]];
const lane=x=>{let i=1;while(i<PATH.length-1&&PATH[i][0]<x)i++;const [a,b]=[PATH[i-1],PATH[i]],t=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*t*t*(3-2*t)};
const ease=t=>1-Math.pow(1-Math.min(1,t),3);
export function riverBottle({scene,sunk,sharp}){
 const root=new T.Group(),body=new T.Group();root.name='bottle';root.visible=false;root.add(body);scene.add(root);
 const S=sharp?48:28,turn=new T.Matrix4().makeRotationZ(-Math.PI/2),lathe=l=>new T.LatheGeometry(l.map(p=>new T.Vector2(...p)),S).applyMatrix4(turn);
 // Lies along x: the bottom at the left, the neck at the right.
 const glass=lathe([[0,-.60],[.10,-.605],[.165,-.60],[.190,-.575],[.198,-.53],[.200,-.30],[.200,.10],[.194,.19],[.172,.27],[.130,.335],[.092,.38],[.076,.43],[.073,.55],[.090,.558],[.094,.585],[.090,.612],[.074,.618]]),
  look={color:0xbfe6d8,roughness:.06,metalness:0,transparent:true,depthWrite:false,envMapIntensity:1.6},
  // Glass shows at its edges: seen side-on it is thick and green, seen from the front almost clear.
  rim=(m,k)=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.9);outgoingLight=mix(outgoingLight,vec3(.62,.93,.82),edge*.42);diffuseColor.a=mix(diffuseColor.a,.94,edge*${k});\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'glass'+k;return m},
  back=new T.Mesh(glass,sunk(rim(new T.MeshStandardMaterial({...look,opacity:.16,side:T.BackSide}),'.6'))),front=new T.Mesh(glass,sunk(rim(new T.MeshStandardMaterial({...look,opacity:.14}),'.95')));back.renderOrder=5;front.renderOrder=8;
 const page=canvas(sharp?512:256,(g,s)=>{g.fillStyle='#f1e3c1';g.fillRect(0,0,s,s);for(let i=0;i<700;i++){g.fillStyle=i%2?'rgba(150,112,60,.07)':'rgba(255,250,232,.12)';g.beginPath();g.arc(Math.random()*s,Math.random()*s,s*(.004+.02*Math.random()),0,7);g.fill()}g.strokeStyle='rgba(56,44,30,.72)';g.lineWidth=s/150;g.lineCap='round';for(let y=0;y<11;y++){let x=s*.10;g.beginPath();g.moveTo(x,s*(.09+y*.08));while(x<s*(y%4===3?.55:.88)){x+=s*.018;g.lineTo(x,s*(.09+y*.08)+Math.sin(x*.9+y*3)*s*.008)}g.stroke()}});
 // One sheet, rolled twice round itself.
 const roll=(()=>{const N=sharp?72:44,p=[],u=[],i=[],R=.052,D=.058,L=.72;for(let k=0;k<=N;k++){const f=k/N,a=f*Math.PI*4.4,r=R+D*f;for(const e of [0,1]){p.push((e-.5)*L-.13,Math.sin(a)*r,Math.cos(a)*r);u.push(e,f*2)}if(k<N){const q=k*2;i.push(q,q+1,q+2,q+1,q+3,q+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i);g.computeVertexNormals();return g})();
 const map=texture(page,{repeat:[1,1]}),paper=new T.Mesh(roll,sunk(new T.MeshStandardMaterial({map,color:0xe2c795,roughness:.9,side:T.DoubleSide}))),
  string=new T.Mesh(new T.TorusGeometry(.113,.009,8,30).rotateY(Math.PI/2).translate(-.13,0,0),sunk(new T.MeshStandardMaterial({color:0xb4332a,roughness:.7}))),
  cork=new T.Mesh(new T.CylinderGeometry(.072,.064,.17,20).applyMatrix4(turn).translate(.60,0,0),sunk(new T.MeshStandardMaterial({color:0xc08f56,roughness:.9})));
 for(const m of [paper,string,cork]){m.castShadow=true;m.renderOrder=6}body.scale.setScalar(1.75);body.add(back,paper,string,cork,front);body.traverse(m=>{m.frustumCulled=false});
 // Two rings on the water where the bottle falls in.
 const rings=[0,1].map(()=>{const m=new T.Mesh(new T.RingGeometry(.86,1,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xf2fbff,transparent:true,opacity:0,depthWrite:false}));m.renderOrder=9;m.visible=false;root.add(m);return m});
 let mode='away',t=0,x=0,y=0,hit=-1,home=0;
 const ride=(x,time)=>.028+.010*Math.sin(x*2.1-time*1.5)+.012*Math.sin(time*1.15);
 return {root,get mode(){return mode},get x(){return x},
  // drop: falls in and stays. hold: is there already. back: comes from upstream. leave: drifts away downstream.
  set(next,at=home,still=false){mode=next;t=0;home=at;hit=-1;root.visible=next!=='away';for(const r of rings)r.visible=false;if(next==='drop'){x=at;y=2.3}if(next==='hold')x=at;if(next==='back')x=at-6.4;if(still){if(next==='drop')mode='hold';if(next==='back'){mode='hold';x=at}if(next==='leave'){mode='away';root.visible=false}}},
  step(dt,time,still){
   if(!root.visible)return false;t+=dt;let tilt=0,sink=0;
   if(mode==='drop'){const fall=.42;if(t<fall){y=2.3*(1-(t/fall)**2);tilt=1.1*(1-t/fall)}else{if(hit<0)hit=time;const k=t-fall;y=0;sink=-.34*Math.exp(-k*2.1)*Math.cos(k*6.2);tilt=.75*Math.exp(-k*1.7)*Math.cos(k*5);if(k>3.5)mode='hold'}}else y=0;
   if(mode==='back')x=home-6.4*(1-ease(t/5.5)),t>5.5&&(mode='hold');
   if(mode==='leave'){x+=dt*Math.min(1.05,.12+t*.16);if(x>9.6){mode='away';root.visible=false}}
   body.position.set(x,(y||ride(x,time)+.02)+sink,lane(x));body.rotation.set(.10*Math.sin(time*.8),.22*Math.sin(time*.37+x*.5)+.16,.12+.05*Math.sin(time*1.15+.6)-tilt,'YXZ');
   rings.forEach((r,i)=>{const k=hit<0?0:time-hit-i*.35;r.visible=k>0&&k<2.4&&!still;if(r.visible){r.position.set(home,.045,lane(home));r.scale.setScalar(.2+k*.85);r.material.opacity=.55*(1-k/2.4)}});
   return true},
  hide(){root.visible=false}}
}
