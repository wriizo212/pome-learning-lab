import {route} from './voyage.mjs?v=lab57';
// The micro mission: five checkpoints along the water path, in any order.
// Rules and wording only. Points are game points, not a measured learning result.
export const points=[
 {id:0,stop:0,name:'Inlet|Salur masuk',gate:[-5.2,3.4,4],symbol:'H₂O',keys:['h2o','co2','ch4']},
 {id:1,stop:1,name:'Microbe blanket|Lapisan mikrob',gate:[-1.75,2.3,3.4],symbol:'CH₃COO⁻',keys:['acetate','nh4','o2'],
  change:{title:'Without air|Tanpa udara',steps:[
   ['What goes in?|Apa yang masuk?','acetate|asetat','nitrate|nitrat','sand|pasir','Look at the model you just matched.|Lihat model yang baru kapten padankan.'],
   ['Who changes it?|Apa yang mengubahnya?','microbes without air|mikrob tanpa udara','sunlight|cahaya matahari','a filter|penapis','No air is pumped into this tank.|Tiada udara dipam ke dalam tangki ini.'],
   ['What comes out?|Apa yang terhasil?','methane and carbon dioxide|metana dan karbon dioksida','pure oxygen|oksigen tulen','palm oil|minyak sawit','Follow the bubbles up to the gas hood.|Ikut gelembung naik ke corong gas.']],
  tell:['With {1}, {0} becomes {2}.|Dengan {1}, {0} menjadi {2}.']}},
 {id:2,stop:2,name:'Gas hood|Corong gas',gate:[-1.4,3.05,3.4],symbol:'CH₄',keys:['ch4','co2','nh4']},
 {id:3,stop:4,name:'Air bubbles|Gelembung udara',gate:[1.67,2.6,3.5],symbol:'O₂',keys:['o2','co2','h2o'],
  change:{title:'With oxygen|Dengan oksigen',steps:[
   ['What goes in?|Apa yang masuk?','ammonium|ammonium','methane|metana','granules|granul','It has one nitrogen and four hydrogens.|Ia mempunyai satu nitrogen dan empat hidrogen.'],
   ['Who changes it?|Apa yang mengubahnya?','bacteria with oxygen|bakteria dengan oksigen','microbes without air|mikrob tanpa udara','the bar screen|jeriji','Think about what the bubbles bring.|Fikirkan apa yang dibawa oleh gelembung.'],
   ['What comes out?|Apa yang terhasil?','nitrate|nitrat','acetate|asetat','oil|minyak','Its symbol is NO₃⁻.|Simbolnya ialah NO₃⁻.']],
  tell:['With {1}, {0} becomes {2}.|Dengan {1}, {0} menjadi {2}.']}},
 {id:4,stop:6,name:'Treated tank|Tangki air terawat',gate:[4.98,2.3,3.5],symbol:'NO₃⁻',keys:['no3','nh4','h2o']}
];
// Colours of the atoms in each model, so a wrong pick can be read, not guessed.
export const atoms={
 h2o:['H₂O','1 red, 2 white|1 merah, 2 putih'],co2:['CO₂','1 dark, 2 red|1 gelap, 2 merah'],ch4:['CH₄','1 dark, 4 white|1 gelap, 4 putih'],
 o2:['O₂','2 red|2 merah'],nh4:['NH₄⁺','1 blue, 4 white|1 biru, 4 putih'],no3:['NO₃⁻','1 blue, 3 red|1 biru, 3 merah'],
 acetate:['CH₃COO⁻','2 dark, 2 red, 3 white|2 gelap, 2 merah, 3 putih']
};
const base=[-5.6,5.2,9];
const at=id=>route[points[id].stop].cam;
// Leave through the open front of a unit, cross in front of the tanks, then enter.
export function legs(from,to){
 const list=[];
 if(from!==null&&from!==to)list.push(points[from].gate);
 if(from!==null&&Math.abs(from-to)>1)list.push([(points[from].gate[0]+points[to].gate[0])/2,3.7,4.3]);
 list.push(points[to].gate,at(to));
 return list
}
export const startOf=from=>from===null?base:at(from);

const worth={follow:1,match:2,explain:2};
export const most=points.length*(worth.follow+worth.match)+worth.explain;
export class MicroLog{
 constructor(saved){
  this.best={};this.last=null;
  // A damaged or edited record is ignored piece by piece, never trusted whole.
  for(const [k,v] of Object.entries(saved?.best||{})){const [id,kind]=k.split('.');if(points[id]&&worth[kind]&&(kind!=='explain'||points[id].change)&&Number.isInteger(v)&&v>0)this.best[k]=Math.min(v,worth[kind])}
  if(points[saved?.last])this.last=saved.last
 }
 // Keep the best result once. Repeating a checkpoint can improve it, never add to it.
 award(id,kind,clean=true){
  const key=id+'.'+kind,value=kind==='follow'?1:clean?2:1,before=this.total();
  if(value>(this.best[key]||0))this.best[key]=value;
  this.last=id;return this.total()-before
 }
 got(id,kind){return this.best[id+'.'+kind]||0}
 explained(){return Math.max(0,...points.map(p=>this.got(p.id,'explain')))}
 total(){return points.reduce((n,p)=>n+this.got(p.id,'follow')+this.got(p.id,'match'),0)+this.explained()}
 matched(){return points.filter(p=>this.got(p.id,'match')).length}
 get complete(){return this.matched()===points.length&&this.explained()>0}
 // The next open checkpoint downstream, then any that is still open.
 next(){const open=points.filter(p=>!this.got(p.id,'match')).map(p=>p.id);return open.find(i=>i>(this.last??-1))??open[0]??(this.explained()?null:1)}
 save(){return {best:{...this.best},last:this.last}}
}
