import * as T from './three.module.min.js';

// One face for every crew member: eyes behind clear safety glasses, lids that
// slide over them, lips that part with the jaw, and cheeks and brows for mood.
// Everything opaque joins the worker's single skinned mesh.
const {smoothstep:step,clamp,lerp}=T.MathUtils,rad=Math.PI/180;
export const eye={x:.034,y:.1,z:-.071,radius:.0145};
export const mouth={y:.0395,half:.0225};
const faceZ=x=>-.0918+9*x*x,black=[.012,.01,.009];
const tone=(c,k,r=1,g=1,b=1)=>[c.r*k*r,c.g*k*g,c.b*k*b];

// Grid of points, wound so that it faces the given side. The figure seen from afar has fewer columns.
let fewer=1;
function sheet(rows,cols,at,facing=[0,0,-1]){
 cols=Math.max(6,Math.round(cols/fewer));
 const p=[],c=[],w=[],f=[];
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){const v=at(i,j/cols);p.push(...v[0]);c.push(...v[1]);w.push(v[2])}
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;f.push(a,a+1,b,a+1,b+1,b)}
 return aim({p,c,w,f},facing)
}
function aim(part,facing){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(part.p,3));g.setIndex(part.f);g.computeVertexNormals();
 let n=g.attributes.normal.array,s=0;for(let i=0;i<n.length;i+=3)s+=facing?n[i]*facing[0]+n[i+1]*facing[1]+n[i+2]*facing[2]:0;
 if(s<0){for(let i=0;i<part.f.length;i+=3)[part.f[i+1],part.f[i+2]]=[part.f[i+2],part.f[i+1]];n=n.map(x=>-x)}
 part.n=[...n];g.dispose();return part
}
// Tube with an oval section along a path. `wide` lies across the path and `thick`
// stands off the face, so one function makes frames, straps, brows and hair.
function band(points,wide,thick,colour,weight,n=fewer>1?3:6){
 if(fewer>1)points=points.filter((_,i)=>i%2===0||i===points.length-1);
 const p=[],c=[],w=[],f=[],t=new T.Vector3(),out=new T.Vector3(),across=new T.Vector3(),V=points.map(q=>new T.Vector3(...q));
 V.forEach((v,i)=>{
  t.copy(V[Math.min(V.length-1,i+1)]).sub(V[Math.max(0,i-1)]).normalize();out.set(v.x,0,v.z+.012).normalize();
  if(v.y<.004)out.set(v.x*2,-.06,v.z*.6).normalize();
  across.crossVectors(t,out).normalize();out.crossVectors(across,t).normalize();
  const u=i/(V.length-1),a=typeof wide==='function'?wide(u):wide,b=typeof thick==='function'?thick(u):thick;
  for(let k=0;k<n;k++){
   const q=k/n*Math.PI*2,x=Math.cos(q)*a,y=Math.sin(q)*b;
   p.push(v.x+across.x*x+out.x*y,v.y+across.y*x+out.y*y,v.z+across.z*x+out.z*y);c.push(...colour);w.push(weight(v))
  }
  if(i)for(let k=0;k<n;k++){const a=(i-1)*n+k,b=(i-1)*n+(k+1)%n;f.push(a,b,a+n,b,b+n,a+n)}
 });
 const part=aim({p,c,w,f},null);
 // Wind by the first ring: its normals must leave the path.
 let s=0;for(let k=0;k<n;k++)for(let j=0;j<3;j++)s+=part.n[n*3+k*3+j]*(p[n*3+k*3+j]-V[1].getComponent(j));
 if(s<0){for(let i=0;i<f.length;i+=3)[f[i+1],f[i+2]]=[f[i+2],f[i+1]];part.n=part.n.map(x=>-x)}
 return part
}

