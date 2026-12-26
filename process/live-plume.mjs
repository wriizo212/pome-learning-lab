import * as T from './three.module.min.js';
/*
 Methane that gets away, drawn as rising "CH₄" tags. One draw call, moved by the graphics card.
 Real methane cannot be seen: the tag is a sign for the learner, like the ones over the ponds.
*/
export function methanePlume(scene,{sites,n=18,size=.46,rise=2.6,name='plume'}){
 const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');
 g.fillStyle='#ffd34d';g.beginPath();g.roundRect(5,7,118,50,25);g.fill();g.lineWidth=3;g.strokeStyle='#4a3200';g.stroke();
 g.fillStyle='#2c1d00';g.font='800 40px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('CH₄',64,34);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const geo=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,1);geo.index=quad.index;geo.setAttribute('position',quad.attributes.position);geo.setAttribute('uv',quad.attributes.uv);
 const at=new Float32Array(n*3),seed=new Float32Array(n*2);
 for(let i=0;i<n;i++){const s=sites[i%sites.length],a=i*2.39996,r=(s[3]??.2)*Math.sqrt((i*.6180339)%1);at.set([s[0]+r*Math.cos(a),s[1],s[2]+r*Math.sin(a)],i*3);seed.set([(i*.7548777)%1,(i+.5)/n],i*2)}
 geo.setAttribute('at',new T.InstancedBufferAttribute(at,3));geo.setAttribute('seed',new T.InstancedBufferAttribute(seed,2));geo.instanceCount=n;
 const u={map:{value:map},clock:{value:0},amount:{value:0},size:{value:size},rise:{value:rise}};
 const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
  vertexShader:`uniform float clock,amount,size,rise;attribute vec3 at;attribute vec2 seed;varying vec2 st;varying float a;
   void main(){st=uv;float f=fract(clock*.13+seed.x);
    a=smoothstep(seed.y-.03,seed.y+.03,amount)*smoothstep(0.,.12,f)*(1.-smoothstep(.55,1.,f));
    vec3 p=at+vec3(.55*f*f+.09*sin(clock*1.1+seed.y*40.),rise*f,.09*cos(clock*.9+seed.y*31.));
    vec4 v=viewMatrix*vec4(p,1.);v.xy+=position.xy*size*(.62+.5*f)*step(.004,a);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`uniform sampler2D map;varying vec2 st;varying float a;
   void main(){vec4 c=texture2D(map,st);gl_FragColor=vec4(c.rgb,c.a*a*.94);if(gl_FragColor.a<.01)discard;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}));
 m.name=name;m.frustumCulled=false;m.renderOrder=6;m.visible=false;scene.add(m);
 return{mesh:m,step(t,amount){u.clock.value=t;u.amount.value=amount;m.visible=amount>.02}}
}
