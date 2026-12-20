import * as T from './three.module.min.js';

// One reusable inspection canvas. Only draw while a station is open, and
// stop requesting frames as soon as a static inspection comes to rest.
export function studio(){
 const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 const canvas=r.domElement;canvas.style.touchAction='none';canvas.setAttribute('aria-label','Interactive model. Drag to rotate. Use the wheel or zoom controls to inspect.');
 const camera=new T.PerspectiveCamera(32,1,.05,55);
 const scene=new T.Scene(),rig=new T.Group();
 const key=new T.DirectionalLight(0xffe9ca,3.3),rim=new T.DirectionalLight(0xa1eefb,3.7);
 key.position.set(5,8,6);rim.position.set(-3,2,-4);scene.add(rig,key,rim,new T.HemisphereLight(0xf3ffff,0x536b75,1.8));
 const metal=0x97b6bc,teal=0x1e827b,coal=0x192e3b,amber=0xeaa751,lime=0xc2f485;
 let frame=0,last=0,time=0,task='',spin=null,drag=null,yaw=0,pitch=0,distance=7,freeze=false,rate=1,xray=false;
 const materials=new Map(),geos=new Map();
 function part(kind,color,x,y,z,w,h=w,d=w,alpha=1,parent=rig){
  if(!geos.has(kind))geos.set(kind,kind==='cyl'?new T.CylinderGeometry(.5,.5,1,36):kind==='orb'?new T.SphereGeometry(.5,24,14):kind==='ring'?new T.TorusGeometry(.5,.024,8,48):new T.BoxGeometry());
  const id=color+'/'+alpha;
  if(!materials.has(id))materials.set(id,new T.MeshStandardMaterial({color,roughness:color===metal?.25:.48,metalness:color===metal?.45:.06,opacity:alpha,transparent:alpha<1,depthWrite:alpha===1}));
  const m=new T.Mesh(geos.get(kind),materials.get(id));m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m
 }
 const tube=(...a)=>part('cyl',...a),ball=(...a)=>part('orb',...a),box=(...a)=>part('box',...a);
 function ring(c,x,y,z,w){const o=part('ring',c,x,y,z,w);o.rotation.x=Math.PI/2;return o}
 function vial(x,z,size,colour){
  const w=.81*size;
  tube(0x96cdda,x,0,z,w,1.78*size,w,.22);
  tube(colour,x,-.24*size,z,w*.93,1.22*size,w*.93,.83);
  ring(metal,x,.88*size,z,w);ring(metal,x,-.86*size,z,w);
  for(let i=0;i<9;i++)box(0xe5faf4,x,(-.64+.15*i)*size,z+w*.5,i%2?.095:.17,.013,.012)
 }
 function laboratory(metric,active,reading){
  const color=[teal,0x4454ab,0xb77637][metric];
  box(coal,0,-1.01,0,4.28,.19,2.3);box(metal,0,-.9,0,4.23,.045,2.25);
  vial(-.8,.18,1,0x94673d);vial(-1.64,-.42,.71,0x86d7ce);
  box(coal,1,-.13,0,1.39,1.47,.88);box(color,1,-.12,.43,1.36,1.42,.13);
  box(0x0c1b24,1,.16,.51,1.13,.56,.045);
  const display=document.createElement('canvas');display.width=384;display.height=160;
  const paint=display.getContext('2d');paint.fillStyle='#0b2423';paint.fillRect(0,0,384,160);
  paint.fillStyle='#a4dac6';paint.font='bold 26px monospace';paint.fillText(['DO  mg/L','pH','COD  mg/L'][metric],24,39);
  paint.fillStyle='#d1fb8b';paint.font='bold 88px monospace';paint.textAlign='right';paint.fillText(String(reading??'---'),357,132);
  const tex=new T.CanvasTexture(display);tex.colorSpace=T.SRGBColorSpace;
  const lcd=new T.Mesh(new T.PlaneGeometry(1.036,.44),new T.MeshBasicMaterial({map:tex}));
  lcd.position.set(1,.16,.539);rig.add(lcd);lcd.userData.screen=true;
  for(const x of [.42,1.58])for(const y of [-.73,.46]){
   tube(metal,x,y,.505,.06,.02).rotation.x=Math.PI/2;
   box(coal,x,y,.519,.048,.008,.004)
  }
  for(const x of [-1.83,1.83])for(const z of [-.89,.89])tube(coal,x,-1.145,z,.25,.13);
  for(let n=0;n<3;n++)tube(n===0?amber:metal,.64+n*.36,-.47,.54,.2,.075).rotation.x=Math.PI/2;
  for(let i=0;i<5;i++)box(metal,1.71,-.43+i*.14,0,.04,.046,.48);
  if(metric===2){
   tube(coal,1,.63,-.05,.58,.12);
   const tubeGroup=new T.Group();rig.add(tubeGroup);
   tube(0xffc17f,0,0,0,.32,.86,.32,.85,tubeGroup);tube(coal,0,.46,0,.37,.13,.37,1,tubeGroup);
   tubeGroup.position.set(1,1.24,-.05);
   if(active)spin=t=>{tubeGroup.position.y=1.24-.52*Math.min(1,t*1.5);return t<.8}
  }else{
   tube(metal,.09,.18,-.57,.07,2.17);box(coal,-.35,1.21,-.19,1,.085,.115);
   const probe=new T.Group();rig.add(probe);probe.position.set(-.8,active?1.6:1.42,.18);
   tube(metal,0,-.31,0,.105,.92,.105,1,probe);tube(coal,0,-.8,0,.155,.15,.155,1,probe);
   tube(color,0,.22,0,.218,.45,.218,1,probe);
   const path=new T.CatmullRomCurve3([new T.Vector3(-.8,1.56,.18),new T.Vector3(-.3,1.82,0),new T.Vector3(.57,1.72,-.28),new T.Vector3(.78,.6,-.17)]);
   const wire=new T.TubeGeometry(path,24,.028,8);const cable=box(coal,0,0,0,1);cable.geometry=wire;cable.userData.dispose=true;
   if(active)spin=t=>{probe.position.y=1.44-.87*Math.min(1,t*1.6);cable.scale.y=(probe.position.y+.38)/1.82;cable.position.y=.6*(1-cable.scale.y);return t<.8}
  }
 }
 function micro(scale){
  const particles=[];
  if(scale===0){
   for(let i=0;i<4;i++){
    const h=[.7,2.5,1.1,.75][i],x=-2.1+i*1.4;
    tube(coal,x,-.95,0,1.29,.2);tube(i===1?teal:metal,x,h/2-.85,0,1.22,h);
    tube(i<2?0x89532e:0x72c5c2,x,h-.84,0,1.12,.02);
    if(i!==3)box(amber,x+.7,-.5,.1,.63,.1,.1)
   }
  }else if(scale===1){
   tube(metal,0,-1.41,0,2.4,.16);tube(0x64b7bd,0,0,0,2.3,2.7,2.3,xray?.06:.4);
   for(const y of [-1.3,-.35,.82,1.32])ring(metal,0,y,0,2.31);
   for(let i=-1;i<2;i++){const cone=tube(teal,i*.7,1,0,.65,.21);cone.scale.z=1.21}
   for(let i=0;i<62;i++)ball(i%2?0x684029:0x352d27,.82*Math.sin(i*4.21),-1.22+i%7*.086,.64*Math.cos(i*7.29),.35,.32,.32);
   for(let i=0;i<23;i++)particles.push(ball(i%3?lime:0xa3e0fa,.8*Math.sin(i*7),0,.6*Math.cos(i*2),.125))
  }else if(scale===2){
   for(let i=0;i<48;i++){
    const a=i*2.39996,y=1-2*(i+.5)/48,d=Math.sqrt(1-y*y);
    const b=ball([0xb97636,0x4a9488,0xfbc169,0x6c6158][i%4],d*Math.cos(a),y,d*Math.sin(a),.36,.72,.39);
    b.rotation.z=a;b.rotation.x=y*4
   }
   ball(0x98dece,0,0,0,2.74,2.74,2.74,xray?.03:.16);
   for(let i=0;i<13;i++)particles.push(ball(lime,1.45*Math.sin(i),0,1.2*Math.cos(i),.11))
  }else{
   // CH4 tetrahedron and linear CO2 in a symbolic colour scheme.
   ball(0x334455,-1,0,0,.73);
   for(const [x,y,z] of [[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]]){
    const v=new T.Vector3(x,y,z).multiplyScalar(.54);
    ball(0xf7f5df,-1+v.x,v.y,v.z,.49);
    const m=tube(metal,-1+v.x/2,v.y/2,v.z/2,.112,v.length());
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
   }
   ball(0x334455,1.22,0,0,.68);
   for(const s of [-1,1]){ball(0xe4684c,1.22,.92*s,0,.59);box(metal,1.22,.48*s,0,.13,.54,.13)}
  }
  spin=t=>{for(const [i,p] of particles.entries())p.position.y=(i*.53+t*.52)%2.28-1.04;rig.rotation.y=yaw+.19*t;return true}
 }
 function plant(chain){
  const route=chain.length?chain:[0];
  for(const [n,i] of route.entries()){
   const x=((n%5)-Math.min(4,route.length-1)/2)*1.28,z=n<5?-.74:.74;
   box(coal,x,-.52,z,1.24,.17,1.26);
   if(i===4||i===7||i===6){
    const h=i===4?2.1:.9;
    tube(i===7?amber:teal,x,-.4+h/2,z,1,h);ring(metal,x,h-.41,z,1);
    if(i===7)ball(amber,x,.47,z,1,.55,1);
   }else{
    box(metal,x,-.13,z,1.09,.61,1.09);
    box([0x6c4c31,0x925128,0xb2825a,0x637453,0,0x63b7bf,0,0,0x926c45,0x7fd3d4][i],x,.186,z,.99,.023,.98);
    if(i===0||i===5)for(let j=-2;j<3;j++)box(i===0?coal:0xefffe7,x+j*.18,.24,z,.056,.09,.86)
   }
   if(n%5)box(amber,x-.65,-.22,z,.44,.105,.1)
  }
  if(route.length>5){box(amber,0,-.23,0,5.27,.1,.1);for(const k of [-1,1])box(amber,k*2.56,-.23,-k*.36,.1,.1,.8)}
 }
 function draw(now){
  frame=0;const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!freeze)time+=dt*rate;
  if(!canvas.isConnected)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const ratio=Math.min(2,devicePixelRatio);
  if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))r.setSize(w*ratio,h*ratio,false);
  camera.aspect=w/h;camera.position.z=distance*Math.max(1,1.45/camera.aspect);camera.updateProjectionMatrix();
  rig.rotation.set(pitch,yaw,0,'XYZ');const active=spin?.(time);
  r.render(scene,camera);if(active&&!freeze)request()
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 const resize=new ResizeObserver(request);resize.observe(canvas);
 function clear(){
  cancelAnimationFrame(frame);frame=0;canvas.remove();spin=null;
  rig.traverse(o=>{if(o.userData.dispose||o.userData.screen)o.geometry.dispose();if(o.userData.screen){o.material.map.dispose();o.material.dispose()}});rig.clear()
 }
 function mount(host,kind,v,active=false,reading){
  clear();host.append(canvas);time=0;last=performance.now();task=kind;
  yaw=kind==='lab'?-.27:-.42;pitch=kind==='plant'?.57:.22;
  distance=kind==='plant'?10:kind==='lab'?8.6:7;
  freeze=kind==='micro'&&matchMedia('(prefers-reduced-motion: reduce)').matches;rate=1;xray=false;
  if(kind==='lab')laboratory(v,active,reading);else if(kind==='micro')micro(v);else plant(v);
  request()
 }
 function zoom(delta){distance=T.MathUtils.clamp(distance+delta,3.6,14);request()}
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.sign(e.deltaY)*.6)};
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.012;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[1])*.01,-1.25,1.25);drag=[e.clientX,e.clientY];request()};
 canvas.onlostpointercapture=()=>drag=null;
 return {mount,clear,zoom,control(cmd,scale){
  if(cmd==='pause')freeze=!freeze;
  if(cmd==='slow')rate=rate===1?.23:1;
  if(cmd==='xray'&&task==='micro'){xray=!xray;rig.clear();micro(scale)}
  request();return {freeze,rate,xray}
 }}
}