export function buildFace(head,{skin,geometry,index=0,feminine=false,moustache=false,beard=false,frame,strap,metal,far=null,glasses=true,chinStrap=true}){
 const joint=(parent,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
 const lids=joint(head,0,eye.y,eye.z),lidLow=joint(head,0,eye.y,eye.z),eyes=[-1,1].map(s=>joint(head,s*eye.x,eye.y,eye.z));
 const jaw=joint(head,0,.058,-.005),lipTop=joint(head,0,mouth.y,-.09),lipLow=joint(jaw,0,mouth.y-.058,-.085);
 const corners=[-1,1].map(s=>joint(head,s*mouth.half,mouth.y,-.086)),cheeks=joint(head,0,.066,-.085),brows=[-1,1].map(s=>joint(head,s*.036,.118,-.088));
 const joints=[lids,lidLow,...eyes,jaw,lipTop,lipLow,...corners,cheeks,...brows];
 lids.name='lids';lidLow.name='lidLow';jaw.name='jaw';lipTop.name='lipTop';lipLow.name='lipLow';cheeks.name='cheeks';
 const on=j=>[[j,1]],fixed=()=>on(head);

 // Two sets of parts when a lighter head for the distance is given.
 const build=geometry=>{const parts=[];
 // Face surface. The jaw carries the chin, cheeks lift, corners pull the skin.
 {
  const a=geometry.attributes.position,p=[],c=[],w=[],width=[.045,-.05,.023,-.012,.052,.014,-.037][index%7];
  for(let i=0;i<a.count;i++){
   const y=a.getY(i),z=a.getZ(i),x=a.getX(i)*(1+width*(1-step(y,.01,.105))),u=Math.abs(x);p.push(x,y,z);
   const front=1-step(z,-.075,-.028),cheek=front*Math.exp(-(((u-.046)/.027)**2+((y-.067)/.018)**2));
   const low=.93*(1-step(y,.026,.041))*(1-step(z,-.045,.005)),lift=.85*(1-low)*front*Math.exp(-(((u-.044)/.021)**2+((y-.067)/.016)**2));
   const pull=.45*(1-low-lift)*front*Math.exp(-(((u-mouth.half-.003)/.012)**2+((y-mouth.y)/.012)**2));
   w.push([[jaw,low],[cheeks,lift],[corners[x<0?0:1],pull],[head,1-low-lift-pull]]);
   // Soft shade in the sockets, beside the nose, under the lip and below the jaw.
   const socket=front*Math.exp(-(((u-eye.x)/.02)**2+((y-.104)/.014)**2)),fold=front*Math.exp(-(((u-.021)/.006)**2+((y-.057)/.012)**2));
   let k=1-.12*step(y,.095,.13)-.17*(1-step(y,.003,.029))-.16*socket-.09*fold-.1*front*Math.exp(-((u/.02)**2+((y-.027)/.005)**2));
   const hair=beard?front*(1-step(y,.02,.036))*.55:0;
   c.push(skin.r*(k+.15*cheek)*(1-hair),skin.g*(k-.045*cheek)*(1-hair),skin.b*(k-.04*cheek)*(1-hair*.9))
  }
  // A head with a picture brings its own normals: the picture was made for them.
  const u=geometry.attributes.uv?.array;
  parts.push(u?{p,c,w,u,n:geometry.attributes.normal.array,f:geometry.index.array}:aim({p,c,w,f:[...geometry.index.array]},null))
 }

 // Eyes: pupil, brown iris with a dark rim, then the white. Lids sit just proud.
 const ball=(R,az,el,s)=>[s*eye.x+R*Math.sin(az)*Math.cos(el),eye.y+R*Math.sin(el),eye.z-R*Math.cos(az)*Math.cos(el)];
 const iris=[[.13,.055,.022],[.075,.036,.018],[.16,.075,.03]][index%3];
 const rings=[[0,black],[14,black],[14,iris],[27,iris],[27,black],[31,black],[31,[.68,.7,.66]],[52,[.74,.75,.71]],[78,[.62,.57,.53]]];
 [-1,1].forEach((s,e)=>{
  parts.push(sheet(rings.length-1,18,(i,u)=>{
   const [deg,c]=rings[i],q=u*Math.PI*2,d=deg*rad,shine=c===iris?1.15-.55*Math.sin(q):1;
   return [[s*eye.x+eye.radius*Math.sin(d)*Math.cos(q),eye.y+eye.radius*Math.sin(d)*Math.sin(q),eye.z-eye.radius*Math.cos(d)],c.map(x=>x*shine),on(eyes[e])]
  }));
  // Window light on the wet surface stays put while the eye turns.
  for(const [az,el,r] of [[-13,14,3.6],[12,-11,1.7]])parts.push(sheet(1,10,(i,u)=>{
   const q=u*Math.PI*2;return [ball(eye.radius+.0005,az*rad+i*r*rad*Math.cos(q),el*rad+i*r*1.3*rad*Math.sin(q),s),r>3?[1.7,1.75,1.7]:[.75,.8,.8],fixed()]
  }));
  const open=(f,peak,corner)=>(peak*(1-f*f)**.75+corner*(f*s>0?1:-.4))*rad,thick=feminine?6.5:4.5;
  const lid=(upper)=>{
   const dir=upper?1:-1,rows=upper?[0,thick*.5,thick,thick,thick+9,thick+15,thick+19,thick+27,82]:[0,1.5,3,3,10,20,34,70];
   return sheet(rows.length-1,16,(i,u)=>{
    const f=u*2-1,az=f*74*rad,edge=upper?open(f,23,3.5):open(f,-17,2.5),el=lerp(edge,dir*82*rad,rows[i]/82),lash=i<3;
    const crease=upper?.27*Math.exp(-(((rows[i]-thick-15)/3)**2)):0,rim=lash?.0011*(1-Math.abs(f)*.4):0;
    return [ball(eye.radius+.0011+rim,az,el,s),lash&&upper?black:tone(skin,(lash?.7:.94)-crease,1.02,.96,.95),on(upper?lids:lidLow)]
   })
  };
  parts.push(lid(true),lid(false))
 });

 // Lips, a dark mouth behind them and a row of teeth that shows as they part.
 const red=feminine?[1.03,.6,.6]:[.93,.68,.66],cut=[.13,.026,.024],n=20;
 const across=u=>{const f=u*2-1,g=Math.abs(f);return [f,mouth.half*f,mouth.y+.0012*g*g,g]};
 const share=(f,g,j)=>{const k=Math.min(1,g**2.6);return [[corners[f<0?0:1],k],[j,1-k]]};
 const top=[[1,-.0002,1],[.8,-.0021,1],[.45,-.0037,1.03],[.14,-.0038,.93],[0,-.0023,.55],[-.03,-.0008,.3]];
 const low=[[.03,-.0008,.3],[0,-.0022,.55],[-.2,-.0041,1],[-.55,-.0043,1.1],[-.86,-.0022,.98],[-1,-.0002,.98]];
 for(const [rows,height,j] of [[top,feminine?.0068:.0058,lipTop],[low,feminine?.0078:.0067,lipLow]])parts.push(sheet(5,n,(i,u)=>{
  const [f,x,y,g]=across(u),[h,z,k]=rows[i],body=(1-g**2.3)*(j===lipTop?1-.13*Math.exp(-((f/.13)**2))+.05*Math.exp(-(((g-.3)/.14)**2)):1);
  return [[x,y+h*height*body,faceZ(x)+z*(.25+.75*Math.sqrt(1-g*g))],tone(skin,.86*k,...red),share(f,g,j)]
 }));
 parts.push(sheet(4,n,(i,u)=>{
  const [f,x,y,g]=across(u),t=i/4,k=Math.min(1,g**2.6),tongue=t>.6?1:0;
  return [[x*.97,y+(.0024-.0048*t)*(1-g*g),faceZ(x)-.0004],tongue?[.32,.07,.06]:cut.map(v=>v*.5),[[corners[f<0?0:1],k],[lipTop,(1-k)*(1-t)],[lipLow,(1-k)*t]]]
 }));
 parts.push(sheet(2,14,(i,u)=>{
  const f=u*2-1,x=f*.0125,edge=.93+.07*Math.cos(u*12*Math.PI*2);return [[x,mouth.y+[.0034,.001,-.0009+.0012*f*f][i],faceZ(x)-.0008],[.74*edge,.72*edge,.64*edge],[[lipTop,.35],[head,.65]]]
 }));
 // Nostrils.
 for(const s of [-1,1])parts.push(sheet(1,8,(i,u)=>[[s*.0078+i*.0032*Math.cos(u*Math.PI*2),.0612+i*.0013*Math.sin(u*Math.PI*2),-.1052-.0012*(1-i)],tone(skin,.3),fixed()],[0,-.5,-1]));

 // Brows and facial hair.
 const hair=[.03,.022,.018];
 [-1,1].forEach((s,e)=>{
  const pts=[...Array(8)].map((_,i)=>{const u=i/7,x=lerp(.0135,.0565,u);return [s*x,.1165+.0052*Math.sin(Math.PI*Math.min(1,u*.86+.05))-.003*u*u,-.0958+7.2*x*x-(x>.045?-.35*(x-.045):0)-.0012]});
  parts.push(band(pts,u=>(feminine?.0021:.0031)*(1-.72*u)*(u<.05?.6:1),.0013,hair,()=>on(brows[e])));
  if(moustache)parts.push(band([...Array(7)].map((_,i)=>{const u=i/6,x=.0015+.0245*u;return [s*x,.0508-.0062*u*u,faceZ(x)-.0018+.001*u]}),u=>.0035*Math.sqrt(1-.86*u*u),.0022,hair.map(x=>x*1.7),()=>[[lipTop,.7],[corners[e],.3]]))
 });

 if(glasses){
 // Glasses frame, side arms and nose pads, then the helmet's chin strap laid on the skin.
 const lensZ=x=>-.1045+4.2*x*x,arc=[...Array(17)].map((_,i)=>{const x=(i/8-1)*.079;return [x,.1238-.6*x*x,lensZ(x)]});
 parts.push(band(arc,.0021,.0019,frame,fixed));
 for(const s of [-1,1]){
  parts.push(band([[s*.079,.12,-.0783],[s*.0855,.118,-.066],[s*.0895,.114,-.035],[s*.0925,.106,-.004]],.0026,.0016,frame,fixed));
  parts.push(band([[s*.0785,.1215,-.0805],[s*.0785,.1175,-.0805]],.0018,.0012,metal,fixed));
  parts.push(band([[s*.0085,.0935,-.1035],[s*.0095,.0855,-.1015]],.0014,.0022,frame,fixed))
 }
 }
 if(chinStrap){
 const a=geometry.attributes.position,wide=(y,z)=>{let m=.05;for(let i=0;i<a.count;i++)if(Math.abs(a.getY(i)-y)<.01&&Math.abs(a.getZ(i)-z)<.015)m=Math.max(m,Math.abs(a.getX(i)));return m+.0014};
 const side=[[.127,-.02],[.106,-.024],[.084,-.029],[.062,-.034],[.041,-.039],[.021,-.044]].map(([y,z])=>[wide(y,z),y,z]);
 side.push([.047,.002,-.05],[.026,-.0095,-.054]);
 parts.push(band([...side.map(([x,y,z])=>[-x,y,z]),[0,-.0135,-.056],...side.reverse()],.0042,.0014,strap,v=>{const k=1-step(v.y,.02,.05);return [[jaw,k],[head,1-k]]}));
 for(const s of [-1,1]){const x=wide(.05,-.037);parts.push(band([[s*(x+.001),.057,-.0355],[s*(x-.001),.043,-.0385]],.006,.0022,metal,()=>on(head)))}
 }
 return parts};
 const parts=build(geometry);let light=null;
 if(far){fewer=2.6;try{light=build(far)}finally{fewer=1}}

 function apply({open,round,wide,smile,worry,raise,blink,x,y}){
  jaw.rotation.x=-.098*open;
  lipTop.position.y=mouth.y+.0013*open+.0004*smile;lipTop.position.z=-.09-.0024*round;lipLow.position.z=-.085-.0024*round;
  corners.forEach((c,i)=>{const s=i?1:-1;
   c.position.x=s*(mouth.half+.0024*wide+.0042*smile-.0062*round);c.position.y=mouth.y+.0062*smile-.0034*worry-.0032*open;c.position.z=-.086+.0008*smile-.0018*round
  });
  cheeks.position.y=.066+.0044*smile;cheeks.position.z=-.085-.0026*smile;
  // Upper lids follow the gaze a little and cover the eye as they close.
  const shut=Math.min(1,blink);
  lids.rotation.x=lerp(.6*y-.05*smile+.06*raise,-.53,shut);lidLow.rotation.x=lerp(.14*smile+.25*Math.min(0,y),.17,shut);
  for(const e of eyes)e.rotation.set(y,-x,0);
  brows.forEach((b,i)=>{const s=i?1:-1;b.position.y=.118+.0042*raise-.001*shut;b.position.x=s*(.036-.0022*worry);b.rotation.z=-s*(.34*worry-.06*raise)})
 }
 // Add the parts to the body mesh. Colours are baked, with no fabric on skin.
 function append(out,list,root,plain){
  const m=root.matrixWorld.clone().invert().multiply(head.matrixWorld),v=new T.Vector3(),turn=new T.Matrix3().getNormalMatrix(m);
  for(const {p,n,c,w,f} of parts){
   const first=out.positions.length/3;
   for(let i=0;i<p.length;i+=3){
    out.positions.push(...v.fromArray(p,i).applyMatrix4(m));out.normals.push(...v.fromArray(n,i).applyMatrix3(turn).normalize());out.colours.push(c[i],c[i+1],c[i+2]);out.uv.push(plain,plain);
    const q=w[i/3].filter(x=>x[1]>.002),sum=q.reduce((s,x)=>s+x[1],0);
    for(let k=0;k<4;k++){out.indices.push(q[k]?list.indexOf(q[k][0]):0);out.weights.push(q[k]?q[k][1]/sum:0)}
   }
   for(const i of f)out.faces.push(first+i)
  }
 }
 return {joints,parts,light,apply,append}
}

// Clear lens with a soft top tint and one window reflection, shared by the crew.
let lens;
export function safetyLens(){
 if(!lens){
  const g=new T.BufferGeometry(),rows=8,cols=28,p=[],c=[],f=[];
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const x=(j/cols*2-1)*.0785,q=Math.abs(x),t=i/rows,topY=.1232-.6*x*x,bottom=.0815+.0135*Math.exp(-((x/.0115)**2))+.0175*(q/.0785)**5;
   const y=lerp(topY,bottom,t);p.push(x,y,-.1045+4.2*x*x+.0025*t);
   const glare=Math.max(0,1-Math.abs((q*1e3-(x<0?52:27)-(1-t)*15)/7))*(1-Math.abs(t-.45)*1.3),edge=Math.max(step(t,.9,1),step(q,.071,.0785));
   const alpha=.1+.13*(1-t)**2+.3*glare+.22*edge;c.push(...[.36,.56,.6].map(k=>lerp(k,1,Math.min(1,glare*1.4+edge*.4))),alpha)
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;f.push(a,a+1,b,a+1,b+1,b)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,4));g.setIndex(f);g.computeVertexNormals();
  if(g.attributes.normal.getZ(cols>>1)>0){const n=g.attributes.normal.array;for(let i=0;i<n.length;i++)n[i]*=-1;const x=g.index.array;for(let i=0;i<x.length;i+=3)[x[i+1],x[i+2]]=[x[i+2],x[i+1]]}
  lens={g,m:new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,roughness:.12,metalness:.1})}
 }
 const o=new T.Mesh(lens.g,lens.m);o.renderOrder=2;return o
}
