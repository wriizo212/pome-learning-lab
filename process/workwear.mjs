// Ring profiles in the skeleton's rest pose, measured from the hip pivot.
// A ring shares its vertices with both adjacent strips. Two joint influences
// across the waist, knees and ankles keep the fabric closed as the rig bends.
const bump=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
export function workwear(out,joints,{vest,navy,dark,stripe,boots,legs,footwear,arms}){
 const {positions,normals,colours,uv,indices,weights,faces}=out;
 const [pelvis,chest]=joints,y0=pelvis.position.y;
 const belt=dark.color,cloth=vest.color,trouser=navy.color,tape=stripe.color,leather=boots.color;
 // Rows run bottom to top: height, width radius, depth radius, finish,
 // influence of the second bone, forward offset, first bone, second bone.
 function profile(cx,rows,n=16){
  const first=positions.length/3,around=rows.reduce((m,r)=>Math.max(m,Math.PI*(r[1]+r[2])),0);
  // A whole number of weave repeats, so the cloth meets itself at the seam.
  const repeats=Math.max(1,Math.round(around*6)),step=n+1;
  for(let j=0;j<rows.length;j++){
   const [y,w,d,c,k=0,z=0,one=pelvis,two=chest]=rows[j];
   const left=joints.indexOf(one),right=joints.indexOf(two);
   const a=rows[Math.max(0,j-1)],b=rows[Math.min(rows.length-1,j+1)];
   for(let i=0;i<=n;i++){
    const angle=i*2*Math.PI/n,s=Math.sin(angle),v=Math.cos(angle);
    // Fold lines wrap around trouser knees, flexed sleeves and the tucked
    // waist. Bake them once into the skinned clothing, with a darker valley.
    const knee=y<0&&cx!==0&&c===trouser;
    const arm=y>0&&cx!==0,elbow=c===trouser&&arm;
    const waist=c===cloth&&y<.119;
    const amp=knee?.0026:elbow?.0014:waist?.0015:0;
    const wave=amp?Math.sin(157*y+2.4*s+1.25*v+cx*39):0;
    // Cloth bunches in the crook of the elbow and pulls flat over the point.
    const crook=elbow?bump(y,.171,.026)*(.3+.7*Math.max(0,-v)):0,pinch=Math.sin((y-.171)*430+1.1*s);
    const fold=amp*wave+.0036*crook*pinch;
    const x=cx+(w+fold)*s,depth=z+(d+fold)*v;
    const seam=c===trouser&&Math.abs(v)<.04?.8:1;
    const shade=seam*(1-.12*Math.max(0,-wave))*(1-.3*crook*Math.max(0,-pinch))*(elbow?1-.1*bump(y,.196,.008):1);
    positions.push(x,y0+y,depth);colours.push(c.r*shade,c.g*shade,c.b*shade);
    uv.push(repeats*i/n,y*6);
    const nx=s/w,nz=v/d,ny=-(nx*s*(b[1]-a[1])+nz*((b[5]||0)-(a[5]||0)+v*(b[2]-a[2])))/(b[0]-a[0]);
    const len=Math.hypot(nx,ny,nz);
    normals.push(nx/len,ny/len,nz/len);
    indices.push(left,right,0,0);weights.push(1-k,k,0,0);
    if(j){
     if(i<n){const p=first+(j-1)*step+i,q=p+1;faces.push(p,q,p+step,q,q+step,p+step)}
    }
   }
  }
  // Close the undersides. Lifted boots are visible from behind during a sprint.
  const last=first+(rows.length-1)*step;
  for(let i=1;i<n-1;i++)faces.push(first,first+i+1,first+i,last,last+i,last+i+1)
 }
 // Fitted trousers, webbing belt, tucked shirt, twin reflective bands and collar.
 profile(0,[
  [-.064,.016,.019,trouser],[-.055,.089,.06,trouser],[-.027,.131,.084,trouser],
  [.005,.132,.085,trouser],[.018,.126,.082,trouser],
  [.019,.131,.086,belt],[.043,.131,.086,belt],[.044,.126,.083,cloth],
  [.058,.132,.086,cloth,.2],[.076,.133,.087,cloth,.56],[.105,.135,.089,cloth,.9],
  [.118,.136,.09,cloth,1],[.12,.137,.091,tape,1],[.139,.137,.091,tape,1],[.141,.136,.09,cloth,1],
  [.177,.14,.092,cloth,1],[.179,.141,.093,tape,1],[.197,.142,.093,tape,1],[.199,.141,.092,cloth,1],
  [.253,.146,.095,cloth,1],[.289,.149,.091,cloth,1],[.311,.137,.082,cloth,1],
  [.329,.091,.069,cloth,1],[.342,.053,.047,cloth,1]
 ],28);
 collar();
 legs.forEach(([thigh,shin],i)=>{
  const foot=footwear[i],cx=thigh.position.x;
  const leg=(y,w,d,c,k,z=0)=>[y,w,d,c,k,z,thigh,shin];
  const boot=(y,w,d,c,k,z=0)=>[y,w,d,c,k,z,shin,foot];
  profile(cx,[
   boot(-.424,.05,.089,belt,1,-.032),boot(-.42,.057,.099,belt,1,-.033),
   boot(-.407,.058,.099,belt,1,-.033),boot(-.405,.056,.097,leather,1,-.033),
   boot(-.379,.055,.093,leather,1,-.032),boot(-.353,.052,.073,leather,1,-.017),
   boot(-.339,.05,.057,leather,.7,-.006),boot(-.315,.052,.051,leather,.16),
   boot(-.306,.055,.053,belt,0),boot(-.295,.055,.054,belt,0),
   leg(-.293,.052,.051,trouser,1),leg(-.264,.055,.056,trouser,1),
   leg(-.252,.056,.056,tape,1),leg(-.238,.057,.057,tape,1),
   leg(-.236,.056,.056,trouser,1),leg(-.215,.052,.054,trouser,.87,-.003),
   leg(-.205,.054,.06,trouser,.71,-.005),
   leg(-.196,.055,.063,trouser,.5,-.006),leg(-.187,.054,.061,trouser,.31,-.004),leg(-.175,.056,.06,trouser,.125,-.002),
   leg(-.135,.061,.063,trouser,0),leg(-.079,.067,.072,trouser,0),
   [-.041,.068,.073,trouser,.87,0,pelvis,thigh],[-.012,.063,.064,trouser,.48,0,pelvis,thigh],
   [.014,.052,.047,trouser,.15,0,pelvis,thigh]
  ]);
  // Sleeves taper into the cuff. The upper ring sits under the shoulder seam.
  const [arm,elbow]=arms[i],side=i?1:-1;
  const sleeve=(y,w,c,k)=>[y,w,w,c,k,0,arm,elbow];
  profile(arm.position.x+side*.009,[
   sleeve(.035,.031,belt,1),sleeve(.061,.04,trouser,1),
   sleeve(.09,.045,trouser,1),sleeve(.113,.047,trouser,1),sleeve(.131,.046,trouser,.96),sleeve(.145,.045,trouser,.84),
   ...[.151,.155,.159,.163,.167,.171,.175,.179,.183,.187].map((y,i)=>sleeve(y,.0455+.0003*i,trouser,.75-.074*i)),sleeve(.194,.052,trouser,0),
   sleeve(.197,.054,cloth,0),sleeve(.229,.056,cloth,0),
   sleeve(.231,.057,tape,0),sleeve(.246,.057,tape,0),sleeve(.248,.056,cloth,0),
   sleeve(.292,.058,cloth,0),sleeve(.316,.054,cloth,0),sleeve(.334,.038,cloth,0),
   sleeve(.342,.002,cloth,0)
  ],16)
 });
 // Stand-and-fall collar, open at the throat, with points resting on the chest.
 function collar(){
  const at=joints.indexOf(chest),first=positions.length/3,n=30,open=.2;
  const vestAt=y=>{const r=[[.253,.146,.095],[.289,.149,.091],[.311,.137,.082],[.329,.091,.069],[.342,.053,.047]];let i=0;while(i<3&&y>r[i+1][0])i++;const t=(y-r[i][0])/(r[i+1][0]-r[i][0]);return [r[i][1]+(r[i+1][1]-r[i][1])*t,r[i][2]+(r[i+1][2]-r[i][2])*t]};
  const p=[];
  for(let i=0;i<=n;i++){
   const a=open+(Math.PI*2-2*open)*i/n,front=Math.min(a,Math.PI*2-a),s=Math.sin(a),v=-Math.cos(a);
   const point=bump(front,.5,.3),hem=.333-.03*point-.006*bump(front,.2,.2),top=.361-.011*bump(front,open,.45);
   const [w,d]=vestAt(hem),[mw,md]=vestAt((hem+.334)/2);
   // Inner stand, fold, outer fall, hem, and the turned-under edge.
   p.push([.054,.328,.0505,.8],[.0555,top-.002,.052,.95],[.0585,top,.055,1.12],[.0625,top-.003,.0595,1.08],[mw+.0065,(hem+.334)/2+.004,md+.0065,1],[w+.0055,hem+.004,d+.0065,1],[w+.005,hem+.0015,d+.006,1.32],[w+.001,hem,d+.002,.7]);
   for(let k=0;k<8;k++){
    const [rx,y,rz,shade]=p.at(-8+k),x=rx*s,z=rz*v,c=navy.color;
    positions.push(x,y0+chest.position.y+y,z);colours.push(c.r*shade*1.15,c.g*shade*1.15,c.b*shade*1.15);uv.push(i/n*3,k*.085);normals.push(0,0,0);indices.push(at,0,0,0);weights.push(1,0,0,0);
    if(i&&k){const b=first+i*8+k,a=b-8;faces.push(a-1,a,b-1,a,b,b-1)}
   }
  }
  // Smooth normals from the faces, pointed away from the neck on the outside.
  const e=[0,0,0],f=[0,0,0],get=(i,j)=>positions[i*3+j];
  for(let i=1;i<=n;i++)for(let k=1;k<8;k++){
   const b=first+i*8+k,quad=[b-9,b-8,b-1,b];
   for(let j=0;j<3;j++){e[j]=get(quad[3],j)-get(quad[0],j);f[j]=get(quad[1],j)-get(quad[2],j)}
   const m=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];
   for(const q of quad)for(let j=0;j<3;j++)normals[q*3+j]+=m[j]
  }
  const mid=first+(n>>1)*8+4,flip=normals[mid*3+2]*get(mid,2)<0?-1:1;
  for(let q=first;q<positions.length/3;q++){const l=flip*(Math.hypot(...normals.slice(q*3,q*3+3))||1);for(let j=0;j<3;j++)normals[q*3+j]/=l}
  if(flip>0){const from=faces.length-n*7*6;for(let q=from;q<faces.length;q+=3)[faces[q+1],faces[q+2]]=[faces[q+2],faces[q+1]]}
 }
}
