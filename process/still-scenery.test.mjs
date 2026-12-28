import test from 'node:test';import assert from 'node:assert/strict';import * as T from './three.module.min.js';
import {fixedParts,stillScenery} from './still-scenery.mjs';import {isLarge,drawSmooth,smoothEdges} from './smooth-edges.mjs';
const part=(name,o={})=>{const m=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial(o));m.name=name;return m};
function kit(){
 const log=[],gl={bindFramebuffer(){},blitFramebuffer(){log.push('copy')}};let to=null;
 const r={shadowMap:{needsUpdate:false},toneMappingExposure:1,autoClear:true,info:{render:{frame:0},autoReset:true},getContext:()=>gl,getRenderTarget:()=>to,setRenderTarget(t){to=t},properties:{get:()=>({})},getDrawingBufferSize:v=>v.set(1600,900),compile(){},render(s,c){log.push(r.autoClear?'part':'rest')}};
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),yard=part('yard-C'),sun=new T.DirectionalLight();scene.add(yard,sun);scene.updateMatrixWorld();
 const still=stillScenery(r,scene,fixedParts(scene),()=>log.push('whole'));to=new T.WebGLRenderTarget(1600,900);
 const go=n=>{log.length=0;for(let i=0;i<n;i++)still.draw(camera);return log.join(' ')};return {r,log,scene,camera,yard,sun,still,go}
}
test('only the large picture takes the light way',()=>{assert.equal(isLarge(900,429),false);assert.equal(isLarge(1920,1080),true)});
test('parts that turn, see-through parts and unnamed parts are not kept',()=>{const s=new T.Scene();s.add(part('yard-C'),part('rotor-D'),part('acfan-D'),part('person'));assert.deepEqual(fixedParts(s).map(m=>m.name),['yard-C']);
 const k=kit();k.yard.material.transparent=true;assert.ok(!k.go(6).includes('copy'))});
test('a scene at rest is copied; every change draws it whole again',()=>{const k=kit();assert.equal(k.go(5),'whole whole whole part copy rest copy rest');assert.equal(k.go(2),'copy rest copy rest');
 const ends=[()=>{k.camera.matrixWorld.elements[12]+=.5},()=>{k.sun.intensity=.4},()=>{k.yard.material.color.set('red')},()=>{k.yard.visible=false;const b=part('shell-A');k.scene.add(b)},()=>{k.yard.visible=true},()=>{k.r.toneMappingExposure=1.2},()=>{k.scene.fog=new T.Fog(0xffffff,1,9)}];
 for(const f of ends){f();assert.equal(k.go(1),'whole',f.toString());k.go(6)}
 k.r.shadowMap.needsUpdate=true;assert.equal(k.go(1),'whole');k.r.shadowMap.needsUpdate=false;assert.equal(k.go(1),'whole')});
test('the scene is left as it was',()=>{const k=kit();k.scene.background=new T.Color('teal');k.go(8);assert.equal(k.yard.layers.mask&1,1);assert.equal(k.camera.layers.mask,1);assert.ok(k.scene.background.isColor);assert.equal(k.r.autoClear,true);assert.equal(k.scene.matrixWorldAutoUpdate,true)});
test('a renderer without light edges draws as before',()=>{let n=0;drawSmooth({},()=>n++);assert.equal(n,1)});
test('light edges draw once into the target and once to the page',()=>{const k=kit();k.r.setRenderTarget(null);const seen=[];smoothEdges(k.r);k.r.render=()=>seen.push(k.r.getRenderTarget()?'target':'page');drawSmooth(k.r,()=>k.r.render());assert.deepEqual(seen,['target','page'])});
