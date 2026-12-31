// The cutting table of the tutorial: the 3D journey, the real pages on the screens, light, water rings, pointer and words.
import * as T from '../../process/three.module.min.js';
const E=await(await fetch('edit.json')).json(),W=1920,H=1080,FPS=30,cv=document.getElementById('c'),R=new T.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setSize(W,H,false);R.autoClear=false;R.outputColorSpace=T.LinearSRGBColorSpace;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},eo=x=>1-Math.pow(1-cl(x),4),back=x=>{x=cl(x);const c=1.3;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const LEN={open:210,end:165},cache=new Map(),pad=n=>String(n).padStart(4,'0');
async function pic(u){if(cache.has(u)){const b=cache.get(u);cache.delete(u);cache.set(u,b);return b}const r=await fetch(u);if(!r.ok)throw Error('no '+u);const b=await createImageBitmap(await r.blob(),{imageOrientation:'flipY'});cache.set(u,b);if(cache.size>10){const k=cache.keys().next().value;cache.get(k).close();cache.delete(k)}return b}
const LOG={};for(const c of E.clips)if(c.ui){const r=await fetch('ui/'+c.ui+'.json');if(r.ok)LOG[c.ui]=await r.json()}
const tx=(mip)=>{const t=new T.Texture();t.generateMipmaps=!!mip;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.magFilter=T.LinearFilter;t.flipY=false;t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t},tP=tx(1),tA=tx(1),tB=tx(1);
const oc=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene();quad.frustumCulled=false;qs.add(quad);const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const lib='float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}';
const mat=(f,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+lib+f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false}),u=x=>({value:x});
const rt=(w,h)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false}),r0=rt(W,H),b1=rt(W>>2,H>>2),b2=rt(W>>2,H>>2);
// the plate, the page on its screen, the rings of a press and the ring that opens a new page
const main=mat(`uniform sampler2D p,a,b;uniform float t,blur,ka,kb,z,cT,rays,dust,wide;uniform vec2 f,oa,ob,cp;
 float box(vec2 q,vec2 s,float r){q=abs(q)-s+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
 vec3 page(sampler2D s,vec2 q,vec2 d){return vec3(texture2D(s,q+d*1.25).r,texture2D(s,q+d).g,texture2D(s,q+d*.75).b);}
 void main(){vec2 w=f+(v-f)/z,m=w;float low=smoothstep(.46,.1,w.y);
  vec2 bp=(w-.5)*vec2(1920.,1080.);float off=smoothstep(4.,40.,box(bp,vec2(803.,472.),4.));
  m+=off*blur*low*.0016*vec2(sin(w.y*210.+t*2.2+3.*ns(w*9.+t*.4)),ns(vec2(w.x*26.,w.y*60.-t*1.3))-.5);
  vec3 c=texture2D(p,m,blur*3.1).rgb;
  // The frame of the board has small steps in its corners: round them while the board stands still.
  {vec2 M=vec2(780.,446.),n=clamp(bp,-M,M),gap=M-abs(n),sg=sign(bp),one=vec2(1./1920.,1./1080.);if(gap.x<gap.y)n.x=sg.x*M.x;else n.y=sg.y*M.y;
   float e2=box(bp,vec2(803.,472.),26.);vec2 cr=abs(bp)-vec2(777.,446.);vec3 fr=textureLod(p,n*one+.5,1.).rgb,sk=textureLod(p,w+sg*vec2(40.)*one,blur*3.1).rgb;
   c=mix(c,sk,blur*smoothstep(0.,14.,min(cr.x,cr.y))*(1.-smoothstep(12.,30.,e2)));c=mix(c,fr,blur*(1.-smoothstep(-1.,1.5,e2)));}
  vec2 q=(w-.1)/.8;
  if(ka+kb>0.){vec2 px=(w-.5)*vec2(1920.,1080.);float e=box(px,vec2(768.,432.),12.);float in_=smoothstep(.8,-.8,e*z);
   vec2 g=(q-cp)*vec2(1.7778,1.);float r=length(g),age=t-cT,ph=r-age*.62,ring=exp(-ph*ph*420.)*exp(-age*2.6)*step(0.,age);vec2 d=normalize(g+1e-4)*sin(ph*95.)*ring*.011;
   vec3 s=texture2D(p,w).rgb;
   if(ka>0.){vec2 h=(q-oa)*vec2(1.7778,1.);float R0=ka*ka*2.5,rr=length(h)-R0-.02*sin(atan(h.y,h.x)*6.+t*5.)*(1.-ka),k=smoothstep(.05,-.05,rr),rim=exp(-rr*rr*260.)*(1.-smoothstep(.75,1.,ka))*step(.001,ka);vec2 dd=normalize(h+1e-4)*rim*.035;s=mix(s,page(a,q,d+dd),k);s+=rim*vec3(.34,.55,.42);}
   if(kb>0.){vec2 h=(q-ob)*vec2(1.7778,1.);float R0=kb*kb*2.5,rr=length(h)-R0-.02*sin(atan(h.y,h.x)*6.+t*5.)*(1.-kb),k=smoothstep(.05,-.05,rr),rim=exp(-rr*rr*260.)*(1.-smoothstep(.75,1.,kb))*step(.001,kb);vec2 dd=normalize(h+1e-4)*rim*.035;s=mix(s,page(b,q,dd),k);s+=rim*vec3(.34,.55,.42);}
   s+=ring*vec3(.20,.34,.16)*(.5+.5*sin(ph*95.));
   s+=.030*smoothstep(.12,.0,abs(q.x+q.y*.42-1.02-.05*sin(t*.22)))*smoothstep(0.,.9,q.y);
   float ao=smoothstep(26.,0.,-e);s*=1.-.16*ao*ao;c=mix(c*(1.-.42*exp(-max(e,0.)*.020)*ka*blur),s,in_);}
  vec2 q2=(v-.5)*vec2(1.7778,1.);float free=wide;
  if(rays*free>0.){vec2 o=vec2(-1.1,.95),d2=q2-o;float an=atan(d2.x,-d2.y),r2=0.;for(int i=0;i<3;i++){float k=float(i);r2+=pow(ns(vec2(an*(8.+k*6.)+t*(.10+.05*k),k*7.+t*.05)),3.)*(.6-.12*k);}c+=rays*free*r2*smoothstep(2.3,.2,length(d2))*vec3(1.,.82,.5)*.42;}
  if(dust*free>0.){vec3 s=vec3(0.);for(int i=0;i<4;i++){float k=float(i),sc=6.+k*5.;vec2 g=q2*sc+vec2(t*(.10+.05*k),-t*(.10+.04*k)+k*7.),id=floor(g),fr=fract(g)-.5;float r=h1(id+k*31.);vec2 o=.32*vec2(sin(t*.7+r*40.),cos(t*.6+r*23.));float d=length(fr-o),sz=mix(.02,.10,h1(id+3.));s+=step(.74,r)*smoothstep(sz,sz*.3,d)*(.3+.7*ns(vec2(t*1.4,r*50.)));}c+=s*dust*free*vec3(1.,.9,.6)*.30;}
  gl_FragColor=vec4(c,1.);}`,{p:u(tP),a:u(tA),b:u(tB),t:u(0),blur:u(0),ka:u(0),kb:u(0),z:u(1),f:u(new T.Vector2(.5,.5)),oa:u(new T.Vector2(.5,.5)),ob:u(new T.Vector2(.5,.5)),cp:u(new T.Vector2(.5,.5)),cT:u(-99),rays:u(1),dust:u(1),wide:u(1)});
