import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.min.js';
import {buildFace,eye} from './face.mjs';
import {createExpression,HOLD} from './expression.mjs';
import {helmetPart} from './helmet.mjs';

const run=(e,seconds,fps,o)=>{for(let n=0;n<Math.round(seconds*fps);n++)e.update(1/fps,typeof o==='function'?o(n/fps):o);return e.state};

test('lips follow the voice, rest in pauses and close at once when it is cancelled',()=>{
 for(const fps of [24,60,144]){
  const e=createExpression(2);
  assert.equal(run(e,2,fps,{level:.9}).open,0,'a level without speech never opens the mouth');
  assert.ok(run(e,.3,fps,{talking:true,level:.8}).open>.8);
  assert.ok(run(e,.2,fps,{talking:true,level:0}).open<.02,'pause at '+fps);
  run(e,.3,fps,{talking:true,level:.8});
  assert.ok(run(e,.13,fps,{talking:false,level:.8}).open<.05,'cancel at '+fps);
  assert.equal(run(e,.3,fps,{}).open,0)
 }
});
test('a browser voice without a waveform still moves the lips, only while it speaks',()=>{
 const e=createExpression(1);let hi=0,lo=1;
 for(let n=0;n<240;n++){const s=e.update(1/60,{talking:true,level:null}).open;hi=Math.max(hi,s);lo=Math.min(lo,s)}
 assert.ok(hi>.3&&lo<.08);assert.ok(run(e,.2,60,{talking:false,level:null}).open<.02)
});
test('bright and dark vowels shape the lips in opposite ways',()=>{
 const e=createExpression(0),a={...run(e,.4,60,{talking:true,level:.8,tone:1})},b={...run(e,.4,60,{talking:true,level:.8,tone:-1})};
 assert.ok(a.wide>.8&&a.round<.05&&b.round>.8&&b.wide<.05)
});
test('explaining, waiting, right and wrong each have their own look, and feedback ends',()=>{
 const e=createExpression(3),looks={};
 for(const [k,o] of [['wait',{attend:true}],['explain',{talking:true,level:.4,attend:true}],['work',{}]]){run(e,2,60,o);assert.equal(e.look,k);looks[k]={...e.state}}
 for(const k of ['good','fix']){e.react(k);run(e,1,60,{attend:true});assert.equal(e.look,k);looks[k]={...e.state}}
 assert.ok(looks.good.smile>.9&&looks.fix.smile<0&&looks.fix.worry>.7&&looks.good.worry<.1);
 const keys=Object.keys(looks),d=(a,b)=>Math.hypot(a.smile-b.smile,a.worry-b.worry,a.raise-b.raise);
 for(const a of keys)for(const b of keys)if(a<b)assert.ok(d(looks[a],looks[b])>.15,a+' looks like '+b);
 run(e,HOLD,60,{attend:true});assert.equal(e.look,'wait')
});
test('blinks are quick, irregular, different for each person, and survive a clock jump',()=>{
 const times=[];
 for(let i=0;i<7;i++){
  const e=createExpression(i),starts=[],long=[];let on=0,t=0;
  for(let n=0;n<60*180;n++){t+=1/60;const shut=e.update(1/60,{}).blink>.5;if(shut&&!on){starts.push(t);on=t}if(!shut&&on){long.push(t-on);on=0}}
  const gaps=starts.slice(1).map((x,k)=>x-starts[k]),mean=gaps.reduce((a,b)=>a+b)/gaps.length,sd=Math.sqrt(gaps.reduce((a,b)=>a+(b-mean)**2,0)/gaps.length);
  assert.ok(60/mean>12&&60/mean<28,'blinks a minute '+60/mean);assert.ok(sd>.8,'too regular');assert.ok(Math.max(...long)<.24);
  times.push(starts[3].toFixed(2));
  e.update(5000,{});e.update(-40,{});for(const v of Object.values(e.state))assert.ok(Number.isFinite(v))
 }
 assert.equal(new Set(times).size,7)
});
test('the lids cover the eye when shut and clear the pupil when open',()=>{
 const head=new T.Group(),f=buildFace(head,{skin:new T.Color(0x9b6950),geometry:helmetPart('skin'),frame:[0,0,0],strap:[0,0,0],metal:[1,1,1]});
 for(const {p,n,c,w,f:tri} of f.parts){
  assert.equal(p.length,n.length);assert.equal(p.length,c.length);assert.equal(w.length,p.length/3);assert.ok(tri.every(i=>i<w.length));assert.ok([...p,...n,...c].every(Number.isFinite));
  for(const q of w)assert.ok(q.filter(x=>x[1]>.002).length<=4&&Math.abs(q.reduce((s,x)=>s+x[1],0)-1)<.01)
 }
 // Angle of each lid's edge above the eye's centre, straight ahead.
 const edge=name=>{const j=f.joints.find(o=>o.name===name);let at=name==='lids'?9:-9;
  for(const {p,w} of f.parts)for(let i=0;i<w.length;i++)if(w[i][0][0]===j&&Math.abs(p[i*3]-eye.x)<.003){const a=Math.atan2(p[i*3+1]-eye.y,-(p[i*3+2]-eye.z));at=name==='lids'?Math.min(at,a):Math.max(at,a)}return at+j.rotation.x};
 const rest={open:0,round:0,wide:0,smile:0,worry:0,raise:0,blink:0,x:0,y:0};
 f.apply(rest);assert.ok(edge('lids')>.2&&edge('lidLow')<-.2);
 f.apply({...rest,blink:1});assert.ok(edge('lids')-edge('lidLow')<.03,'gap in a closed eye');
 for(const y of [-.24,.24]){f.apply({...rest,y,blink:1});assert.ok(edge('lids')-edge('lidLow')<.03)}
});
