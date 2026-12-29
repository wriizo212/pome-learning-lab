import * as T from './three.module.min.js';
import {finish,clearPanel} from './asset.mjs?v=lab114';
import {canvas,texture,concrete,rippleNormal,contactShadow} from './life.mjs?v=lab102';
import {pieces,path,puffs,flame,mound,SHAPE,hash,mod} from './mill-parts.mjs?v=lab102';
import {STREAMS,PLACE,ROUND,HALF,cage,hoist,doors,pressure,lorry,flows} from './mill-model.mjs?v=lab99';
/*
 The inside of the mill. The machines were modelled in Blender (tools/mill/millset.py) and stand still;
 here they get their turning parts and everything that passes through them: bunches, fruit, mash, oil,
 fibre, nuts, fire, steam and the three streams of POME. The machines follow one clock. Lorry, cages,
 doors and steam follow a second one, the yard: it normally keeps pace, but can wait or be set.
*/
const {sin,cos,PI,floor,min,max}=Math,step01=T.MathUtils.smoothstep;
const GLSL=`float mh(vec2 p){p=fract(p*vec2(.1031,.11369));p+=dot(p,p.yx+19.19);return fract(p.x*p.y);}
float mn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x),f.y);}
float mf(vec2 p){return mn(p)*.55+mn(p*2.03+3.1)*.29+mn(p*4.1+9.)*.16;}`;
// A standard material whose colour is worked out in the shader, from the place inside its own shape.
function mixed(options,uniforms,body,extra=''){
 const m=new T.MeshStandardMaterial(options),key='mill'+body.length+extra.length+body.slice(0,40);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);s.vertexShader='varying vec3 vIn;varying vec3 vInN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvIn=position;vInN=normal;');
  s.fragmentShader='varying vec3 vIn;varying vec3 vInN;\n'+Object.entries(uniforms).map(([k,u])=>`uniform ${u.value?.isColor||u.value?.isVector3?'vec3':'float'} ${k};`).join('')+GLSL+'\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{'+body+'}')};
 m.customProgramCacheKey=()=>key;return m
}
// The sheets of the hall have stood in steam and rain for years: rust starts at the laps, the fixings and
// the foot, and runs down. Worked out from the place on the wall, so no two bays look alike.
function rusty(m){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=s=>{before(s);s.vertexShader='varying vec3 vIn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvIn=position;');
  s.fragmentShader='varying vec3 vIn;'+GLSL+'\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
  if(vIn.z<-4.3&&vIn.y>1.02){float lap=min(fract((5.46-vIn.y)/.72)*step(4.72,vIn.y)+step(vIn.y,4.72),1.),down=vIn.y>4.72?lap*.72:max(0.,3.79-vIn.y);
   float run=mn(vec2(vIn.x*5.7,vIn.y*.32)),spot=mf(vec2(vIn.x*.9+3.,vIn.y*1.25)),fine=mn(vec2(vIn.x*31.,vIn.y*9.));
   float r=smoothstep(.56,.80,run)*exp(-down*1.15)+smoothstep(.60,.74,spot+.10*fine)+.85*smoothstep(.55,.0,vIn.y-1.04)*smoothstep(.34,.62,mn(vec2(vIn.x*2.6,vIn.y*2.2)));r=clamp(r,0.,1.)*(.55+.45*fine);
   vec3 iron=mix(vec3(.17,.062,.022),vec3(.40,.17,.060),fine);diffuseColor.rgb=mix(diffuseColor.rgb,iron,r*.82);roughnessFactor=mix(roughnessFactor,.95,r);metalnessFactor*=1.-r;}`)};
 m.customProgramCacheKey=()=>key+'-rust';return m
}
export async function millWorks({step,scene,model,nature:N,hi,renderer}){
 const root=new T.Group();root.name='mill';scene.add(root);
 const of={C:finish(model.maps.c,{repeat:37}),D:finish(model.maps.d,{repeat:31}),E:finish(model.maps.e,{repeat:31}),glass:clearPanel(),wall:rusty(finish(model.maps.c,{fine:false}))};
 const part=(name,to=root,cast=true)=>{const m=new T.Mesh(model.shapes[name],name==='hall-C'?of.wall:of[name.split('-')[1]]);m.name=name;m.castShadow=cast&&!name.endsWith('glass');m.receiveShadow=true;to.add(m);return m};
 const group=(x=0,y=0,z=0,to=root)=>{const g=new T.Group();g.position.set(x,y,z);to.add(g);return g};
 for(const n of ['hall-C','hall-D','s1-C','s1-D','s2-C','s2-D','s3-C','s3-D','s4-C','s4-D','s5-C','s5-E','s6-C','s6-E','s6-glass','s7-C','s7-E','s8-C','s8-E','s8-glass','drain-E']){part(n);await step('part')}
 const time={value:0},yard={value:0},now=()=>yard.value,run=[],std=(color,rough=.8,metal=0,o={})=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,...o}),flat=std(0xffffff,.62,0,{vertexColors:true}),dry=std(0xffffff,.92,0,{vertexColors:true,side:T.DoubleSide});
 const say=[],P=new T.Vector3(),Q=new T.Vector3();
 const steam=puffs(scene,hi?190:110);
 /* ---------- floor: a slab with a covered channel for the three drains ---------- */
 const TS=hi?1024:512,slabTex=texture(concrete(TS,{base:'#a9a598',streaks:false,joints:2}),{repeat:[1,1],aniso:8});
 const slab=std(0xffffff,.82,0,{map:slabTex}),lay=(x0,x1,z0,z1,y=0)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){p.setXYZ(i,p.getX(i)+(x0+x1)/2,y,p.getZ(i)+(z0+z1)/2);u.setXY(i,p.getX(i)/3.2,p.getZ(i)/3.2)}return g};
 const put=(g,m,name)=>{const o=new T.Mesh(g,m);o.receiveShadow=true;o.name=name||'floor';root.add(o);return o};
 const A=-20.2,B=19.6,C0=1.50,C1=2.02;
 put(lay(A,B,-4.75,C0),slab);put(lay(A,B,C1,5.6),slab);put(lay(A,-14.2,C0,C1),slab);put(lay(B,33,-2.9,3.6),slab);
 const wetDark=std(0x4b4740,.55);{const c=group(),add=(w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),wetDark);m.position.set(x,y,z);m.receiveShadow=true;c.add(m)};const L=B+14.2,X=(B-14.2)/2;add(L,.02,C1-C0,X,-.21,(C0+C1)/2);add(L,.22,.02,X,-.11,C0);add(L,.22,.02,X,-.11,C1)}
 // Bars over the channel, set wide enough to see the coloured pipes.
 {const bars=pieces(root,new T.BoxGeometry(.022,.028,C1-C0+.02),std(0x8d9794,.45,.55),floor((B+14.2)/.17));for(let i=0;i<bars.count;i++)bars.set(i,-14.12+i*.17,-.012,(C0+C1)/2);bars.rest()}
 // Painted lines: the visitors' lane and the area kept clear in front of the steriliser door.
 const line=std(0xe6bd3c,.7);for(const [x0,x1,z] of [[A+.6,B-.4,2.34],[A+.6,B-.4,4.72]])put(lay(x0,x1,z-.045,z+.045,.004),line,'line');
 {const g=[];for(let i=0;i<9;i++)g.push([-19.7+i*.32]);const m=pieces(root,lay(-.05,.05,-.62,.62,0).rotateY(.6),line,9);g.forEach(([x],i)=>m.set(i,x,.0045,1.15));m.rest()}
 await step('floor');
 {const c=texture(canvas(256,(g,s)=>{g.fillStyle='#f4f1e4';g.fillRect(0,0,s,s);g.translate(s/2,s/2);g.strokeStyle='#22302e';g.lineWidth=5;for(let i=0;i<=8;i++){const a=2.36+i*.589;g.beginPath();g.moveTo(Math.cos(a)*96,Math.sin(a)*96);g.lineTo(Math.cos(a)*(i%2?110:84),Math.sin(a)*(i%2?110:84));g.stroke()}g.strokeStyle='#c8452c';g.lineWidth=12;g.beginPath();g.arc(0,0,112,2.36+6.6*.589,2.36+8*.589);g.stroke();g.fillStyle='#22302e';g.font='bold 34px Arial';g.textAlign='center';g.fillText('bar',0,62)})),face=new T.Mesh(new T.CircleGeometry(.096,30),std(0xffffff,.4,0,{map:c})),pin=new T.Mesh(new T.PlaneGeometry(.010,.074).translate(0,.030,0),std(0xc8291f,.5));
  face.position.set(-15.75,2.006,.168);face.rotation.x=-.197;pin.position.set(0,0,.004);face.add(pin);root.add(face);run.push(t=>{pin.rotation.z=2.36-4.0*pressure(now())-.02*sin(t*9)*pressure(now())})}
 /* ---------- moving steel ---------- */
 const lorryG=group(-24.2,1.5,0),bedG=new T.Group();lorryG.rotation.y=PI;const tip=part('tip-D',lorryG,false);bedG.position.set(-1.36,.64,0);lorryG.add(bedG);part('bed-D',bedG,false).position.x=.835;
 const lorryShade=contactShadow(scene,-24.2,1.51,0,3.7,2.0,.5);
 const gate=part('gate-D',group(-20.62,1.08,0),false);
 const front=group(-17.03,PLACE.cook*0+.8,-.97),far=group(-11.38,.8,-.97);part('door-D',front,false);{const d=part('door-D',far,false);d.rotation.y=PI;d.scale.z=-1}
 const cages=[0,1].map(()=>{const g=group(),s=part('cage-D',g,false);s.position.y=0;return g}),carried=cages.map(()=>new T.Matrix4());
 const trolley=part('trol-D',group(0,5.02,0),false).parent,hook=part('hook-D',group(),false).parent;
 const chains=pieces(root,new T.CylinderGeometry(.012,.012,1,6),std(0x4a4f50,.5,.6),2);
 const drumG=group(-7.55,2.75,0);part('drum-D',drumG,false);
 const auger=part('auger-D',group(-8.8,1.08,0),false),arms=part('arms-D',group(-2.7,2.12,0),false);
 const screwA=part('screw-D',group(-2.67,1.12,.17),false),screwB=part('screw-D',group(-2.67,1.12,-.17),false);screwB.parent.scale.z=-1;
 const sieve=part('sieve-E',group(.10,1.5,0),false).parent,skim=part('skim-E',group(2.35,3.0,0),false),turb=part('turb-E',group(14.85,1.02,1.0),false),crack=part('crack-E',group(8.55,1.22,-.15),false);
 await step('movers');
 /* ---------- bunches ---------- */
 const ripe=N?N.shape('ripe'):SHAPE.bunch(),ripeMat=N?N.palmMaterial(0)[2]:std(0xffffff,.6,0,{vertexColors:true}),CAGE=26,LOAD=34,HEAP=22,FALL=12,POUR=12,TUMBLE=9,own=ripeMat.clone();if(N)own.onBeforeCompile=ripeMat.onBeforeCompile;
 const many=pieces(root,ripe,own,CAGE*2+LOAD+HEAP+FALL+POUR+TUMBLE,{colour:true}),fresh=new T.Color(1.12,1.0,.94),cooked=new T.Color(.62,.50,.46),tone=new T.Color();for(let i=0;i<many.count;i++)many.tint(i,fresh);
 // Places inside a cage, in layers; the same bunches leave again when it tips.
 const seat=Array.from({length:CAGE},(_,i)=>{const l=floor(i/9),k=i%9;return [(k%3-1)*.36+.05*(hash(i)-.5)+(l%2?.06:0),.42+l*.235+.05*hash(i+9),(floor(k/3)-1)*.255+.04*(hash(i+3)-.5),hash(i)*6,hash(i+5)*6]});
 const bedSeat=Array.from({length:LOAD},(_,i)=>{const l=floor(i/15),k=i%15;return [.16+(k%5)*.36+(l%2)*.12+.06*hash(i),.17+l*.21+.05*hash(i+2),(floor(k/5)-1)*.33+.06*(hash(i+4)-.5),hash(i)*6]});
 const heapSeat=Array.from({length:HEAP},(_,i)=>{const f=(i%11)/10,l=floor(i/11);return [-22.35+f*1.5,1.50-.255*f+l*.17+.05*hash(i),(hash(i+8)-.5)*(1.75-.75*f),hash(i)*6]});
 const toCage=path([[-20.75,1.32,0],[-20.45,1.20,0],[-20.1,.8,0]]),toDrum=path([[-10.15,3.62,0],[-9.6,2.98,0],[-8.8,2.5,0],[-8.45,2.12,0]]);
 const m4=new T.Matrix4(),seatM=new T.Matrix4(),E=new T.Euler(),QQ=new T.Quaternion(),S=new T.Vector3(1,1,1);
 const place=(x,y,z,a,b)=>seatM.compose(P.set(x,y,z),QQ.setFromEuler(E.set(a,b,a*.7)),S.setScalar(1));
 const empties=pieces(root,SHAPE.empty(),std(0xffffff,.93,0,{vertexColors:true}),TUMBLE+10+16),shed=path([[-6.4,2.2,.1],[-5.75,1.95,.1],[-5.45,1.86,.25],[-5.45,1.60,2.4],[-5.45,1.1,2.85]]);
 for(let i=0;i<16;i++)empties.set(TUMBLE+10+i,-5.95+(i%4)*.33+.06*hash(i),.30+floor(i/8)*.24+.06*hash(i+3),2.78+(floor(i/4)%2)*.42+.1*hash(i+1),hash(i)*6,hash(i+2)*6);
 function bunches(t,far){
  let n=0;const w=now(),L=lorry(w);
  for(let c=0;c<2;c++){const s=cage(w,c),g=cages[c];g.position.set(s.x,s.y,0);g.rotation.z=0;
   // It turns about the pins it hangs from.
   g.matrixAutoUpdate=false;g.matrix.makeTranslation(s.x,s.y+.8,0).multiply(m4.makeRotationZ(s.tilt)).multiply(seatM.makeTranslation(0,-.8,0));g.matrixWorldNeedsUpdate=true;carried[c].copy(g.matrix);
   tone.copy(fresh).lerp(cooked,s.heat);const show=s.full*CAGE;
   for(let i=0;i<CAGE;i++,n++){const k=s.p>30?CAGE-1-i:i;if(k<show){const q=seat[i],drop=s.on==='load'?max(0,1-(show-i))*.35:0;many.put(n,m4.multiplyMatrices(carried[c],place(q[0],q[1]+drop,q[2],q[3],q[4])))}else many.hide(n);if(s.on!=='wait'||s.p>47)many.tint(n,tone)}}
  bedG.updateWorldMatrix(true,false);
  for(let i=0;i<LOAD;i++,n++){const q=bedSeat[i],out=min(1,max(0,(1-L.load)*LOAD*1.25-(LOAD-1-i)*1.0)/6);if(!L.here||out>=1){many.hide(n);continue}
   // Those nearest the tail leave first, sliding along the bed into the hopper.
   place(q[0]-out*(q[0]+1.0),q[1]-.1*out,q[2]*(1-.3*out),q[3]+out*4,q[3]);many.put(n,m4.multiplyMatrices(bedG.matrixWorld,seatM));}
  for(let i=0;i<HEAP;i++,n++){const q=heapSeat[i];many.set(n,q[0],q[1],q[2],q[3],q[3]*2,0)}
  const open=[0,1].some(i=>{const p=cage(w,i).p;return p>.3&&p<4.4});gate.position.y+=((open?.42:0)-gate.position.y)*.12;
  for(let i=0;i<FALL;i++,n++){const f=mod(t*1.15+i/FALL,1);if(open||f>.9&&0){toCage.at(f,P);many.set(n,P.x,P.y,(hash(i+floor(t*1.15+i/FALL)*7)-.5)*.62,f*5+i,i,0)}else many.hide(n)}
  const pouring=[0,1].some(i=>{const p=cage(w,i).p;return p>34.5&&p<37.2});
  for(let i=0;i<POUR;i++,n++){const f=mod(t*.75+i/POUR,1);if(pouring){toDrum.at(f,P);many.set(n,P.x,P.y+.1*sin(i*3),(hash(i)-.5)*.7,f*6+i,i*2,0);many.tint(n,cooked)}else many.hide(n)}
  // In the drum: up with the bars, then down again, a little further along each time.
  for(let i=0;i<TUMBLE;i++,n++){const life=9,f=mod(t/life+i/TUMBLE,1),x=-8.5+f*2.05,c=mod(t*.62+i*.37,1);let y,z;
   if(job.drum>1.32){const b=-turned*1.0+i*.7;z=-sin(b)*.70;y=2.75-cos(b)*.70}
   else if(job.drum<.74){const b=.50+.30*sin(t*1.1+i);z=-sin(b)*.66;y=2.75-cos(b)*.66+.1*(i%3)}
   else if(c<.62){const a=-PI/2-.5-c/.62*2.15;z=cos(a)*.60*-1;y=2.75+sin(a)*.60;const b=-.45+c/.62*2.3;z=-sin(b)*.62;y=2.75-cos(b)*.62}else{const k=(c-.62)/.38,b=1.85;z=-sin(b)*.62*(1-k)+.28*k;y=2.75-cos(b)*.62+.12*k-.91*k*k+.0}
   if(f<.52){many.set(n,x,y,z,t*2+i,i,0);many.tint(n,cooked);empties.hide(i)}else{many.hide(n);empties.set(i,x,y,z,t*2+i,i,0)}}
  for(let i=0;i<10;i++){const f=mod(t/7+i/10,1);shed.at(f,P);empties.set(TUMBLE+i,P.x+.12*(hash(i)-.5),P.y,P.z,i*2+f*(f<.25||f>.92?7:0),i,0)}
  many.done(true);empties.done()
 }
 // What a shift can change. drum: its speed, 1 is right. juice: how much the screws squeeze out, 1 is normal.
 const job={drum:1,juice:1,heat:1};
 run.push(bunches);await step('bunches');
 /* ---------- loose fruit: through the bars, along the trough, up the lift ---------- */
 const DROP=54,TROUGH=130,CHUTE=16,MASH=26,fruit=pieces(root,SHAPE.fruit(),std(0xffffff,.42,0,{vertexColors:true}),DROP+TROUGH+CHUTE+MASH);
 const up=path([[-4.28,4.5,0],[-2.95,4.2,0],[-2.72,3.75,0]]);
 const bucketGeo=(()=>{const g=new T.BufferGeometry(),p=[],i=[],q=(a,b,c,d)=>{const o=p.length/3;p.push(...a,...b,...c,...d);i.push(o,o+1,o+2,o,o+2,o+3)},w=.25;q([-w,.09,.10],[-w,-.09,.03],[w,-.09,.03],[w,.09,.10]);q([-w,-.09,.03],[-w,-.09,-.08],[w,-.09,-.08],[w,-.09,.03]);q([-w,.09,.10],[-w,.09,-.09],[-w,-.09,-.08],[-w,-.09,.03]);q([w,.09,.10],[w,-.09,.03],[w,-.09,-.08],[w,.09,-.09]);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();return g})();
 const BUCKETS=10,buckets=pieces(root,bucketGeo,std(0x6f7a77,.45,.5,{side:T.DoubleSide}),BUCKETS),heaps=pieces(root,(()=>{const one=SHAPE.fruit(.036),P0=one.attributes.position,pos=[],nor=[],col=[],idx=[];for(let k=0;k<14;k++){const o=pos.length/3,x=(k%7-3)*.066,z=(floor(k/7)-.5)*.07+.0,y=.06+.03*hash(k),c=cos(k),s=sin(k);for(let i=0;i<P0.count;i++){const X=P0.getX(i),Y=P0.getY(i);pos.push(x+X*c-Y*s,y+X*s+Y*c,z+P0.getZ(i));nor.push(one.attributes.normal.getX(i)*c-one.attributes.normal.getY(i)*s,one.attributes.normal.getX(i)*s+one.attributes.normal.getY(i)*c,one.attributes.normal.getZ(i));col.push(one.attributes.color.getX(i),one.attributes.color.getY(i),one.attributes.color.getZ(i))}for(const j of one.index.array)idx.push(j+o)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g})(),fruit.mesh.material,BUCKETS);
 function fruits(t){
  let n=0;
  for(let i=0;i<DROP;i++,n++){const f=mod(t*1.35+hash(i),1),k=floor(t*1.35+hash(i)),x=-8.55+hash(i*3+k)*2.0,z=(hash(i*7+k*3)-.5)*1.0;if((job.drum<.74||job.drum>1.32)&&i%6){fruit.hide(n);continue}fruit.set(n,x,1.95-.85*f*f,z*(1-.72*f),f*7,i,0)}
  for(let i=0;i<TROUGH;i++,n++){const f=mod(t*.055+hash(i)*.02+i/TROUGH,1),x=-8.85+f*4.0,h=hash(i+40),fill=step01(x,-8.8,-7.4);fruit.set(n,x,.92+.13*h*(.4+fill)+abs(h-.5)*.05+.008*sin(t*9+i),(hash(i+80)-.5)*.36,i+x*5,i*2,0,.45+.55*fill)}
  for(let i=0;i<CHUTE;i++,n++){const f=mod(t*.8+i/CHUTE,1);up.at(f,P);fruit.set(n,P.x,P.y-.05+.05*sin(f*9+i),P.z+(hash(i)-.5)*.28,f*9,i,0)}
  for(let i=0;i<MASH;i++,n++){const a=t*.9*(.7+.3*hash(i))+i*2.4,r=.14+.40*hash(i+4),y=3.36+.06*sin(t*2+i);fruit.set(n,-2.7+cos(a)*r,y,sin(a)*r,i,a,0)}
  for(let i=0;i<BUCKETS;i++){const y=.62+mod(t*.42+i*.40,4.0);buckets.set(i,-4.55,y,.02);heaps.set(i,-4.55,y,.0,0,0,0,y<.8?.01:1)}
  fruit.done();buckets.done();heaps.done()
 }
 const abs=Math.abs;run.push(fruits);await step('fruit');
 /* ---------- digester and press ---------- */
 const mash=mixed({roughness:.62},{uT:time},`float a=atan(vIn.x,vIn.z)-uT*.55;vec2 q=vec2(a*2.6,vIn.y*4.2+sin(a*3.)*.4);float f=mf(q*2.2),g=mf(q*7.);diffuseColor.rgb=mix(vec3(.20,.062,.018),vec3(.60,.235,.045),smoothstep(.25,.75,f));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.47,.17),smoothstep(.62,.80,g)*.75);diffuseColor.rgb*=.72+.5*g;`);
 {const m=new T.Mesh(new T.CylinderGeometry(.575,.575,1.18,48,6),mash);m.position.set(-2.7,2.74,0);m.receiveShadow=true;root.add(m)}
 const LUMP=46,lumps=pieces(root,SHAPE.lump(.052),flat,LUMP),JUICE=54,juiceMat=std(0xc85a0c,.16,.05),juice=pieces(root,new T.SphereGeometry(.013,7,5),juiceMat,JUICE);
 const oilUp=mixed({roughness:.12,metalness:.0},{uT:time},`float f=mf(vIn.xz*6.+vec2(-uT*.5,uT*.1));diffuseColor.rgb=mix(vec3(.55,.150,.012),vec3(.88,.36,.035),f);`);
 const film=(w,d,x,y,z)=>{const g=new T.PlaneGeometry(w,d);g.rotateX(-PI/2);const m=new T.Mesh(g,oilUp);m.position.set(x,y,z);m.receiveShadow=true;root.add(m);return m};film(1.36,.13,-2.0,.685,.68);{const g=new T.PlaneGeometry(1.16,.64);g.rotateX(-PI/2+Math.atan2(.10,.62));const m=new T.Mesh(g,oilUp);m.position.set(-2.02,.772,.31);m.receiveShadow=true;root.add(m)}
 const crudeTop=new T.Mesh(new T.CylinderGeometry(.438,.438,.02,36),oilUp);crudeTop.position.set(.10,.96,0);root.add(crudeTop);
 const pour=(x,y0,y1,z,r,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r*.72,y0-y1,10,1,true),m);o.position.set(x,(y0+y1)/2,z);root.add(o);return o};pour(.10,1.52,.96,.0,.05,juiceMat);
 run.push(t=>{
  for(let i=0;i<LUMP;i++){const f=mod(t*.16+i/LUMP,1),s=i%2?1:-1,a=t*2.2*s+i*2.1,x=-2.60+f*1.22;lumps.set(i,x,1.12+abs(sin(a))*.135+.02,s*.17+cos(a)*.13,a,i,0,1-.45*f)}
  for(let i=0;i<JUICE;i++){const f=mod(t*1.7+hash(i),1),k=floor(t*1.7+hash(i)),x=-2.58+hash(i*5+k)*1.2,z=0;if(i>=JUICE*job.juice){juice.hide(i);continue}juice.set(i,x,.93-.17*f*f,.33+.16*hash(i*3+k),0,0,0,1,2.1,1)}
  lumps.done();juice.done()});
 /* ---------- cake belt: fibre and nuts travel to the air column ---------- */
 const beltTex=texture(canvas(128,(g,s)=>{g.fillStyle='#2d2f2e';g.fillRect(0,0,s,s);for(let i=0;i<900;i++){g.fillStyle=hash(i)>.5?'#3a3b39':'#232524';g.fillRect(hash(i+3)*s,hash(i+7)*s,2,2)}g.fillStyle='#474946';g.fillRect(0,0,6,s)}));
 const strap=(p,q,w)=>{const a=new T.Vector3(...p),b=new T.Vector3(...q),d=b.clone().sub(a),L=d.length(),tex=beltTex.clone();tex.repeat.set(L/.5,1);tex.needsUpdate=true;const g=new T.PlaneGeometry(L,w);g.rotateX(-PI/2);const m=new T.Mesh(g,std(0xffffff,.85,0,{map:tex}));m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize());m.position.y+=.078;m.receiveShadow=true;root.add(m);return v=>{tex.offset.x=-v/.5}};
 const cakeBelt=strap([-1.5,.55,-1.42],[7.05,1.62,-1.42],.44),bunchBelt=strap([-5.45,1.72,0],[-5.45,1.42,2.45],.72);
 const CAKE=88,FLY=46,tufts=pieces(root,SHAPE.tuft(.075,12),dry,CAKE+FLY+44),NUTS=30,nuts=pieces(root,SHAPE.nut(),flat,NUTS+16+70+10);
 const ride=path([[-1.04,.80,-1.30],[-1.0,.72,-1.42],[7.0,1.72,-1.42],[7.3,1.66,-1.42]]),drop=path([[7.35,1.62,-1.36],[7.6,1.24,-1.3],[8.0,1.06,-.62]]),feed=path([[8.55,3.0,-.30],[8.55,2.62,-.15]]);
 for(let i=0;i<70;i++){const a=i*2.4,r=.38*Math.sqrt(i/70);nuts.set(NUTS+16+i,8.55+cos(a)*r*1.15,2.42-.30*(r/.4)**2+.03*hash(i),-.15+sin(a)*r*.92,i,i*2,0,1.25)}
 run.push(t=>{
  cakeBelt(t*.42);bunchBelt(t*.36);
  for(let i=0;i<CAKE;i++){const f=mod(t*.42/ride.length+i/CAKE,1);ride.at(f,P);tufts.set(i,P.x,P.y+.03+.03*hash(i),P.z+(hash(i+9)-.5)*.30,i,i*2.1,0,1.0+.5*hash(i+2))}
  // The rising air takes the fibre; the heavier nuts fall.
  for(let i=0;i<FLY;i++){const f=mod(t*.62+hash(i),1);tufts.set(CAKE+i,7.35+.16*sin(f*9+i),1.55+f*2.85,-1.40+.14*cos(f*8+i*2),t*4+i,i,t*3,.75)}
  for(let i=0;i<NUTS;i++){const f=mod(t*.30+i/NUTS,1);if(f<.5){ride.at(f*2,P);nuts.set(i,P.x,P.y+.07,P.z+(hash(i)-.5)*.3,i,i,0,1.15)}else{drop.at((f-.5)*2,P);nuts.set(i,P.x,P.y+.03,P.z+(hash(i)-.5)*.16,f*20,i,0,1.15)}}
  for(let i=0;i<16;i++){const f=mod(t*1.1+i/16,1);feed.at(f*f,P);nuts.set(NUTS+i,P.x+(hash(i)-.5)*.14,P.y,P.z,f*9,i,0,1.15)}
  for(let i=0;i<10;i++){const f=mod(t*1.3+i/10,1);nuts.set(NUTS+86+i,8.45+(hash(i)-.5)*.3,1.72-.3*f*f,-.15+(hash(i+3)-.5)*.2,f*9,i,0,1.1)}
  for(let i=0;i<44;i++){const k=i%2,f=mod(t*.5+hash(i),1);tufts.set(CAKE+FLY+i,12.06+f*.55,3.92-f*.5-.1*f*f,-1.42+(hash(i+1)-.5)*.4,t*3+i,i,0,k?.7:.01)}
  tufts.done();nuts.done()});
 await step('press');
 /* ---------- settling tank: oil floats, sludge sinks ---------- */
 const layers={uT:time,uOil:{value:.62},uMud:{value:.55},uMix:{value:0}};
 // vIn.y runs from the tip of the cone to the oil surface. Drops of oil climb through the water; grains of mud go down.
 const settle=mixed({roughness:.2},layers,`float y=vIn.y,a=atan(vIn.x,vIn.z);vec2 p=vec2(a*3.4,y*3.);float w=.035*sin(a*5.+uT*.7)+.05*(mf(p*1.6+uT*.12)-.5);float top=2.15-uOil+w,mud=uMud+.35+w*1.4;
  vec3 oil=mix(vec3(.80,.255,.012),vec3(.93,.40,.035),mf(p*.8+uT*.05)),mid=mix(vec3(.30,.140,.045),vec3(.47,.245,.085),mf(p*1.9+vec2(0.,-uT*.10))),low=mix(vec3(.085,.045,.022),vec3(.19,.105,.05),mf(p*3.+vec2(0.,uT*.05)));
  float up=0.;for(int k=0;k<3;k++){float s=3.6+float(k)*2.4;vec2 q=vec2(a*s,y*s*.62-uT*(.55+.22*float(k)));vec2 c=floor(q);float h=mh(c+float(k)*17.);vec2 d=fract(q)-.5-vec2((h-.5)*.6,(mh(c+5.)-.5)*.5);up=max(up,smoothstep(.17*h+.05,.09*h,length(d))*step(.42,h));}
  float dn=0.;{vec2 q=vec2(a*13.,y*9.+uT*.7);vec2 c=floor(q);float h=mh(c);dn=smoothstep(.22,.1,length(fract(q)-.5))*step(.68,h);}
  mid=mix(mid,oil*1.05,up*.92);mid=mix(mid,low,dn*.8);oil=mix(oil,mid,uMix*.7);
  vec3 c=mix(mid,oil,smoothstep(top-.05,top+.05,y));c=mix(low,c,smoothstep(mud-.10,mud+.10,y));c+=vec3(.25,.15,.03)*exp(-pow((y-top)*26.,2.));diffuseColor.rgb=c;`);
 {const m=new T.Mesh(new T.LatheGeometry([[.12,0],[1.075,.48],[1.083,.50],[1.083,2.62],[0,2.62]].map(p=>new T.Vector2(...p)),64),settle);m.position.set(2.35,.50,0);m.receiveShadow=true;root.add(m)}
 const goldFlow=pour(3.9,3.0,2.62,-.5,.001,juiceMat);goldFlow.visible=false;
 /* ---------- cracker, spinning cones and the two bins ---------- */
 const BIT=26,SPIN=34,TOP=72,kern=pieces(root,SHAPE.kernel(),flat,BIT+SPIN+TOP+9),shells=pieces(root,SHAPE.shell(),std(0xffffff,.7,0,{vertexColors:true,side:T.DoubleSide}),BIT+SPIN+TOP+9);
 for(const [set,x,c] of [[kern,9.45,0x6d5136],[shells,10.75,0x241812]]){const m=new T.Mesh(mound(1.03,.89,.20,{bump:.03}),std(c,.95));m.position.set(x,.50,.68);m.receiveShadow=true;root.add(m);for(let i=0;i<TOP;i++){const a=i*2.4,r=Math.sqrt(i/TOP),X=cos(a)*r*.47,Z=sin(a)*r*.40;set.set(BIT+SPIN+i,x+X,.50+.20*(1-.6*min(1,(X/.515)**2*.55+(Z/.445)**2*.55))+.012,.68+Z,i,i*2,0,1.35)}}
 const swirl=new T.Mesh(new T.CylinderGeometry(.225,.07,.88,32,1,true),new T.MeshStandardMaterial({color:0x86bfd0,roughness:.08,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide}));swirl.position.set(9.75,2.2,-.55);swirl.renderOrder=2;root.add(swirl);
 run.push(t=>{
  for(let i=0;i<BIT;i++){const a=t*(6+3*hash(i))+i*2.4,r=.16+.19*hash(i+6);for(const [s,o] of [[kern,0],[shells,1.3]])s.set(i,8.24+hash(i+o)*.5,1.22+sin(a+o)*r,-.15+cos(a+o)*r,a*2,i,0,1.2)}
  // Heavy shell runs down the wall of the cone, light kernel climbs in the middle.
  for(let i=0;i<SPIN;i++){const f=mod(t*.36+hash(i),1),a=t*7+i*2.4;const y=2.62-f*.84,r=.055+(y-1.76)/.88*.155;shells.set(BIT+i,9.75+cos(a)*r,y,-.55+sin(a)*r,a,0,0,.8);const y2=1.80+f*.80,b=t*10+i*2.4;kern.set(BIT+i,9.75+cos(b)*.045,y2,-.55+sin(b)*.045,b,0,0,.95)}
  for(let i=0;i<9;i++){const f=mod(t*.9+i/9,1),y=1.40-.35*f-.38*f*f,z=-.45+.95*f;kern.set(BIT+SPIN+TOP+i,9.72-.17*f+(hash(i)-.5)*.1,y,z,f*9,i,0,1.3);shells.set(BIT+SPIN+TOP+i,10.48+.17*f+(hash(i)-.5)*.1,y,z,f*9,i,0,1.3)}
  kern.done();shells.done()});
 await step('nuts');
 /* ---------- boiler: fire at the bottom, water tubes above it ---------- */
 const fire=flame(),glow=flame();glow.u.heat.value=.72;
 for(const x of [13.07,14.13]){const m=new T.Mesh(new T.PlaneGeometry(.68,.78),fire.material);m.position.set(x,1.03,-.98);root.add(m)}
 {const m=new T.Mesh(new T.PlaneGeometry(1.78,1.75),glow.material);m.position.set(13.6,2.86,-1.45);root.add(m)}
 // Coals in front of the flames.
 {const c=pieces(root,new T.IcosahedronGeometry(.05,0),new T.MeshStandardMaterial({color:0x2a1009,emissive:0xff5a12,emissiveIntensity:1.5,roughness:1}),26);for(let i=0;i<26;i++)c.set(i,(i%2?14.13:13.07)+(hash(i)-.5)*.6,.68+.04*hash(i+2),-.86+.20*hash(i+4),i,i,i,.6+.8*hash(i+6));c.rest()}
 /* ---------- POME tank: three streams meet ---------- */
 const mixU={uT:time,uCond:{value:1},uSl:{value:1},uWa:{value:1},c1:{value:new T.Color(STREAMS.cond.color)},c2:{value:new T.Color(0x7a4526)},c3:{value:new T.Color(STREAMS.wash.color)}},ripple=rippleNormal(256);ripple.repeat.set(3,2.4);
 // Each stream keeps its own colour near its pipe and loses it as it mixes to brown.
 const pome=mixed({roughness:.10,normalMap:ripple,normalScale:new T.Vector2(.5,.5)},mixU,`vec2 p=vIn.xz;p+=.22*vec2(mf(p*1.7+uT*.16)-.5,mf(p*1.7+7.-uT*.14)-.5)*2.;float far=(p.x+1.82)/3.64,go=smoothstep(.62,.02,far);vec3 base=mix(vec3(.165,.085,.036),vec3(.29,.155,.066),mf(p*1.3+uT*.07));
  float w=.34+.42*far;float a=exp(-pow((p.y+.75)/w,2.)*1.6)*go*uCond,b=exp(-pow(p.y/w,2.)*1.6)*go,c=exp(-pow((p.y-.75)/w,2.)*1.6)*go;vec3 q=mix(base,c1,a*.92);q=mix(q,c2,b*.92*uSl);q=mix(q,c3,c*.88*uWa);float scum=smoothstep(.60,.72,mf(p*3.1+vec2(uT*.05,0.)));q=mix(q,vec3(.56,.41,.22),scum*.34);diffuseColor.rgb=vInN.y>.5?q:mix(q*.52,vec3(.075,.038,.017),clamp(-vIn.y*1.6+.1,0.,1.));`);
 const water=new T.Mesh(new T.BoxGeometry(3.64,.92,2.86,1,1,1),pome);water.position.set(22.2,.52,.01);water.receiveShadow=true;root.add(water);
 const jets=[[-.75,STREAMS.cond.color],[0,0x7a4526],[.75,STREAMS.wash.color]].map(([z,c],i)=>{const m=std(c,.12),g=new T.TubeGeometry(new T.CatmullRomCurve3([[20.62,1.60,z],[20.80,1.52,z],[20.93,1.28,z],[20.98,.96,z],[21.0,.10,z]].map(p=>new T.Vector3(...p))),20,.052,9);const o=new T.Mesh(g,m);root.add(o);return o});
 const splash=pieces(root,new T.SphereGeometry(.014,6,4),std(0xffffff,.15,0,{transparent:true,opacity:.85}),30,{colour:true});for(let i=0;i<30;i++)splash.tint(i,new T.Color([STREAMS.cond.color,0x8a5230,STREAMS.wash.color][i%3]));
 // How full the tank is, and which streams have arrived. Following one bunch changes both.
 const tank={level:1,feeds:[1,1,1]};
 // The fall of condensate out of the steriliser follows its steam.
 run.push((t,f)=>{jets[0].scale.set(1,1,1);const k=.35+.65*f.cond;jets[0].scale.z=1;jets[0].material.opacity=1;const [a0,a1,a2]=tank.feeds,top=.06+.92*tank.level;jets[0].visible=f.cond>.05&&a0>.02;jets[1].visible=a1>.02;jets[2].visible=a2>.02;mixU.uCond.value=k*a0;mixU.uSl.value=a1;mixU.uWa.value=a2;water.scale.y=Math.max(.02,tank.level);water.position.y=.06+.46*tank.level;
  ripple.offset.set(-t*.05,t*.02);for(let i=0;i<30;i++){const q=mod(t*1.7+hash(i),1),a=i*2.4;if(tank.feeds[i%3]<.02){splash.hide(i);continue}splash.set(i,20.99+cos(a)*.2*q,top+.005+.30*q*(1-q)*2-.02,[-.75,0,.75][i%3]+sin(a)*.2*q)}splash.done()});
 /* ---------- steam and smoke ---------- */
 steam.add({at:[-12.4,7.5,-2.2],n:14,life:4.2,rise:1.25,wind:[.55,0,.1],from:.3,to:2.5,wide:.12,alpha:.5,far:75,on:()=>{const u=mod(now(),HALF);return u<2.4?1:.16+.2*pressure(now())}});
 steam.add({at:[-17.4,1.5,.1],n:9,life:1.9,rise:.75,wind:[-.32,0,.12],from:.35,to:1.5,wide:.34,alpha:.55,far:30,on:()=>{const u=mod(now(),HALF);return u>3&&u<6.5?1-abs(u-4.4)/2.2:0}});
 steam.add({at:[-11.1,1.5,.1],n:12,life:2.0,rise:.85,wind:[.42,0,.12],from:.35,to:1.7,wide:.34,alpha:.62,far:30,on:()=>{const u=mod(now(),HALF);return u>1.9&&u<7?1-abs(u-3.6)/3.4:0}});
 steam.add({at:[-14.3,1.0,.42],n:18,life:2.6,rise:.10,wind:[.05,0,.02],from:.5,to:1.05,wide:.74,alpha:.75,far:30,on:()=>pressure(now())});
 steam.add({at:()=>{const h=[0,1].map(i=>cage(now(),i)).find(c=>c.p>27.6&&c.p<37);return h?[h.x,h.y+1.0,0]:[0,-9,0]},n:7,life:1.8,rise:.55,wind:[.1,0,0],from:.35,to:1.0,wide:.3,alpha:.30,far:26});
 steam.add({at:[-2.7,3.75,.25],n:5,life:2.2,rise:.35,wind:[.06,0,.05],from:.2,to:.7,wide:.2,alpha:.22,far:16});
 steam.add({at:[2.35,3.45,.3],n:6,life:2.8,rise:.3,wind:[.06,0,.04],from:.35,to:1.1,wide:.5,alpha:.20,far:18});
 steam.add({at:[22.1,1.1,0],n:12,life:3.4,rise:.34,wind:[.10,0,.05],from:.5,to:1.6,wide:.9,alpha:.26,far:34,on:()=>tank.level});
 steam.add({at:[16.35,8.95,-2.6],n:15,life:6,rise:1.0,wind:[.85,0,.18],from:.5,to:3.3,wide:.1,alpha:.34,tint:0xb9b7b0,far:90});
 await step('steam');
 // The clock can be set from outside: jumping to a station shows it at a good moment.
 let clock=9,pace=1,yardPace=1,turned=0;yard.value=clock;
 function wheels(t,dt){const w=now();
  turned+=dt*pace*1.35*job.drum;drumG.rotation.x=-turned;auger.rotation.x=-t*3.2;arms.rotation.y=t*.9;screwA.rotation.x=t*2.2;screwB.rotation.x=t*2.2;skim.rotation.y=t*.14;sieve.position.set(.10+.012*sin(t*34),1.5,.010*cos(t*31));turb.rotation.x=t*17;crack.rotation.x=t*11;swirl.rotation.y=t*6;
  const d=doors(w);front.rotation.y=-1.85*d.front;far.rotation.y=1.55*d.far;
  const h=hoist(w);trolley.position.x=h.x;hook.position.set(h.x,h.y+.80,0);const top=4.72,low=h.y+1.55,l=max(.05,top-low);chains.set(0,h.x-.045,low+l/2,0,0,0,0,1,l,1);chains.set(1,h.x+.045,low+l/2,0,0,0,0,1,l,1);chains.done();
  const L=lorry(w),X=L.x,axle=x=>x>-27?1.5:max(0,1.5*(x+32.2)/5.2),a=axle(X+.95),b=axle(X-1.05);lorryG.visible=lorryShade.visible=L.here;if(L.here){lorryG.position.set(X,(a+b)/2,0);lorryG.rotation.z=-Math.atan2(a-b,2.0)*1;bedG.rotation.z=.92*L.bed;lorryShade.position.set(X,(a+b)/2+.012,0);lorryShade.rotation.set(-PI/2,Math.atan2(a-b,2)*-1,0)}
 }
 return {root,tank,job,blaze(v){fire.u.heat.value=.55+.55*v;glow.u.heat.value=.40+.42*v},ripe:{shape:ripe,material:ripeMat},
  // A point on the bed of the lorry, or on top of the first cage.
  spot(where,out){if(where==='bed'){bedG.updateWorldMatrix(true,false);return out.set(.75,.84,.12).applyMatrix4(bedG.matrixWorld)}return out.set(0,1.16,.20).applyMatrix4(carried[0])},
  get yard(){return yard.value},set yard(v){yard.value=v},get yardPace(){return yardPace},set yardPace(v){yardPace=v},time,steam,layers,mix:mixU,parts:{drumG,cages,skim,shapes:model.shapes},of,
  get clock(){return clock},set clock(v){clock=yard.value=v},get pace(){return pace},set pace(v){pace=v},
  step(dt,eye){clock+=dt*pace;yard.value+=dt*pace*yardPace;const t=clock,f=flows(now());time.value=t;fire.u.time.value=glow.u.time.value=t;wheels(t,dt);for(const go of run)go(t,f);steam.step(t,eye);return f}}
}
