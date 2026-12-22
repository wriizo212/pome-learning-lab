import assert from 'node:assert/strict';
import {points,atoms,legs,startOf,most,MicroLog} from './micro.mjs';
import {Flight} from './flight.mjs';
import {route} from './voyage.mjs';
import {Vector3} from './three.module.min.js';
const fill=(log,order)=>{for(const id of order){log.award(id,'follow');log.award(id,'match');if(points[id].change)log.award(id,'explain')}return log};
// Any order gives the same result, and repeating gives nothing more.
const forward=fill(new MicroLog(),[0,1,2,3,4]),back=fill(new MicroLog(),[4,3,2,1,0]);
assert.equal(forward.total(),most);assert.equal(back.total(),most);assert.ok(forward.complete&&back.complete);
fill(forward,[2,2,0,4]);assert.equal(forward.total(),most,'no duplicate points');
assert.equal(forward.award(3,'explain'),0,'a second explained section adds nothing');
const slow=new MicroLog();assert.equal(slow.award(2,'match',false),1);assert.equal(slow.award(2,'match',true),1,'improves to the clean score');assert.equal(slow.award(2,'match',false),0,'a worse try keeps the best');assert.equal(slow.total(),2);
assert.equal(slow.complete,false);assert.equal(slow.next(),3);
const only=new MicroLog();for(const p of points)only.award(p.id,'match');assert.equal(only.complete,false,'one change must be explained');assert.equal(only.next(),1);
// Recovery from a saved record, including a damaged one.
const again=new MicroLog(JSON.parse(JSON.stringify(slow.save())));assert.equal(again.total(),2);assert.equal(again.last,2);
const broken=new MicroLog({best:{'9.match':2,'1.match':99,'0.explain':2,'2.magic':5,'3.follow':-4},last:77});
assert.equal(broken.total(),2);assert.equal(broken.last,null);assert.equal(new MicroLog(null).total(),0);
for(const p of points){
 assert.ok(route[p.stop]);assert.equal(atoms[p.keys[0]][0],p.symbol,'first model is the answer');assert.equal(new Set(p.keys.map(k=>atoms[k][1])).size,3,'models can be told apart by their atoms');
 for(const s of p.change?.steps||[])assert.ok(s.length===5&&s.every(t=>t.split('|').length===2),'both languages')
}
// Every checkpoint can be flown to from every other one, both ways, at three rates.
for(const hz of [20,60,120])for(const from of [null,0,1,2,3,4])for(const to of [0,1,2,3,4]){
 if(from===to)continue;
 const f=new Flight();f.begin(new Vector3(...startOf(from)),legs(from,to),false);f.keys.add('KeyW');let done=false,knock=0;
 for(let i=0;i<hz*22&&!done;i++){done=f.step(1/hz,i*1000/hz)==='dock';if(f.hit>.5)knock++}
 assert.ok(done,'flies '+from+' to '+to+' at '+hz);assert.ok(knock<=1,'clear path '+from+' to '+to+' knocks '+knock)
}
console.log('PASS: any order, no duplicate points, best result kept, saved checkpoint restored, 25 flights at three rates.');
