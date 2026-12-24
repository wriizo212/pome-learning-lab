import * as T from './three.module.min.js';
/*
 Signs keep a readable size: larger from far away, smaller up close, never on top of each other.
 The nearest sign wins. A worker's name tag is shown only when it is large enough to read.
*/
export function signs({scene,camera,list,limit=3.4,tall=22}){
 const all=[],tags=[],at=new T.Vector3();let clock=0;
 const add=o=>all.push({o,w:o.userData.width||o.scale.x,ratio:o.scale.y/o.scale.x,at:new T.Vector3(),d:0});
 if(list)list.forEach(add);
 else scene.traverse(o=>{if(o.isSprite&&o.userData.info&&o.userData.npc===undefined&&o.scale.x>.4&&o.material.map?.image?.width>400){o.matrixAutoUpdate=true;add(o)}});
 scene.traverse(o=>{if(o.isSprite&&o.userData.tag)tags.push({o,w:o.scale.x})});
 return {
  all,soon(){clock=0},
  update(dt,{w,h,on=true,walking=false}){
   clock-=dt;const check=clock<=0;if(check)clock=.18;
   const taken=[],unit=2*Math.tan(camera.fov*Math.PI/360)/Math.max(1,h);
   for(const s of all){s.o.getWorldPosition(s.at);s.d=s.at.distanceTo(camera.position)}
   if(check)all.sort((a,b)=>a.d-b.d);
   for(const s of all){
    // 22 px of sign height keeps the lettering at about 10 px or more.
    const want=Math.min(walking?s.w:Math.max(s.w,1.35)*limit,Math.max(tall*unit*s.d/s.ratio,Math.min(s.w,s.d*.2)));
    s.o.scale.set(want,want*s.ratio,1);
    if(!check)continue;
    let show=on&&s.o.visible;
    if(show&&!walking){
     at.copy(s.at).project(camera);const px=want/unit/s.d,py=px*s.ratio,cx=(at.x+1)/2*w,cy=(1-at.y)/2*h;
     const r=[cx-px/2,cy-py/2,cx+px/2,cy+py/2];
     show=!taken.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]);if(show)taken.push(r)
    }
    s.o.material.visible=show
   }
   if(check)for(const t of tags){t.o.getWorldPosition(at);t.o.material.visible=t.w/unit/Math.max(.01,at.distanceTo(camera.position))>=84}
  }
 }
}
