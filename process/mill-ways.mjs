import * as T from './three.module.min.js';
import {pick} from './words.mjs?v=lab55';
/*
 One mill, three pathways. At the POME tank the learner opens one of three valves, sees what comes
 back to the mill along that pathway, and can follow the pipe to the treatment itself. The mill is the
 same for all three; what returns is not. Text is 'English|Bahasa Melayu'.
*/
export const WAYS=[
 {id:'ponds',name:'Conventional ponds|Kolam konvensional',z:-1.7,color:0xb5783f,to:'to the ponds|ke kolam',back:[],
  say:'The POME flows through open ponds. Nothing comes back to the mill, and the methane escapes into the air.|POME mengalir melalui kolam terbuka. Tiada apa-apa yang kembali ke kilang, dan metana terlepas ke udara.'},
 {id:'uasb',name:'UASB + aerobic|UASB + aerobik',z:0,color:0x35a98a,to:'to the UASB plant|ke loji UASB',back:['energy'],
  say:'A closed tank catches the biogas. An engine turns it into electricity for the mill.|Tangki tertutup memerangkap biogas. Enjin menukarkannya kepada elektrik untuk kilang.'},
 {id:'integrated',name:'Integrated recovery|Pemulihan bersepadu',z:1.7,color:0x3f8fd6,to:'to the recovery plant|ke loji pemulihan',back:['energy','heat','water','compost'],
  say:'Energy, heat and cleaned water come back to the mill. The solids become compost for the plantation.|Tenaga, haba dan air yang dibersihkan kembali ke kilang. Pepejal menjadi kompos untuk ladang.'}
];
export const BACK={
 energy:{name:'Biogas energy|Tenaga biogas',color:0xf4c542,for:'runs the machines|menggerakkan mesin',x:14.85,z:2.62,lane:5.02,tag:[18.6,.95]},
 heat:{name:'Heat|Haba',color:0xf07a4a,for:'keeps the tanks hot|memanaskan tangki',x:2.35,z:2.62,lane:5.24,tag:[4.4,.95]},
 water:{name:'Cleaned water|Air terawat',color:0x5cc3f2,for:'used again for washing|diguna semula untuk mencuci',x:9.6,z:2.62,lane:5.46,tag:[11.6,.95]},
 compost:{name:'Compost|Kompos',color:0x9ccc5a,for:'feeds the oil palms|menyuburkan pokok sawit',x:-27,z:7.4,lane:5.68,tag:[.3,.95]}
};
const END=31.95;
// The way of a returning stream over the ground: from the treatment side, along the front of the hall, to where it is used.
export const lane=k=>{const b=BACK[k];return [[END,.13,b.lane],[b.x+.5,.13,b.lane],[b.x,.13,b.lane+(b.z>b.lane?.5:-.5)],[b.x,.13,b.z]]};
export const pipeOut=z=>[[24.67,1.0,0],[25.95,1.0,0],[25.95,1.0,z||.001],[27.2,1.0,z],[27.2,.35,z],[END,.35,z]];
export function millWays({scene,works,el,press,hex,label,see,redraw,travel,still,follow}){
 const root=new T.Group();root.name='ways';root.visible=false;scene.add(root);
 // Dashes that run along a tube, in the direction of the flow.
 const dash=(()=>{const c=document.createElement('canvas');c.width=64;c.height=4;const g=c.getContext('2d');const q=g.createLinearGradient(0,0,64,0);q.addColorStop(0,'#6d6d6d');q.addColorStop(.45,'#7d7d7d');q.addColorStop(.62,'#fff');q.addColorStop(.86,'#fff');q.addColorStop(1,'#6d6d6d');g.fillStyle=q;g.fillRect(0,0,64,4);return c})();
 const made=new Map(),run=[];
 function tube(points,r,color){
  const v=points.map(p=>new T.Vector3(...p)),curve=new T.CurvePath();for(let i=1;i<v.length;i++)curve.add(new T.LineCurve3(v[i-1],v[i]));const L=curve.getLength(),n=Math.max(24,Math.round(L*2.2)),g=new T.TubeGeometry(curve,n,r,9);
  const tex=new T.CanvasTexture(dash);tex.wrapS=T.RepeatWrapping;tex.repeat.x=L/1.15;tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(g,new T.MeshStandardMaterial({color,map:tex,emissive:color,emissiveMap:tex,emissiveIntensity:.42,roughness:.45}));m.castShadow=false;m.receiveShadow=true;run.push(dt=>{if(m.parent.visible)tex.offset.x-=dt*1.25});return m}
 function build(i){
  if(made.has(i))return made.get(i);const w=WAYS[i],g=new T.Group();g.visible=false;g.add(tube(pipeOut(w.z),.104,w.color));
  for(const k of w.back){const b=BACK[k];g.add(tube(lane(k),.11,b.color));const s=label(b.name,b.tag[0],b.tag[1],b.lane+.1,2.6,'#'+hex(b.color).slice(1));g.add(s);s.userData.way=i}
  if(!w.back.length){const s=label('Methane escapes|Metana terlepas',30.4,2.9,w.z,3.6,'#ffd39b');s.userData.way=i;g.add(s)}
  root.add(g);made.set(i,g);return g}
 works.steam.add({at:[31.4,.9,-1.7],n:9,life:3.6,rise:.85,wind:[.12,0,.05],from:.3,to:1.5,wide:.5,alpha:.42,tint:0xe9d9a0,far:90,on:()=>way===0&&root.visible?1:0});
 let way=-1,going=-1,t=0,on=false,cod=0;const seen=new Set(),pos=new T.Vector3(),A=new T.Vector3();
 function choose(i){way=i;if(i>=0){seen.add(i);build(i)}for(const [k,g] of made)g.visible=k===i;root.visible=i>=0;if(i>=0)see(i);redraw('[aria-pressed=true]')}
 return {
  get on(){return on},get way(){return way},get going(){return going>=0},seen,choose,
  load(v){cod=v},get cod(){return cod},
  open(){on=true;see(-1);redraw('.mill-way-row button')},
  clear(){on=false;cod=0;if(way>=0){way=-1;for(const g of made.values())g.visible=false;root.visible=false}going=-1;follow(null)},
  draw(body){
   const box=el('div','mill-ways');if(cod){const n=cod.toLocaleString('en');box.append(el('p','mill-say mill-load',`The POME of your shift: COD ${n} mg/L.|POME syif anda: COD ${n} mg/L.`))}const row=el('div','mill-way-row');row.setAttribute('role','group');
   WAYS.forEach((w,i)=>{const b=press('',w.name,()=>choose(i));b.style.setProperty('--way',hex(w.color));b.setAttribute('aria-pressed',String(i===way));row.append(b)});box.append(row);
   box.append(way>=0?el('p','mill-why',WAYS[way].say):el('p','mill-say','Open one valve and watch what comes back to the mill.|Buka satu injap dan lihat apa yang kembali ke kilang.'));
   const d=el('dl','mill-back');d.append(el('dt','','What comes back|Apa yang kembali'));WAYS.forEach((w,i)=>{const r=el('dd',i===way?'now':'');r.append(el('b','',w.name));const u=el('ul');if(!seen.has(i))u.append(el('li','unknown','?'));else if(!w.back.length)u.append(el('li','none','Nothing|Tiada'));else for(const k of w.back){const li=el('li','',BACK[k].name);li.style.setProperty('--stream',hex(BACK[k].color));li.title=pick(BACK[k].for);u.append(li)}r.append(u);d.append(r)});box.append(d);body.append(box)},
  button(){return way<0?null:press('primary',WAYS[way].to.split('|').map((t,i)=>['Follow the pipe ','Ikut paip '][i]+t).join('|'),()=>{if(still){travel(way,cod);return}going=way;t=0;redraw()})},
  step(dt){for(const f of run)f(dt);if(going<0)return;t+=dt;const p=pipeOut(WAYS[going].z),k=Math.min(1,t/4.2)*(p.length-1),i=Math.min(p.length-2,Math.floor(k));pos.set(...p[i]).lerp(A.set(...p[i+1]),k-i);follow(pos);if(t>=4.3){const w=going;going=-1;follow(null);travel(w,cod)}}
 }
}
