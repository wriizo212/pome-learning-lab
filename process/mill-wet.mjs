import * as T from './three.module.min.js';
import {canvas,rippleNormal} from './life.mjs?v=lab102';
import {hash,mod,pieces} from './mill-parts.mjs?v=lab102';
/*
 A mill floor is never quite dry. Thin puddles lie where water really drips: under the steriliser,
 beside the hot tank and at the spinning cones. They mirror the light of the open side, and drops
 fall into them. One draw for the puddles, one for the drops and one for their rings.
*/
// All on open floor, between the machines and the drain or in front of it (the drain is z 1.5 to 2.15).
// x, z, length, width, how brown (0 water, 1 oily)
const WET=[[-13.5,1.14,2.3,.55,.4],[-15.7,1.16,1.3,.48,.3],[-12.3,2.78,2.1,.85,.35],[-.4,1.16,1.5,.5,.9],[2.5,2.8,2.0,.8,.7],[6.6,1.15,1.3,.5,.75],[9.5,2.78,2.5,.9,.1],[8.7,1.3,1.1,.4,.1],[19.4,1.15,1.3,.55,.5],[20.7,2.75,1.8,.8,.35],[-19.0,2.7,1.7,.8,.15]];
// where drops fall from, and into which puddle
const DRIPS=[[-13.9,1.14,1.1,0],[-12.9,1.16,.95,0],[-15.6,1.16,1.0,1],[6.5,1.15,1.1,5],[8.8,1.3,1.2,7],[19.3,1.15,1.0,8]];
// One draw for a list of puddles. ink: the colour of clear and of brown water. Without a mirror of their own they reflect the sky.
let blots=null;const blotch=()=>blots??=canvas(256,(g,s)=>{const d=g.createImageData(s,s),n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,k=y-j,u=f*f*(3-2*f),v=k*k*(3-2*k),h=(a,b)=>hash(a*7.13+b*91.7);return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){const X=x/s*2-1,Y=y/s*2-1,e=n(x/46,y/46)*.7+n(x/19+9,y/19)*.3,k=1-Math.hypot(X,Y)-.62*e,sm=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)},q=(y*s+x)*4;d.data[q]=d.data[q+1]=d.data[q+2]=sm(k*13)*255;d.data[q+3]=Math.max(1,sm((k+.10)*4.2)*255)}g.putImageData(d,0,0)});
export function pools(scene,WET,{y=0,ink=[0x20282a,0x2e1808],name='wet'}={}){
 const pos=[],uv=[],col=[],nor=[],idx=[],c=new T.Color(),dry=new T.Color(ink[0]),oily=new T.Color(ink[1]);
 WET.forEach(([x,z,l,w,b],i)=>{const o=pos.length/3,a=(hash(i)-.5)*.5,C=Math.cos(a),S=Math.sin(a);c.copy(dry).lerp(oily,b);for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){const X=(u-.5)*l*1.35,Z=(v-.5)*w*1.6;pos.push(x+X*C-Z*S,y+.014+i*.0002,z+X*S+Z*C);uv.push(i%2?1-u:u,v);col.push(c.r,c.g,c.b);nor.push(0,1,0)}idx.push(o,o+2,o+1,o,o+3,o+2)});
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);
 const ripple=rippleNormal(256),mat=new T.MeshStandardMaterial({map:new T.CanvasTexture(blotch()),vertexColors:true,transparent:true,opacity:.62,depthWrite:false,roughness:.03,metalness:0,envMapIntensity:2.3,normalMap:ripple,normalScale:new T.Vector2(.035,.035),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
 // The picture holds two shapes: the water (red) and the damp concrete around it (alpha). Damp concrete only gets darker; water also mirrors.
 mat.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','vec4 wetMap=texture2D(map,vMapUv);diffuseColor.a*=wetMap.a*mix(.62,1.,wetMap.r);').replace('#include <opaque_fragment>','gl_FragColor=vec4(totalDiffuse*diffuseColor.a+totalSpecular*wetMap.r,diffuseColor.a);')};mat.customProgramCacheKey=()=>'mill-wet';
 const m=new T.Mesh(geo,mat);m.receiveShadow=true;m.renderOrder=1;m.name=name;scene.add(m);return {m,mat}
}
export function wetFloor(scene){
 const {m,mat}=pools(scene,WET);
 const drops=pieces(scene,new T.SphereGeometry(.013,8,6),new T.MeshStandardMaterial({color:0xcfd6cc,roughness:.06,metalness:.1}),DRIPS.length),rings=pieces(scene,new T.RingGeometry(.86,1,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xe8f0ea,transparent:true,opacity:.30,depthWrite:false}),DRIPS.length*2);rings.mesh.renderOrder=2;
 // One look at the hall from the floor, taken when the mill is built, is what the water mirrors.
 function mirror(renderer,size=256){const box=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType}),eye=new T.CubeCamera(.15,70,box);eye.position.set(4,.55,2.5);m.visible=false;const tone=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;eye.update(renderer,scene);renderer.toneMapping=tone;m.visible=true;const soft=new T.PMREMGenerator(renderer),env=soft.fromCubemap(box.texture);soft.dispose();box.dispose();mat.envMap=env.texture;mat.needsUpdate=true}
 return {mesh:m,mirror,step(t){DRIPS.forEach(([x,z,h],i)=>{const u=mod(t*(.55+.25*hash(i))+hash(i+4),1),fall=u/.32;if(fall<1)drops.set(i,x,h*(1-fall*fall)+.02,z,0,0,0,1,1.7,1);else drops.hide(i);for(let k=0;k<2;k++){const r=(u-.32-k*.10)/.5;if(r>0&&r<1)rings.set(i*2+k,x,.024,z,0,0,0,.03+.17*r,1,.03+.17*r);else rings.hide(i*2+k)}});drops.done();rings.done()}}
}
