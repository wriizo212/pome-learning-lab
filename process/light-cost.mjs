import * as T from './three.module.min.js';
/*
 The same light for less work per pixel. Lighting is most of the cost of a frame on a
 small graphics chip, so three lookups that rarely change the picture are avoided:
  - the soft light of the sky comes from nine numbers fitted to the sky picture once,
    not from the picture itself (it is so blurred that both give the same colour);
  - rough surfaces take their faint sheen from the same nine numbers;
  - the shadow is not looked up on the side facing away from the sun, which is dark anyway.
 A pixel whose surroundings are all lit or all shaded skips the rest of the shadow samples.
 The lighter tiers use the plain filter and look at five places first. High uses the soft
 filter: sixteen texels with set weights. The graphics chip can compare and blend four texels
 in one read, so four reads placed between the texels give the same sum (see deepShadow).
*/
const C=T.ShaderChunk,ROUGH='.8';
const swap=(chunk,from,to)=>{if(!C[chunk].includes(from))return false;C[chunk]=C[chunk].replace(from,()=>to);return true};
const diffuse='textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 )',gloss='textureCubeUV( envMap, envMapRotation * reflectVec, roughness )';
// Everything or nothing: if a newer Three.js changes these lines, the normal lighting stays.
const ready=C.envmap_physical_pars_fragment.includes(diffuse)&&C.envmap_physical_pars_fragment.includes(gloss)&&C.lights_fragment_begin.includes('#if defined( USE_LIGHT_PROBES )');
if(ready){
 C.lights_pars_begin+='\n#ifdef USE_LIGHT_PROBES\nvec4 skyAt( vec3 n ) { return vec4( shGetIrradianceAt( n, lightProbe ), 1.0 ); }\n#endif\n';
 swap('envmap_physical_pars_fragment',diffuse,'SKY_DIFFUSE');swap('envmap_physical_pars_fragment',gloss,'SKY_GLOSS');
 C.envmap_physical_pars_fragment=`#ifdef USE_LIGHT_PROBES
vec4 skyAt( vec3 n );
#define SKY_DIFFUSE skyAt( envMapRotation * worldNormal )
#define SKY_GLOSS ( roughness >= ${ROUGH} ? skyAt( envMapRotation * reflectVec ) : ${gloss} )
#else
#define SKY_DIFFUSE ${diffuse}
#define SKY_GLOSS ${gloss}
#endif
`+C.envmap_physical_pars_fragment;
 // The probe stands in for the sky picture, so it must not be added a second time.
 swap('lights_fragment_begin','#if defined( USE_LIGHT_PROBES )','#if 0')
}
swap('lights_fragment_begin','receiveShadow ) ? getShadow( directionalShadowMap','receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ) ? getShadow( directionalShadowMap');
{
 const chunk=C.shadowmap_pars_fragment,at=chunk.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),end=chunk.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
 const tap=(x,y)=>`texture2DCompare( shadowMap, shadowCoord.xy + vec2( ${x}, ${y} ), shadowCoord.z )`;
 if(at>=0&&end>at)C.shadowmap_pars_fragment=chunk.slice(0,at)+chunk.slice(at,end).replace('shadow = (',()=>`float near = ${tap('dx0','dy0')} + ${tap('dx1','dy0')} + ${tap('dx0','dy1')} + ${tap('dx1','dy1')} + ${tap('0.0','0.0')};
			if ( near < 0.5 || near > 4.5 ) shadow = near * 0.2; else shadow = (`)+chunk.slice(end)
}
// The soft filter for the sun, read from the depth picture itself. Weights along one axis are 1-f, 1, 1, f:
// one read between the first pair and one between the second, in both directions.
const softSun=`
	#if NUM_DIR_LIGHT_SHADOWS > 0 && defined( SHADOWMAP_TYPE_PCF_SOFT )
	float getShadow( highp sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		vec3 at = shadowCoord.xyz / shadowCoord.w;
		at.z += shadowBias;
		if ( at.x < 0.0 || at.x > 1.0 || at.y < 0.0 || at.y > 1.0 || at.z > 1.0 ) return 1.0;
		vec2 texel = 1.0 / shadowMapSize, f = fract( at.xy * shadowMapSize + 0.5 ), base = at.xy - f * texel;
		vec2 w0 = 2.0 - f, w1 = 1.0 + f, p0 = base + ( 1.0 / w0 - 1.0 ) * texel, p1 = base + ( f / w1 + 1.0 ) * texel;
		float shadow = w0.x * w0.y * textureLod( shadowMap, vec3( p0, at.z ), 0.0 ) + w1.x * w0.y * textureLod( shadowMap, vec3( p1.x, p0.y, at.z ), 0.0 )
			+ w0.x * w1.y * textureLod( shadowMap, vec3( p0.x, p1.y, at.z ), 0.0 ) + w1.x * w1.y * textureLod( shadowMap, vec3( p1, at.z ), 0.0 );
		return mix( 1.0, shadow * ( 1.0 / 9.0 ), shadowIntensity );
	}
	#endif
`;
let deep=false;
{
 const own='uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];',from='float getShadow( sampler2D shadowMap',chunk=C.shadowmap_pars_fragment;
 if(chunk.includes(own)&&chunk.includes(from)){
  swap('shadowmap_pars_fragment',own,`#ifdef SHADOWMAP_TYPE_PCF_SOFT
		uniform highp sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
		${own}
		#endif`);
  deep=swap('shadowmap_pars_fragment',from,softSun+from)
 }
}
// Three.js draws the shadow into a colour picture and hands that one to the shaders. The sun's
// shadow also keeps its depth picture here, and the shaders get that one while the soft filter is on.
// Every renderer with shadows calls deepShadow once, before its first frame.
let drawing=false,soft=false;
Object.defineProperty(new T.DirectionalLight().shadow.constructor.prototype,'map',{configurable:true,
 get(){return this.kept?drawing?this.kept:this.shown:null},
 set(target){
  this.kept=target;if(!target)return;
  const depth=target.depthTexture=new T.DepthTexture(target.width,target.height,T.UnsignedIntType);
  depth.compareFunction=T.LessEqualCompare;depth.minFilter=depth.magFilter=T.LinearFilter;
  this.shown=Object.create(target,{texture:{get:()=>soft?depth:target.texture},dispose:{value:()=>target.dispose()}})
 }});
