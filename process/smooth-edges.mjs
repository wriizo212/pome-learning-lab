import * as T from './three.module.min.js';
/*
 Smooth edges at a price that fits the picture.

 Four samples in every pixel give the best edges, and a picture inside the page keeps them. On a full
 screen they cost as much as half of the scene. A large picture is therefore drawn once per pixel into
 a texture, and one pass finds the edges in it and blends only the pixels on them. Flat areas, textures
 and lettering stay as they were drawn.
 The scene draws into the texture with the same shaders as on the screen (tone mapped, sRGB), so
 changing the way needs no new programs for it.
*/
const VERT='uniform float part;out vec2 v;void main(){v=uv*part;gl_Position=vec4(position.xy,0.,1.);}';
// Follow an edge both ways until it ends; the nearer end says how much of the next pixel belongs here.
const FRAG=`in vec2 v;layout(location=0) out vec4 o;uniform sampler2D map;uniform vec2 px;uniform float soft;
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}float at(vec2 p){return L(textureLod(map,p,0.).rgb);}
const float STEP[5]=float[5](1.,1.5,2.,4.,8.);
void main(){vec4 mid=textureLod(map,v,0.);float m=L(mid.rgb),n=at(v+vec2(0.,px.y)),s=at(v-vec2(0.,px.y)),e=at(v+vec2(px.x,0.)),w=at(v-vec2(px.x,0.));
 float hi=max(m,max(max(n,s),max(e,w))),lo=min(m,min(min(n,s),min(e,w))),span=hi-lo;if(span<max(.06,hi*.166)){o=vec4(mid.rgb,1.);return;}
 float ne=at(v+px),nw=at(v+vec2(-px.x,px.y)),se=at(v+vec2(px.x,-px.y)),sw=at(v-px);
 float across=abs(nw+sw-2.*w)+2.*abs(n+s-2.*m)+abs(ne+se-2.*e),along=abs(nw+ne-2.*n)+2.*abs(w+e-2.*m)+abs(sw+se-2.*s);bool flat_=across>=along;
 float a=flat_?s:w,b=flat_?n:e,ga=abs(a-m),gb=abs(b-m),stepTo=flat_?px.y:px.x,half_;if(ga>=gb){stepTo=-stepTo;half_=.5*(a+m);}else half_=.5*(b+m);
 float grad=.25*max(ga,gb);vec2 p=v+(flat_?vec2(0.,stepTo*.5):vec2(stepTo*.5,0.)),d=flat_?vec2(px.x,0.):vec2(0.,px.y),p1=p-d,p2=p+d;float e1=0.,e2=0.;bool r1=false,r2=false;
 for(int i=0;i<5;i++){if(!r1){e1=at(p1)-half_;r1=abs(e1)>=grad;}if(!r2){e2=at(p2)-half_;r2=abs(e2)>=grad;}if(r1&&r2)break;if(!r1)p1-=d*STEP[i];if(!r2)p2+=d*STEP[i];}
 float d1=flat_?v.x-p1.x:v.y-p1.y,d2=flat_?p2.x-v.x:p2.y-v.y;bool first=d1<d2;float k=.5-min(d1,d2)/(d1+d2);bool below=m<half_;if(((first?e1:e2)<0.)==below)k=0.;
 float mean=(2.*(n+s+e+w)+ne+nw+se+sw)/12.,sub=smoothstep(0.,1.,clamp(abs(mean-m)/span,0.,1.));k=max(k,sub*sub*soft);
 vec2 q=v+(flat_?vec2(0.,k*stepTo):vec2(k*stepTo,0.));o=vec4(textureLod(map,q,0.).rgb,1.);}`;
// From this many pixels on, a picture is drawn the light way.
export const LARGE=700000;
export const isLarge=(w,h)=>w*h>=LARGE;
const makers=new WeakMap();
export function smoothEdges(renderer,{soft=.5}={}){
 const size=new T.Vector2();let target=null,scale=1,drawing=false,parted=false,small=0,on=true;
 const pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:'precision highp float;in vec3 position;in vec2 uv;'+VERT,fragmentShader:'precision highp float;'+FRAG,uniforms:{map:{value:null},px:{value:new T.Vector2()},soft:{value:soft},part:{value:1}},depthTest:false,depthWrite:false,toneMapped:false}));pass.frustumCulled=false;
 const stage=new T.Scene(),eye=new T.Camera();stage.add(pass);
 function ready(){
  if(!target){target=new T.WebGLRenderTarget(size.x,size.y,{generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
   // Tone mapping and sRGB are applied while the scene is drawn, as on the screen.
   target.isXRRenderTarget=true;target.texture.colorSpace=T.SRGBColorSpace;target.texture.internalFormat='RGBA8'}
  if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y);
  target.viewport.set(0,0,Math.round(size.x*scale),Math.round(size.y*scale));target.scissor.copy(target.viewport);target.scissorTest=false
 }
 function draw(render){
  renderer.getDrawingBufferSize(size);
  if(!on||drawing||!isLarge(size.x,size.y)||renderer.getRenderTarget()){
   // The pass is linked quietly beforehand, so opening the full screen does not wait for it.
   if(small<240&&++small===240)renderer.compile(stage,eye);
   // Back in the page for a while: give the memory back.
   if(target&&!drawing&&++small>840){target.dispose();target=null;small=240}
   render();return}
  small=Math.min(small,240);ready();drawing=true;
  try{renderer.setRenderTarget(target);render()}finally{drawing=false;renderer.setRenderTarget(null);if(parted){parted=false;const k=renderer.getPixelRatio();renderer.setScissorTest(false);renderer.setViewport(0,0,size.x/k,size.y/k)}}
  const u=pass.material.uniforms,auto=renderer.info.autoReset;u.map.value=target.texture;u.px.value.set(1/size.x,1/size.y);u.part.value=scale;
  renderer.info.autoReset=false;try{renderer.render(stage,eye)}finally{renderer.info.autoReset=auto}
 }
 // One part of the picture, in page pixels from the lower left, for two worlds side by side.
 function part(x,y,w,h){
  scale=1;
  renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);if(!drawing)return;
  parted=true;  const k=renderer.getPixelRatio();target.viewport.set(x*k,y*k,w*k,h*k).floor();target.scissor.copy(target.viewport);target.scissorTest=true;renderer.setRenderTarget(target)
 }
 const api={draw,part,pass,get target(){return target},get scale(){return scale},set scale(v){scale=v},get on(){return on},set on(v){on=v}};makers.set(renderer,api);return api
}
export const edgesOf=renderer=>makers.get(renderer);
export const part=(renderer,x,y,w,h)=>{const e=makers.get(renderer);if(e)e.part(x,y,w,h);else{renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h)}};
// Draw with light edges where the renderer has them, and as before where it has not.
export const drawSmooth=(renderer,render)=>{const e=makers.get(renderer);if(e)e.draw(render);else render()};
