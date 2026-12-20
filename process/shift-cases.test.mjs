import assert from 'node:assert/strict';
import {initial,cases,simulate,next,resolve,score,ranks} from './shift-cases.mjs';
import {tablet} from './shift-tablet.mjs';

const env={visitor:{isWalking:()=>false},mode:{integrated:true},weather:{mode:'day'},world:{roles:[]}};
const s=initial();
s.name='<img onerror=bad>';
const u={scale:0,metric:0,msg:''};
assert.equal(cases.length,8);
assert.equal(ranks.length,7);
assert.equal(score([true,true,false,true,true]),80);
s.pre=[true,false,true,false,true];
for(let i=0;i<cases.length;i++){
 assert.equal(s.index,i);
 assert.equal(resolve(s),false);
 s.stage='respond';
 assert.equal(resolve(s),false);
 s.lab=[0,1,2];s.logs=[0,1];s.mistakes=i;
 assert.equal(resolve(s),true);
 assert.equal(resolve(s),false);
 assert.equal(s.history.length,i+1);
 assert.equal(s.history.at(-1).errors,i);
 for(let page=0;page<7;page++){
  const html=tablet(s,{...u,page},env);
  assert.ok(!html.includes('<img')&&!html.includes('undefined'));
  if(!page)assert.ok(html.includes('AB–0'+(i+1)))
 }
 next(s);assert.deepEqual(s.logs,[]);assert.deepEqual(s.lab,[])
}
assert.equal(s.index,0);
for(const layout of [[0,2,3],[0,2,4,5,6],[0,2,4,5,6,7,8]]){
 const r=simulate(layout);assert.deepEqual(r.issues,[]);assert.ok(r.cod<1000)
}
for(const invalid of [[],[4],[0,2,7,4],[0,2,5,4],[0,2,3,3],[0,2,4,8],[0,2,4,5,6,7,8,9,1]]){
 assert.ok(simulate(invalid).issues.length)
}
console.log('PASS: 8 field cases, single completion, score, tablet, layouts and reset between shifts');
