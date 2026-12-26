import * as T from './three.module.min.js';

// Tileable wave slopes and a turbulence mask packed into one small texture.
// No reflection camera, framebuffer copy or per-frame height uploads.
let ripples;
function slopes(){
 if(ripples)return ripples;
 const n=128,a=new Uint8Array(n*n*4),h=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x*2*Math.PI/n,v=y*2*Math.PI/n;
  h[y*n+x]=Math.sin(3*u+4*v+Math.sin(5*v))+.58*Math.cos(7*u-4*v+.9*Math.sin(6*u+3*v))+.29*Math.sin(11*u+9*v+Math.cos(8*v))+.14*Math.cos(19*v-17*u)
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x;
  a[i*4]=T.MathUtils.clamp(128+85*(h[y*n+((x+1)%n)]-h[y*n+((x+n-1)%n)]),0,255);
  a[i*4+1]=T.MathUtils.clamp(128+85*(h[(y+1)%n*n+x]-h[(y+n-1)%n*n+x]),0,255);
  a[i*4+2]=128+h[i]*56;a[i*4+3]=255
 }
 ripples=new T.DataTexture(a,n,n);ripples.wrapS=ripples.wrapT=T.RepeatWrapping;
 ripples.generateMipmaps=true;ripples.minFilter=T.LinearMipmapLinearFilter;ripples.magFilter=T.LinearFilter;ripples.needsUpdate=true;
 return ripples
}
export function waterMaterial({color,opacity,calm,rows,spot,rough},time){
 const uniforms={
  weather:{value:new T.Vector3()},clock:time,noiseMap:{value:slopes()},tint:{value:new T.Color(color)},alpha:{value:opacity},
  source:{value:new T.Vector4(...spot)},rows:{value:new T.Vector3(rows[0]??99,rows[1]??99,rows[2]??99)},
  murk:{value:0},chop:{value:calm},gloss:{value:rough<.1?1:0}
 };
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
   uniform float clock,chop;
   uniform vec4 source;uniform vec3 rows;
   varying vec3 wp;varying vec2 motion;
   void main(){
    wp=(modelMatrix*vec4(position,1.)).xyz;
    vec3 dr=abs(rows-wp.zzz);
    float aerate=max(0.,1.-min(min(dr.x,dr.y),dr.z)*5.);
    float d=length(wp.xz-source.xy);
    float impact=source.w*max(0.,1.-d/source.z);
    motion=vec2(aerate,impact);
    wp.y+=(.004+.007*chop)*sin(8.*wp.x+3.*wp.z+clock*2.4)
          +(.003+.009*aerate)*sin(13.*wp.z-8.*wp.x-clock*4.)
          +.024*impact*cos(38.*d-clock*7.);
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
  fragmentShader:`
   uniform sampler2D noiseMap;
   uniform vec3 weather;uniform float clock,alpha,chop,gloss,murk;
   uniform vec4 source;uniform vec3 tint;
   varying vec3 wp;varying vec2 motion;
   void main(){
    vec2 p=wp.xz;
    // Match the draw-off strainer and inlet to the visible flow paths.
    vec2 outlet=p-vec2(4.74,.7);
    float radius=length(outlet);
    vec2 tangent=vec2(-outlet.y,outlet.x)/max(.05,radius);
    float swirl=gloss*(1.-smoothstep(.04,.71,radius));
    p-=tangent*swirl*(.17+.045*cos(23.*radius-clock*3.));
    vec3 a=texture2D(noiseMap,p*.89+clock*vec2(-.041,.035)).rgb;
    vec3 b=texture2D(noiseMap,p.yx*vec2(1.76,-2.07)+clock*vec2(.024,.057)+a.rg*.046).rgb;
    float agitation=motion.x*(1.-.82*weather.z)+motion.y;
    // Rain contact rings. Random phase and centre per world-space cell.
    float rain=weather.x;
    float impactRing=0.;
    if(rain>.001){
     vec2 uv=wp.xz*4.6;vec2 tile=floor(uv);
     vec3 seed=texture2D(noiseMap,(tile+.5)/128.).rgb;
     float phase=fract(clock*1.6+seed.b*8.);
     vec2 ripple=fract(uv)-.5+(seed.rg-.5)*.32;
     float wave=(length(ripple)-.35*phase)*42.;
     impactRing=rain*(1.-phase)*cos(wave)*exp(-abs(wave)*.33);
    }
    vec2 grad=(a.rg-.5+.62*(b.gr-.5))*(.49+agitation*.85+chop*.3);
    vec2 toSource=p-source.xy;
    grad+=toSource*(motion.y*1.25*cos(length(toSource)*38.-clock*7.));
    grad+=swirl*(.17*tangent+.21*outlet*sin(45.*radius+clock*4.));
    grad+=vec2(impactRing,-impactRing)*.53;
    vec3 n=normalize(vec3(grad.x,1.,grad.y));
    vec3 view=normalize(cameraPosition-wp);
    float facing=abs(dot(view,n));
    vec3 refl=reflect(-view,n);
    float fresnel=.12+gloss*.08+.68*pow(1.-min(1.,facing),3.);
    // Dirty water mirrors less of the sky, and its foam is brown.
    fresnel*=1.-.62*murk;
    float sky=smoothstep(-.08,.48,refl.y+.14*a.b);
    vec3 env=mix(vec3(.035,.085,.07),vec3(.5,.76,.89),sky);
    float gleam=max(dot(refl,normalize(vec3(-.48,.77,.48))),0.);
    vec3 rgb=mix(tint*(.52+.72*a.b+.16*b.b),env,fresnel);
    rgb+=vec3(1.,.93,.73)*(pow(gleam,145.)*1.6+.21*pow(gleam,17.));
    // Oil slicks drift up to the screen. Diffuser foam persists downstream.
    float raw=step(.5,source.w);
    float slick=raw*smoothstep(.54,.65,a.b*.7+b.b*.3)*(1.-motion.y);
    rgb=mix(rgb,vec3(.58,.29,.053)+.1*cos(vec3(0.,2.,4.)+11.*b.b+3.*facing),.47*slick);
    float cell=texture2D(noiseMap,p*4.4+a.rg*.16+vec2(-clock*.13,clock*.077)).b;
    float froth=smoothstep(.48,.76,cell*.55+b.b*.45);
    float foam=smoothstep(.59,.83,b.b*.53+a.b*.47+agitation*.25);
    foam*=min(1.,agitation*1.45);
    foam=max(foam,froth*min(1.,motion.x*(1.-.82*weather.z)*.89+motion.y+.38*swirl));
    rgb=mix(rgb,mix(vec3(.85,.92,.82),vec3(.52,.37,.19),murk),foam*.87);
    rgb=mix(rgb,vec3(.35,.15,.052),.23*weather.z*(1.-raw));
    rgb=(rgb+vec3(.32)*max(impactRing,0.))*(1.-.27*rain-.53*weather.y);
    float cover=min(.96,alpha+.18*fresnel+.34*foam+.2*pow(gleam,32.));
    if(!gl_FrontFacing)cover*=.48;
    gl_FragColor=vec4(rgb,cover);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 material.opacity=opacity;
 material.onBeforeRender=()=>{uniforms.alpha.value=material.opacity};
 return material
}
