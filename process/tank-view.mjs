// Each rectangle is slightly inside an opaque wall. A sphere is rejected only
// when its whole silhouette lies behind all four edges and behind the wall.
export function tankView(){
 const walls=[],active=[];
 let count=0,minEye=0;
 function add(x,z,width,depth,height){
  for(const side of [-1,1]){
   walls.push({axis:'x',other:'z',q:x+side*width/2,lo:z-depth/2+.01,hi:z+depth/2-.01,h:height-.01});
   walls.push({axis:'z',other:'x',q:z+side*depth/2,lo:x-width/2+.01,hi:x+width/2-.01,h:height-.01,front:side>0})
  }
 }
 function set(eye,cut){
  count=0;minEye=eye.y;
  for(const w of walls){
   const delta=w.q-eye[w.axis];
   w.active=!(cut&&w.front)&&Math.abs(delta)>.24;
   if(!w.active)continue;
   active[count++]=w;w.side=w.axis==='x';
   w.origin=eye[w.axis];w.sign=Math.sign(delta);w.d=Math.abs(delta);
   w.x=eye[w.other];w.y=eye.y;
   w.l=w.lo-w.x;w.r=w.hi-w.x;w.bottom=.01-w.y;w.top=w.h-w.y;
   w.nl=Math.hypot(w.l,w.d);w.nr=Math.hypot(w.r,w.d);
   w.nb=Math.hypot(w.bottom,w.d);w.nt=Math.hypot(w.top,w.d)
  }
 }
 function hidden({center:c,radius:r}){
  const x=c.x,z=c.z,y=c.y;
  for(let i=0;i<count;i++){
   const w=active[i];
   if(minEye>w.h&&y-r>w.h)continue;
   const f=w.sign*((w.side?x:z)-w.origin);
   if(f<=w.d+r)continue;
   const u=w.d*((w.side?z:x)-w.x);
   if(u-w.l*f<=w.nl*r||w.r*f-u<=w.nr*r)continue;
   const v=w.d*(y-w.y);
   if(v-w.bottom*f>w.nb*r&&w.top*f-v>w.nt*r)return true
  }
  return false
 }
 return {add,set,hidden}
}
