// Ring profiles in the skeleton's rest pose, measured from the hip pivot.
// A ring shares its vertices with both adjacent strips. Two joint influences
// across the waist, knees and ankles keep the fabric closed as the rig bends.
export function workwear(out,joints,{vest,navy,dark,stripe,boots,legs,footwear,arms}){
 const {positions,normals,colours,uv,indices,weights,faces}=out;
 const [pelvis,chest]=joints,y0=pelvis.position.y;
 const belt=dark.color,cloth=vest.color,trouser=navy.color,tape=stripe.color,leather=boots.color;
 // Rows run bottom to top: height, width radius, depth radius, finish,
 // influence of the second bone, forward offset, first bone, second bone.
 function profile(cx,rows,n=16){
  const first=positions.length/3;
  for(let j=0;j<rows.length;j++){
   const [y,w,d,c,k=0,z=0,one=pelvis,two=chest]=rows[j];
   const left=joints.indexOf(one),right=joints.indexOf(two);
   const a=rows[Math.max(0,j-1)],b=rows[Math.min(rows.length-1,j+1)];
   for(let i=0;i<n;i++){
    const angle=i*2*Math.PI/n,s=Math.sin(angle),v=Math.cos(angle);
    // Fold lines wrap around trouser knees, flexed sleeves and the tucked
    // waist. Bake them once into the skinned clothing, with a darker valley.
    const knee=y<0&&cx!==0&&c===trouser;
    const elbow=c===trouser&&y>0&&cx!==0;
    const waist=c===cloth&&y<.119;
    const amp=knee?.0026:elbow?.002:waist?.0015:0;
    const wave=amp?Math.sin(157*y+2.4*s+1.25*v+cx*39):0;
    const fold=amp*wave;
    const x=cx+(w+fold)*s,depth=z+(d+fold)*v;
    const seam=c===trouser&&Math.abs(v)<.04?.8:1;
    const shade=seam*(1-.12*Math.max(0,-wave));
    positions.push(x,y0+y,depth);colours.push(c.r*shade,c.g*shade,c.b*shade);
    uv.push((x+depth*.47)*6,y*6);
    const nx=s/w,nz=v/d,ny=-(nx*s*(b[1]-a[1])+nz*((b[5]||0)-(a[5]||0)+v*(b[2]-a[2])))/(b[0]-a[0]);
    const len=Math.hypot(nx,ny,nz);
    normals.push(nx/len,ny/len,nz/len);
    indices.push(left,right,0,0);weights.push(1-k,k,0,0);
    if(j){
     const p=first+(j-1)*n+i,q=first+(j-1)*n+(i+1)%n;
     faces.push(p,q,p+n,q,q+n,p+n)
    }
   }
  }
  // Close the undersides. Lifted boots are visible from behind during a sprint.
  const last=first+(rows.length-1)*n;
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
  [.329,.091,.069,cloth,1],[.342,.051,.045,trouser,1]
 ],24);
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
   sleeve(.113,.047,trouser,1),sleeve(.145,.045,trouser,.84),sleeve(.157,.046,trouser,.66),sleeve(.169,.048,trouser,.39),
   sleeve(.181,.048,trouser,.19),sleeve(.194,.052,trouser,0),
   sleeve(.197,.054,cloth,0),sleeve(.229,.056,cloth,0),
   sleeve(.231,.057,tape,0),sleeve(.246,.057,tape,0),sleeve(.248,.056,cloth,0),
   sleeve(.292,.058,cloth,0),sleeve(.316,.054,cloth,0),sleeve(.334,.038,cloth,0),
   sleeve(.342,.002,cloth,0)
  ],12)
 })
}
