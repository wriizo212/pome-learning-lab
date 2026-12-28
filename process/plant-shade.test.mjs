import assert from 'node:assert/strict';
import {fall,onGrass} from './plant-shade.mjs';
// Shade falls away from the sun and never further than a crown reaches.
const [x,z]=fall({x:-.4,y:.74,z:.54});assert.ok(x>0&&z<0);
for(const sun of [{x:-.8,y:.1,z:.3},{x:.7,y:.45,z:.55},{x:0,y:1,z:0},{x:1,y:0,z:0}])assert.ok(Math.hypot(...fall(sun))<=2.6+1e-9);
assert.ok(Math.hypot(...fall({x:0,y:1,z:0}))<1e-9);
// The yard and the road keep their real shadows.
assert.equal(onGrass(0,0),false);assert.equal(onGrass(20,6),false);assert.equal(onGrass(0,-14),true);assert.equal(onGrass(-14,-3),true);
console.log('PASS: palm shade follows the sun and stays on the grass')
