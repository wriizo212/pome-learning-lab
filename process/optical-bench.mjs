// Synthetic comparison slides for visual observation. No chemical values
// are inferred from the field of view.
export const focusAt=(sample,power)=>(sample?64:38)+(power?9:0);
export function slideField(sample){
 let seed=1823+sample;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 return Array.from({length:sample?23:138},(_,i)=>({
  x:rand()*800,y:rand()*800,r:2+rand()**2*(sample?10:24),
  angle:rand()*Math.PI,type:i%6===0?'fibre':i%4===0?'drop':'floc'
 }))
}
function prepareSlide(i){
 const cv=document.createElement('canvas');cv.width=cv.height=800;
 const c=cv.getContext('2d');
 const g=c.createRadialGradient(390,390,10,400,400,560);
 g.addColorStop(0,i?'#dfeee1':'#f1ddb1');g.addColorStop(1,i?'#88b9b5':'#a49162');
 c.fillStyle=g;c.fillRect(0,0,800,800);
 let seed=3741;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let k=0;k<9000;k++){
  c.fillStyle=k%2?'#fff8cc39':'#2d3a2b14';c.fillRect(rand()*800,rand()*800,1.2,1.2)
 }
 for(const {x,y,r,angle,type} of slideField(i)){
  c.save();c.translate(x,y);c.rotate(angle);
  if(type==='fibre'){
   for(let j=0;j<5;j++){
    c.beginPath();c.moveTo(-2*r,j);c.bezierCurveTo(-r,-r+j,r,r+j,r*2,j);
    c.lineWidth=1.4;c.strokeStyle=j%2?'#ad814a90':'#53351ea0';c.stroke()
   }
  }else if(type==='drop'){
   const a=c.createRadialGradient(-r*.28,-r*.29,0,0,0,r);
   a.addColorStop(0,'#ffffdf');a.addColorStop(.24,'#caa54e83');a.addColorStop(.81,'#ba812e80');a.addColorStop(.9,'#f5e7ae');a.addColorStop(1,'#754914c2');
   c.fillStyle=a;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  }else{
   for(let k=0;k<45;k++){
    const q=rand()*Math.PI*2,d=rand()*r;
    c.beginPath();c.ellipse(Math.cos(q)*d,Math.sin(q)*d*.72,r*(.07+rand()*.21),.5+r*rand()*.14,q,0,Math.PI*2);
    c.fillStyle=k%3?'#66432755':'#5c6a307a';c.fill();c.strokeStyle='#443c2433';c.stroke()
   }
  }
  c.restore()
 }
 return cv
}
export function opticalBench(frame,canvas,visitor,sound){
 const panel=document.createElement('section');
 panel.className='optics';panel.hidden=true;
 panel.setAttribute('aria-label','Microscope comparison');panel.setAttribute('role','dialog');
 panel.innerHTML=`<div class="optic-view"><button class="optic-close" aria-label="Close microscope">×</button>
 <canvas width="512" height="512" aria-label="Simulated microscope field. Drag to pan the slide."></canvas>
 <div class="optic-title">04 &nbsp; / &nbsp; MICROSCOPY</div>
 <span class="optic-zoom">40×</span><span class="optic-state"></span></div>
 <div class="optic-panel">
 <small>WATER QUALITY &nbsp; / &nbsp; SIMULATION</small>
 <h3>Compare two slides</h3>
 <p>Focus each slide and save your observation. Drag the image to explore.</p>
 <div class="optic-row"><button data-slide="0">A · Inlet</button><button data-slide="1">B · Outlet</button></div>
 <label>Magnification</label><div class="optic-row"><button data-mag="0">40×</button><button data-mag="1">100×</button></div>
 <label>Fine focus <output></output><input aria-label="Fine focus" type="range" min="0" max="100" step="1" value="16"></label>
 <button class="optic-save">Save observation</button>
 <div class="optic-quiz" hidden><div class="optic-pair"><span>A · 40×</span><span>B · 40×</span></div><strong>Which slide has fewer visible particles?</strong>
 <div class="optic-row"><button data-answer="0">A · Inlet</button><button data-answer="1">B · Outlet</button></div></div>
 <p class="optic-note" aria-live="polite"></p></div>`;
 frame.append(panel);
 const find=s=>panel.querySelector(s),cv=find('canvas'),ctx=cv.getContext('2d');
 const input=find('input'),note=find('.optic-note'),save=find('.optic-save'),quiz=find('.optic-quiz'),closeButton=find('.optic-close');
 const source=[],snapshot=[null,null],xy=[{x:0,y:0},{x:0,y:0}],values=[16,16];
 let slide=0,power=0,drag=null,raf=0,solved=false,trial=null;
 const radius=()=>power?126:310;
 function draw(){
  raf=0;
  const r=radius(),p=xy[slide],err=Math.abs((trial??values[slide])-focusAt(slide,power));
  p.x=Math.max(r-400,Math.min(400-r,p.x));p.y=Math.max(r-400,Math.min(400-r,p.y));
  const src=source[slide]??=prepareSlide(slide);
  ctx.fillStyle=slide?'#b8d7c7':'#d6c291';ctx.fillRect(0,0,512,512);
  const blur=Math.min(11,Math.max(0,err-2)*.33);
  ctx.filter=blur?'blur('+blur+'px)':'none';
  const scale=256/r;
  ctx.drawImage(src,256-(400+p.x)*scale,256-(400+p.y)*scale,800*scale,800*scale);
  ctx.filter='none';
  const v=ctx.createRadialGradient(256,256,180,256,256,258);
  v.addColorStop(0,'#12343800');v.addColorStop(1,'#0023308a');ctx.fillStyle=v;ctx.fillRect(0,0,512,512);
  ctx.beginPath();
  for(let j=0;j<4;j++){
   ctx.moveTo(256+Math.cos(j*Math.PI/2)*8,256+Math.sin(j*Math.PI/2)*8);
   ctx.lineTo(256+Math.cos(j*Math.PI/2)*27,256+Math.sin(j*Math.PI/2)*27)
  }
  ctx.strokeStyle='#112b2eb0';ctx.lineWidth=1.6;ctx.stroke()
 }
 function update(){
  const err=focusAt(slide,power)-values[slide],sharp=Math.abs(err)<=3;
  find('.optic-state').textContent=sharp?'In focus':err>0?'Focus →':'← Focus';
  find('output').textContent=values[slide];input.value=values[slide];
  find('.optic-zoom').textContent=power?'100×':'40×';
  for(const b of panel.querySelectorAll('[data-slide]')){
   const i=+b.dataset.slide;b.setAttribute('aria-pressed',String(i===slide));
   b.textContent=(i?'B · Outlet':'A · Inlet')+(snapshot[i]?' ✓':'')
  }
  for(const b of panel.querySelectorAll('[data-mag]'))b.setAttribute('aria-pressed',String(+b.dataset.mag===power));
  save.disabled=!sharp;save.textContent=snapshot[slide]?'Update observation':'Save observation';
  quiz.hidden=!snapshot.every(Boolean);
  if(!raf)raf=requestAnimationFrame(draw)
 }
 input.oninput=()=>{values[slide]=+input.value;update()};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY}};
 cv.onpointermove=e=>{
  if(!drag)return;
  const k=2*radius()/cv.getBoundingClientRect().width;
  xy[slide].x+=(drag.x-e.clientX)*k;xy[slide].y+=(drag.y-e.clientY)*k;
  drag.x=e.clientX;drag.y=e.clientY;if(!raf)raf=requestAnimationFrame(draw)
 };
 cv.onlostpointercapture=()=>{drag=null};
 function close(){
  if(panel.hidden)return;
  panel.hidden=true;pointer.remove();drag=null;cancelAnimationFrame(raf);raf=0;
  canvas.focus({preventScroll:true})
 }
 const conclusion='Correct. Slide B has fewer visible particles. Appearance alone cannot establish COD or dissolved oxygen. Compare the meter readings too.';
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  sound.fx.click();
  if(b===closeButton){close();return}
  if(b.dataset.slide!=null)slide=+b.dataset.slide;
  if(b.dataset.mag!=null)power=+b.dataset.mag;
  if(b===save){
   // Fixed, matched fields let students compare slides even after a pan or zoom.
   const thumb=find('.optic-pair').children[slide];
   const src=source[slide]??=prepareSlide(slide);
   if(!snapshot[slide]){
    const preview=document.createElement('canvas');preview.width=preview.height=154;
    preview.getContext('2d').drawImage(src,90,90,620,620,0,0,154,154);
    thumb.prepend(preview)
   }
   snapshot[slide]={power,focus:values[slide],...xy[slide]};
   note.textContent=quiz.hidden&&!snapshot.every(Boolean)?'Saved. Switch to slide '+(slide?'A.':'B.'):'Compare the inlet and outlet at the same magnification.';
   sound.fx.beep()
  }
  if(b.dataset.answer!=null){
   solved=b.dataset.answer==='1';
   note.textContent=solved?conclusion:'Try again. Look for brown clusters and long fibres on each slide.';
   if(solved)sound.fx.beep()
  }
  update();
  if(!quiz.hidden&&(b===save||b.dataset.answer!=null))find('.optic-panel').scrollTop=find('.optic-panel').scrollHeight
 };
 panel.onkeydown=e=>{if(e.code==='Escape'||e.code==='KeyM'){e.preventDefault();close()}e.stopPropagation()};
 function hand(cmd,x,y){
  if(cmd==='hideAim'){pointer.remove();return}
  if(cmd!=='aim'&&cmd!=='inspect')return;
  const rect=panel.getBoundingClientRect(),px=x*rect.width,py=y*rect.height;
  pointer.style.left=px+'px';pointer.style.top=py+'px';panel.append(pointer);
  const el=document.elementFromPoint(rect.left+px,rect.top+py);
  if(!panel.contains(el))return;
  if(el===input){
   const line=input.getBoundingClientRect();
   input.value=Math.round((rect.left+px-line.left)*100/line.width);input.oninput()
  }else if(cmd==='inspect')el.closest('button')?.click()
 }
 const pointer=document.createElement('i');pointer.className='sh-cursor';
 return {close,hand,get active(){return !panel.hidden},
 // Blur links GPU pipelines of its own. Draw the whole focus range once, and prepare
 // both slides, while the plant loads, so the first look and the focus slider stay smooth.
 async warm(pause){
  if(!panel.hidden)return;
  const kept=[slide,power];
  try{
   for(const [i,gap] of [[1,40],[0,40],[0,26],[0,17],[0,10],[0,5],[0,0]]){
    slide=i;
    trial=focusAt(slide,power)+gap;draw();await pause(cv);
    if(!panel.hidden)return
   }
  }finally{[slide,power]=kept;trial=null}
 },open(){
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  panel.hidden=false;update();closeButton.focus({preventScroll:true});
  find('.optic-panel').scrollTop=0;
  if(solved)note.textContent=conclusion
 }}
}