const bright=mat('uniform sampler2D a;void main(){vec3 c=texture2D(a,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.78,1.1,l),1.);}',{a:u(r0.texture)}),blur=mat('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/30.);c+=texture2D(a,v+d*float(i)*1.5).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',{a:u(null),d:u(new T.Vector2())});
const C2=document.createElement('canvas');C2.width=W;C2.height=H;const g=C2.getContext('2d'),tW=new T.CanvasTexture(C2);tW.colorSpace=T.NoColorSpace;tW.minFilter=tW.magFilter=T.LinearFilter;tW.generateMipmaps=false;tW.premultiplyAlpha=true;
const fin=mat(`uniform sampler2D a,g1,w;uniform float t,sat,con,vig,bloom,fade,top;void main(){vec3 c=texture2D(a,v).rgb;c+=bloom*texture2D(g1,v).rgb;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;vec2 q=(v-.5)*vec2(1.1,1.);c*=1.-vig*smoothstep(.12,.62,dot(q,q));c*=1.-top*smoothstep(.45,1.,v.y);c+=(h1(v*vec2(960.,540.)+fract(t)*91.)-.5)*.014;c*=fade;vec4 x=texture2D(w,v);c=c*(1.-x.a)+x.rgb;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,{a:u(r0.texture),g1:u(b1.texture),w:u(tW),t:u(0),sat:u(1),con:u(1),vig:u(.3),bloom:u(.2),fade:u(1),top:u(0)});
const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,oc)};
// ---------- words
const F1='"Segoe UI Variable Display","Segoe UI",sans-serif',INK='#f6f8f1',LIME='#d9f58a';const font=(s,w=600)=>{g.font=`${w} ${s}px ${F1}`};const shadow=(b=26,a=.55)=>{g.shadowColor=`rgba(0,10,10,${a})`;g.shadowBlur=b;g.shadowOffsetY=2},off=()=>{g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0};
function line(s,x,y,size,t0,t1,t,{w=600,c=INK,step=.02,sp=0,al='left'}={}){if(t<t0||t>t1+.45)return;font(size,w);g.letterSpacing=sp+'px';const full=g.measureText(s).width,p0=al==='center'?x-full/2:x,o=1-ss(t1,t1+.4,t);let px=p0;for(let i=0;i<s.length;i++){const k=eo((t-t0-i*step)/.7),adv=g.measureText(s.slice(0,i+1)).width-g.measureText(s.slice(0,i)).width;if(k>0&&s[i]!==' '){g.save();g.globalAlpha=k*o;shadow(size*.3,.6);g.fillStyle=c;if(k<.98)g.filter=`blur(${((1-k)*9).toFixed(1)}px)`;g.fillText(s[i],px,y+(1-k)*size*.32);g.restore()}px+=adv}g.letterSpacing='0px'}
for(const f of ['600 40px '+F1,'700 40px '+F1])await document.fonts.load(f).catch(()=>{});
// a hand of water-worn glass would hide the page, so the pointer is a plain large arrow
const ARROW=new Path2D('M0 0V37L9.4 28.6 15.6 43 22.4 40 16.2 25.8H28.8Z');
function pointer(x,y,press){g.save();g.translate(x,y);const s=1.5*(1-.16*press);g.scale(s,s);shadow(14,.6);g.fillStyle='#fff';g.fill(ARROW);off();g.lineWidth=2.6;g.lineJoin='round';g.strokeStyle='#0b2b24';g.stroke(ARROW);g.restore()}
function splash(x,y,age){if(age<0||age>.9)return;const k=age/.9;g.save();g.globalAlpha=(1-k)*.95;g.strokeStyle=LIME;g.lineWidth=7*(1-k)+1;g.beginPath();g.arc(x,y,14+74*eo(k),0,7);g.stroke();for(let i=0;i<9;i++){const a=i/9*6.283+.3,r=26+78*eo(k)*(.75+.25*((i*7)%5)/4),py=y+Math.sin(a)*r+60*k*k;g.fillStyle='#e9ffd0';g.beginPath();g.arc(x+Math.cos(a)*r,py,5.5*(1-k)+.5,0,7);g.fill()}g.restore()}
// the eight stones at the foot of the picture and one short sentence
function guide(c,t){const s=c.s,t0=E.arrive[s-1],tl=t-t0,end=E.clips.findLast(x=>x.s===s&&x.ui).b,o=eo((tl-.15)/.5)*(1-ss(end-.45,end-.1,t));if(o<=0)return;const L=E.tips[s];let i=-1;while(i<L.length-1&&tl>=L[i+1][0]-.05)i++;if(i<0)return;const [at,txt]=L[i],k=eo((tl-at)/.45);font(42,650);const w=g.measureText(txt).width,PW=w+150,x=W/2-PW/2,y=H-104,h=76;
 g.save();g.globalAlpha=o;shadow(30,.55);g.fillStyle='rgba(6,30,25,.94)';g.beginPath();g.roundRect(x,y,PW,h,38);g.fill();off();g.strokeStyle='rgba(217,245,138,.55)';g.lineWidth=2;g.stroke();g.fillStyle=LIME;g.beginPath();g.arc(x+40,y+38,26,0,7);g.fill();font(34,800);g.fillStyle='#10332a';g.textAlign='center';g.fillText(s,x+40,y+50);g.textAlign='left';font(42,650);g.globalAlpha=o*k;g.fillStyle=INK;g.fillText(txt,x+92+(1-k)*24,y+53);g.restore();
 // Said on the picture itself, because a picture travels without its page.
 const note=s===4||s===6?'Practice, not a lesson question':s>2?'Example learner':'';if(note){g.save();g.globalAlpha=o*.92;font(27,600);const nw=g.measureText(note).width+44,nx=x+PW+16+nw/2,ny=y+h/2;g.fillStyle='rgba(6,30,25,.88)';g.beginPath();g.roundRect(nx-nw/2,ny-25,nw,50,25);g.fill();g.fillStyle=INK;g.textAlign='center';g.fillText(note,nx,ny+9);g.restore()}}
// ---------- a telephone in the air beside the first screen
const pS=new T.Scene(),pC=new T.PerspectiveCamera(30,W/H,.1,50);pC.position.z=8;pS.add(new T.HemisphereLight(0xeaf6ff,0x3c5a40,1.6));{const l=new T.DirectionalLight(0xffe2b8,3);l.position.set(-4,5,6);pS.add(l)}
const phone=new T.Group();{const w=1.02,h=2.12,r=.15,sh=new T.Shape();const rr=(q,w,h,r)=>{q.moveTo(-w/2+r,-h/2);q.lineTo(w/2-r,-h/2);q.absarc(w/2-r,-h/2+r,r,-Math.PI/2,0);q.lineTo(w/2,h/2-r);q.absarc(w/2-r,h/2-r,r,0,Math.PI/2);q.lineTo(-w/2+r,h/2);q.absarc(-w/2+r,h/2-r,r,Math.PI/2,Math.PI);q.lineTo(-w/2,-h/2+r);q.absarc(-w/2+r,-h/2+r,r,Math.PI,Math.PI*1.5)};rr(sh,w,h,r);const G=new T.ExtrudeGeometry(sh,{depth:.07,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:5,curveSegments:24});phone.add(new T.Mesh(G,new T.MeshStandardMaterial({color:0x1c2a28,metalness:.55,roughness:.32})));
 const im=await createImageBitmap(await(await fetch('out/phone2.jpg')).blob()),c=document.createElement('canvas');c.width=780;c.height=1688;const x=c.getContext('2d');x.beginPath();x.roundRect(0,0,780,1688,104);x.clip();x.drawImage(im,0,0,780,1688);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=8;const f=new T.Mesh(new T.PlaneGeometry(.955,.955*1688/780),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));f.position.z=.092;phone.add(f);pS.add(phone)}
const find=t=>{let i=E.clips.findIndex(c=>t<c.b-1e-6);return i<0?E.clips.length-1:i};
const plate=c=>c.ui?(c.s===1?['open',209]:['g'+(c.s-2),99]):null;
window.frame=async n=>{const t=n/FPS+1e-7,i=find(t),c=E.clips[i],lt=t-c.a,M=main.uniforms;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;off();g.clearRect(0,0,W,H);M.t.value=t;M.ka.value=M.kb.value=0;M.z.value=1;M.blur.value=0;M.cT.value=-99;M.wide.value=1;let shot,fr,inUI=0;
 if(c.ui){[shot,fr]=plate(c);const L=LOG[c.ui],k=cl(Math.floor(lt*FPS+.01),0,L.length-1),q=L[k];tA.image=await pic(`ui/${c.ui}/${pad(q[7])}.jpg`);tA.needsUpdate=true;
  const open=c.first?ss(.05,.85,lt):1,shut=c.last?ss(c.b-.5,c.b-.05,t):0,ka=Math.min(open,1-shut);M.ka.value=ka;inUI=Math.min(ss(0,.7,c.first?lt:9),1-shut);M.blur.value=inUI;M.wide.value=1-inUI;M.oa.value.set(.5,c.first&&lt<1?.05:.5);
  // the next page opens from the place that was pressed
  const nx=E.clips[i+1];if(nx?.ui&&t>c.b-.02){}const pv=E.clips[i-1];if(pv?.ui&&lt<.7){const P=LOG[pv.ui].at(-1);tB.image=tA.image;tB.needsUpdate=true;tA.image=await pic(`ui/${pv.ui}/${pad(P[7])}.jpg`);tA.needsUpdate=true;M.kb.value=ss(0,.7,lt);M.ob.value.set(P[0]/1280,1-P[1]/720);if(M.kb.value>=1){tA.image=tB.image}}
  const [cx,cy,cz]=[q[4],q[5],q[6]],z=1+(cz-1)*inUI,fx=.1+.8*cx,fy=.1+.8*(1-cy);M.z.value=z;M.f.value.set(fx,fy);
  const S=(x,y)=>{const u_=.1+.8*x/1280,v_=.1+.8*(1-y/720);return [(fx+(u_-fx)*z)*W,(1-(fy+(v_-fy)*z))*H]};let last=-1;for(let j=k;j>=0&&j>k-40;j--)if(L[j][3]==='click'){last=j;break}
  if(last>=0){const p=L[last],age=(k-last)/FPS+(lt*FPS%1)/FPS;M.cT.value=t-age;M.cp.value.set(p[0]/1280,1-p[1]/720);const [sx,sy]=S(p[0],p[1]);if(inUI>.3)splash(sx,sy,age)}
  const [x,y]=S(q[0],q[1]);g.save();g.globalAlpha=inUI*(c.first?ss(.3,.8,lt):1);if(q[2]){g.fillStyle='rgba(217,245,138,.35)';g.beginPath();g.arc(x,y,34,0,7);g.fill()}pointer(x,y,q[2]?1:last>=0?Math.exp(-(k-last)/4):0);g.restore();guide(c,t)}
 else{shot=c.k;fr=cl(Math.round(lt*FPS),0,(LEN[shot]||100)-1)}
 tP.image=await pic(`art/out/fr/${shot}/${pad(fr)}.jpg`);tP.needsUpdate=true;
 if(c.k==='open'){line('How to start',110,250,190,.35,2.45,t,{w:750,sp:-6,step:.035});line('Eight steps, from the first click to your result',118,340,54,.8,2.45,t,{w:500,c:LIME,step:.012})}
 if(c.k==='end'){line('Now it’s your turn',W/2,300,170,c.a+2.0,E.len+2,t,{w:750,sp:-5,step:.03,al:'center'});{const k=eo((lt-2.9)/.6);if(k>0){const bw=430,bh=112,by=352;g.save();g.globalAlpha=k;g.translate(W/2,by+bh/2);g.scale(.86+.14*k,.86+.14*k);shadow(40,.55);g.fillStyle=LIME;g.beginPath();g.roundRect(-bw/2,-bh/2,bw,bh,26);g.fill();off();font(58,750);g.fillStyle='#10332a';g.textAlign='center';g.fillText('Press Start',0,20);g.restore()}}}
 M.rays.value=1;M.dust.value=.9;pass(main,r0);
 if(c.ui==='1'&&lt>.5&&lt<6.7){const e=back((lt-.7)/1.1),x=ss(5.7,6.5,lt);phone.position.set(2.35+(1-e)*3+x*4,-.02+.05*Math.sin(t*1.3)-(1-e)*.6,1.2);phone.rotation.set(.04*Math.sin(t*.9),-.36+(1-e)*1.6-.10*Math.sin(t*.8)+x*1.1,.03);R.setRenderTarget(r0);R.render(pS,pC)}
 pass(bright,b1);for(const s of [1,2.2]){blur.uniforms.a.value=b1.texture;blur.uniforms.d.value.set(s/(W>>2),0);pass(blur,b2);blur.uniforms.a.value=b2.texture;blur.uniforms.d.value.set(0,s/(H>>2));pass(blur,b1)}
 const Z=fin.uniforms;Z.t.value=t;Z.sat.value=1+.10*(1-inUI);Z.con.value=1+.08*(1-inUI);Z.vig.value=.30;Z.bloom.value=.34*(1-inUI*.85);Z.fade.value=ss(0,.6,t)*(1-ss(E.len-.5,E.len-.03,t));Z.top.value=(c.k==='open'?.42*(1-ss(2.2,3.6,t)):0)+(c.k==='end'?.5*ss(1.6,2.8,lt):0);tW.needsUpdate=true;pass(fin,null)};
window.code=async(a,b,to)=>{const got=[];let bad=null;const enc=new VideoEncoder({output:c=>{const x=new Uint8Array(c.byteLength);c.copyTo(x);got.push(x)},error:e=>bad=e});enc.configure({codec:'avc1.640033',width:W,height:H,bitrate:90e6,framerate:30,avc:{format:'annexb'},latencyMode:'quality',hardwareAcceleration:'prefer-hardware'});const t0=performance.now();
 for(let n=a;n<b;n++){await window.frame(n);const f=new VideoFrame(cv,{timestamp:Math.round((n-a)*1e6/30),duration:33333});enc.encode(f,{keyFrame:(n-a)%30===0});f.close();while(enc.encodeQueueSize>4)await new Promise(r=>setTimeout(r,2));if(bad)throw bad}await enc.flush();const q=await fetch(to+'/x',{method:'PUT',body:new Blob(got)});await q.text();return ((performance.now()-t0)/1000).toFixed(1)};
window.ready=1;
