import assert from 'node:assert/strict';
import * as A from './activity.mjs';
import * as G from './team-game.mjs';
const box=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const own={k:'own',goal:'systems',pic:'process/think/tank',ask:'Mengapa tangki | ditutup?',list:[['Tiada udara','Bakteria ini hidup tanpa oksigen'],['Cantik',''],['','kosong'],['Murah']]},steps={k:'steps',goal:'harm',pic:'nope',ask:'Susun',list:[['Satu'],['Dua'],['Tiga','Akhir'],['Empat']]};
const act=A.repair({id:'0a1b2c3d',title:' Uji  saya ',note:'Baca|dahulu',level:1,minutes:20,parts:[{k:'ask',id:'air'},{k:'ask',id:'air'},{k:'ask',id:'nope'},own,{k:'cards',id:'oxygen'},steps,{k:'mill',id:'town'},{k:'mission',id:'days'},{k:'mission',id:'lab'}]});
assert.deepEqual(act.parts.map(p=>p.k),['ask','own','cards','steps','mill','mission'],'double, unknown and untimed parts are left out');assert.equal(act.title,'Uji saya');assert.equal(act.note,'Baca/dahulu');
assert.equal(act.parts[1].list.length,3);assert.equal(act.parts[1].ask,'Mengapa tangki / ditutup?');assert.equal(act.parts[3].pic,A.PHOTOS[0][0]);
assert.equal(A.part({...own,list:[['a'],['A']]}),null,'the same answer twice');assert.equal(A.part({...own,ask:''}),null);assert.equal(A.part({...steps,list:[['a'],['b']]}),null);
// every part of the bank has text in both languages and a right answer
for(const [k,l] of [['ask',18],['cards',6],['mill',3]]){const ids=k==='ask'?'air two eat heat back fruit shut blow smell fuel sludge home clear same cost fair proof trade'.split(' '):k==='cards'?['oxygen','homes','uses','facts','power','method']:['village','town','dry'];assert.equal(ids.length,l);for(const id of ids){const x=A.look(A.part({k,id}));assert.ok(x.ask.split('|').length===2);if(x.answers)assert.ok(x.answers.every(a=>a.why&&a.why.includes('|')),id)}}
for(const p of A.missions)assert.ok(A.part({k:'mission',id:p.id}));assert.ok(A.missions.length>=20);
// the link
for(const a of [act,...A.READY.map(r=>A.fromReady(r,t=>t.split('|')[1]))]){const url=await A.linkOf(a,'https://x.test/aktiviti.html',{code:'1234',name:'2 Amanah'}),l=A.fromLink(url),b=await A.unpack(l.a);assert.deepEqual(b.act,a);assert.equal(l.code,'1234');assert.equal(l.cls,'2 Amanah');assert.equal(A.sum(b.act),A.sum(a));assert.ok(url.length<900,'link '+url.length)}
for(const s of ['','x','1abc','2'+'A'.repeat(40),'1'+btoa('[1,2]'),'3aaaaaaaaaaaa'])assert.ok((await A.unpack(s)).error,s);
assert.equal(A.READY.length,3);for(const r of A.READY){const a=A.fromReady(r,t=>t);assert.equal(a.parts.length,r.parts.length);assert.ok(A.estimate(a)<=a.minutes)}
// places and levels
for(const level of [0,1,2])for(let seed=1;seed<60;seed++){const r=A.begin({...act,level},{no:7,face:'frog'},undefined,seed);
 const q=A.dealt(r,0);assert.equal(q.length,level?4:3);assert.ok(q.includes(0));assert.deepEqual(q,A.dealt(r,0));const c=A.dealt(r,2),x=A.look(act.parts[2]);assert.equal(c.length,[4,6,8][level]);assert.deepEqual([...new Set(c.map(k=>x.cards[k][1]))].sort(),[0,1]);
 const s=A.dealt(r,3);assert.equal(s.length,level?4:3);assert.ok(!s.every((k,i)=>!i||s[i-1]<k),'steps never start in the right order')}
