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
// The soft filter must give the same answer as Three.js did, for every pattern of light and shade.
assert(s.indexOf('float seen =')>s.indexOf('SHADOWMAP_TYPE_PCF_SOFT')&&s.includes('textureLod( depths, uv, 0.0 )'));
{const mix=(a,b,t)=>a+(b-a)*t,body=s.slice(s.indexOf('float aa ='),s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )')),at={a:-1,b:0,c:1,d:2};
 for(const m of body.matchAll(/float (\w)(\w) = texture2DCompare\( shadowMap, uv \+ vec2\( (.*?), (.*?) \)/g)){const n=t=>new Function('dx','dy','return '+t)(1,1);assert.equal(n(m[3]),at[m[1]]);assert.equal(n(m[4]),at[m[2]])}
 const code=body.replace(/float (\w\w) = texture2DCompare.*?;/g,'const $1=g("$1");').replace('float seen','const seen').replaceAll('f.x','fx').replaceAll('f.y','fy'),mine=new Function('g','fx','fy','mix','let shadow;'+code+';return shadow');
 const three=(g,x,y)=>(g('bb')+g('cb')+g('bc')+g('cc')+mix(g('ab'),g('db'),x)+mix(g('ac'),g('dc'),x)+mix(g('ba'),g('bd'),y)+mix(g('ca'),g('cd'),y)+mix(mix(g('aa'),g('da'),x),mix(g('ad'),g('dd'),x),y))/9;
 let skipped=0;for(let p=0;p<65536;p++){const g=n=>p>>((at[n[1]]+1)*4+at[n[0]]+1)&1,x=(p*.37)%1,y=(p*.61)%1,few=[...'aa ca bb db ac cc bd dd'.split(' ')].map(g),flat=few.every(v=>v===few[0]);if(flat)skipped++;else assert(Math.abs(mine(g,x,y,mix)-three(g,x,y))<1e-9)}assert(skipped===512)}
console.log('PASS: fitted sky within',worst.toFixed(5),'and shader changes in place')
