import test from 'node:test';import assert from 'node:assert/strict';
globalThis.self??=globalThis;
const T=await import('./three.module.min.js'),{ready,roughAt,levelAt}=await import('./sky-cube.mjs'),{depthFirst,hides}=await import('./depth-first.mjs');
test('the changes to Three.js found their place, and the old way stays for other pictures',()=>{
 const c=T.ShaderChunk.envmap_physical_pars_fragment;assert.equal(ready,true);
 assert.equal(c.split('#elif defined( ENVMAP_TYPE_CUBE )').length,3);assert(c.includes('SKY_GLOSS'));
 assert(T.ShaderChunk.lights_fragment_maps.includes('|| defined( ENVMAP_TYPE_CUBE )'),'the soft light of the sky is kept')});
test('each size of the sky is read at the roughness it was made for',()=>{
 for(let l=0;l<=7;l++)assert(Math.abs(levelAt(roughAt(l))-l)<.09,l+' '+levelAt(roughAt(l)));
 for(let r=.01,last=-1;r<=1;r+=.01){const l=levelAt(r);assert(l>=last-.09&&l<=7.001);last=l}});
const world=()=>{const scene=new T.Scene(),sun=new T.DirectionalLight(),m=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());scene.background=new T.Color(1,0,0);scene.add(sun,m);
 const seen=[],camera=new T.PerspectiveCamera(),renderer={autoClearDepth:true,shadowMap:{needsUpdate:true},info:{render:{frame:0}},render(s,c){this.info.render.frame++;seen.push({over:!!s.overrideMaterial,back:s.background,shadow:this.shadowMap.needsUpdate,clear:this.autoClearDepth,mesh:m.layers.test(c.layers),sun:sun.layers.test(c.layers)})}};return {scene,m,seen,camera,renderer}};
test('depth first, then the picture, and everything is put back',()=>{const {scene,m,seen,camera,renderer}=world(),show=depthFirst(renderer,scene,[m]);show(camera);
 assert.deepEqual(seen.map(s=>[s.over,!!s.back,s.shadow,s.clear,s.mesh,s.sun]),[[true,false,false,true,true,true],[false,true,true,false,true,true]]);
 assert.equal(camera.layers.mask,1);assert.equal(renderer.autoClearDepth,true);assert.equal(scene.overrideMaterial,null);assert.equal(scene.matrixWorldAutoUpdate,true);assert.equal(renderer.info.render.frame,1,'one picture counts as one frame')});
test('a see-through, cut or exchanged model never hides anything',()=>{const {scene,m,seen,camera,renderer}=world(),own=m.material,show=depthFirst(renderer,scene,[m]);
 for(const [k,v,back] of [['transparent',true,false],['alphaTest',.5,0],['visible',false,true],['side',T.DoubleSide,T.FrontSide],['clippingPlanes',[1],null]]){own[k]=v;assert.equal(hides(m,own),false,k);seen.length=0;show(camera);assert.equal(seen.length,1,k);own[k]=back}
 m.material=own.clone();seen.length=0;show(camera);assert.equal(seen.length,1);m.material=own;seen.length=0;show(camera);assert.equal(seen.length,2)});
test('an error while drawing leaves the scene as it was',()=>{const {scene,m,camera,renderer}=world(),show=depthFirst(renderer,scene,[m]);renderer.render=()=>{throw Error('lost')};assert.throws(()=>show(camera));assert.equal(scene.overrideMaterial,null);assert.equal(camera.layers.mask,1);assert(scene.background)});
