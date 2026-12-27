// All dimensions in plant coordinates. Local +Z runs from the gate to the benches.
export const X=7.55,Z=9.65,Y=-.27;
export const stations=[1.93,0,-1.93];
export function doorwayActive(x,z,cameraX,cameraZ){
 const gap=Math.abs(z-Z),camGap=Math.abs(cameraZ-Z);
 if(Math.abs(x-X)<1.53&&gap<1.37)return true;
 // Keep the leaves open until the chase camera has crossed the threshold.
 return Math.abs(cameraX-X)<1.22&&gap<3.8&&(camGap<.51||(cameraZ-Z)*(z-Z)<=0)
}
export const names=['Dissolved oxygen','pH','COD'];
export const doorway=.94;
export function inside(x,z){return Math.abs(x-X)<3.6&&z>Z&&z<Z+5.9}
export function wall(x,z,clearance=.135){
 const u=Math.abs(x-X),v=z-Z;
 if(v<-.068-clearance||v>5.96+clearance||u>3.66+clearance)return false;
 return u>=3.53-clearance||v>=5.83-clearance||(v<=.068+clearance&&u>doorway-clearance)
}
// The bench, the tap and the posts in front of the wall. They stop a walker, not the camera.
export function porch(x,z,clearance=.135){
 const u=Math.abs(x-X),v=z-Z;
 return v<0&&v>-.62-clearance&&u>1.7-clearance&&u<3.7||Math.hypot(u-1.36,v+.72)<.06+clearance
}
export function fixture(x,z){
 const u=x-X,v=z-Z;
 if(!inside(x,z))return false;
 return v>4.98||Math.abs(u)>2.74&&v>.66||
  (u<-2.23&&v>.86&&v<4.25)||(u>2.2&&u<2.8&&(Math.abs(v-1.52)<.32||Math.abs(v-3.65)<.32))
}
export function stationAt(x,z){
 if(z<Z+3.97||z>Z+5.13)return -1;
 return stations.findIndex(u=>Math.abs(x-X-u)<.85)
}
export function nextWaypoint(x,z,index=0){
 if(inside(x,z))return [X+stations[index],Z+4.73];
 if(z<3.48)return [6.05,3.7];
 if(z<4.7)return [X,4.88];
 if(z>Z+.18||Math.abs(x-X)>.76)return [X,Z-.64];
 return [X,Z+1.6]
}