// one learner
const t0='2026-12-31T02:00:00.000Z',r=A.begin(act,{no:7,face:'frog',cls:'2 Amanah',code:'1234'},t0,5);
assert.equal(A.left(r,Date.parse(t0)+60000),19*60);assert.equal(A.left({...r,act:{...act,minutes:0}}),null);
assert.ok(A.answer(r,0,A.dealt(r,0).find(a=>a!==0),true));assert.ok(!A.complete(r,0));assert.ok(!A.answer(r,0,0,true),'the first answer stays');assert.ok(A.second(r,0,0));assert.ok(A.complete(r,0));assert.ok(!A.second(r,0,0));
assert.ok(A.answer(r,1,0,false)&&A.complete(r,1));const x=A.look(act.parts[2]),cards=A.dealt(r,2);cards.forEach((k,n)=>{const o=A.put(r,2,k,n?x.cards[k][1]:1-x.cards[k][1]);assert.equal(o.right,n>0)});assert.ok(A.complete(r,2));assert.equal(A.put(r,2,cards[0],0),null);
let o=A.put(r,3,2);assert.deepEqual([o.right,o.card],[false,0]);for(const k of [1,2,3])assert.ok(A.put(r,3,k).right);assert.ok(A.answer(r,4,null)&&A.complete(r,4));
const store=box();assert.equal(A.setOut(r,5,store),'days');assert.equal(A.back(r,store),null);store.setItem('pome.proof.v1',JSON.stringify({v:1,done:{days:{first:1,last:3,of:3,runs:1}}}));assert.deepEqual(A.back(r,store),{last:3,of:3});
A.close(r,'2026-12-31T02:12:00.000Z');const m=A.marks(act,r.got);assert.deepEqual(m.parts.map(p=>p.letter||p.right),['z','b',5,3,'n',undefined]);assert.deepEqual([m.right,m.of,m.reached,m.missions],[9,13,6,1]);
// kept on this device, and mended
const d=box();A.writeRun(d,r);A.writeRun(d,r);assert.equal(A.readRuns(d).length,1);assert.deepEqual(A.readRuns(d)[0],r);d.setItem(A.RUNS,JSON.stringify({v:1,runs:[{...r,no:99},{...r,got:[]},{...r,got:[{a:9,s:true},...r.got.slice(1)]}]}));const kept=A.readRuns(d);assert.equal(kept.length,1);assert.equal(kept[0].got[0],null);
// the code comes back as the same marks
const code=A.encode(r),c=A.decode(code);assert.ok(code.length<60,'code '+code.length);assert.deepEqual([c.id,c.no,c.face,c.code,c.took,c.at],['0a1b2c3d',7,'frog','1234',12,'2026-12-31T02:12:00.000Z']);assert.deepEqual(A.marks(act,A.gotOf(act,c.raw)).parts.map(p=>[p.ok,p.right,p.letter]),m.parts.map(p=>[p.ok,p.right,p.letter]));
for(let i=6;i<code.length;i++)assert.equal(A.decode(code.slice(0,i)+(code[i]==='A'?'B':'A')+code.slice(i+1))?.no,undefined,'one wrong sign is noticed '+i);assert.deepEqual(A.findCodes('a '+code+'\n'+code+', POME1-abcd'),[code]);
// the teacher's list
const local=box(),list=[{act,made:t0,results:[]}];assert.equal(A.take(list,c),'new');assert.equal(A.take(list,c),'same');assert.equal(A.take(list,{...c,face:'fish'}),'new');assert.equal(A.take(list,{...c,sum:1}),'old');assert.equal(A.take(list,{...c,id:'ffffffff'}),'unknown');assert.equal(A.take(list,{...c,at:'2026-12-31T03:00:00.000Z',tries:2}),'newer');
A.writeAll(local,list);assert.deepEqual(A.readAll(local),list);local.setItem(A.KEY,'{"list":[1,{"act":{}}]}');assert.deepEqual(A.readAll(local),[]);
const s=A.classOf(list[0],'1234');assert.equal(s.rows.length,2);assert.deepEqual([s.parts[0].of,s.parts[0].right,s.parts[0].wrong[0].n,s.parts[0].wrong[0].sure],[2,0,2,2]);assert.ok(Math.abs(s.average-9/13)<1e-9);assert.equal(s.hard[0].i,0);assert.equal(A.classOf(list[0],'9999').average,null);
const table=A.csv(list[0],null,t=>t.split('|')[1]||t);assert.equal(table.split('\r\n').length,3);assert.ok(table.includes('"M07"'));
// the class game plays the same questions
const plan=A.rounds(act);assert.deepEqual(plan.map(p=>p.kind),['ask','ask','relay','relay','mill']);const g=G.fresh({faces:['fish','frog'],rounds:plan,seed:3});assert.equal(g.plan.length,5);assert.equal(G.find(g.plan[1]).ask,'Mengapa tangki / ditutup?|Mengapa tangki / ditutup?');
const again=G.repair(JSON.parse(JSON.stringify(g)));assert.deepEqual(again,g);while(!G.over(g)){const n=G.now(g);if(n.kind==='relay')while(G.left(g).length){const z=G.find(n);G.move(g,z.kind==='sort'?G.left(g)[0]:Math.min(...G.left(g)),z.kind==='sort'?z.cards[G.left(g)[0]][1]:0)}else G.answer(g,[{a:n.kind==='mill'?G.find(n).right:0,s:true},{a:null}]);assert.ok(G.next(g))}
const p=box();assert.ok(G.keep(p,g));assert.equal(G.past(p).length,1);assert.equal(G.find(G.past(p)[0].rounds[1]).ask,'Mengapa tangki / ditutup?');console.log('activity ok, link',(await A.linkOf(act,'')).length,'code',code.length);
