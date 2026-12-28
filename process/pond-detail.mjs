import * as T from './three.module.min.js';
import {canvas,texture,mergeStatic} from './life.mjs?v=lab102';

// Rust, scale and water stains in local UVs. All fittings share material batches.
export function finishPlant({scene,kit,stat,add,pipe,box,cyl,mat,steel,dark,yellow,brownPipe,grating,brick,roadTex,ex,upper,arm,fore,bucket,tip,bed,track,cake}){
 let seed=425;
 function rand(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 const rust=texture(canvas(256,(g,s)=>{
  g.fillStyle='#cab09a';g.fillRect(0,0,s,s);
  for(let i=0;i<3500;i++){
   g.fillStyle=i%3?'#53210937':'#eeeade44';
   const x=rand()*s,y=rand()*s,r=rand();
   g.fillRect(x,y,.5+r*1.5,.4+r**5*10)
  }
  for(let y=0;y<s;y+=64){
   g.fillStyle='#71341966';g.fillRect(0,y,s,2);g.fillStyle='#ecdab6';g.fillRect(0,y+2,s,1)
  }
 }));
 brownPipe.color.setHex(0x95623f);brownPipe.map=rust;brownPipe.bumpMap=rust;brownPipe.bumpScale=.009;
 const grate=texture(canvas(256,(g,s)=>{
  g.fillStyle='#243135';g.fillRect(0,0,s,s);
  for(let i=0;i<256;i+=16){
   g.fillStyle='#818e89';g.fillRect(i,0,5,256);g.fillStyle='#dee5cf';g.fillRect(i,0,1,256);
   if(i%32===0){g.fillStyle='#6f817b';g.fillRect(0,i,256,4);g.fillStyle='#b0b9ad';g.fillRect(0,i,256,1)}
  }
 }),{repeat:[5,1]});
 grating.map=grate;grating.color.setHex(0xc3cbc5);grating.bumpMap=grate;grating.bumpScale=.014;
 const brickwork=texture(canvas(512,(g,s)=>{
  g.fillStyle='#bfa891';g.fillRect(0,0,s,s);
  for(let y=0;y<s;y+=32)for(let x=(y%64?-32:0);x<s;x+=64){
   g.fillStyle=['#914830','#a85c40','#9d5634','#99533d'][rand()*4|0];g.fillRect(x+1,y+1,61,29);
   g.fillStyle='#693921';g.fillRect(x+1,y+28,61,2);
   for(let j=0;j<72;j++){g.fillStyle=rand()>.5?'#531c1638':'#ffd4ab25';g.fillRect(x+3+rand()*56,y+3+rand()*23,rand()*4,.8+rand())}
  }
 }),{repeat:[1.65,1]});
 brick.map=brickwork;brick.bumpMap=brickwork;brick.bumpScale=.019;
 const dust=roadTex.image.getContext('2d',{willReadFrequently:true}),s=roadTex.image.width;
 for(const side of [.25,.75]){
  for(let i=0;i<36;i++){
   dust.fillStyle='#3e26133a';dust.fillRect(i*s/36,side*s-.045*s,.01*s,.09*s)
  }
  dust.fillStyle='#24160724';dust.fillRect(0,(side-.054)*s,s,.108*s)
 }
 roadTex.needsUpdate=true;
  const bare=!kit;
 const rubber=mat(0x202c2e,.8,.14),chrome=mat(0xb7c2bf,.26,.72);
 if(bare){
 for(const [x,y,z] of [[-10.5,1,-.2],[-7.5,.35,-.2],[-6.57,.82,.8],[-.85,.82,.8],[4.66,.82,.8]]){
  for(const side of [-1,1])pipe([x+side*.008,y,z],[x+side*.033,y,z],.139,steel);
  pipe([x-.008,y,z],[x+.008,y,z],.133,rubber);
  for(let j=0;j<8;j++){
   const a=Math.PI*j/4;
   cyl(x,y+.112*Math.sin(a)-.046,z+.112*Math.cos(a),.014,.092,chrome,stat,.014,6).rotation.z=Math.PI/2
  }
 }
 for(const x of [-10,-8.9,-7.8]){
  box(x,.637,.9,.115,.025,.105,steel);cyl(x,.657,.92,.031,.085,dark);
  for(const side of [-1,1])cyl(x+.039*side,.661,.91,.011,.011,chrome,stat,.011,6)
 }
 // Real elbow and inlet discharging across the first baffle.
 pipe([-10.1,.67,-.2],[-9.79,.67,-.2],.088,brownPipe);
 add(new T.SphereGeometry(.09,12,8),brownPipe,-10.1,.67,-.2);
 pipe([-9.8,.67,-.2],[-9.76,.621,-.2],.084,steel);
 }
 const syrup=mat(0x8e5d30,.22,.06);
 pipe([-9.76,.621,-.2],[-9.68,.546,-.2],.062,syrup);
 if(bare){
 // Excavator track shoes, chassis, cab pillars, step, hinges and bucket teeth.
 for(const side of [-1,1]){
  for(let i=0;i<12;i++){
   for(const y of [.004,.241])box(-.597+i*.108,y,.32*side,.076,.026,.254,dark,ex)
  }
  for(let j=0;j<5;j++)pipe([-.5+j*.25,.14,.427*side],[-.5+j*.25,.14,.462*side],.051,steel,ex);
  box(.2,.38,.25+.179*side,.46,.044,.027,dark,upper);
  for(const x of [-.004,.41])box(x,.42,.25+.174*side,.032,.5,.031,dark,upper);

  box(-.35,.32,.41*side,.41,.058,.03,dark,upper);
  for(let i=0;i<7;i++)box(-.53+i*.051,.093,.411*side,.021,.183,.015,track,upper)
 }
 box(.2,.46,.26,.205,.16,.15,dark,upper);
 box(.2,.92,.25,.49,.038,.43,yellow,upper);
 pipe([.02,.91,.03],[.4,.91,.44],.009,dark,upper);
 for(const x of [.06,1.36])pipe([x,0,-.106],[x,0,.106],.074,steel,arm);
 pipe([.1,.094,0],[.89,.146,0],.048,dark,arm);
 pipe([.86,.146,0],[1.358,.047,0],.028,chrome,arm);
 for(let j=-2;j<=2;j++)box(.243,-.886,j*.062,.104,.042,.029,dark,fore);
 for(const side of [-1,1]){
  box(.72,.14,side*.364,.38,.06,.035,dark,tip);
  box(.947,.62,.292*side,.032,.19,.03,dark,tip);
  box(1.029,.352,side*.253,.027,.075,.125,chrome,tip);
  for(let j=-2;j<=2;j++)box(j*.247,.058,.4*side,.046,.35,.036,steel,bed)
 }
 // A seated operator is visible through the glazing on the cab side.
 for(const [x,y,z,r,finish] of [[.19,.706,.252,.067,mat(0xa8704a)],[.19,.757,.252,.075,yellow]]){
  add(new T.SphereGeometry(r,10,7),finish,x,y,z,upper)
 }
 box(.173,.49,.25,.122,.174,.147,mat(0xd58334),upper);
 for(const side of [-1,1])pipe([.19,.63,.25+side*.087],[.325,.563,.25+side*.077],.022,dark,upper);
 }
 const scoop=add(new T.IcosahedronGeometry(.137,1),cake,.12,-.665,0,fore);
 scoop.scale.set(1,.58,.91);
 if(bare)for(const g of [ex,upper,arm,fore,tip,bed])mergeStatic(g,new Set([scoop,bucket]));
 const debris=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),mat(0x53351f,.86),21);
 debris.frustumCulled=false;scene.add(debris);
 const tmp=new T.Object3D(),origin=new T.Vector3(),ease=T.MathUtils.smoothstep;
 return function lift(t){
  const phase=t%17;
  const rise=ease(phase,2.3,4.2)-ease(phase,7.6,9.1)+ease(phase,10.4,12.2)-ease(phase,15,16.9);
  const swing=ease(phase,4.1,7.7)-ease(phase,12,15.5);
  upper.rotation.y=-1.22+2.19*swing;
  arm.rotation.z=.41+.39*rise;fore.rotation.z=-.11-.5*rise;
  bucket.rotation.z=-.24+.95*(ease(phase,8.8,9.55)-ease(phase,10.7,11.68));
  scoop.visible=phase>1.94&&phase<9.42;
  debris.visible=phase>9.12&&phase<10.46;
  if(debris.visible){
   scoop.getWorldPosition(origin);
   for(let j=0;j<21;j++){
    const u=(phase-9.12-j*.024)/.84;
    tmp.scale.setScalar(u<0||u>1?0:.022+.019*(j%4)/3);
    tmp.position.set(origin.x+.23*u+.09*Math.cos(j),origin.y+(.305-origin.y)*u*u,origin.z+.111*Math.sin(j*2));
    tmp.updateMatrix();debris.setMatrixAt(j,tmp.matrix)
   }
   debris.instanceMatrix.needsUpdate=true
  }
  bed.rotation.z=.29*(ease(phase,1,4)-ease(phase,5,8))
 }
}