export function deepShadow(renderer){
 const map=renderer.shadowMap,draw=map.render;
 map.render=function(...all){drawing=true;soft=deep&&map.type===T.PCFSoftShadowMap;try{return draw.apply(this,all)}finally{drawing=false}};
 return renderer
}
// The shadow picture has one size only. Saying so lets the graphics chip really skip the reads above.
swap('shadowmap_pars_fragment','unpackRGBAToDepth( texture2D( depths, uv ) )','unpackRGBAToDepth( textureLod( depths, uv, 0.0 ) )');

const basis=(x,y,z)=>[.886227,1.023328*y,1.023328*z,1.023328*x,.858086*x*y,.858086*y*z,.743125*z*z-.247708,.858086*x*z,.429043*(x*x-y*y)];
// Least squares fit of nine colours to samples on an even grid of directions.
export function fitSky(pixels,w,h){
 const A=Array.from({length:9},()=>new Float64Array(12));
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const B=basis(...direction((i+.5)/w,(j+.5)/h)),at=(j*w+i)*4;
  for(let r=0;r<9;r++){for(let c=0;c<9;c++)A[r][c]+=B[r]*B[c];for(let c=0;c<3;c++)A[r][9+c]+=B[r]*pixels[at+c]}
 }
 for(let i=0;i<9;i++){
  let best=i;for(let r=i;r<9;r++)if(Math.abs(A[r][i])>Math.abs(A[best][i]))best=r;[A[i],A[best]]=[A[best],A[i]];
  for(let r=0;r<9;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<12;c++)A[r][c]-=f*A[i][c]}
 }
 return A.map((r,i)=>[0,1,2].map(c=>r[9+c]/r[i]))
}
export const direction=(u,v)=>{const a=u*Math.PI*2,y=1-2*v,s=Math.sqrt(Math.max(0,1-y*y));return [s*Math.cos(a),y,s*Math.sin(a)]};
export const skyValue=(fit,x,y,z)=>[0,1,2].map(c=>basis(x,y,z).reduce((n,b,i)=>n+b*fit[i][c],0));

const W=32,H=16;
export function skyProbe(renderer,scene,texture){
 if(!ready||!renderer.extensions.has('EXT_color_buffer_float')||!texture?.image?.height)return null;
 const h=texture.image.height,top=Math.log2(h)-2,target=new T.WebGLRenderTarget(W,H,{type:T.FloatType,depthBuffer:false});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{envMap:{value:texture}},depthTest:false,toneMapped:false,
  defines:{ENVMAP_TYPE_CUBE_UV:'',CUBEUV_TEXEL_WIDTH:1/(3*Math.max(2**top,112)),CUBEUV_TEXEL_HEIGHT:1/h,CUBEUV_MAX_MIP:top.toFixed(1)},
  vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 at;uniform sampler2D envMap;\n#include <cube_uv_reflection_fragment>\nvoid main(){float a=at.x*6.28318531,y=1.-2.*at.y,s=sqrt(max(0.,1.-y*y));gl_FragColor=textureCubeUV(envMap,vec3(s*cos(a),y,s*sin(a)),1.);}'}));
 const before=renderer.getRenderTarget(),probe=new T.LightProbe(),pixels=new Float32Array(W*H*4);
 renderer.setRenderTarget(target);renderer.render(quad,new T.Camera());renderer.setRenderTarget(before);
 scene.add(probe);
 // Read without holding the page. The scene is still being built when the answer comes.
 probe.ready=renderer.readRenderTargetPixelsAsync(target,0,0,W,H,pixels).then(()=>{
  const fit=fitSky(pixels,W,H);if(fit.flat().some(v=>!Number.isFinite(v)))throw Error('sky fit');
  fit.forEach((v,i)=>probe.sh.coefficients[i].set(...v))
 }).catch(()=>probe.removeFromParent()).finally(()=>{target.dispose();quad.geometry.dispose();quad.material.dispose()});
 return probe
}
