import * as T from './three.module.min.js';
import {wantsFull} from './sign-far.mjs?v=lab106';
/*
 Signs keep a readable size: larger from far away, smaller up close, never on top of each other.
 The nearest sign has the first choice. Another sign that would touch it, or that would stand on
 a big tank in front of its own place, moves a little up or to the side; it is left out only when
 no free place is near. A worker's name tag is shown only when it can be made large enough to read;
 it then keeps clear of the signs, of other tags and of the edge of the picture.
*/
// Places to try, in sign widths and heights from the sign's own place: the nearest first.
export const PLACES=[[0,0],[0,-1.12],[.25,-1.12],[-.25,-1.12],[0,1.12],[.4,0],[-.4,0],[.25,1.12],[-.25,1.12],[.62,0],[-.62,0],[.45,-1.12],[-.45,-1.12],[0,-2.24],[.3,-2.24],[-.3,-2.24]];
// A sign in a hidden part of the plant must not keep a place.
const seen=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
const hits=(a,b,gap=0)=>a[0]<b[2]+gap&&a[2]>b[0]-gap&&a[1]<b[3]+gap&&a[3]>b[1]-gap;
/*
 list: nearest first, {cx,cy,w,h,place,d}. blocks: {r:[x0,y0,x1,y1],d}. Returns a place for each, or -1.
 A sign stays where it is while that place is free, so signs do not jump about as the view turns.
*/
export function arrange(list,view,blocks=[]){
 const taken=[];
 return list.map(s=>{
  const box=i=>{const x=s.cx+PLACES[i][0]*s.w,y=s.cy+PLACES[i][1]*s.h;return[x-s.w/2,y-s.h/2,x+s.w/2,y+s.h/2]};
  // A sign for something outside the picture would show half a word. Inside the picture it moves away from the edge.
  if(s.cx<0||s.cx>view.w||s.cy<0||s.cy>view.h)return -1;
  const free=(i,gap=2)=>{const r=box(i);return r[0]>=0&&r[2]<=view.w&&r[1]>=0&&r[3]<=view.h&&!taken.some(q=>hits(r,q,gap))&&!blocks.some(b=>b.d<s.d&&hits(r,b.r,gap))};
  let at=-1;
  if(free(0,s.place>0?10:2))at=0;else if(s.place>0&&free(s.place))at=s.place;else at=PLACES.findIndex((_,i)=>i&&free(i));
  // Behind a tank with no room beside it: its own place is still better than no sign.
  if(at<0&&!s.name&&!taken.some(q=>hits(box(0),q,2))&&!blocks.some(b=>b.d<0&&hits(box(0),b.r,2)))at=0;
  if(at>=0)taken.push(box(at));
  return at
 })
}
// keep(): parts of the picture under readings and buttons, as [x0,y0,x1,y1] in px. No sign goes there.
export function signs({scene,camera,list,blocks=[],limit=3.4,tall=22,keep}){
 const all=[],tags=[],boards=[],at=new T.Vector3();let clock=0;
 const add=o=>all.push({o,w:o.userData.width||o.scale.x,ratio:o.scale.y/o.scale.x,at:new T.Vector3(),d:0,place:0,test:o.material.depthTest});
 if(list)list.forEach(add);
 else scene.traverse(o=>{if(o.isSprite&&o.userData.info&&o.userData.npc===undefined&&o.scale.x>.4&&o.material.map?.image?.width>400){o.matrixAutoUpdate=true;add(o)}});
 scene.traverse(o=>{if(o.isSprite&&o.userData.tag)tags.push({o,w:o.scale.x,r:o.scale.y/o.scale.x,place:0,at:new T.Vector3()});if(o.userData.views)boards.push(o)});
 // The part of the picture a big tank covers.
 const cover=(b,w,h)=>{const r=[1e9,1e9,-1e9,-1e9];for(let i=0;i<8;i++){at.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(camera);if(at.z>1)return null;const x=(at.x+1)/2*w,y=(1-at.y)/2*h;r[0]=Math.min(r[0],x);r[1]=Math.min(r[1],y);r[2]=Math.max(r[2],x);r[3]=Math.max(r[3],y)}return{r,d:b.getCenter(at).distanceTo(camera.position)}};
 return {
  all,soon(){clock=0},
  update(dt,{w,h,on=true,walking=false}){
   clock-=dt;const check=clock<=0;if(check)clock=.18;
   const unit=2*Math.tan(camera.fov*Math.PI/360)/Math.max(1,h),turn=[],glide=1-Math.exp(-dt*9);
   for(const s of all){s.o.getWorldPosition(s.at);s.d=s.at.distanceTo(camera.position)}
   if(check)all.sort((a,b)=>a.d-b.d);
   for(const s of all){
    // 22 px of sign height keeps the lettering at about 10 px or more.
    const want=Math.min(walking?s.w:Math.max(s.w,1.35)*limit,Math.max(tall*unit*s.d/s.ratio,Math.min(s.w,s.d*.2)));
    s.o.scale.set(want,want*s.ratio,1);
    // A sign that has moved keeps clear of a tank, so it is drawn whole; on foot, walls hide signs as usual.
    s.o.material.depthTest=walking&&s.test;
    const fit=s.o.userData.fit||1,p=PLACES[walking?0:Math.max(0,s.place)],c=s.o.center,x=.5-p[0]*fit,y=.5+p[1];
    if(s.fresh||walking)c.set(x,y);else{c.x+=(x-c.x)*glide;c.y+=(y-c.y)*glide}s.fresh=false;
    if(!check)continue;
    const show=on&&seen(s.o);
    if(show&&!walking){
     at.copy(s.at).project(camera);const px=want/unit/s.d;
     if(at.z<1)turn.push({s,cx:(at.x+1)/2*w,cy:(1-at.y)/2*h,w:px*fit,h:px*s.ratio,place:s.place,d:s.d})
    }
    s.o.material.visible=show
   }
   // Name tags take the room the signs leave. A person at the very edge, or two who meet, give one whole tag instead of pieces.
   const names=[];
   for(const t of tags){t.o.getWorldPosition(t.at);const d=Math.max(.01,t.at.distanceTo(camera.position)),px=t.w/unit/d;t.big=t.w*Math.max(1,Math.min(1.9,172/px));if(Math.abs(t.o.scale.x-t.big)>.004){t.o.scale.set(t.big,t.big*t.r,1);t.o.updateMatrix()}
    if(check){t.show=px>=92;t.ask=false;if(!walking&&t.show){at.copy(t.at).project(camera);const cx=(at.x+1)/2*w,cy=(1-at.y)/2*h;t.show=at.z<1&&cx>0&&cx<w&&cy>0&&cy<h&&seen(t.o);if(t.show){t.ask=true;names.push({t,cx,cy,w:t.big/unit/d+4,h:t.big*t.r/unit/d,place:t.place,d,name:true})}}}}
   names.sort((a,b)=>a.d-b.d);
   if(check&&!walking&&turn.length+names.length)arrange([...turn,...names],{w,h},[...blocks.map(b=>cover(b,w,h)).filter(Boolean),...(keep?.()||[]).map(r=>({r,d:-1}))]).forEach((i,k)=>{if(k>=turn.length){const {t}=names[k-turn.length];if(t.place<0||i<0)t.fresh=true;t.place=i;t.show=i>=0;return}const {s}=turn[k];if(s.place<0||i<0)s.fresh=true;s.place=i;s.o.material.visible=i>=0});
   // A tag that is near enough to matter is drawn at least 172 px wide, so the name can be read.
   for(const t of tags){if(check)t.o.material.visible=t.show;const p=PLACES[walking?0:Math.max(0,t.place)],c=t.o.center,x=.5-p[0],y=.5+p[1];if(t.fresh||walking)c.set(x,y);else{c.x+=(x-c.x)*glide;c.y+=(y-c.y)*glide}t.fresh=false}
   // Safety boards: one large word from far away, the whole text close up.
   if(check)for(const b of boards){const v=b.userData.views;b.getWorldPosition(at);const full=walking||wantsFull(v.width*b.parent.scale.x/unit/Math.max(.01,at.distanceTo(camera.position)),v.on);if(full!==v.on){v.on=full;b.material.map=full?v.full:v.far}}
  }
 }
}
