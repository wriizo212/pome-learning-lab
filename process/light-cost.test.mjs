import assert from 'node:assert/strict';
globalThis.self??=globalThis;
const {fitSky,skyValue,direction}=await import('./light-cost.mjs');
const T=await import('./three.module.min.js');
// A smooth sky must come back almost unchanged from nine numbers.
const sky=(x,y,z)=>[.3+.2*y+.05*x,.35+.18*y+.04*y*y,.4+.1*y-.03*z];
const W=32,H=16,px=new Float32Array(W*H*4);
for(let j=0;j<H;j++)for(let i=0;i<W;i++)px.set([...sky(...direction((i+.5)/W,(j+.5)/H)),1],(j*W+i)*4);
const fit=fitSky(px,W,H);let worst=0;
for(let i=0;i<400;i++){const d=direction((i*.618)%1,(i+.5)/400);assert(Math.abs(Math.hypot(...d)-1)<1e-9);const a=sky(...d),b=skyValue(fit,...d);for(let c=0;c<3;c++)worst=Math.max(worst,Math.abs(a[c]-b[c]))}
assert(worst<.002,'fit error '+worst);
// The changes to Three.js must have found their place, and must keep High's soft filter.
const C=T.ShaderChunk;
assert(/SKY_DIFFUSE;/.test(C.envmap_physical_pars_fragment)&&/SKY_GLOSS;/.test(C.envmap_physical_pars_fragment));
assert(C.lights_fragment_begin.includes('dot( geometryNormal, directLight.direction ) > 0.0 ) ? getShadow( directionalShadowMap'));
assert(!C.lights_fragment_begin.includes('USE_LIGHT_PROBES'));
const s=C.shadowmap_pars_fragment;assert(s.indexOf('float near =')>0&&s.indexOf('float near =')<s.indexOf('SHADOWMAP_TYPE_PCF_SOFT'));
assert.equal(s.split('float near =').length,2);
console.log('PASS: fitted sky within',worst.toFixed(5),'and shader changes in place')
