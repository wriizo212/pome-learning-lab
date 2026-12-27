import {reportPrinter} from './records-model.mjs?v=lab78';
import {opticalMeter} from './light-model.mjs?v=lab60';
import {columnModel} from './settling-model.mjs?v=lab49';
import {evidenceModel} from './evidence-model.mjs?v=lab101';
import {tuneModel} from './tune-model.mjs?v=lab101';
import {checkModel} from './check-model.mjs?v=lab101';
import {flowModel} from './flow-model.mjs?v=lab101';
import {tuneCase} from './tune-state.mjs?v=lab55';
import {checkCase} from './check-state.mjs?v=lab55';
import {flowCase} from './flow-state.mjs?v=lab55';
import {holds} from './hand-contact.mjs?v=lab55';
import * as T from './three.module.min.js';

// Local +Z faces the visitor. The trolley only moves into the aisle for handover.
export function receptionModel(room,mats,finish,texture,panel,print,parts,records){
 const desk=new T.Group();room.add(desk);desk.rotation.y=Math.PI/2;
 desk.position.set(-2.12,0,2.75);desk.visible=false;
 const steel=0x8ba1aa,ink=0x112430,teal=0x076768,pale=0xe6eee9;
 const t=finish(desk,mats),{box,cyl}=t;
 box(ink,0,.514,.016,1.02,.128,.342);
 box(steel,0,.572,.016,1.04,.018,.365,1);
 box(teal,0,.584,.016,1.032,.011,.363);
 for(const side of [-1,1]){
  box(steel,side*.451,.253,0,.047,.491,.245,1);
  box(teal,side*.481,.611,.01,.017,.046,.343);
  for(let j=0;j<6;j++)box(steel,side*(.408+.01*j),.591,.016,.003,.002,.288,1);
 }
 box(steel,0,.165,0,.92,.025,.249,1);
 box(ink,0,.598,-.149,1,.032,.017);
 box(0x87f1bc,0,.597,-.138,.89,.004,.005,2);
 const slots=[],labels=[],plates=[];
 for(let i=0;i<3;i++){
  const x=(i-1)*.253;
  box(ink,x,.592,.005,.232,.006,.27);
  cyl(steel,x,.598,.005,.161,.009,1);
  cyl(teal,x,.603,.005,.151,.004);
  cyl(ink,x,.606,.005,.139,.004);
  for(let j=0;j<8;j++)box(steel,x-.07+j*.02,.597,.107,.009,.003,.004);
  const bottle=new T.Group();desk.add(bottle);
  bottle.position.set(x,.608,.005);slots.push(bottle);
  const v=finish(bottle,mats);
  v.cyl(0x9ae7e9,0,.072,0,.11,.142,3);
  v.cyl(0x673c21,0,.045,0,.103,.087);
  v.cyl(0xa96428,0,.089,0,.103,.006);
  v.cyl(pale,0,.074,0,.112,.082);
  v.cyl(teal,0,.112,0,.113,.009);
  v.cyl(0x86b8b6,0,.146,0,.084,.018,1);
  v.cyl(steel,0,.156,0,.067,.013,1);
  v.cyl(0x096165,0,.177,0,.083,.038);
  for(let j=0;j<24;j++){
   const a=j*Math.PI/12;
   v.box(0x0b4949,Math.sin(a)*.041,.176,.041*Math.cos(a),.003,.026,.003,0,0,a)
  }
  v.cyl(0x2c9c90,0,.196,0,.074,.005);
  v.cyl(pale,0,.199,0,.043,.002);
  v.bake();
  const map=texture(384,224,()=>{});labels.push(map);
  panel(bottle,0,.073,.057,.114,.071,map,0);
  plates.push(panel(desk,x,.535,.191,.164,.073,texture(320,128,c=>{
   c.fillStyle='#0b343b';c.fillRect(0,0,320,128);
   print(c,'SLOT    0'+(i+1),34,82,48,'#c8e5dc',700,'monospace')
  }),0))
 }
 t.bake();
 const beam=new T.Mesh(new T.BoxGeometry(.132,.004,.003),new T.MeshBasicMaterial({color:0xff4420,toneMapped:false}));
 beam.visible=false;desk.add(beam);
 function reset(values){
  beam.visible=false;
  for(let i=0;i<3;i++){
   slots[i].position.set((i-1)*.253,.608,.005);slots[i].rotation.set(0,0,0);
   const map=labels[i],c=map.image.getContext('2d',{willReadFrequently:true});c.fillStyle='#faf9e8';c.fillRect(0,0,384,224);
   c.fillStyle='#102d32';c.fillRect(0,0,384,47);
   print(c,'POME   /   QC',18,34,30,'#e3ffb9',700,'monospace');
   print(c,values[i],18,139,84,'#0b252a',800,'monospace');
   c.fillStyle='#0d2327';
   for(let k=0;k<53;k++)c.fillRect(19+k*6.5,159,1+((k+9)*values[i].charCodeAt(k%values[i].length))%5,48);
   map.needsUpdate=true
  }
 }
 const column=columnModel(desk,finish,mats,panel,texture,print);
 const twin=columnModel(desk,finish,mats,panel,texture,print);
 function settling(on){
  column.stand.visible=on;column.stand.position.x=0;twin.stand.visible=false;
  for(let i=0;i<3;i++)slots[i].visible=plates[i].visible=!on;
  beam.visible=false
 }
 const meter=opticalMeter(desk,mats,finish,texture,panel,print,parts);
 const printer=reportPrinter(desk,mats,finish,texture,panel,print,records);
 const [book,tuner,checker,flow]=[evidenceModel,tuneModel,checkModel,flowModel].map(make=>make(desk,mats,finish,texture,panel,print));
 // Letter every label once while the plant loads. The first use of a typeface costs
 // about 17 ms, which otherwise lands on the frame that opens a station.
 const row={values:[0,0],done:true,tries:0,prediction:'A'};
 book.show({id:'PR-000',names:['A','B'],real:true,items:{settle:row,light:row,cod:row}},{highlight:'cod'});book.show(null);tuner.reset(tuneCase(0),0);checker.reset(checkCase(0));flow.reset(flowCase(0));
 for(const {root} of [book,tuner,checker,flow])root.visible=false;
 return {desk,slots,beam,reset,column,twin,settling,meter,printer,book,tuner,checker,flow,capFit:holds.cap.fit}
}
