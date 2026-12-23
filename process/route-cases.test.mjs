import assert from 'node:assert/strict';
import {cases,caseFor,routeCases,clean,EVIDENCE,endings,SURE} from './route-cases.mjs';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),m}};
assert.deepEqual(['ponds','uasb','recovery'].map(caseFor),Object.keys(cases));assert.equal(caseFor('other'),null);
const two=t=>assert.ok(typeof t==='string'&&/\S\|\S/.test(t)||/^(mg\/L|pH|°C|kWh|m³|µS\/cm|COD)$/.test(t),'both languages: '+t);
for(const [id,c] of Object.entries(cases)){
 [c.title,c.call,c.sureWhy,c.next,c.lab.unitWhy,c.lab.want,c.witness.note,c.field.note,c.lab.note].forEach(two);
 for(const list of [c.witness.ask,c.field.spots,c.lab.slips,c.lab.units,c.causes]){assert.equal(list.length,3,id);assert.equal(list.filter(x=>x[1]===true).length,1,id+' one right answer');list.forEach(x=>two(x[0]))}
 for(const x of c.causes)if(!x[1]){assert.ok(EVIDENCE.includes(x[2]));two(x[3])}
 // Every order of collecting works and ends the same way.
 for(const order of [[0,1,2],[2,0,1],[1,2,0]]){const s=store(),g=routeCases(s),right=l=>l.findIndex(x=>x[1]===true),wrong=l=>l.findIndex(x=>x[1]!==true);
  assert.equal(g.conclude(id,right(c.causes)),'guess','right idea without evidence stays open');assert.equal(g.run(id).ending,null);assert.equal(g.wait(id),'waiting');
  for(const o of order){if(o===0)assert.ok(g.ask(id,right(c.witness.ask)));if(o===1)assert.ok(g.look(id,right(c.field.spots)));if(o===2){assert.equal(g.unit(id,0),null,'no unit before a slip');assert.ok(g.slip(id,right(c.lab.slips)));assert.equal(g.unit(id,wrong(c.lab.units)),false);assert.ok(!g.run(id).got.includes('lab'));assert.ok(g.unit(id,right(c.lab.units)))}}
  assert.deepEqual(g.missing(id),[]);assert.equal(g.sure(id,1),null,'needs a cause first');
  assert.equal(g.conclude(id,wrong(c.causes)),'wrong');assert.equal(g.conclude(id,right(c.causes)),'right');assert.equal(g.sure(id,0),false);assert.equal(g.sure(id,1),true);
  assert.equal(g.run(id).ending,'corrected');assert.equal(g.ask(id,0),null,'closed cases do not change');
  // Closing the tab and opening it again gives the same record.
  const again=routeCases(s);assert.deepEqual(JSON.parse(JSON.stringify(again.data)),JSON.parse(JSON.stringify(g.data)));again.again(id);assert.equal(again.run(id).got.length,0);assert.equal(again.run(id).best,'corrected');
  again.ask(id,right(c.witness.ask));again.look(id,right(c.field.spots));again.slip(id,right(c.lab.slips));again.unit(id,right(c.lab.units));again.conclude(id,right(c.causes));again.sure(id,1);
  assert.equal(again.run(id).ending,'solid');assert.equal(again.run(id).best,'solid');assert.equal(again.run(id).runs,2);assert.equal(again.rows().length,1)
 }}
// Switching route part way keeps both cases apart.
{const g=routeCases(store()),[a,b]=Object.keys(cases);g.ask(a,cases[a].witness.ask.findIndex(x=>x[1]));g.look(b,cases[b].field.spots.findIndex(x=>x[1]));assert.deepEqual(g.run(a).got,['witness']);assert.deepEqual(g.run(b).got,['field'])}
// Damaged storage.
assert.deepEqual(clean(null),{v:1,runs:{}});assert.deepEqual(clean({runs:{nope:{got:['lab']},'uasb-less-gas':{got:['lab','x'],cause:true,ending:'solid',slips:{ask:-2,unit:'9'}}}}).runs['uasb-less-gas'],{got:['lab'],slips:{ask:0,field:0,lab:0,unit:0,cause:0,sure:0},slip:false,cause:false,ending:null,guesses:0,shown:{},runs:0});
{const s={getItem(){throw 1},setItem(){throw 1}},g=routeCases(s);g.ask('uasb-less-gas',0);assert.equal(g.saved,false)}
Object.values(endings).concat(SURE).forEach(two);console.log('route cases ok');
