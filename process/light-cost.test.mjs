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
const s=C.shadowmap_pars_fragment;assert(s.indexOf('float near =')>0&&s.indexOf('float near =')<s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'));
assert.equal(s.split('float near =').length,2);
// The soft filter: four blended reads must give the same answer as the sixteen of Three.js, for every pattern of light and shade.
const sun=s.slice(s.indexOf('float getShadow( highp sampler2DShadow'),s.indexOf('float getShadow( sampler2D shadowMap'));
assert(sun.includes('textureLod( shadowMap')&&s.includes('uniform highp sampler2DShadow directionalShadowMap')&&s.includes('textureLod( depths, uv, 0.0 )'));
{const mix=(a,b,t)=>a+(b-a)*t,at={a:0,b:1,c:2,d:3};
 // The chip blends the four texels around a point that lies u,v texels from the first texel's centre.
 const read=(g,u,v)=>{const i=Math.min(2,Math.floor(u)),j=Math.min(2,Math.floor(v));return mix(mix(g(i,j),g(i+1,j),u-i),mix(g(i,j+1),g(i+1,j+1),u-i),v-j)};
 for(const line of ['w0 = 2.0 - f, w1 = 1.0 + f','p0 = base + ( 1.0 / w0 - 1.0 ) * texel, p1 = base + ( f / w1 + 1.0 ) * texel'])assert(sun.includes(line),line);
 const four=(g,x,y)=>{const w=f=>[2-f,1+f],p=f=>[1/(2-f),2+f/(1+f)],[a,b]=[w(x),w(y)],[u,v]=[p(x),p(y)];let n=0;for(const i of [0,1])for(const j of [0,1])n+=a[i]*b[j]*read(g,u[i],v[j]);return n/9};
 const three=(q,x,y)=>{const g=n=>q(at[n[0]],at[n[1]]);return (g('bb')+g('cb')+g('bc')+g('cc')+mix(g('ab'),g('db'),x)+mix(g('ac'),g('dc'),x)+mix(g('ba'),g('bd'),y)+mix(g('ca'),g('cd'),y)+mix(mix(g('aa'),g('da'),x),mix(g('ad'),g('dd'),x),y))/9};
 for(let p=0;p<65536;p++){const g=(i,j)=>p>>(j*4+i)&1,x=(p*.37)%1,y=(p*.61)%1;assert(Math.abs(four(g,x,y)-three(g,x,y))<1e-9,'pattern '+p)}}
// The shaders get the depth picture with the soft filter and the colour picture otherwise; Three.js itself always draws into its own target.
{const {deepShadow}=await import('./light-cost.mjs'),shadow=new T.DirectionalLight().shadow;assert.equal(shadow.map,null);
 let inside;const renderer={shadowMap:{type:T.PCFSoftShadowMap,render(){shadow.map??=new T.WebGLRenderTarget(8,8);inside=shadow.map}}};deepShadow(renderer);
 renderer.shadowMap.render();assert(inside.depthTexture.isDepthTexture&&inside.texture!==inside.depthTexture);assert.equal(shadow.map.texture,inside.depthTexture);assert.equal(inside.depthTexture.compareFunction,T.LessEqualCompare);
 renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.render();assert.equal(shadow.map.texture,inside.texture);
 let gone=0;inside.addEventListener('dispose',e=>{gone+=e.target===inside});shadow.map.dispose();assert.equal(gone,1);shadow.map=null;assert.equal(shadow.map,null)}
// Every renderer that draws shadows must be prepared, or its soft shadows would read the wrong picture.
{const fs=await import('node:fs'),root=new URL('../',import.meta.url);for(const f of [...fs.readdirSync(root),...fs.readdirSync(new URL('process/',root)).map(n=>'process/'+n)].filter(n=>/\.m?js$/.test(n)&&!/three\.module|test/.test(n))){const code=fs.readFileSync(new URL(f,root),'utf8');if(/new (T|THREE)\.WebGLRenderer/.test(code)&&/shadowMap\.enabled/.test(code))assert(/deepShadow\((renderer|R)\)/.test(code),f)}}
console.log('PASS: fitted sky within',worst.toFixed(5),'and shader changes in place')
