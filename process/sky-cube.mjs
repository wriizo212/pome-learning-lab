import * as T from './three.module.min.js';
import './light-cost.mjs?v=lab64';
/*
 The sky for shiny surfaces, as a picture on six faces that the graphics chip finds and blends by
 itself. The sky picture of Three.js holds the same colours in one flat sheet, so every pixel must
 work out the face, the place on it and two sizes to blend. Each size here is copied once from that
 sheet, at the roughness that belongs to it, so a surface shows the same sky for less work.
 Three.js declares a plain cube for a kind of mapping it does not know, and leaves it alone.
*/
export const KIND=9100;
const C=T.ShaderChunk,TOP=8;
// Which size holds which roughness: the sharp ones as Three.js spaces them, then .4, .8 and 1.
export const roughAt=level=>{const m=TOP-level;return m>=4?2**(-m/2)/1.16:m===3?.4:m===2?.8:1};
export const levelAt=r=>r<.21?Math.max(0,TOP+2*Math.log2(1.16*Math.max(r,.01))):r<.4?4+(r-.21)/.19:r<.8?5+(r-.4)*2.5:6+(r-.8)*5;
const LEVEL='roughness < 0.21 ? max( 0.0, 8.0 + 2.0 * log2( 1.16 * max( roughness, 0.01 ) ) ) : roughness < 0.4 ? 4.0 + ( roughness - 0.21 ) / 0.19 : roughness < 0.8 ? 5.0 + ( roughness - 0.4 ) * 2.5 : 6.0 + ( roughness - 0.8 ) * 5.0';
const soft=`#elif defined( ENVMAP_TYPE_CUBE )
			vec3 at = envMapRotation * inverseTransformDirection( normal, viewMatrix );
			#ifdef USE_LIGHT_PROBES
				return PI * skyAt( at ).rgb * envMapIntensity;
			#else
				return PI * textureLod( envMap, at, 7.0 ).rgb * envMapIntensity;
			#endif
		`,shiny=`#elif defined( ENVMAP_TYPE_CUBE )
			vec3 bounce = inverseTransformDirection( normalize( mix( reflect( - viewDir, normal ), normal, roughness * roughness ) ), viewMatrix );
			return textureLod( envMap, envMapRotation * bounce, ${LEVEL} ).rgb * envMapIntensity;
		`;
export const ready=(()=>{
 const name='envmap_physical_pars_fragment',chunk=C[name],none=/#else\s*return vec3\( 0\.0 \);\s*#endif/;
 const a=chunk.indexOf('vec3 getIBLIrradiance'),b=chunk.indexOf('vec3 getIBLRadiance'),c=chunk.indexOf('#ifdef USE_ANISOTROPY',b);
 if(a<0||b<a||c<b||!chunk.includes('skyAt'))return false;
 const one=chunk.slice(a,b),two=chunk.slice(b,c);if(!none.test(one)||!none.test(two))return false;
 const maps=C.lights_fragment_maps,only='defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )';if(!maps.includes(only))return false;
 C.lights_fragment_maps=maps.replace(only,'defined( STANDARD ) && ( defined( ENVMAP_TYPE_CUBE_UV ) || defined( ENVMAP_TYPE_CUBE ) )');
 C[name]=chunk.slice(0,a)+one.replace(none,s=>soft+s)+two.replace(none,s=>shiny+s)+chunk.slice(c);return true
})();
// Face by face, the direction of each point as the graphics chip numbers them.
const faces=['vec3(1.,-p.y,-p.x)','vec3(-1.,-p.y,p.x)','vec3(p.x,1.,p.y)','vec3(p.x,-1.,-p.y)','vec3(p.x,-p.y,1.)','vec3(-p.x,-p.y,-1.)'];
export function skyCube(renderer,texture){
 const h=texture?.image?.height;
 if(!ready||h!==4*2**TOP||!renderer.extensions.has('EXT_color_buffer_float'))return null;
 const size=2**TOP,target=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,depthBuffer:false,generateMipmaps:false,magFilter:T.LinearFilter,minFilter:T.LinearMipmapLinearFilter});
 target.texture.mapping=KIND;target.texture.mipmaps=Array.from({length:TOP+1},()=>({}));target.texture.name='sky-cube';target.texture.userData.sheet=texture;
 const uniforms={envMap:{value:texture},rough:{value:0},face:{value:0}},quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,toneMapped:false,
  defines:{ENVMAP_TYPE_CUBE_UV:'',CUBEUV_TEXEL_WIDTH:1/(3*Math.max(size,112)),CUBEUV_TEXEL_HEIGHT:1/h,CUBEUV_MAX_MIP:TOP.toFixed(1)},
  vertexShader:'varying vec2 at;void main(){at=uv*2.-1.;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 at;uniform sampler2D envMap;uniform float rough;uniform int face;\n#include <cube_uv_reflection_fragment>\nvoid main(){vec2 p=at;vec3 d=${faces.map((f,i)=>i<5?`face==${i}?${f}:`:f).join('')};gl_FragColor=vec4(textureCubeUV(envMap,normalize(d),rough).rgb,1.);}`}));
 const camera=new T.Camera(),before=renderer.getRenderTarget();quad.frustumCulled=false;
 try{
  for(let level=0;level<=TOP;level++){
   const side=size>>level;target.viewport.set(0,0,side,side);target.scissor.set(0,0,side,side);uniforms.rough.value=roughAt(level);
   for(let face=0;face<6;face++){uniforms.face.value=face;renderer.setRenderTarget(target,face,level);renderer.render(quad,camera)}
  }
 }catch(e){console.warn('Sky faces skipped',e);target.dispose();return null}
 finally{renderer.setRenderTarget(before);quad.geometry.dispose();quad.material.dispose()}
 return target.texture
}
