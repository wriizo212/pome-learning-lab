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
 filter and looks at half of its sixteen texels, set like the black squares of a chessboard,
 so that even a thin rail is met. Where any of them differ, all sixteen count as before.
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
{
 // Named by column and row: a is one texel before, b and c are the middle two, d is one after.
 const chunk=C.shadowmap_pars_fragment,at=chunk.indexOf('shadow = (',chunk.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )')),end=chunk.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
 const X={a:'-dx',b:'0.0',c:'dx',d:'2.0 * dx'},Y={a:'-dy',b:'0.0',c:'dy',d:'2.0 * dy'};
 const read=list=>list.split(' ').map(n=>`float ${n} = texture2DCompare( shadowMap, uv + vec2( ${X[n[0]]}, ${Y[n[1]]} ), shadowCoord.z );`).join('\n');
 if(at>0&&end>at&&chunk.slice(at,end).split('texture2DCompare').length===17)C.shadowmap_pars_fragment=chunk.slice(0,at)+`
${read('aa ca bb db ac cc bd dd')}
float seen = aa + ca + bb + db + ac + cc + bd + dd;
if ( seen < 0.5 || seen > 7.5 ) shadow = seen * 0.125; else {
${read('ba da ab cb bc dc ad cd')}
shadow = ( bb + cb + bc + cc + mix( ab, db, f.x ) + mix( ac, dc, f.x ) + mix( ba, bd, f.y ) + mix( ca, cd, f.y ) + mix( mix( aa, da, f.x ), mix( ad, dd, f.x ), f.y ) ) * ( 1.0 / 9.0 );
}
`+chunk.slice(end)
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
