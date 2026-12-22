/*
 The one map of where the water goes. The pond shader, the pipes, the falling jets, the
 floating scum and the flow arrows all read this table, so no two of them can disagree.
 Coordinates are scene metres: x runs from the mill to the river.
*/
export const basins=[
 {key:'trap',stage:0,cx:-8.9,cz:-.2,w:2,d:1.4,r:.05,in:[-9.68,-.2],out:[-8.02,-.2],pace:.5},
 {key:'anaerobic',stage:1,cx:-4.2,cz:0,w:5.2,d:4.4,r:.9,in:[-5.88,.8],out:[-1.72,.8],pace:.32},
 {key:'facultative',stage:2,cx:1.4,cz:0,w:4.6,d:4.4,r:.9,in:[-.29,.8],out:[3.56,.8],pace:.5},
 {key:'aerobic',stage:3,cx:6.4,cz:0,w:3.8,d:4.4,r:.9,in:[5.22,.8],out:[8.16,1.36],pace:.85}
];
export const links=[
 {from:'mill',to:'trap',path:[[-10.9,1,-.2],[-10.1,1,-.2],[-10.1,.67,-.2],[-9.76,.62,-.2],[-9.68,.56,-.2]]},
 {from:'trap',to:'anaerobic',path:[[-8.02,.55,-.2],[-7.74,.35,-.2],[-7.2,.35,-.2],[-7.2,.82,.8],[-6.17,.82,.8],[-5.88,.56,.8]]},
 {from:'anaerobic',to:'facultative',path:[[-1.72,.56,.8],[-1.55,.66,.8],[-.95,.7,.8],[-.58,.8,.8],[-.29,.56,.8]]},
 {from:'facultative',to:'aerobic',path:[[3.56,.56,.8],[3.65,.66,.8],[4.55,.7,.8],[4.92,.8,.8],[5.22,.56,.8]]},
 {from:'aerobic',to:'river',path:[[8.16,.56,1.36],[8.5,.64,1.6],[9,.66,1.6],[9.22,.49,1.6],[9.44,.32,1.6],[9.66,.16,1.6],[9.95,.06,1.6]]}
];
export const basin=key=>basins.find(b=>b.key===key);
// Water spreads out from the inlet and gathers at the outlet (a source and a sink).
export function current(b,x,z){
 const ax=x-b.in[0],az=z-b.in[1],bx=x-b.out[0],bz=z-b.out[1];
 const p=ax*ax+az*az+.06,q=bx*bx+bz*bz+.06;
 return [ax/p-bx/q,az/p-bz/q]
}
// Distance to the bank: negative in the water.
export function shore(b,x,z){
 const qx=Math.abs(x-b.cx)-(b.w/2-b.r),qz=Math.abs(z-b.cz)-(b.d/2-b.r);
 return Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-b.r
}
// Follow the current from the inlet until it reaches the outlet.
export function streamline(b,angle,step=.05){
 let x=b.in[0]+.12*Math.cos(angle),z=b.in[1]+.12*Math.sin(angle);
 const line=[[...b.in],[x,z]];
 for(let i=0;i<600&&Math.hypot(x-b.out[0],z-b.out[1])>.09;i++){
  const [u,v]=current(b,x,z),l=Math.hypot(u,v)||1;
  x+=u/l*step;z+=v/l*step;line.push([x,z])
 }
 line.push([...b.out]);return line
}
export const fan=[35,0,-38,-70].map(a=>a*Math.PI/180);
// Every polyline a flow arrow can travel on, in order from the mill to the river.
export function routes(level=.59){
 const out=[];
 links.forEach((l,i)=>{
  out.push({kind:'pipe',from:l.from,to:l.to,points:l.path.map(([x,y,z])=>[x,y+.13,z])});
  const b=basins[i];
  if(b)for(const a of b.key==='trap'?[0]:fan)out.push({kind:'pond',from:b.key,to:b.key,points:streamline(b,a).map(([x,z])=>[x,level,z])})
 });
 return out
}
