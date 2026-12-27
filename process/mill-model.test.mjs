import assert from 'node:assert';
import {STATIONS,STREAMS,WHOLE,ROUND,HALF,PLACE,cage,hoist,doors,pressure,lorry,flows,reach,nearest} from './mill-model.mjs';
assert.equal(STATIONS.length,8);STATIONS.forEach((s,i)=>{assert.equal(s.n,i+1);for(const t of [s.name,s.say,s.why,...[...s.into,...s.out].map(q=>q[0])])assert.equal(t.split('|').length,2,t);for(const q of [...s.into,...s.out])if(q[1])assert(STREAMS[q[1]])});
// Every stream leaves the station it is said to come from and arrives in the POME tank.
for(const k in STREAMS){assert(STATIONS[STREAMS[k].from-1].out.some(q=>q[1]===k),k);assert(STATIONS[7].into.some(q=>q[1]===k),k)}
const near=(a,b,e,m)=>assert(Math.abs(a-b)<=e,`${m}: ${a} ${b}`);let was=null;
for(let t=0;t<2*ROUND;t+=.02){
 const a=cage(t,0),b=cage(t,1),d=doors(t),h=hoist(t),now=[a.x,a.y,b.x,b.y,h.x,h.y,lorry(t).x];
 // Nothing jumps, and the round closes.
 if(was)now.forEach((v,i)=>{if(i<6||Math.abs(v-was[i])<9)near(v,was[i],.11,'jump '+i+' at '+t.toFixed(2))});was=now;
 // The cages keep apart on the rails.
 if(a.y<1.2&&b.y<1.2)assert(Math.abs(a.x-b.x)>1.3,'cages meet at '+t.toFixed(2));
 // A cage on the rails never passes a shut door.
 for(const c of [a,b])if(c.y<1.8){if(Math.abs(c.x+17)<.66&&c.on!=='back')assert(d.front>.95,'front door '+t.toFixed(2));if(Math.abs(c.x+11.4)<.6&&c.on==='out')assert(d.far>.95,'far door '+t.toFixed(2))}
 // Steam only behind shut doors.
 if(pressure(t)>.05)assert(d.front<.01&&d.far<.01,'steam '+t.toFixed(2));
 for(const c of [a,b])assert(c.full>=0&&c.full<=1&&c.heat>=0&&c.heat<=1);
 if(h.held>=0){const c=[a,b][h.held];near(h.x,c.x,1e-9,'hoist');near(h.y,c.y,1e-9,'hoist')}
}
near(cage(0).x,cage(ROUND).x,1e-9,'round');near(cage(12).x,PLACE.cook,1e-6,'cook');assert.equal(cage(20).on,'cook');assert(cage(20).heat>.9);assert.equal(cage(38).full,0);
assert(flows(20).cond>flows(3).cond);assert.equal(HALF*2,ROUND);
assert(reach(WHOLE,42,2)>reach(STATIONS[0],42,2));near(reach({wide:10,high:1},90,1),5.9,1e-9,'reach');
assert.equal(nearest(-100).n,1);assert.equal(nearest(-14).n,2);assert.equal(nearest(99).n,8);
console.log('mill model ok');
