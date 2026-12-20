import {X,Y,Z,inside} from './lab-plan.mjs?v=lab42';

// A sphere is hidden only if it misses the entire opening, including the
// outermost ends of its bonds. Plane distances are in plant coordinates.
export function doorView(){
 let x,y,z,d,left,right,top,bottom,ln,rn,tn,bn;
 return {
  set(eye,gap){
   x=eye.x;y=eye.y;z=eye.z;d=z-Z;
   if(!inside(x,z)||d<.095||y>Y+2.34||y<Y||gap<0)return false;
   const half=Math.min(.97,gap*.97+.042);
   left=X-half-x;right=X+half-x;top=Y+2.01-y;bottom=Y-.08-y;
   ln=Math.hypot(d,left);rn=Math.hypot(d,right);
   tn=Math.hypot(d,top);bn=Math.hypot(d,bottom);
   return true
  },
  intersectsSphere({center,radius:r}){
   const depth=z-center.z;
   if(center.z+r>Z)return true;
   const dx=(center.x-x)*d,dy=(center.y-y)*d;
   return dx-left*depth>=-r*ln&&right*depth-dx>=-r*rn&&
          dy-bottom*depth>=-r*bn&&top*depth-dy>=-r*tn
  }
 }
}
