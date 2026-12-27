import assert from 'node:assert/strict';
import {X,Z,wall,porch,fixture,stationAt,stations,inside,doorwayActive} from './lab-plan.mjs';
import scope from './scope-mesh.mjs';
import data from './instrument-mesh.mjs';
import {lines} from './lab-lines.mjs';
import {statSync} from 'node:fs';

assert.equal(lines.length,5);
lines.forEach(([,line],i)=>{
 assert.ok(line.length>40);
 assert.ok(statSync(new URL('./cast/nadia-'+i+'.mp3',import.meta.url)).size>20000)
});
for(const [packed,indices] of [...Object.values(data),...Object.values(scope)]){
 const points=Buffer.from(packed,'base64'),triangles=Buffer.from(indices,'base64');
 assert.equal(points.length%12,0);assert.equal(triangles.length%6,0);
 for(let j=0;j<triangles.length;j+=2)assert.ok(triangles.readUInt16LE(j)<points.length/12)
}
for(let z=-1.5;z<4.97;z+=.01){
 assert.ok(!wall(X,Z+z)&&!fixture(X,Z+z));
 if(z>.25)assert.ok(inside(X,Z+z))
}
for(let i=0;i<stations.length;i++){
 const x=X+stations[i];
 assert.equal(stationAt(x,Z+4.951),i);
 assert.ok(!fixture(x,Z+4.951));
 assert.ok(fixture(x,Z+5.1));
 assert.ok(wall(x,Z+5.85))
}
assert.ok(wall(X+1,Z));assert.ok(wall(X+3.52,Z+2));assert.ok(fixture(X-2.46,Z+1.48));
assert.equal(stationAt(X,Z+.5),-1);
// The way to the door is clear; the bench, the tap and the posts beside it are not walked through.
for(let z=-3;z<.1;z+=.05)for(const x of [-.95,-.5,0,.5,.95])assert.ok(!porch(X+x,Z+z));assert.ok(porch(X+2.6,Z-.4)&&porch(X-2.4,Z-.4)&&porch(X+1.36,Z-.72)&&!porch(X+2.6,Z-1.2)&&!porch(X+2.6,Z+1));
for(const fps of [24,60,120]){
 for(let z=-1.2;z<2.6;z+=3.15/fps)assert.ok(doorwayActive(X,Z+z,X-.32,Z+z-2.15));
 for(let z=1.2;z>-2.6;z-=3.15/fps)assert.ok(doorwayActive(X,Z+z,X+.32,Z+z+2.15))
}
assert.ok(!doorwayActive(X,Z+4,X,Z+1.85));
console.log('PASS: lab corridor, workstations, two-way camera clearance at 24/60/120 Hz, five voice clips and Blender mesh');
