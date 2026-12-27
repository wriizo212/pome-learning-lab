import * as T from './three.module.min.js';
/*
 A small shoal, drawn in one go: every fish is the same shape, bent along its body in the vertex
 shader. Each one has a place in the river. When oxygen is short it comes up to the surface to
 breathe; when there is too little it swims away upstream, and it returns by the same way.
*/
function shape(){
 const R=30,S=18,p=[],u=[],idx=[],line=t=>t*t*(3-2*t);
 // Height, depth and middle line of the body from the mouth (0) to the root of the tail (1).
 const tall=t=>.034+.128*Math.pow(Math.sin(Math.PI*Math.min(1,.05+t*.93)),.78)*(1-.30*t),wide=t=>.020+.058*Math.pow(Math.sin(Math.PI*Math.min(1,.09+t*.87)),.72)*(1-.34*t),mid=t=>.012*Math.sin(t*Math.PI)-.006;
 for(let i=0;i<=R;i++)for(let j=0;j<=S;j++){const t=i/R,a=j/S*Math.PI*2,h=i?tall(t):.006,w=i?wide(t):.004;p.push(.42-.78*t,mid(t)+Math.cos(a)*h,Math.sin(a)*w);u.push(t*.80+.01,(j<=S/2?j:S-j)/(S/2)*.98+.01)}
 for(let i=0;i<R;i++)for(let j=0;j<S;j++){const a=i*(S+1)+j,b=a+S+1;idx.push(a,b,a+1,b,b+1,a+1)}
 // A fin is a fan of thin rays from its root to its rim.
 const fin=(root,rim,z=0,lean=0)=>{const o=p.length/3,n=root.length;for(let i=0;i<n;i++){p.push(...root[i],z);u.push(.84,.06+.9*i/(n-1));p.push(...rim[i],z+lean);u.push(.985,.06+.9*i/(n-1))}for(let i=0;i<n-1;i++){const a=o+i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}};
 const N=10,tail=[],end=[];for(let i=0;i<=N;i++){const s=i/N*2-1;tail.push([-.345,s*.040]);end.push([-.50-.115*Math.pow(Math.abs(s),1.25)+.03,s*.148])}fin(tail,end);
 const along=(x0,x1,y,rise,back,k=8)=>{const a=[],b=[];for(let i=0;i<=k;i++){const t=i/k,x=x0+(x1-x0)*t;a.push([x,y(x)]);b.push([x-back*(.4+.6*t),y(x)+rise*Math.pow(1-t,.72)*line(Math.min(1,.35+t*4))])}fin(a,b)};
 const top=x=>{const t=(.42-x)/.78;return mid(t)+tall(t)*.93},low=x=>{const t=(.42-x)/.78;return mid(t)-tall(t)*.93};
 along(.09,-.13,top,.125,.075);along(-.13,-.27,low,-.085,.06);along(.03,-.05,low,-.075,.06);
 for(const s of [-1,1]){const a=[],b=[];for(let i=0;i<=5;i++){a.push([.20-.006*i,-.030-.007*i]);b.push([.20-.115+.02*i,-.055-.019*i])}fin(a,b,s*.055,s*.045)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx);g.computeVertexNormals();return g
}
// Skin: dark back, silver side with rows of scales, white belly; the right edge of the picture holds the fins.
function skin(px){
 const c=document.createElement('canvas');c.width=px;c.height=px/2;const g=c.getContext('2d'),W=px*.82,H=px/2;
 const s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,'#3d4a3a');s.addColorStop(.16,'#5c6a53');s.addColorStop(.34,'#8b9785');s.addColorStop(.55,'#b4bbb0');s.addColorStop(.8,'#cfd0c4');s.addColorStop(1,'#c4bfae');g.fillStyle=s;g.fillRect(0,0,px,H);
 const step=W/46,row=H/19;for(let r=1;r<17;r++)for(let i=11;i<46;i++){const x=(i+(r%2)*.5)*step,y=r*row,k=Math.max(0,1-r/17);g.strokeStyle=`rgba(38,48,40,${.10+.34*k})`;g.lineWidth=px/900;g.beginPath();g.arc(x,y,step*.62,-1.25,1.25);g.stroke();g.fillStyle=`rgba(255,255,255,${.05+.12*(1-Math.abs(r-7)/10)})`;g.beginPath();g.arc(x-step*.1,y,step*.36,0,7);g.fill()}
 // Side line, gill cover, mouth and eye.
 g.strokeStyle='rgba(50,60,50,.55)';g.lineWidth=px/520;g.beginPath();g.moveTo(W*.24,H*.40);g.quadraticCurveTo(W*.55,H*.50,W*.98,H*.47);g.stroke();
 g.strokeStyle='rgba(45,50,42,.62)';g.lineWidth=px/330;g.beginPath();g.ellipse(W*.155,H*.52,W*.062,H*.36,0,-1.35,1.35);g.stroke();
 g.fillStyle='#f0ead2';g.beginPath();g.ellipse(W*.085,H*.40,W*.022,H*.075,0,0,7);g.fill();g.fillStyle='#d98a2c';g.beginPath();g.ellipse(W*.085,H*.40,W*.017,H*.058,0,0,7);g.fill();g.fillStyle='#0c0e0d';g.beginPath();g.ellipse(W*.085,H*.40,W*.0105,H*.036,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(W*.081,H*.385,W*.003,H*.011,0,0,7);g.fill();
 const f=g.createLinearGradient(W,0,px,0);f.addColorStop(0,'#b9a48c');f.addColorStop(.35,'#d2744a');f.addColorStop(1,'#c4482f');g.fillStyle=f;g.fillRect(W,0,px-W,H);g.strokeStyle='rgba(90,30,16,.38)';g.lineWidth=px/760;for(let i=0;i<34;i++){const y=(i+.5)/34*H;g.beginPath();g.moveTo(W,y);g.lineTo(px,y+H*.012);g.stroke()}
 const t=new T.CanvasTexture(c);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
export function shoal(scene,{count=12,sharp=true,sunk,seeds}){
 const geometry=shape(),beat=new T.InstancedBufferAttribute(new Float32Array(count*2),2).setUsage(T.DynamicDrawUsage);geometry.setAttribute('aBeat',beat);
 const material=new T.MeshStandardMaterial({map:skin(sharp?1024:512),roughness:.38,metalness:.30,side:T.DoubleSide});
 material.onBeforeCompile=s=>{s.vertexShader='attribute vec2 aBeat;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float back=smoothstep(.30,-.55,position.x);transformed.z+=aBeat.y*back*back*.135*sin(aBeat.x+position.x*5.5)+aBeat.y*.012*sin(aBeat.x);`)};
 material.customProgramCacheKey=()=>'shoal';
 const mesh=new T.InstancedMesh(geometry,sunk(material),count);mesh.name='shoal';mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
 const rows=seeds(count,6,71),o=new T.Object3D(),all=rows.map(([a,b,c,d,e,f],i)=>({home:[-4.3+(i*5%count+.2+.6*a)/count*11.2,-.62-1.35*b,-.25+2.0*(i%3+c)/3],size:.74+.46*d,wait:e*5,phase:f*6.3,at:null,v:[0,0,0],goal:null,turn:0,near:1}));
 for(const f of all){f.at=[...f.home];f.goal=[...f.home]}
 let want=count,air=1;
 const goal=f=>{const w=f.wander??=[0,0,0];return f.near?[f.home[0]+w[0],air<.45?-.13-.05*f.size:f.home[1]*(.55+.45*air)+w[1],f.home[2]+w[2]*.6]:[-15-f.size*4,-.8,f.home[2]*.6]};
 return{mesh,all,
  get here(){return all.filter(f=>f.near).length},
  // count: how many the river holds now. air: 0 no oxygen to 1 plenty. at once: after a jump on the time line.
  set(n,breath,atOnce){want=n;air=breath;all.forEach((f,i)=>{f.near=i<n?1:0;if(atOnce){f.at=goal(f);f.v=[0,0,0]}})},
  step(dt,time){
   all.forEach((f,i)=>{
    f.wait-=dt;if(f.wait<0){f.wait=2.5+4*Math.abs(Math.sin(time+i*3.1));f.wander=[1.5*Math.sin(time*1.7+i*2.3),.30*Math.sin(time*1.1+i),.8*Math.cos(time*.9+i*1.9)]}
    const g=goal(f),far=Math.hypot(g[0]-f.at[0],g[1]-f.at[1],g[2]-f.at[2]),top=f.near?.55+Math.min(2.6,far*.5):2.4;
    for(let k=0;k<3;k++){const to=Math.max(-top,Math.min(top,(g[k]-f.at[k])*(k===1?.9:.7)));f.v[k]+=(to-f.v[k])*(1-Math.exp(-dt*1.7));f.at[k]+=f.v[k]*dt}
    // It holds its place against the current, so it faces upstream unless it really travels down.
    const face=f.v[0]>.42?0:Math.PI,side=Math.max(-.6,Math.min(.6,f.v[2]*.7));let d=face-f.turn;f.turn+=d*(1-Math.exp(-dt*3.2));
    const speed=Math.hypot(...f.v),gasp=f.near&&air<.45;f.phase+=dt*(5.5+speed*8);
    o.position.set(f.at[0],f.at[1]+(gasp?.025*Math.sin(time*3.4+i):.02*Math.sin(time*1.3+i*2)),f.at[2]);o.rotation.set(0,f.turn+(Math.cos(f.turn)>0?-side:side),Math.max(-.5,Math.min(.5,f.v[1]*.55))+(gasp?.34:0),'YXZ');o.scale.setScalar(f.size*(f.at[0]<-13?0:1));o.updateMatrix();mesh.setMatrixAt(i,o.matrix);beat.setXY(i,f.phase,.55+Math.min(.75,speed*.45))
   });
   mesh.instanceMatrix.needsUpdate=beat.needsUpdate=true
  }}
}
