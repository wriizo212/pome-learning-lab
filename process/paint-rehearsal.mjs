// Chrome links a GPU pipeline the first time it paints each kind of dashed border,
// gradient, rounded clip or blur. Opened mid-game, a panel can freeze the view for
// 60 to 560 ms while that happens. Paint a copy of every panel once behind the loading
// state instead. The copies are almost transparent, inert and removed straight after.
const SKIP='video,audio,source,script,style';

function copy(panel){
 const twin=panel.cloneNode(true);
 for(const el of twin.querySelectorAll(SKIP))el.remove();
 for(const el of [twin,...twin.querySelectorAll('*')]){
  el.hidden=false;
  // A copied radio button would otherwise clear the real one in its group.
  el.removeAttribute('name');el.removeAttribute('autofocus');el.removeAttribute('aria-live')
 }
 if(twin.localName==='dialog')twin.setAttribute('open','');
 // Hit areas over 3D objects get their size from the camera, so a copy has none yet.
 for(const el of twin.querySelectorAll('.lb-vial,.rp-key,.ho-pick'))el.style.cssText='left:50%;top:50%;width:44px;height:64px';
 for(const el of twin.querySelectorAll('.st-spot'))el.style.cssText='left:40%;top:40%;width:96px;height:96px';
 // The sprint bar shrinks by fractions of a pixel, which needs a soft-edged pipeline.
 const bar=twin.querySelector('.play-stamina i');if(bar)bar.style.transform='scaleX(.937)';
 const from=panel.querySelectorAll('canvas'),to=twin.querySelectorAll('canvas');
 to.forEach((cv,i)=>{if(from[i]?.width&&from[i].height)cv.getContext('2d')?.drawImage(from[i],0,0)});
 return twin
}

// Resolves after the copies have been presented. A background tab gets no animation
// frames, so a timer always ends the wait.
const presented=n=>new Promise(resolve=>{
 const end=setTimeout(resolve,1200);
 const step=()=>{if(n--)requestAnimationFrame(step);else{clearTimeout(end);resolve()}};
 step()
});

export async function rehearsePaint(frame,panels,scope){
 const size=frame.getBoundingClientRect();
 if(!size.width||!size.height||document.hidden)return;
 const stage=document.createElement('div');
 stage.className='paint-rehearsal';stage.inert=true;stage.setAttribute('aria-hidden','true');
 stage.style.cssText=`position:fixed;left:0;top:0;width:${size.width}px;height:${size.height}px;overflow:hidden;opacity:.004;will-change:opacity;pointer-events:none;z-index:2147483000`;
 frame.append(stage);
 try{
  // The microscope draws into a canvas of its own. Mirror it here, because Chrome
  // holds back the drawing commands of a canvas that nothing on the page shows.
  const optics=async()=>{
   if(!scope)return;
   const mirror=document.createElement('canvas');mirror.width=mirror.height=512;stage.append(mirror);
   const c=mirror.getContext('2d');
   await scope.warm(cv=>{c.drawImage(cv,0,0);return presented(1)})
  };
  const slot=document.createElement('div');slot.style.cssText='position:absolute;inset:0';stage.append(slot);
  const cards=async()=>{
   for(const panel of panels){
    if(!panel||!frame.isConnected)continue;
    slot.replaceChildren(copy(panel));
    await presented(2)
   }
  };
  await Promise.all([optics(),cards()])
 }finally{stage.remove()}
}
