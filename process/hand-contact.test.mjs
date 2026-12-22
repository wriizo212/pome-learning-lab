import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.min.js';
import {touchArms,deskHands,wrapFingers,holds,glove} from './hand-contact.mjs';
import {keyX,base,keyTop} from './records-model.mjs';
import {level,axis,pairAxes} from './settling-model.mjs';

// The same joint layout as the analyst, scaled to Nadia's height and build.
const joint=(parent,x,y,z)=>{const o=new T.Object3D();o.position.set(x,y,z);parent.add(o);return o};
function analyst(){
 const g=new T.Object3D(),torso=joint(g,0,.48,0),arms=[],hands=[],grips=[];g.scale.set(.82,1.032,.89);
 for(const side of [-1,1]){
  const shoulder=joint(torso,side*.142,.283,-.035),forearm=joint(shoulder,side*.018,-.1454,0),hand=joint(forearm,0,-.13,0);
  const bases=[],tips=[];for(let j=0;j<4;j++){bases.push(joint(hand,0,-glove.along,glove.across(j)));tips.push(joint(bases[j],0,-glove.length[j],0))}
  arms.push([shoulder,forearm]);hands.push(hand);grips.push({bases,tips,side});
  shoulder.rotation.set(.27,0,-side*.18);forearm.rotation.x=.81
 }
 const actor={g,arms,hands,grips,touch:touchArms({arms,hands,grips})};
 actor.stand=(centre,lean=0)=>{g.position.set(-2.335,0,2.75-centre);g.rotation.y=-Math.PI/2;torso.rotation.x=-lean;g.updateMatrixWorld(true)};
 return actor
}
const O={X:0,Y:0,Z:0},toDesk=v=>[2.75-v.z,v.y,v.x+2.12];
const pointOn=(hand,x,y,z)=>{hand.updateWorldMatrix(true,false);return toDesk(new T.Vector3(x,y,z).applyMatrix4(hand.matrixWorld))};
const near=(a,b,limit,label)=>{const d=Math.hypot(...a.map((x,i)=>x-b[i]));assert.ok(d<limit,label+' '+(1000*d).toFixed(2)+' mm')};
const tipOf=(a,i)=>pointOn(a.grips[i].tips[0],0,-glove.tip,0);

test('either report key is met by the fingertip in both orders',()=>{
 const a=analyst(),d=deskHands(a,O);
 for(const order of [[0,1],[1,0]])for(const slot of order)for(const drop of [0,.5,1]){
  a.stand(.237+(keyX[slot]-keyX[0])*1.2,.12);const y=base+keyTop-.018*drop;
  const r=a.touch(1,d.rest(1,.12,.716,0,-.14),d.key(keyX[slot],y,-.01),1);
  assert.ok(r.miss<1e-6,'reach '+r.miss);near(tipOf(a,1),[keyX[slot],y+holds.key.pad,-.01],2e-4,'key '+slot);
  assert.ok(r.bend<1.05,'wrist '+r.bend)
 }
});
test('the fingertip meets either cylinder at every reachable boundary',()=>{
 const a=analyst(),d=deskHands(a,O);
 for(const [x,centre] of [[axis,.205],[pairAxes[1],.41]])for(let ml=150;ml<=780;ml+=90){
  a.stand(centre,.12);const y=level(ml),r=a.touch(1,d.rest(1,centre-.1),d.glass(x,y),1);
  assert.ok(r.miss<1e-6,ml+' mL reach '+r.miss);
  const p=tipOf(a,1);assert.ok(Math.abs(Math.hypot(p[0]-x,p[2])-.0669-holds.glass.pad)<3e-4);assert.ok(Math.abs(p[1]-y)<3e-4)
 }
});
test('grips keep the handle at one place in the palm while it moves',()=>{
 const a=analyst(),d=deskHands(a,O);
 for(const lever of [-.02,.092,.205]){
  a.stand(.25+.7*(lever-.092),.09);const r=a.touch(1,d.rest(1,.1),d.knob(lever,.8295,0),1),[u,v,z]=holds.knob.anchor;
  assert.ok(r.miss<1e-6);near(pointOn(a.hands[1],-u,-v,z),[lever,.8295,0],2e-4,'lever')
 }
});
test('fingers and thumb close to the surface of a round handle',()=>{
 for(const name of ['cap','knob']){
  const {anchor:[depth,along],fit}=holds[name],radius=(name==='cap'?.0425:.0225)/.855;
  for(let j=0;j<4;j++){
   const s=fit.bases[j],e=s+fit.tips[j];assert.ok(s<=1.4&&fit.tips[j]<=1.45);
   const x=glove.length[j]*Math.sin(s)+glove.tip*Math.sin(e),y=glove.along+glove.length[j]*Math.cos(s)+glove.tip*Math.cos(e);
   const gap=Math.hypot(depth-x,along-y)-radius-glove.pad;assert.ok(gap>-.0015&&gap<.008,name+' finger '+j+' '+gap)
  }
 }
 assert.ok(wrapFingers(.05,.02,.02).bases[0]>wrapFingers(.06,.02,.03).bases[0])
});
test('contact releases continuously and the posed arm is kept at zero weight',()=>{
 const a=analyst(),d=deskHands(a,O);a.stand(.2,.1);
 const before=pointOn(a.hands[1],0,0,0);a.touch(1,d.rest(1,.1),null,0,0);near(pointOn(a.hands[1],0,0,0),before,1e-9,'no weight');
 a.touch(1,d.rest(1,.1),null,0,1e-5);near(pointOn(a.hands[1],0,0,0),before,1e-4,'first step');
 let last;for(let w=0;w<=1.0001;w+=.01){
  a.touch(1,d.rest(1,.12,.716,0,-.14),d.key(keyX[0],base+keyTop,-.01),w,1,[0,.04,0]);
  const p=pointOn(a.hands[1],0,0,0);if(last)near(p,last,.006,'step at '+w.toFixed(2));last=p
 }
});
