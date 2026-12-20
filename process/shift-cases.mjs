// Fictional, dimensioned classroom cases. Values are observations in this game,
// never discharge thresholds or operating instructions for a real plant.
export const ranks=['Intern','Lab assistant','Plant operator','Environmental officer','Process engineer','Sustainability manager','Plant director'];
export const cases=[
 // title, sky, Mira brief, operator log, instrument log, field DO, pH, COD, likely cause, response, explanation
 ['Silent diffusers','dusk','The bubbles are fading in the aeration basin. Find out whether the oxygen display is telling the truth.',
 'Azlan • The feed is steady. I can barely see bubbles over two diffuser rows.',
 'Ravi • The blower tripped at 17:40. Its current fell to zero.',.7,7.2,440,
 'Loss of aeration','Request a blower inspection and verify DO after recovery',
 'Low dissolved oxygen on a second meter agrees with the missing bubbles and the trip log. The aerobic stage has less oxygen available.'],
 ['A sensor disagrees','day','The online oxygen sensor reads 0.4 mg/L, but the crew see lively bubbles. Check an independent sample.',
 'Mei Ling • A second reference sample gave the expected reading on the field meter.',
 'Ravi • Blower current and airflow are normal. The fixed probe failed its reference check.',3.6,7.1,210,
 'Faulty online probe','Flag the probe and verify it against a reference',
 'The field meter and airflow agree. A failed reference check makes the online signal unreliable.'],
 ['Storm surge','rain','The inlet level climbed during a sudden downpour. Is more material arriving or is water entering the system?',
 'Azlan • Flow doubled just as the storm began. Mill production is unchanged.',
 'Siti • Rainwater is crossing the collection bund. Inlet COD concentration almost halved.',3.2,7.2,115,
 'Rainwater entering the plant','Report the inflow and review available storage',
 'In this case higher flow and lower concentration point to dilution. Twice the flow through the same volume halves nominal residence time.'],
 ['The dark batch','day','The basin looks darker this afternoon. Compare the laboratory result with production and flow records.',
 'Mei Ling • The usual basin reading in these exercises is 210 mg/L COD. Production rose after lunch.',
 'Azlan • Flow is steady and the blowers are online. The inlet load rose sharply.',1.6,7.0,810,
 'Organic load surge','Review the incoming load and equalisation capacity',
 'At similar flow, higher COD indicates more oxygen demand entering the stage. Colour alone cannot establish the cause.'],
 ['An unexpected dip','dusk','Gas production is falling. Check whether the change began upstream of the aerobic basin.',
 'Azlan • The digester pH log fell from 7.1 to 5.6. Gas production began falling soon after.',
 'Ravi • The gas meter passed its check and the feed pump is running normally.',3.3,5.8,490,
 'Acidic disturbance','Request a process review of pH and digester stability',
 'The independent pH observation corroborates the upstream trend. The gas meter alone cannot establish a biological cause.'],
 ['Missing resources','day','Recovered electricity is down, yet treatment readings look familiar. Follow the energy chain.',
 'Ravi • Gas volume has stayed steady but the generator has logged no running hours since noon.',
 'Siti • The gas holder level is rising. No change in feed concentration was reported.',3.6,7.1,205,
 'Generator unavailable','Check generator availability with the energy team',
 'Gas production and electricity generation are distinct. The log shows a break in conversion after the digester.'],
 ['The river report','rain','A downstream resident reports cloudy water. Separate the evidence for a plant fault from a nearby source.',
 'Mei Ling • Paired river readings were already high upstream of the mill. Outlet readings match the previous shift.',
 'Hafiz • A storm drain joins the river above the discharge point. No source has yet been confirmed.',3.5,7.1,215,
 'Source unconfirmed','Request paired upstream and downstream follow-up samples',
 'An upstream change complicates attribution. The available evidence cannot prove the mill or the drain caused the event.'],
 ['The settling line','dusk','The final outlet appears cloudy. The aeration team see bubbles across every row. Compare the solids records.',
 'Siti • The clarifier blanket has climbed for three shifts. Solids are appearing in the overflow.',
 'Ravi • The sludge removal pump has logged no running hours since yesterday.',3.7,7.2,220,
 'Sludge accumulation','Request a clarifier and solids removal review',
 'A rising blanket, idle pump and solids at the overflow point to poor solids removal, even with normal basin oxygen.']
].map(([title,sky,brief,log,meter,doValue,ph,cod,cause,response,why])=>({title,sky,brief,log,meter,readings:[doValue,ph,cod],cause,response,why}));
export const tests=[
 ['Which reading directly measures dissolved oxygen?','DO','pH','COD','DO measures oxygen dissolved in water. COD estimates the oxygen equivalent of chemically oxidisable material.'],
 ['Which vessel collects gas from anaerobic treatment?','UASB reactor with gas separator','Aeration diffuser','Final water tank','Gas rises from anaerobic digestion to the separator.'],
 ['At fixed tank volume, what happens when flow doubles?','Nominal residence time halves','Residence time doubles','Residence time stays fixed','Residence time is volume divided by flow.'],
 ['Which evidence best supports a suspected instrument error?','An independent reference check','The colour of the water','One reading from that sensor','An independent check helps distinguish a process change from a faulty signal.'],
 ['Why compare samples above and below the outlet?','To check for a change across the discharge','To prove that any change comes from the plant','To measure methane recovery','An upstream sample provides a baseline. Other sources still need consideration.']
];
export const metrics=[['DO','mg/L','Oxygen meter'],['pH','','pH meter'],['COD','mg/L','COD reader']];
export function initial(){
 return {name:'',pre:[],post:[],index:0,stage:'brief',logs:[],lab:[],mistakes:0,history:[],chain:[],scan:[],plans:[]}
}
export function score(answers){return Math.round(100*answers.filter(Boolean).length/tests.length)}
export function resolve(s){
 if(s.stage!=='respond'||s.lab.length!==3||s.logs.length!==2)return false;
 s.history.push({id:s.index,errors:s.mistakes,date:new Date().toISOString().slice(0,10)});
 s.stage='debrief';return true
}
export function next(s){
 if(s.stage!=='debrief')return;
 s.index=(s.index+1)%cases.length;s.logs=[];s.lab=[];s.mistakes=0;s.stage='brief'
}
// Price, footprint, demand, recovery and COD removal fraction are game weights.
export const assets=[
 ['Screen',6,3,1,0,.08],['Oil trap',9,4,1,3,.1],['Cooling',8,10,1,0,.02],
 ['Ponds',22,43,1,0,.68],['UASB',30,11,4,0,.76],['Aeration',20,9,16,0,.65],
 ['Clarifier',9,5,2,0,.26],['Gas recovery',14,3,2,24,0],['Compost',10,6,1,4,0],['Reuse',12,4,3,6,0]
];
export function simulate(chain){
 const result={cost:0,land:0,demand:0,recovery:0,cod:1000,issues:[]};
 const seen=new Set();
 const needs={1:0,2:0,3:2,4:2,5:0,6:5,7:4,8:6,9:6};
 if(chain[0]!==0)result.issues.push('Start with screening.');
 for(const i of chain){
  if(!assets[i]||seen.has(i)){result.issues.push('Choose each unit once.');continue}
  const [name,c,l,e,r,f]=assets[i];
  const valid=needs[i]==null||seen.has(needs[i]);
  if(!valid)result.issues.push(name+' needs '+assets[needs[i]][0]+' first.');
  if((i===4||i===3)&&seen.has(5))result.issues.push('Place anaerobic treatment before aeration.');
  result.cost+=c;result.land+=l;result.demand+=e;
  if(valid){result.recovery+=r;result.cod*=1-f}
  seen.add(i)
 }
 if(!seen.has(3)&&!seen.has(4))result.issues.push('Choose a pond or UASB route.');
 if(seen.has(5)&&!seen.has(6))result.issues.push('Include solids separation after aeration.');
 if(result.cost>110||result.land>85)result.issues.push('Over the site budget or available land.');
 result.cod=Math.round(result.cod);return result
}
