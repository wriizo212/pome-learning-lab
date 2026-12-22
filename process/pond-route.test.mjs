import assert from 'node:assert/strict';
import {basins,links,basin,current,shore,streamline,fan,routes} from './pond-route.mjs';
const order=['mill','trap','anaerobic','facultative','aerobic','river'];
links.forEach((l,i)=>{assert.equal(l.from,order[i]);assert.equal(l.to,order[i+1])});
for(const l of links){
 const a=basin(l.from),b=basin(l.to),first=l.path[0],last=l.path.at(-1);
 if(a)assert.ok(Math.hypot(first[0]-a.out[0],first[2]-a.out[1])<1e-6,l.from+' leaves at its outlet');
 if(b)assert.ok(Math.hypot(last[0]-b.in[0],last[2]-b.in[1])<1e-6,l.to+' enters at its inlet');
}
for(const b of basins){
 assert.ok(shore(b,...b.in)<0&&shore(b,...b.out)<0,b.key+' ports are in the water');
 for(const a of b.key==='trap'?[0]:fan){
  const s=streamline(b,a);
  assert.ok(s.length<600,b.key+' reaches the outlet');
  for(const [x,z] of s)assert.ok(shore(b,x,z)<-.02,`${b.key} ${a.toFixed(2)} stays off the bank at ${x.toFixed(2)},${z.toFixed(2)}`)
 }
 const mid=current(b,(b.in[0]+b.out[0])/2,(b.in[1]+b.out[1])/2);
 assert.ok(mid[0]>0,'water moves towards the river')
}
assert.equal(routes().length,5+1+3*fan.length);
console.log('Pond route: '+links.length+' links joined, '+routes().length+' lines stay in the water OK');
