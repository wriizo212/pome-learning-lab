import {whole,inParts} from './build-steps.mjs?v=lab101';
import {fitHelmet,fitGlove,helmetPart} from './helmet.mjs?v=lab66';
import {buildFace,safetyLens} from './face.mjs?v=lab66';
import {createExpression} from './expression.mjs?v=lab54';
import {touchArms} from './hand-contact.mjs?v=lab55';
import {bindUniform,roundRoute,handContacts,rememberPath,returnToShift,RETURN_STRIDE} from './pond-motion.mjs?v=lab54';
import {workOrder,visits,sharedSpots,turnTaking,shiftBoard,passing,givesWay} from './crew-work.mjs?v=lab56';
import {plantedFeet,strideAngle,fitStride,BALL} from './gait.mjs?v=lab52';
import * as T from './three.module.min.js';
import {put,repaint,word} from './board.mjs?v=lab78';
import {blobShadow,oilPalm,palmMaterial,mergeStatic} from './life.mjs?v=lab102';

// Each worker has a person behind the role (used for name tags and conversations).
// At these jobs the worker faces the learner across a desk.
const DESK=new Set(['receive','guide','slide','print']);
const PEOPLE=['Azlan','Mei Ling','Ravi','Siti','Farid','Hafiz','Joko','Pak Ali'];
const KIT_PEOPLE={operator:'Azlan',sampler:'Mei Ling',tech:'Ravi',handler:'Siti',officer:'Farid',guard:'Hafiz',harvester:'Joko',angler:'Pak Ali'};
const KIT_VEST={operator:0xe97835,sampler:0xe2c13a,tech:0x4f9fd8,handler:0x6fc06b,officer:0xd8473b,guard:0x2e4a7a,harvester:0x7a8f45,angler:0x3f7fb0};

const KIT_CLOTH={guard:0x272d33,harvester:0x565a3c,angler:0x5d4c3b,handler:0x3f4a3c};

/*
 Mill crew. Each worker follows a looping shift plan made of walking legs and jobs.
 A job has its own pose, hand tools and world props (rake, dipper, wrench, shovel,
 wheelbarrow, valve wheel) so the viewer can read what every person is doing.
 The plan is a pure function of time, so pausing, resuming and orbiting stay in sync.
*/

const SPEED=.5,RAMP=.45,STRIDE=.72,CREW_STRIDE=.58;
// Distance walked τ seconds into a leg, with gentle acceleration and braking.
function walkDistance(step,τ){const V=SPEED,r=RAMP,d=step.dur;if(τ<=0)return 0;if(τ>=d)return step.len;if(τ<r)return .5*V*τ*τ/r;if(τ<d-r)return .5*V*r+V*(τ-r);const q=d-τ;return step.len-.5*V*q*q/r}
function walkSpeed(step,τ){return Math.max(0,Math.min(1,τ/RAMP,(step.dur-τ)/RAMP))}

// Shift plans per scene. Points are [x,z] or [x,z,height] (height lifts the walker over a stile).
const LAYOUTS={
 reactor:{
  lane:2.39,
  skip:[-5.75,2.78],heap:[1.12,-2.82],valve:[-2.4,.9,1.39],stile:[-3.08,.91],barrow:[4.75,-1.4],
  bench:[5.75,1.74],dial:[3.43,1.88],
  board:{at:[.2,3.03],people:['Azlan','Ravi','Mei Ling']},
  roles:[
   {name:'Shift operator',kit:'operator',skin:0xb98767,helmet:0xf0ede0,start:[-4.6,2.2],toss:1,plan:[
    ['do','rake',10,[-4.6,1.0],'Raking screenings off the bar screen'],
    ['go',[[-5.5,2.38]],{tool:'rake',loaded:true,label:'Carrying screenings to the skip'}],
    ['do','dump',3,[-5.75,2.78],'Tipping screenings into the skip'],
    ['go',[[-4.1,2.5],[-2.4,2.3],[-2.4,1.63]],{tool:'rake',label:'Walking to the UASB feed valve'}],
    ['do','valve',6,[-2.4,1.39],'Trimming the UASB feed flow at the valve'],
    ['go',[[-.7,2.12]],{label:'Moving to the sludge-bed sight glass'}],
    ['do','clipboard',6,[-1.2,.6],'Logging sludge-bed level and gas pressure'],
    ['go',[[.2,2.69]],{label:'Taking the feed log to the shift board'}],
    ['do','post',5.2,[.2,3.03],'Handing over the feed log',{to:'Ravi',note:'Feed log|Log suapan'}],
    ['go',[[-3.0,2.5],[-4.6,2.2]],{label:'Returning to the inlet screen'}]
   ]},
   {name:'Water sampler',kit:'sampler',skin:0x875846,helmet:0xffbf39,start:[1.6,2.1],plan:[
    ['do','dip',7,[1.6,1.0],'Dipping a mixed-liquor sample from the aeration basin'],
    ['go',[[2.9,2.72],[4.1,2.72],[4.6,2.08]],{carry:'bottle',label:'Carrying the sample bottle'}],
    ['do','dip',6,[4.75,.7],'Sampling treated effluent at the outlet chamber'],
    ['go',[[5.75,2.36]],{carry:'bottle',label:'Taking samples to the field bench'}],
    ['do','test',9,[5.75,1.74],'Testing pH, dissolved oxygen and COD'],
    ['do','clipboard',4,[5.75,1.74],'Recording the lab results'],
    ['go',[[4.1,2.72],[2.9,2.72],[.2,2.69]],{label:'Taking the results to the shift board'}],
    ['do','post',5.2,[.2,3.03],'Handing over the sample results',{to:'Azlan',note:'Sample results|Keputusan sampel'}],
    ['go',[[1.6,2.1]],{label:'Heading back to the aeration basin'}]
   ]},
   {name:'Instrumentation technician',kit:'tech',skin:0xc59878,helmet:0xffc548,start:[3.43,2.3],plan:[
    ['do','tablet',6,[3.43,1.88],'Verifying the effluent flow meter'],
    ['go',[[2.2,2.62],[-3.08,2.62],[-3.08,1.4],[-3.08,1.12,.19],[-3.08,.7,.19],[-3.08,.42],[-3.08,-2.2],[-1.95,-2.2]],{label:'Walking to the biogas engine'}],
    ['do','kneel',10,[-.4,-2.2],'Servicing the biogas engine: plugs and gas filter'],
    ['do','tablet',5,[-.4,-2.2],'Logging engine output (kW) and biogas flow'],
    ['go',[[-3.08,-2.2],[-3.08,.42],[-3.08,.7,.19],[-3.08,1.12,.19],[-3.08,1.4],[-3.08,2.62],[.2,2.69]],{label:'Taking the engine log to the shift board'}],
    ['do','post',5.2,[.2,3.03],'Handing over the engine log',{to:'Mei Ling',note:'Engine log|Log enjin'}],
    ['go',[[2.2,2.62],[3.43,2.3]],{label:'Returning to the instrument loop'}]
   ]},
   {name:'Sludge handler',kit:'handler',skin:0x9c6b4f,helmet:0x74c8a4,start:[4.75,-1.95],toss:1,plan:[
    ['do','shovel',10,[3.6,-1.95],'Shovelling dried sludge cake into the barrow'],
    ['go',[[4.75,-2.82],[2.05,-2.82]],{push:true,full:true,label:'Wheeling sludge cake to the compost heap'}],
    ['do','tip',3.5,[1.12,-2.82],'Tipping cake onto the compost heap'],
    ['go',[[4.75,-2.82],[4.75,-1.95]],{push:true,label:'Returning with the empty barrow'}]
   ]},
   {name:'Security guard',kit:'guard',skin:0x8a5a40,helmet:0x23324a,start:[9.2,4.85,-.38],plan:[
    ['do','clipboard',9,[7.55,4.45],'Logging lorries in and out at the gate'],
    ['go',[[6.9,4.85,-.38],[-2,4.85,-.38],[-10,4.85,-.38]],{label:'Patrolling the fence line'}],
    ['do','look',5,[-10,0],'Checking the fence for gaps'],
    ['go',[[-2,4.85,-.38],[6.9,4.85,-.38],[9.2,4.85,-.38]],{label:'Walking back to the gate booth'}]
   ]},
   {name:'FFB harvester',kit:'harvester',skin:0x7a4e35,helmet:0xd8c9a0,start:[-16,3.8,-.38],plan:[
    ['go',[[-16,-4.5,-.38],[-16.6,-4.5,-.38]],{tool:'pole',label:'Walking the harvest path'}],
    ['do','harvest',7,[-17.6,-4.5],'Cutting a ripe bunch with the egrek'],
    ['do','gather',3,[-17.6,-4.5],'Picking up the bunch and loose fruit'],
    ['go',[[-16,-3,-.38],[-15.4,-3,-.38]],{carry:'ffb',label:'Moving to the next ripe palm'}],
    ['do','harvest',7,[-14.4,-3],'Cutting a ripe bunch with the egrek'],
    ['do','gather',3,[-14.4,-3],'Picking up the bunch and loose fruit'],
    ['go',[[-16,-.5,-.38],[-16.6,-.5,-.38]],{carry:'ffb',label:'Moving to the next ripe palm'}],
    ['do','harvest',7,[-17.6,-.5],'Cutting a ripe bunch with the egrek'],
    ['do','gather',3,[-17.6,-.5],'Picking up the bunch and loose fruit'],
    ['go',[[-16,3.8,-.38]],{carry:'ffb',label:'Carrying bunches to the collection point'}],
    ['do','load',3,[-16,4.6],'Stacking bunches at the collection point']
   ]}
  ],
  harvest:{palms:[[-17.6,-4.5],[-14.4,-3],[-17.6,-.5],[-14.4,1],[-17.6,3.5],[-14.4,5.2]],pile:[-16,4.6],y:-.29,worker:5}},
 arcade:{
  lane:1.27,
  skip:[-5.8,.85],heap:[-5.85,2.6],valve:[-.35,.8,.02],stile:null,barrow:[-.35,3.1],
  bench:[5.45,.69],dial:[1.02,.76],
  roles:[
   {name:'Shift operator',kit:'operator',skin:0xb98767,helmet:0xf0ede0,start:[-4,.72],plan:[
    ['do','rake',10,[-4,-1.3],'Raking screenings off the intake screen'],
    ['go',[[-5.3,.85]],{tool:'rake',loaded:true,label:'Carrying screenings to the skip'}],
    ['do','dump',3,[-5.8,.85],'Tipping screenings into the skip'],
    ['go',[[-4,1.27],[-.35,1.27],[-.35,.56]],{tool:'rake',label:'Walking to the digester feed valve'}],
    ['do','valve',6,[-.35,-.3],'Trimming the digester feed at the valve'],
    ['go',[[.15,1.2]],{label:'Moving to the digester gauges'}],
    ['do','clipboard',5,[-.9,-1.65],'Logging digester temperature and gas pressure'],
    ['go',[[-4,1.27],[-4,.72]],{label:'Returning to the intake screen'}]
   ]},
   {name:'Water sampler',kit:'sampler',skin:0x875846,helmet:0xffbf39,start:[2.6,1.15],plan:[
    ['do','dip',7,[2.6,0],'Dipping a sample from the polishing basin'],
    ['go',[[2.9,1.4],[3.1,3.4]],{carry:'bottle',label:'Walking down to the river bank'}],
    ['do','dip',6,[3.1,4.6],'Sampling the receiving river downstream'],
    ['go',[[5.45,1.55],[5.45,1.36]],{carry:'bottle',label:'Taking samples to the field bench'}],
    ['do','test',9,[5.45,.69],'Testing pH, dissolved oxygen and COD'],
    ['do','clipboard',4,[5.45,.69],'Recording the lab results'],
    ['go',[[4.2,1.4],[2.6,1.15]],{label:'Heading back to the polishing basin'}]
   ]},
   {name:'Instrumentation technician',kit:'tech',skin:0xc59878,helmet:0xffc548,start:[1.02,1.3],plan:[
    ['do','tablet',6,[1.02,.76],'Verifying the flow meter reading'],
    ['go',[[6.0,1.45],[6.0,-1.83],[2.6,-1.83]],{label:'Walking to the gas engine house'}],
    ['do','kneel',10,[2.6,-3.1],'Servicing the gas engine: plugs and gas filter'],
    ['do','tablet',5,[2.6,-3.1],'Logging engine output (kW) and biogas flow'],
    ['go',[[6.0,-1.83],[6.0,1.45],[1.02,1.3]],{label:'Returning to the instrument loop'}]
   ]},
   {name:'Sludge handler',kit:'handler',skin:0x9c6b4f,helmet:0x74c8a4,start:[-.35,2.55],toss:1,plan:[
    ['do','shovel',10,[-1.6,2.55],'Shovelling dried sludge cake into the barrow'],
    ['go',[[-.35,1.45],[-4.75,1.45],[-4.75,2.55],[-4.95,2.55]],{push:true,full:true,label:'Wheeling sludge cake to the compost heap'}],
    ['do','tip',3.5,[-5.85,2.55],'Tipping cake onto the compost heap'],
    ['go',[[-4.75,2.55],[-4.75,1.45],[-.35,1.45],[-.35,2.55]],{push:true,label:'Returning with the empty barrow'}]
   ]},
   {name:'Gas safety officer',kit:'officer',skin:0xa77657,helmet:0xf4f1e6,start:[1.55,-2.95],plan:[
    ['do','detector',7,[2.1,-3.6],'Sniffing gas-line joints for CH₄ and H₂S leaks'],
    ['go',[[1.3,-3.0]],{label:'Moving to the flare stack'}],
    ['do','clipboard',5,[.9,-3.45],'Confirming the flare pilot flame is lit'],
    ['go',[[1.3,-1.83],[6.1,-1.83],[6.1,3.35],[5.45,3.45]],{label:'Patrolling to the river outfall'}],
    ['do','detector',6,[5.2,4.1],'Checking the outfall for foam, odour and colour'],
    ['go',[[6.1,3.35],[6.1,-1.83],[1.55,-1.83],[1.55,-2.95]],{label:'Returning to the gas line'}]
   ]},
   {name:'FFB harvester',kit:'harvester',skin:0x7a4e35,helmet:0xd8c9a0,start:[11.5,-3.9],plan:[
    ['go',[[11.5,-3],[11.2,-3]],{tool:'pole',label:'Walking the harvest path'}],
    ['do','harvest',7,[10.2,-3],'Cutting a ripe bunch with the egrek'],
    ['do','gather',3,[10.2,-3],'Picking up the bunch and loose fruit'],
    ['go',[[11.5,-1.5],[11.8,-1.5]],{carry:'ffb',label:'Moving to the next ripe palm'}],
    ['do','harvest',7,[12.8,-1.5],'Cutting a ripe bunch with the egrek'],
    ['do','gather',3,[12.8,-1.5],'Picking up the bunch and loose fruit'],
    ['go',[[11.5,0],[11.2,0]],{carry:'ffb',label:'Moving to the next ripe palm'}],
    ['do','harvest',7,[10.2,0],'Cutting a ripe bunch with the egrek'],
    ['do','gather',3,[10.2,0],'Picking up the bunch and loose fruit'],
    ['go',[[11.5,-3.9]],{carry:'ffb',label:'Carrying bunches to the collection point'}],
    ['do','load',3,[11.5,-4.7],'Stacking bunches at the collection point']
   ]},
   {name:'Village angler',kit:'angler',skin:0x6e4a33,helmet:0x2a2a2a,start:[1.7,3.48],plan:[
    ['do','fish',24,[1.7,4.7],'Fishing from the river bank'],
    ['go',[[.4,3.42],[-1.0,3.48]],{tool:'rod',label:'Moving to a new fishing spot'}],
    ['do','fish',20,[-1.0,4.7],'Fishing from the river bank'],
    ['go',[[.4,3.42],[1.7,3.48]],{tool:'rod',label:'Moving back to the first spot'}]
   ]}
  ],
  harvest:{palms:[[10.2,-3],[12.8,-1.5],[10.2,0],[12.8,1.5],[10.2,2.9],[12.8,-4.2]],pile:[11.5,-4.7],y:0,worker:5},
  fishing:{worker:6,spots:[[1.7,3.48],[-1.0,3.48]]}},
 // Conventional ponds (ponds3d.mjs): ground at y=0, embankment crests at y=.7.
 ponds:{
  y0:0,backdrop:false,
  skip:[-9.9,2.1],heap:[2.5,-4.9],valve:[-8.3,.80,1.15],stile:null,barrow:[-2.6,-7.2],
  bench:[4.0,4.0],dial:[-8.3,-1.6],
  board:{at:[-1.2,4.16],people:['Azlan','Mei Ling','Farid']},
  roles:[
   {name:'Shift operator',kit:'operator',skin:0xb98767,helmet:0xf0ede0,start:[-9.2,1.35],toss:1,plan:[
    ['do','rake',10,[-8.9,-.2],'Skimming oil and fibre off the oil trap'],
    ['go',[[-9.9,1.7]],{tool:'rake',loaded:true,label:'Carrying skimmings to the skip'}],
    ['do','dump',3,[-9.9,2.1],'Tipping skimmings into the skip'],
    ['go',[[-8.3,1.387]],{label:'Walking to the pond inlet valve'}],
    ['do','valve',6,[-8.3,1.15],'Adjusting the POME flow into the anaerobic pond'],
    ['go',[[-8.4,3.8],[-4.2,3.8],[-4.2,3.1,.39],[-4.2,2.55,.7]],{label:'Climbing the bank to check the anaerobic pond'}],
    ['do','clipboard',6,[-4.2,0],'Logging the pond level and the thickness of the scum crust'],
    ['go',[[-4.2,3.1,.39],[-4.2,3.8],[-1.2,3.82]],{label:'Taking the pond log to the shift board'}],
    ['do','post',5.2,[-1.2,4.16],'Handing over the pond log',{to:'Mei Ling',note:'Pond log|Log kolam'}],
    ['go',[[-4.2,3.8],[-8.4,3.8],[-9.2,1.35]],{label:'Returning to the oil trap'}]
   ]},
   {name:'Water sampler',kit:'sampler',skin:0x875846,helmet:0xffbf39,start:[6.4,3.8],plan:[
    ['go',[[6.4,3.1,.39],[6.4,2.55,.7]],{label:'Climbing the bank of the aerobic pond'}],
    ['do','dip',7,[6.4,0],'Dipping a sample from the aerobic pond'],
    ['go',[[6.4,3.1,.39],[6.4,3.8],[4.0,3.8],[4.0,3.55]],{carry:'bottle',label:'Carrying the sample to the field bench'}],
    ['do','test',9,[4.0,4.0],'Checking pH and oxygen, labelling the bottle for the lab'],
    ['do','clipboard',4,[4.0,4.0],'Recording the results in the pond log'],
    ['go',[[4.0,3.8],[8.9,3.8],[9.3,2.45]],{carry:'bottle',label:'Walking to the final discharge sampling point'}],
    ['do','dip',6,[9.3,1.6],'Sampling the final discharge at the V-notch weir'],
    ['go',[[8.9,3.8],[-1.2,3.82]],{carry:'bottle',label:'Taking the discharge note to the shift board'}],
    ['do','post',5.2,[-1.2,4.16],'Handing over the discharge note',{to:'Farid',note:'Discharge note|Nota pelepasan'}],
    ['go',[[6.4,3.8]],{carry:'bottle',label:'Heading back to the aerobic pond'}]
   ]},
   {name:'Pump technician',kit:'tech',skin:0xc59878,helmet:0xffc548,start:[-8.3,-2.2],plan:[
    ['do','tablet',6,[-8.3,-1.6],'Reading the pond inlet flow meter'],
    ['go',[[-8.35,-3.0]],{label:'Walking to the pump house'}],
    ['do','kneel',10,[-8.8,-3.0],'Servicing the transfer pump: seals, bearings and strainer'],
    ['do','tablet',5,[-8.8,-3.0],'Logging pump hours and power use'],
    ['do','radio',4.2,[-8.3,-1.6],'Radioing the pump reading to the shift operator'],
    ['go',[[-8.3,-2.2]],{label:'Returning to the flow meter'}]
   ]},
   {name:'Sludge handler',kit:'handler',skin:0x9c6b4f,helmet:0x74c8a4,start:[-2.6,-6.75],toss:1,plan:[
    ['do','shovel',10,[-2.6,-5.6],'Shovelling dried sludge cake into the barrow'],
    ['go',[[-.9,-7.05],[2.1,-6.2],[2.1,-5.45]],{push:true,full:true,label:'Wheeling sludge cake to the stockpile'}],
    ['do','tip',3.5,[2.5,-4.9],'Tipping cake onto the stockpile'],
    ['go',[[2.1,-6.2],[-.9,-7.05],[-2.6,-6.75]],{push:true,label:'Returning with the empty barrow'}]
   ]},
   {name:'Gas safety officer',kit:'officer',skin:0xa77657,helmet:0xf4f1e6,start:[-2.0,3.8],plan:[
    ['go',[[-2.0,3.1,.39],[-2.0,2.55,.7]],{label:'Climbing to the anaerobic pond'}],
    ['do','detector',8,[-3.2,0],'Measuring CH₄ and H₂S above the open pond'],
    ['go',[[-2.0,3.1,.39],[-2.0,3.8],[8.6,3.8],[9.1,2.6]],{label:'Patrolling to the discharge channel'}],
    ['do','clipboard',6,[9.5,1.6],'Checking the discharge for foam, odour and colour'],
    ['go',[[8.6,3.8],[-1.2,3.82]],{label:'Taking the gas readings to the shift board'}],
    ['do','post',5.2,[-1.2,4.16],'Handing over the gas readings',{to:'Azlan',note:'Gas readings|Bacaan gas'}],
    ['go',[[-2.0,3.8]],{label:'Walking back to the ponds'}]
   ]},
   {name:'FFB harvester',kit:'harvester',skin:0x7a4e35,helmet:0xd8c9a0,start:[-11.2,6.0],plan:[
    ['go',[[-12.4,6.0]],{tool:'pole',label:'Walking the harvest path'}],
    ['do','harvest',7,[-13.4,6.0],'Cutting a ripe bunch with the egrek'],
    ['do','gather',3,[-13.4,6.0],'Picking up the bunch and loose fruit'],
    ['go',[[-12.4,8.2]],{carry:'ffb',label:'Moving to the next ripe palm'}],
    ['do','harvest',7,[-13.4,8.2],'Cutting a ripe bunch with the egrek'],
    ['do','gather',3,[-13.4,8.2],'Picking up the bunch and loose fruit'],
    ['go',[[-11.2,6.0]],{carry:'ffb',label:'Carrying bunches to the collection point'}],
    ['do','load',3,[-10.4,6.0],'Stacking bunches for the mill lorry']
   ]},
   {name:'Village angler',kit:'angler',skin:0x6e4a33,helmet:0x2a2a2a,start:[9.3,-3],plan:[
    ['do','fish',24,[11.4,-3],'Fishing from the river bank below the ponds'],
    ['go',[[9.3,-4.8],[9.3,-6.5]],{tool:'rod',label:'Moving to a new fishing spot'}],
    ['do','fish',20,[11.4,-6.5],'Fishing from the river bank'],
    ['go',[[9.3,-4.8],[9.3,-3]],{tool:'rod',label:'Moving back to the first spot'}]
   ]}
  ],
  harvest:{palms:[[-13.4,6.0],[-13.4,8.2],[-15.6,6.0],[-15.6,8.2],[-13.4,10.4],[-15.6,10.4]],pile:[-10.4,6.0],y:0,worker:5},
  fishing:{worker:6,spots:[[9.3,-3],[9.3,-6.5]]}}
};

const ease=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)));
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const faceTo=(from,to)=>Math.atan2(-(to[0]-from[0]),-(to[1]-from[1]));

function compile(role){
 let pos=[role.start[0],role.start[1],role.start[2]||0],t=0,heading=0;const steps=[];
 for(const s of role.plan){
  if(s[0]==='go'){
   const pts=[pos,...s[1].map(p=>[p[0],p[1],p[2]||0])],segs=[];let len=0;
   for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);segs.push({a:pts[i-1],b:pts[i],l,from:len});len+=l}
   const last=segs.at(-1);const dur=len/SPEED+RAMP;
   steps.push({kind:'go',segs,len,dur,start:t,opts:s[2]||{},label:(s[2]||{}).label||'Walking'});
   heading=faceTo(last.a,last.b);pos=pts.at(-1);t+=dur;
  }else{
   const [,job,dur,face,label,give]=s;const h=face?faceTo(pos,face):heading;
   steps.push({kind:'do',job,dur,at:pos,face,h0:heading,h1:h,label,give,start:t});heading=h;t+=dur;
  }
 }
 // The first job turns from the heading the loop ended on.
 for(const s of steps)if(s.kind==='do'&&s.start===0)s.h0=heading;
 return {steps,total:t};
}

function inspectionRound(spec){
 switch(spec.kit){
  case 'tech':return {at:4,tasks:[
   ['go',[[-2.75,-2.28],[-2.85,-3.04]],{label:'Following the gas line to the scrubber'}],
   ['do','tablet',5.8,[-2.45,-3.9],'Checking pressure loss across the H₂S scrubber'],
   ['go',[[-2.75,-2.28],[-1.95,-2.2]],{label:'Returning to the biogas engine'}]
  ]};
  case 'sampler':return {at:6,tasks:[
   ['go',[[6.01,2.33],[6.07,1.15],[6.07,.51]],{label:'Walking to the UF / RO gauge'}],
   ['do','clipboard',5,[6.85,.15],'Recording the membrane pressure before reuse'],
   ['go',[[6.07,1.15],[6.01,2.33],[5.75,2.36]],{label:'Returning the membrane log to the bench'}]
  ]};
  case 'operator':return {at:3,tasks:[
   ['do','clipboard',4.8,[-7.05,1.95],'Checking the heat recovery unit and logging inlet temperature']
  ]};
  case 'guard':return {at:1,tasks:[
   ['do','signal',4,[8.05,6.1],'Signalling a clear lane at the mill gate']
  ]};
 }
}

function* populateParts(scene, materials, arcade=false){
 const {steel,brass,cement,dark,base,nature,people=null}=materials;
 yield 2;
 const pond=arcade==='ponds',reactor=arcade===false,rig=reactor||pond||!!people;
 yield 3;
 let integrated=false,returnGround=()=>.11;
 yield 4;
 let terrain=null;
 yield 5;
 const layout=arcade?.roles?arcade:typeof arcade==='string'?LAYOUTS[arcade]:arcade?LAYOUTS.arcade:LAYOUTS.reactor,Y0=layout.y0??.11;
 yield 6;
 const mat=(color,roughness=.78,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 yield 7;
 const navy=mat(0x273e50),stripe=mat(0xe1ebad),boots=mat(0x342d29),leaf=materials.leaf||mat(0x506a43),bark=mat(0x79634a),roof=mat(0x688383);
 yield 8;
 const wood=mat(0x9a7448,.85),rubber=mat(0x1d2222,.9),glove=mat(0xd9c46a,.85),paper=mat(0xf2efe2,.9),screen=new T.MeshStandardMaterial({color:0x5fd4e6,emissive:0x2b8fa8,emissiveIntensity:.9,roughness:.3});
 yield 9;
 const cake=mat(0x5a3f2c,.97),screenings=mat(0x6f5a35,.95),sampleWater=new T.MeshStandardMaterial({color:0x8fbfa9,transparent:true,opacity:.75,roughness:.15});
 yield 10;
 const vests=[0xe97835,0xe2c13a,0x4f9fd8,0x6fc06b,0xd8473b];
 // Repeating woven fabric remains visible in shoulder view.
 yield 12;
 const cloth=document.createElement('canvas');cloth.width=cloth.height=128;const weave=cloth.getContext('2d',{willReadFrequently:true});
 yield 13;
 weave.fillStyle='#f3eada';weave.fillRect(0,0,128,128);
 yield 14;
 for(let n=0;n<128;n+=3){weave.fillStyle='rgba(103,94,86,.13)';weave.fillRect(n,0,1,128);weave.fillStyle='rgba(255,255,255,.45)';weave.fillRect(0,n,128,1)}
 yield 15;
 const textile=new T.CanvasTexture(cloth);textile.colorSpace=T.SRGBColorSpace;navy.map=textile;navy.roughness=.91;
 yield 16;
 const kitDark=mat(0x2a3437,.6,.2),visorMat=mat(0x37525a,.25,.3);
 yield 17;
 const eyeMat=new T.MeshBasicMaterial({color:0x1a1512}),mouthMat=new T.MeshBasicMaterial({color:0x5a2a24}),cuff=mat(0xb5a24f,.85);
 yield 18;
 const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,10,7),tube=new T.CylinderGeometry(1,1,1,10);
 yield 19;
 function part(parent,geo,m,x,y,z,w,h,d){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 yield 20;
 const box=(p,m,x,y,z,w,h,d)=>part(p,cube,m,x,y,z,w,h,d);
 yield 21;
 const oval=(p,m,x,y,z,w,h,d)=>part(p,round,m,x,y,z,w,h,d);
 yield 22;
 const rod=(p,m,x,y,z,r,l)=>part(p,tube,m,x,y,z,r,l,r);
 yield 23;
 // Workers dressed in Blender's clothes skip the plain shapes that stood for clothing before.
 const solid={box,oval,rod},idle=()=>({rotation:{}}),skipped={box:idle,oval:idle,rod:idle};
 const crude={ball:new T.SphereGeometry(1,6,4),finger:new T.CylinderGeometry(.8,1,1,5)};
 function pivot(p,x,y,z){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
 // Each rig joint's body parts merge into one vertex-coloured mesh: ~14 draw calls per worker.
 yield 25;
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.02});
 yield 26;
 if(rig){skin.map=textile;textile.wrapS=textile.wrapT=T.RepeatWrapping}
 yield 27;
 function mergeJoint(joint,woven=true){
  const parts=joint.children.filter(o=>o.isMesh);if(!parts.length)return null;
  const pos=[],nor=[],col=[],faces=[],fabric=[],c=new T.Color();
  for(const m of parts){m.updateMatrix();const g=m.geometry.clone().applyMatrix4(m.matrix);c.copy(m.material.color);
   const offset=pos.length/3;
   if(g.index)for(const j of g.index.array)faces.push(offset+j);
   else for(let j=0;j<g.attributes.position.count;j++)faces.push(offset+j);
   pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);const vertex=g.attributes.position;
   for(let i=0;i<vertex.count;i++){col.push(c.r,c.g,c.b);fabric.push(m.material.map===textile)}
   g.dispose();joint.remove(m)}
  const g=new T.BufferGeometry();g.setIndex(faces);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeBoundingSphere();
  if(rig){
   // Keep the fabric weave off the face, visor and gloves while sharing one draw.
   const uv=new Float32Array(pos.length/3*2);
   if(woven){
    for(let j=0,k=0;j<pos.length;j+=3){const cloth=fabric[j/3];uv[k++]=cloth?(pos[j]+pos[j+2]*.47)*6:2.5/128;uv[k++]=cloth?pos[j+1]*6:2.5/128}
   }else uv.fill(2.5/128);
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  const out=new T.Mesh(g,skin);out.castShadow=false;out.receiveShadow=true;joint.add(out);return out;
 }

 yield 49;
 /* ---------- hand tools (built in the torso frame: forward is -z) ---------- */
 yield 50;
 function rakeTool(parent){
  const g=pivot(parent,.02,.2,-.12),shaft=pivot(g,0,0,0);
  const h=rod(shaft,wood,0,0,-.55,.014,1.1);h.rotation.x=Math.PI/2;
  box(shaft,steel,0,-.02,-1.1,.36,.03,.04);
  for(let i=0;i<9;i++)box(shaft,steel,-.16+i*.04,-.07,-1.1,.01,.09,.012);
  const load=oval(shaft,screenings,0,-.06,-1.07,.12,.05,.05);mergeStatic(shaft,new Set([load]));
  return {g,shaft,load};
 }
 yield 58;
 function shovelTool(parent){
  const g=pivot(parent,.04,.16,-.1),shaft=pivot(g,0,0,0);
  const h=rod(shaft,wood,0,0,-.42,.016,.85);h.rotation.x=Math.PI/2;
  box(shaft,dark,0,0,.02,.1,.025,.03);
  const blade=box(shaft,steel,0,-.02,-.93,.2,.015,.25);blade.rotation.x=-.2;
  const load=oval(shaft,cake,0,.02,-.93,.09,.04,.1);
  return {g,shaft,load};
 }
 yield 66;
 function dipperTool(parent){
  const g=pivot(parent,.08,.22,-.1),shaft=pivot(g,0,0,0);
  const h=rod(shaft,steel,0,0,-.65,.011,1.3);h.rotation.x=Math.PI/2;
  rod(shaft,steel,0,-.04,-1.3,.045,.08);const fill=rod(shaft,sampleWater,0,-.045,-1.3,.04,.05);
  return {g,shaft,fill};
 }
 yield 72;
 function bottleProp(hand){const g=pivot(hand,0,-.02,-.02);rod(g,sampleWater,0,0,0,.026,.09);rod(g,navy,0,.055,0,.02,.025);return g}
 yield 73;
 function tabletProp(hand){const g=pivot(hand,.02,-.02,-.05);box(g,dark,0,0,0,.2,.016,.14);const s=box(g,screen,0,.009,0,.18,.003,.12);g.rotation.x=.45;return {g,s}}
 yield 74;
 function clipboardProp(hand){const g=pivot(hand,.02,-.03,-.05);box(g,wood,0,0,0,.16,.012,.22);box(g,paper,0,.008,.01,.14,.004,.18);box(g,steel,0,.012,-.1,.06,.01,.02);g.rotation.x=.55;return g}
 yield 75;
 function wrenchProp(hand){const g=pivot(hand,0,-.04,-.01);box(g,steel,0,-.05,0,.018,.13,.012);box(g,steel,0,-.12,0,.045,.025,.015);return g}
 yield 76;
 function detectorProp(hand){const g=pivot(hand,0,-.03,-.03);box(g,mat(0xe0b52a,.5),0,0,0,.06,.11,.035);const led=box(g,new T.MeshStandardMaterial({color:0x4cff7a,emissive:0x2bff66,emissiveIntensity:1.5}),0,.035,-.019,.035,.02,.004);rod(g,dark,0,.08,0,.006,.06);return {g,led}}
 yield 77;
 function extinguisherProp(hand){const g=pivot(hand,0,-.06,-.02);const red=mat(0xc8291f,.35,.3);rod(g,red,0,-.05,0,.045,.2);rod(g,dark,0,.07,0,.02,.04);box(g,dark,.03,.09,0,.06,.012,.02);const hose=rod(g,dark,0,.06,-.07,.008,.14);hose.rotation.x=1.2;rod(g,dark,0,.03,-.14,.014,.04).rotation.x=Math.PI/2;return g}
 // Egrek: long aluminium harvesting pole with a curved sickle at the tip.
 yield 79;
 function poleTool(parent){const g=pivot(parent,.03,.24,-.1),shaft=pivot(g,0,0,0);const h=rod(shaft,mat(0xc9d0d4,.35,.7),0,0,-1.35,.016,2.7);h.rotation.x=Math.PI/2;
  const blade=box(shaft,steel,0,-.04,-2.72,.012,.14,.03);blade.rotation.x=.5;const hook=box(shaft,steel,0,-.1,-2.64,.012,.03,.12);hook.rotation.x=-.3;return {g,shaft}}
 yield 81;
 function rodTool(parent){const g=pivot(parent,.06,.2,-.1),shaft=pivot(g,0,0,0);const h=part(shaft,new T.CylinderGeometry(.004,.012,1.5,6),mat(0x2b2b2b,.4,.2),0,0,-.75,1,1,1);h.rotation.x=Math.PI/2;
  box(shaft,mat(0x9aa3a0,.4,.6),0,-.03,-.12,.03,.03,.04);const tip=pivot(shaft,0,0,-1.5);return {g,shaft,tip}}
 yield 83;
 function ffbProp(parent){const g=pivot(parent,0,.06,-.2);if(nature){const m=new T.Mesh(nature.shape('ripe'),nature.palmMaterial(0)[2]);m.castShadow=true;g.add(m);return g}const red=mat(0xb8411f,.7),dk=mat(0x2a1512,.7);for(let k=0;k<14;k++){const a=k*2.4,r=.05+.02*(k%3);oval(g,k%3?red:dk,Math.cos(a)*r,(k%4)*.025-.03,Math.sin(a)*r,.028,.028,.028)}return g}
 yield 84;
 function slipProp(hand){const g=pivot(hand,0,-.055,-.03);box(g,paper,0,0,0,.075,.1,.006);box(g,stripe,0,.034,-.004,.075,.018,.003);return g}
 yield 85;
 function radioProp(hand){const g=pivot(hand,0,-.05,-.03);box(g,dark,0,0,0,.034,.085,.022);rod(g,dark,.01,.075,0,.004,.07);box(g,screen,0,.018,-.012,.02,.014,.003);return g}
 yield 86;
 function penProp(hand){const g=pivot(hand,0,-.02,-.02);rod(g,navy,0,0,0,.006,.08).rotation.x=.6;return g}
 yield 87;
 function probeProp(hand){const g=pivot(hand,0,-.03,-.02);box(g,mat(0x31363a),0,0,0,.05,.09,.03);rod(g,steel,0,-.09,0,.006,.12);return g}

 yield 89;
 /* ---------- worker rig ---------- */
 yield 90;
 function worker(spec,index){
  // Body parts use their own solid colours (scene materials may keep colour in a texture).
  const dark=kitDark,suit=!!people&&spec.person!=='Nadia',{box,oval,rod}=suit?skipped:solid;
  const g=pivot(scene,0,.1,0),pelvis=pivot(g,0,.48,0),torso=pivot(pelvis,0,0,0),legs=[],arms=[],hands=[],footwear=[],toes=[],grips=[];
  const vest=mat(spec.person==='Nadia'?0x21998f:KIT_VEST[spec.kit]??vests[index%vests.length],.88);vest.map=textile;
  if(!rig)oval(torso,vest,0,.18,0,.149,.218,.092);
  box(torso,navy,0,.262,-.093,.008,.104,.009);box(torso,stripe,-.075,.276,-.083,.052,.029,.01);
  if(!rig)for(const y of [.13,.19])oval(torso,stripe,0,y,0,.15,.018,.095);
  box(torso,dark,.08,.26,-.087,.047,.066,.025);if(!rig)box(torso,dark,-.09,.05,-.08,.03,.05,.02);
  if(!rig){box(pelvis,navy,0,-.01,0,.242,.09,.15);box(pelvis,dark,0,.03,0,.25,.025,.155)}
  else{
   box(pelvis,stripe,0,.031,-.087,.043,.022,.007);
   box(pelvis,dark,0,.031,-.092,.026,.012,.005);
   for(const side of [-1,1]){
    box(pelvis,navy,side*.075,.031,-.071,.015,.041,.011);
    box(pelvis,navy,side*.076,.03,.07,.014,.043,.012)
   }
  }
  const head=pivot(torso,0,.36,0),face=mat(spec.skin),hat=mat(spec.helmet,.45);
  if(suit);else if(rig)fitHelmet(head,{shell:hat,seal:kitDark,trim:stripe,badge:vest});
  else{oval(head,face,0,.087,0,.093,.129,.093);oval(head,hat,0,.17,0,.108,.083,.106);oval(head,hat,0,.15,-.011,.122,.017,.134)}
  if(rig){
   const silver=mat(0xd6ddd0);
   for(const side of [-1,1]){
    box(torso,stripe,side*.092,.254,-.069,.023,.113,.009).rotation.y=side*.57;
    box(torso,dark,side*.109,.218,-.063,.013,.04,.012).rotation.y=side*.57;
    for(let k=0;k<3;k++)box(torso,dark,side*(.051+k*.019),.106,-.093,.002,.031,.002);
    box(torso,navy,side*.071,.095,-.079,.076,.044,.018);
    box(torso,kitDark,side*.071,.113,-.092,.079,.012,.012);
    box(torso,silver,side*.071,.112,-.1,.009,.006,.004)
   }
   box(torso,dark,0,.204,-.094,.009,.209,.007);
   box(torso,silver,.082,.268,-.103,.033,.004,.004);
   box(torso,kitDark,.097,.306,-.085,.005,.054,.005);
   if(spec.person!=='Nadia'){
    // Photo pass on a clip: portrait in the worker's own colours, name and grade.
    const pass=(m,x,y,z,w,h,d)=>box(torso,m,-.064+x,.224+y,z,w,h,d);
    pass(kitDark,0,.031,-.097,.012,.016,.005);pass(silver,0,.024,-.1,.02,.004,.003);
    pass(silver,0,0,-.0975,.049,.045,.003);pass(paper,0,0,-.0985,.046,.042,.003);pass(vest,0,.015,-.0995,.046,.011,.003);
    pass(navy,-.012,-.005,-.1,.017,.023,.002);oval(torso,face,-.076,.2205,-.101,.0046,.006,.0016);oval(torso,hat,-.076,.2262,-.1012,.0056,.0034,.0018);oval(torso,vest,-.076,.2105,-.101,.0073,.0036,.0016);
    for(const [k,w] of [[0,.017],[1,.013],[2,.017]])pass(k?dark:navy,.0095,-.0005-k*.0062,-.1,w,.0024,.002)
   }
   box(torso,kitDark,0,.183,-.094,.008,.147,.006);
  }else box(head,visorMat,0,.103,-.086,.147,.029,.018);
  // Face and PPE detail: nose, ears, brows, helmet ridge, neck, collar, ID badge.
  const noseMat=mat(new T.Color(spec.skin).multiplyScalar(.86).getHex());
  if(!rig)oval(head,noseMat,0,.07,-.09,.014,.022,.018);for(const sx of [-1,1]){oval(head,face,sx*(rig?.088:.092),.085,.004,rig?.009:.016,.023,.015);if(!rig)box(head,dark,sx*.033,.124,-.087,.03,.006,.006)}
  if(!rig)box(head,hat,0,.246,0,.022,.02,.19);oval(torso,face,0,.353,0,.052,.068,.048);oval(torso,navy,0,.305,0,.085,.026,.065);if(!rig)box(torso,paper,-.06,.215,-.094,.028,.036,.004);
  for(const s of [-1,1]){
   const hip=pivot(pelvis,s*.069,0,0),knee=pivot(hip,0,-.196,0);
   if(!rig){oval(hip,navy,0,-.097,0,.069,.133,.066);oval(knee,navy,0,-.089,0,.052,.113,.053)}
   if(rig){
    const foot=pivot(knee,0,-.171,0);footwear.push(foot);toes.push(pivot(foot,0,-.052,BALL));
    for(let j=0;j<4;j++)box(foot,dark,0,.022-j*.005,-.069-j*.01,.065,.006,.008);
    for(let j=0;j<5;j++)box(foot,dark,0,-.056,-.102+j*.035,j===0?.062:.076,.006,.012);
    box(hip,navy,s*.057,-.093,0,.026,.071,.086);
    box(hip,dark,s*.059,-.065,0,.027,.016,.09);
    box(hip,stripe,s*.074,-.071,-.023,.003,.006,.022)
   }else{oval(knee,boots,0,-.171,-.025,.059,.053,.093);box(knee,dark,0,-.222,-.025,.1,.012,.17);oval(knee,stripe,0,-.04,0,.054,.01,.055)}legs.push([hip,knee]);
   const shoulder=pivot(torso,s*.143,.31,0),elbow=pivot(shoulder,s*.021,-.145,0);
   if(!rig){oval(shoulder,vest,s*.014,-.064,0,.064,.096,.061);oval(elbow,navy,0,-.054,0,.043,.077,.044);
   oval(shoulder,stripe,s*.014,-.03,0,.067,.012,.063)}
   const hand=pivot(elbow,0,-.13,0);
   if(!rig){oval(hand,glove,0,0,0,.039,.045,.038);oval(hand,cuff,0,.036,0,.043,.02,.042);box(hand,glove,0,-.04,-.012,.032,.028,.022)}
   arms.push([shoulder,elbow]);hands.push(hand);
  }
  if(rig){
   // Clothing, straps and role-specific kit are baked into the existing joint meshes.
   for(const side of [-1,1]){
    box(torso,stripe,side*.092,.25,.075,.031,.146,.011).rotation.z=side*.19;
    box(pelvis,navy,side*.123,.013,.006,.026,.049,.078);
    box(pelvis,dark,side*.125,.031,.006,.031,.021,.081);
    if(side===1)oval(head,kitDark,0,.116,.068,.095,.056,.045);
    if(spec.kit==='tech')oval(head,hat,side*.107,.1,.006,.027,.05,.045);
    const palm=hands[side===1?1:0];
    // Fitted palm and articulated distal fingers, merged into the uniform.
    // From afar a dressed worker's hand is one ball and five short rods.
    const fit=(...a)=>{const m=fitGlove(...a);if(suit)Object.assign(m.userData,{leather:true,level:'near'})},rough=(parent,geo,...a)=>{if(suit)Object.assign(part(parent,geo,glove,...a).userData,{leather:true,level:'far'})};
    rough(palm,crude.ball,0,-.002,0,.021,.034,.037);
    const lab=spec.person==='Nadia',liner=lab?mat(0x57bdb6):glove;
    const welt=lab?mat(0x247674):dark,pad=lab?mat(0x96e2d6):cuff;
    fit(palm,'palm',side,liner);
    fit(palm,'thenar',side,liner,-.013,.001,-.018);
    fit(palm,'welt',side,welt);
    if(lab){
     // Sleeve trim belongs to the forearm, even when the wrist bends down.
     const forearm=arms[side===1?1:0][1];
     oval(forearm,welt,0,-.122,0,.033,.028,.035);
     oval(forearm,pad,0,-.107,0,.037,.007,.037);
     oval(forearm,dark,0,-.099,0,.039,.008,.04);
     oval(palm,liner,0,.012,0,.028,.027,.029)
    }else oval(palm,dark,0,.043,0,.034,.016,.039);
    for(let j=0;j<4;j++)fit(palm,'knuckle',side,pad,.017,-.015,-.024+.016*j);
    const bases=[];
    const thumb=pivot(palm,-side*.018,.005,-.024),tips=[];
    fit(thumb,'thumb',side,liner);rough(thumb,crude.finger,0,-.02,0,.009,.042,.009);thumb.rotation.z=-side*.39;
    for(let j=0;j<4;j++){
     const joint=pivot(palm,0,-.024,-.024+.016*j),len=[.023,.026,.023,.018][j];bases.push(joint);
     fit(joint,'base'+j,side,liner);rough(joint,crude.finger,0,-len/2,0,.0085,len,.0085);
     const tip=pivot(joint,0,-len,0);tips.push(tip);fit(tip,'tip'+j,side,liner);rough(tip,crude.finger,0,-.012,0,.0075,.026,.0075)
    }
    grips.push({bases,thumb,side,tips});
    // Padded ear, protective lens rim and two-tone shoulder epaulette.
    oval(head,noseMat,side*.094,.086,-.004,.005,.016,.01);
    box(torso,navy,side*.109,.309,.01,.064,.016,.082).rotation.z=-side*.18;
    box(torso,stripe,side*.113,.319,-.013,.045,.004,.01);
   }
   // A stitched breast pocket, pen clips and a photo badge sit on the jacket.
   if(spec.person==='Nadia'){
    for(const side of [-1,1]){
     box(torso,kitDark,side*.044,.299,-.079,.016,.09,.007).rotation.z=-side*.56;
     box(torso,stripe,side*.045,.302,-.083,.004,.079,.003).rotation.z=-side*.56;
     box(torso,kitDark,side*.076,.242,-.094,.056,.008,.006);
     for(let j=0;j<5;j++)box(torso,paper,side*(.056+.01*j),.242,-.098,.005,.0015,.001)
    }
    box(torso,steel,0,.253,-.1,.011,.021,.006);
    box(torso,navy,-.067,.194,-.091,.063,.058,.006);
    box(torso,paper,-.067,.197,-.095,.055,.046,.003);
    box(torso,kitDark,-.068,.212,-.099,.051,.007,.003);
    box(torso,vest,-.081,.194,-.099,.014,.019,.003);
    for(let i=0;i<3;i++)box(torso,navy,-.055,.20-i*.007,-.099,.019,.002,.002);
    for(let i=0;i<2;i++){
     box(torso,i?stripe:navy,-.049-i*.013,.235,-.093,.008,.042,.008);
     box(torso,paper,-.049-i*.013,.239,-.099,.003,.021,.004)
    }
   }
   // Radio grille, push-to-talk switch, stainless clips and hi-vis tape.
   for(let k=0;k<4;k++)box(torso,navy,.081,.24+k*.006,-.103,.032,.003,.004);
   box(torso,stripe,.093,.279,-.104,.006,.005,.003);
   for(const side of [-1,1]){
    box(torso,kitDark,side*.11,.273,.064,.019,.092,.016).rotation.z=-side*.25;
    box(torso,paper,side*.11,.247,.076,.018,.013,.006);
    box(torso,navy,side*.063,.075,.086,.108,.006,.008);
    for(let j=0;j<4;j++)box(torso,stripe,side*.068,.275-.012*j,.088,.022,.005,.007);
   }
   box(torso,kitDark,0,.038,.087,.079,.026,.023);
   box(torso,paper,0,.225,.091,.091,.042,.006);
   box(torso,kitDark,0,.227,.096,.074,.011,.004);
   if(spec.kit==='officer'||spec.kit==='operator'){
    box(torso,kitDark,.105,.183,.085,.046,.09,.026);
    rod(torso,kitDark,.115,.264,.084,.004,.097)
   }
   if(spec.kit==='sampler'||spec.kit==='handler')solid.oval(head,kitDark,0,.072,.103,.046,.067,.039)
  }
  // Under a raised sleeve the shoulder itself fills the armhole.
  if(suit)for(const [shoulder] of arms)solid.oval(shoulder,mat(KIT_CLOTH[spec.kit]??0x2f4a60),0,-.012,0,.043,.047,.045);
  // Blink about the eye line, not the neck. Facial pivots share the uniform draw.
  const expression=rig?createExpression(index):null;
  const village=suit&&spec.kit==='angler'; // a sun hat, and no safety glasses
  const portrait=rig?buildFace(head,{skin:face.color,geometry:suit?people.face(false):helmetPart('skin'),far:suit?people.face(true):null,glasses:!village,chinStrap:!village,index,frame:[.03,.04,.045],strap:[.045,.055,.06],metal:[.6,.63,.6],
   feminine:['Mei Ling','Siti','Nadia'].includes(spec.person),moustache:spec.kit==='operator'||spec.kit==='angler',beard:spec.kit==='angler'}):null;
  const eyes=rig?null:pivot(head,0,.1,-.097),mouth=rig?null:pivot(head,0,.039,-.088);
  if(!rig){for(const x of [-.034,.034])oval(eyes,eyeMat,x,0,0,.012,.014,.004);oval(mouth,mouthMat,0,0,0,.021,.004,.005)}
  let talking=false;
  const joints=[pelvis,torso,head,...legs.flat(),...arms.flat(),...hands,...footwear,...(rig?portrait.joints:[eyes,mouth]),...grips.flatMap(g=>[...g.bases,g.thumb,...g.tips]),...toes];
  let chest=null;
  if(!suit)for(const j of joints){
   const m=mergeJoint(j,j===pelvis||j===torso||arms.some(pair=>pair.includes(j))||legs.some(pair=>pair.includes(j)));
   if(j===torso)chest=m
  }
  if(suit){
   const kit=spec.kit,tone=c=>new T.Color(c).toArray(),wear=['trousers','sleeve','vest','shirt','collar','neck','boot','sole','laces','ears','hair',...village?['hat']:['helmet','liner']];
   if(['operator','officer','guard','tech'].includes(kit))wear.push('radio');
   if(!['harvester','angler'].includes(kit))wear.push('badge');
   if(['tech','sampler','officer'].includes(kit))wear.push('pouch');
   if(kit==='tech')wear.push('muffs');
   people.dress(g,joints,{pelvis,chest:torso,head,...Object.fromEntries(['L','R'].flatMap((s,i)=>[['hip'+s,legs[i][0]],['knee'+s,legs[i][1]],['foot'+s,footwear[i]],['toe'+s,toes[i]],['arm'+s,arms[i][0]],['elbow'+s,arms[i][1]]]))},
    {wear,faces:[portrait.parts,portrait.light],tint:{cloth:tone(KIT_CLOTH[kit]??0x2f4a60),vest:vest.color.toArray(),skin:face.color.toArray(),hat:village?tone(0x8d8456):hat.color.toArray(),hair:tone(kit==='angler'?0x7c7a75:0x1b1512),cups:tone(0xe9b53a)}});
   if(!village)head.add(safetyLens())
  }else if(rig){bindUniform(g,joints,skin,{vest,navy,dark,stripe,boots,legs,footwear,arms,toes},portrait);head.add(safetyLens());chest=null}
  if(rig){
   // Scale after binding so all facial pivots, glasses and the helmet follow.
   const height=[1.055,1.018,1.075,1.036,1.084,1.062,1.032][index%7];
   const width=[.875,.81,.84,.835,.9,.86,.82][index%7];
   g.scale.set(width,height,.89);
   head.scale.set(.84,.735,.84);head.position.y=.374;
   for(const hand of hands)hand.scale.set(.93,.95,.84)
  }
  const blob=blobShadow(.26,.4);blob.position.y=rig?.008:-.005;g.add(blob);
  // Name and task tag floats above the helmet.
  const tagCanvas=document.createElement('canvas');tagCanvas.width=512;tagCanvas.height=128;
  const tagTex=new T.CanvasTexture(tagCanvas);tagTex.colorSpace=T.SRGBColorSpace;
  if(reactor){tagTex.anisotropy=4}
  const tag=new T.Sprite(new T.SpriteMaterial({map:tagTex,depthWrite:false,transparent:true}));tag.position.set(0,1.32,0);tag.scale.set(.95,.238,1);tag.renderOrder=5;tag.userData.tag=true;g.add(tag);
  let tagText='';
  function setTag(label){if(label===tagText)return;tagText=label;const text=word(label),c=tagCanvas.getContext('2d',{willReadFrequently:true});c.clearRect(0,0,512,128);
   c.fillStyle='rgba(16,36,33,.86)';c.beginPath();c.roundRect(6,10,500,96,18);c.fill();
   c.fillStyle='#'+(KIT_VEST[spec.kit]??vests[index%vests.length]).toString(16).padStart(6,'0');c.fillRect(6,10,14,96);
   c.fillStyle='#e8f6c4';c.font='bold 34px system-ui,Arial';c.fillText((spec.person?spec.person+' · ':'')+word(spec.name),34,50,456);
   c.fillStyle='#cfe1d6';c.font='26px system-ui,Arial';if(reactor&&c.measureText(text).width>456){
    c.font='22px system-ui,Arial';const words=text.split(' ');let line=words.shift();
    while(words.length&&c.measureText(line+' '+words[0]).width<450)line+=' '+words.shift();
    c.fillText(line,34,75,456);c.fillText(words.join(' '),34,100,456)
   }else c.fillText(text,34,88,456);
   tagTex.needsUpdate=true}
  repaint(tagTex,()=>{const t=tagText;tagText='';setTag(t)});

  const props={},tools={};
  const plant=rig?plantedFeet({g,pelvis,legs,boots:footwear,toes}):null,grasp=rig?handContacts(arms,tools):null;
  let poseTime=-1;
  function rest(){
   if(rig){for(const f of footwear)f.rotation.set(0,0,0);for(const t of toes)t.rotation.x=0;torso.position.y=.035}
   pelvis.position.set(0,rig?.416:.48,0);pelvis.rotation.set(0,0,0);torso.rotation.set(0,0,0);head.rotation.set(0,0,0);
   for(const [h,k] of legs){h.rotation.set(0,0,0);k.rotation.set(0,0,0)}
   for(const [s,e] of arms){s.rotation.set(0,0,0);e.rotation.set(0,0,0)}
   for(const h of hands)h.rotation.set(0,0,0);
   for(const key in props)props[key].visible=false;
  }
  // Gait driven by distance walked (phase), so boots plant instead of sliding.
  function stride(phase,amount){
   const a=Math.sin(phase)*amount;
   pelvis.position.y=(rig?.422:.48)-.02*amount*(1-Math.cos(2*phase))*.5;pelvis.rotation.y=.09*a;pelvis.rotation.z=.04*a;
   torso.rotation.y=-.15*a;torso.rotation.z=-.03*a;torso.rotation.x=-.05*amount;head.rotation.y=.1*a;head.rotation.z=.025*a;
   legs.forEach(([h,k],i)=>{const p=phase+(i?Math.PI:0),n=Math.sin(p)*amount;h.rotation.x=n*.5;k.rotation.x=-(.95*Math.max(0,Math.sin(p+1.25))+.06)*amount;
    if(rig){
     // A flexed knee clears the ground during swing. Extend the boot on contact.
     const swing=Math.max(0,Math.cos(p)),bend=.09+.96*swing*swing;
     h.rotation.x=n*.48+.51*bend*amount;k.rotation.x=-bend*amount
    }});
   return a;
  }
  const inward=(i,amt)=>{arms[i][0].rotation.z=i?-amt:amt};
  function show(name){if(props[name])props[name].visible=true}

  let handDt=-1;const proximal=new Float64Array(4),distal=new Float64Array(4);
  // Pose library. τ is seconds into the current job.
  function pose(time,walk,job='',τ=time,extra={}){
   rest();
   const [L,R]=arms;
   body(time,walk,job,τ,extra,L,R);
   settle(time,walk,rig?extra.pace??0:0,rig&&(extra.attend||DESK.has(job)));
   if(rig){
    const elapsed=time-poseTime,dt=elapsed>0&&elapsed<.25?elapsed:.016;poseTime=time;
    plant({phase:extra.phase,weight:extra.turning?0:walk,run:extra.pace??Number(!!extra.run),grade:extra.grade,dt,job,stride:extra.stride,left:extra.left,landing:extra.landing,up:extra.up});
    grasp(job,τ,dt,extra.tool,extra.press,extra.grip);
    // Both hands share a time step. Cache the damping factors across frames
    // with matching intervals without quantising the animation clock.
    if(dt!==handDt){
     handDt=dt;
     for(let j=0;j<4;j++){
      proximal[j]=1-Math.exp(-dt*(14+j*2));distal[j]=1-Math.exp(-dt*(18-j*1.4))
     }
    }
    for(const h of grips){
     if(extra.desk){deskFingers(h,extra.desk,dt);continue}
     const right=h.side>0,hold=!!((extra.grip>.52&&right&&job!=='guide')||extra.tool||extra.carry&&(right||extra.carry==='ffb')||job==='clipboard'||job==='valve'||job==='rake'||job==='shovel'||job==='harvest'||job==='dip');
     const point=right&&(job==='print'&&extra.grip>.18||job==='assay'||job==='tablet'||job==='guide');
     const flex=hold?1.21:point?1.05:job==='talk'?.19+.15*Math.sin(τ*3.4):.32+.26*walk;
     const k=1-Math.exp(-dt*16),sign=-h.side;
     // Each finger closes on its own arc. The little finger closes first
     // around a handle, with a slight spread while the hand relaxes.
     const wrap=right&&extra.handle!==undefined?extra.handle:null;
     h.thumb.rotation.y+=(sign*(hold?.69:point?.37:.16)-h.thumb.rotation.y)*k;
     h.thumb.rotation.x-=h.thumb.rotation.x*k;h.thumb.rotation.z+=(sign*.39-h.thumb.rotation.z)*k;
     const bend=hold?.87:point?.95:.15+.18*walk;
     for(let j=0;j<4;j++){
      const base=h.bases[j],tip=h.tips[j];
      const curl=wrap===null?flex:T.MathUtils.lerp(.22,.96,wrap);
      const knuckle=point&&j===0?.01:curl*(.84+j*.089);
      const angle=point&&j===0?.035:(wrap===null?bend:.12+.99*wrap)*(.84+.065*j);
      const speed=proximal[j];
      base.rotation.z+=(sign*knuckle-base.rotation.z)*speed;
      base.rotation.x+=((1.5-j)*.058*(1-Math.min(1,curl))-base.rotation.x)*speed;
      tip.rotation.z+=(sign*angle-tip.rotation.z)*distal[j]
     }
    }
   }
  }
  // At the trolley each hand lies flat, points, or closes on a measured handle.
  const level=[0,0,0];
  function deskFingers(h,desk,dt){
   const right=h.side>0,k=1-Math.exp(-dt*20),sign=-h.side;
   const flat=desk.flat[right?1:0],point=right?desk.point:0,wrap=right?desk.wrap:0,fit=desk.fit;
   const mix=(relaxed,pointing,closed)=>{
    const a=relaxed+(pointing-relaxed)*point;return a+(closed-a)*wrap
   };
   for(let j=0;j<4;j++){
    const base=h.bases[j],tip=h.tips[j],open=.36*(1-flat),index=j===0;
    base.rotation.z+=(sign*mix(.06+open,index?.05:1.3+.05*j,wrap?fit.bases[j]:0)-base.rotation.z)*k;
    tip.rotation.z+=(sign*mix(.1+open,index?.12:1.42,wrap?fit.tips[j]:0)-tip.rotation.z)*k;
    base.rotation.x+=((1.5-j)*(.02+.05*flat)*(1-Math.max(point,wrap))-base.rotation.x)*k
   }
   const t=h.thumb.rotation,f=fit?fit.thumb:level;
   // The thumb opens before the hand arrives, then the fingers close.
   const early=right&&fit?desk.open:0,swing=(relaxed,pointing,closed)=>{const a=relaxed+(pointing-relaxed)*point;return a+(closed-a)*early};
   t.x+=(swing(.5*flat,0,f[0])-t.x)*k;
   t.y+=(sign*swing(0,.42,f[1])-t.y)*k;
   t.z+=(sign*swing(.39-.57*flat,.8,f[2])-t.z)*k
  }
  function body(time,walk,job,τ,extra,L,R){
   if(walk>0||job===''){
    const a=stride(extra.phase??time*9,walk);
    L[0].rotation.x=-a*.55;R[0].rotation.x=a*.55;L[1].rotation.x=.22+.25*Math.max(0,a);R[1].rotation.x=.22+.25*Math.max(0,-a);inward(0,.06);inward(1,.06);
    if(walk===0){L[1].rotation.x=R[1].rotation.x=.12;head.rotation.y=.35*Math.sin(time*.37)*Math.max(0,Math.sin(time*.13));pelvis.position.x=.012*Math.sin(time*.45);pelvis.rotation.z=.025*Math.sin(time*.45);torso.rotation.z=-.03*Math.sin(time*.45)}
    if(rig&&walk>0){
     // Continuous shoulder and elbow blend through walk, jog and sprint.
     const run=T.MathUtils.clamp(extra.pace??Number(!!extra.run),0,1);
     const phase=extra.phase??time*9,drive=walk*Math.cos(phase-.15);
     const swing=.42+run*.44,flex=.24+run*.95;
     torso.rotation.x=-walk*(.052+.17*run);head.rotation.x=walk*(.033+.116*run);
     // Load the supporting foot first. The head counter-rolls as weight changes sides.
     const load=walk*Math.sin(phase+.18*run);
     pelvis.position.x-=load*(.013-.006*run);
     pelvis.rotation.z=-load*.043;
     torso.rotation.z=load*(.06+.026*run);
     head.rotation.z=-load*.018;
     head.rotation.y=-drive*(.07+.095*run);
     head.rotation.x+=walk*.018*Math.sin(2*phase-.38);
     // The hip follows the leading boot. The opposite shoulder and arm swing against it.
     pelvis.rotation.y=-(.075+.03*run)*drive;torso.rotation.y=drive*(.15+.13*run);
     for(let i=0;i<2;i++){
      const arm=arms[i],push=(i?1:-1)*drive;
      arm[0].rotation.x=swing*push-.35*run;
      arm[1].rotation.x=flex+push*.18+.06*Math.sin(phase*2-.7);
      const follow=(i?1:-1)*walk*Math.cos(phase-.52);
      hands[i].rotation.z=.09*follow;hands[i].rotation.x=.055*Math.cos(phase*2-.38)+.09*follow;
      arm[0].rotation.y=.075*follow;
      inward(i,.054+.066*run)
     }
    }else if(extra.run&&walk>0){
     const r=Math.sin(extra.phase??0);stride(extra.phase??0,Math.min(1.35,walk*1.35));torso.rotation.x=-.22;head.rotation.x=.12;
     L[0].rotation.x=-r*.95;R[0].rotation.x=r*.95;L[1].rotation.x=R[1].rotation.x=1.25;inward(0,.12);inward(1,.12)
    }
    if(extra.landing){pelvis.position.y-=.08*extra.landing;for(const [h,k] of legs){h.rotation.x+=.45*extra.landing;k.rotation.x-=.8*extra.landing}torso.rotation.x-=.15*extra.landing}
    if(extra.carry==='bottle'){show('bottle');R[0].rotation.x=.45;R[1].rotation.x=.75;inward(1,.1)}
    else if(extra.carry==='ffb'){show('ffb');L[0].rotation.x=R[0].rotation.x=.7;L[1].rotation.x=R[1].rotation.x=1.15;inward(0,.3);inward(1,.3)}
    else if(extra.carry){show(extra.carry);R[0].rotation.x=.55;R[1].rotation.x=.85;inward(1,.12)}
    if(extra.tool&&tools[extra.tool]){show(extra.tool);const t=tools[extra.tool];t.g.rotation.set(1.15,0,-.25);t.g.position.set(.12,.33,.02);R[0].rotation.x=-.2;R[0].rotation.z=-1.9;R[1].rotation.x=1.4;if(t.load)t.load.visible=extra.tool==='rake'&&extra.loaded}
    if(extra.push){torso.rotation.x=-.2;L[0].rotation.x=R[0].rotation.x=.55;L[1].rotation.x=R[1].rotation.x=.12;inward(0,.08);inward(1,.08);head.rotation.x=.12}
    return;
   }
   switch(job){
    case 'air':{const up=Math.max(-1,Math.min(1,(extra.vy||0)/3.6));for(const [i,[h,k]] of legs.entries()){
      // Tuck on the way up, then reach for the ground before touchdown.
      const tuck=rig?.5+.5*up:1-.35*up;h.rotation.x=(i?.12:.7)*tuck+(rig?.25:0);k.rotation.x=-(i?.5:1.2)*tuck-(rig?.5:0)}
     L[0].rotation.x=R[0].rotation.x=.4+.6*up;L[0].rotation.z=.6;R[0].rotation.z=-.6;L[1].rotation.x=R[1].rotation.x=.6;torso.rotation.x=-.12;head.rotation.x=.1;if(extra.carry)show(extra.carry);break}
    case 'talk':{if(extra.carry==='bottle')show('bottle');const emphasis=.32+.68*(actor.voiceLevel??.62),g1=emphasis*Math.max(0,Math.sin(τ*1.7)),g2=emphasis*Math.sin(τ*2.3);hands[1].rotation.y=.4+.36*g2;hands[1].rotation.z=.19+.23*g1;torso.rotation.y=-.09*g1;torso.rotation.x=-.038*emphasis;R[0].rotation.x=.3+.35*g1;R[1].rotation.x=.95+.25*g2;inward(1,.28);L[0].rotation.x=.12+.15*Math.max(0,Math.sin(τ*1.1+2));L[1].rotation.x=.4;
     if(extra.carry==='bottle'){R[0].rotation.x=.43;R[1].rotation.x=.78;inward(1,.1)}
     head.rotation.x=.05*Math.sin(τ*3.1);head.rotation.y=.12*Math.sin(τ*.7);pelvis.rotation.z=.02*Math.sin(τ*.5);break}
    case 'spray':{show('extinguisher');const sw=Math.sin(τ*2.2);R[0].rotation.x=1.15;R[1].rotation.x=.25;R[0].rotation.z=-.1+.25*sw;L[0].rotation.x=.8;L[1].rotation.x=1.1;inward(0,.35);torso.rotation.y=.25*sw;legs[0][0].rotation.x=.3;legs[1][0].rotation.x=-.2;torso.rotation.x=-.1;break}
    case 'rake':{const c=(τ%2.6)/2.6,s=c<.45?ease(c/.45):1-ease((c-.45)/.55);const t=tools.rake;if(!t)break;show('rake');
     torso.rotation.x=-(.22+.24*s);head.rotation.x=.18;legs[0][0].rotation.x=.32;legs[0][1].rotation.x=-.25;legs[1][0].rotation.x=-.18;
     L[0].rotation.x=.95+.45*s;R[0].rotation.x=.75+.45*s;L[1].rotation.x=.55-.35*s;R[1].rotation.x=.75-.35*s;inward(0,.28);inward(1,.18);
     t.g.rotation.set(0,0,0);t.g.position.set(.02,.2,-.12-.18*s);t.shaft.rotation.x=rig?.19+.09*s-.09*Math.sin(c*Math.PI*2):-(.62-.12*s)-.1*Math.sin(c*Math.PI*2);
     if(rig){
      t.g.position.set(.031,.277-.028*s,-.018-.065*s);
      t.shaft.rotation.x=.16+.17*s-.107*Math.sin(c*Math.PI*2);
      t.shaft.rotation.y=.055+.038*Math.sin(c*Math.PI*2)
     }
     t.load.visible=c>.45;break}
    case 'dump':{const s=ease(Math.min(1,τ/.8)),shake=τ>.8&&τ<2.4?Math.sin(τ*26)*.07:0;const t=tools.rake;if(!t)break;show('rake');
     L[0].rotation.x=R[0].rotation.x=.9+.6*s;L[1].rotation.x=R[1].rotation.x=.4;inward(0,.25);inward(1,.2);torso.rotation.x=-.1;
     t.g.rotation.set(0,0,0);t.g.position.set(.02,.24,-.12);t.shaft.rotation.x=-.75+.55*s+shake;if(rig)t.shaft.rotation.y=0;t.load.visible=τ<1.4;break}
    case 'valve':{const turn=τ*2.2;show('');
     L[0].rotation.x=1.3+.12*Math.sin(turn);R[0].rotation.x=1.3-.12*Math.sin(turn);L[1].rotation.x=R[1].rotation.x=.45;
     L[0].rotation.z=.25+.1*Math.cos(turn);R[0].rotation.z=-.25+.1*Math.cos(turn);torso.rotation.x=-.08;torso.rotation.y=.05*Math.sin(turn);
     head.rotation.x=-.05;break}
    case 'clipboard':{show('clipboard');show('pen');const look=ease((Math.sin(τ*1.36)-.21)*1.55),stroke=(τ*1.26)%1;
     L[0].rotation.x=.75;L[1].rotation.x=1.25;inward(0,.42);
     const write=1-look,ink=write*Math.sin(τ*24);
     R[0].rotation.x=.66+.04*ink;R[1].rotation.x=1.03+.19*look+.055*ink;
     inward(1,.48+write*(.14-.23*ease(stroke)));
     hands[1].rotation.z=.22+.14*ink;hands[1].rotation.x=-.73+.055*ink;
     hands[0].rotation.x=-1.77;
     torso.rotation.x=-.073*write;torso.rotation.y=.054*write;
     head.rotation.x=-.39+.47*look;head.rotation.y=.08*Math.sin(τ)*look-.097*write;break}
    case 'tablet':{show('tablet');const look=ease((Math.sin(τ*.7+1)-.14)*2.3);
     L[0].rotation.x=.82;L[1].rotation.x=1.05;inward(0,.35);
     R[0].rotation.x=.72;R[1].rotation.x=1.05+.12*Math.max(0,Math.sin(τ*8));inward(1,.4);
     head.rotation.x=-.36+.54*look;if(tools.tablet)tools.tablet.s.material.emissiveIntensity=.6+.4*Math.max(0,Math.sin(τ*3));break}
    case 'dip':{const c=(τ%6)/6;const s=c<.3?ease(c/.3):c<.62?1:1-ease((c-.62)/.38);const t=tools.dipper;if(!t)break;show('dipper');
     torso.rotation.x=-(.12+.25*s);head.rotation.x=.1;legs[0][0].rotation.x=.25;legs[0][1].rotation.x=-.2;
     R[0].rotation.x=.75+.35*s;R[1].rotation.x=.3;L[0].rotation.x=.6+.3*s;L[1].rotation.x=.5;inward(0,.3);inward(1,.05);
     if(rig)t.g.position.set(.03,.25,-.055-.042*s);
     t.shaft.rotation.x=(rig?.105-.267*s:-.25-.75*s)+(c>.3&&c<.62?.04*Math.sin(τ*9):0);t.fill.visible=c>.45;break}
    case 'print':{
     const reach=extra.grip,follow=extra.aim;
     torso.rotation.x=-.025-.095*reach;torso.rotation.y=-.29*follow;
     pelvis.rotation.y=-.105*follow;torso.rotation.z=.04*reach;
     head.rotation.x=-.04-.38*extra.look+.37*extra.lift+.017*Math.sin(time*2.1);
     head.rotation.y=-.91*follow;
     R[0].rotation.x=.36;R[1].rotation.x=1.03;inward(1,.18);
     L[0].rotation.x=.38+.08*reach;L[1].rotation.x=1.18-.11*reach;inward(0,.25);
     hands[1].rotation.x=-.62;hands[0].rotation.z=.26;
     break
    }
    case 'slide':{
     const k=extra.grip,travel=extra.travel;
     torso.rotation.x=-.038-.09*k;torso.rotation.y=-.11*k+travel*.14;
     torso.rotation.z=-.045*travel;pelvis.rotation.y=.045*travel;
     head.rotation.x=-.055-.38*extra.look+.025*Math.sin(time*2.4);
     head.rotation.y=-.28*extra.look+.085*travel;
     R[0].rotation.x=.24;R[1].rotation.x=.98;inward(1,.18);
     L[0].rotation.x=.32+.04*travel;L[1].rotation.x=1.08-.1*travel;inward(0,.23);
     hands[1].rotation.x=-.8;hands[0].rotation.z=.29;
     break
    }
    case 'guide':
    case 'receive':{
     const k=extra.grip??0;
     torso.rotation.x=-.025-.095*k;torso.rotation.y=-.075*k;
     head.rotation.x=(extra.tilt??-.44)*k+.032*Math.sin(time*2.5);
     head.rotation.y=-.18*k+.04*Math.sin(time*1.5);
     R[0].rotation.x=.27;R[1].rotation.x=.81;inward(1,.18);
     L[0].rotation.x=.32+.14*k;L[1].rotation.x=.95+.2*k;inward(0,.32);
     hands[1].rotation.x=-.9;hands[0].rotation.z=.36;
     break
    }
    case 'assay':{
     const reach=ease(τ/.95)-ease((τ-3.75)/.95),tap=Math.pow(Math.max(0,Math.sin(τ*6)),4);
     torso.rotation.x=-.08-.18*reach;torso.rotation.y=.08*reach;
     head.rotation.x=-.25-.14*reach;head.rotation.y=.14*Math.sin(τ*1.3);
     R[0].rotation.x=.52+.57*reach;R[1].rotation.x=.62+.29*reach-.12*tap;
     L[0].rotation.x=.24+.42*reach;L[1].rotation.x=.59+.31*reach;
     inward(1,.19);inward(0,.12);hands[1].rotation.x=-.26-.12*tap;
     break
    }
    case 'test':{const c=(τ%9)/9;show('bottle');show('probe');torso.rotation.x=-.18;head.rotation.x=-.42;
     L[0].rotation.x=.65;L[1].rotation.x=.75;inward(0,.3);
     if(c<.45){const p=ease(c/.2)-ease((c-.3)/.15);R[0].rotation.x=.75+.35*p;R[1].rotation.x=.75;hands[1].rotation.z=-1.3*p;inward(1,.35)}
     else{R[0].rotation.x=.7;R[1].rotation.x=.95+.05*Math.sin(τ*6);inward(1,.45);head.rotation.y=.15*Math.sin(τ*.8)}
     if(props.probe)props.probe.visible=c>=.45;if(reactor&&props.bottle)props.bottle.visible=c<.45;break}
    case 'kneel':{show('wrench');pelvis.position.y=.31;
     legs[0][0].rotation.x=1.38;legs[0][1].rotation.x=-1.42;legs[1][0].rotation.x=-.05;legs[1][1].rotation.x=-1.52;
     torso.rotation.x=-.28;head.rotation.x=-.22;
     R[0].rotation.x=1.15+.08*Math.sin(τ*2);R[1].rotation.x=.55+.35*Math.max(0,Math.sin(τ*5));inward(1,.18);hands[1].rotation.z=.5*Math.sin(τ*5);
     L[0].rotation.x=.55;L[1].rotation.x=.95;inward(0,.1);break}
    case 'shovel':{const c=(τ%3.2)/3.2,t=tools.shovel;if(!t)break;show('shovel');
     const drive=c<.35?ease(c/.35):1,lift=c<.35?0:c<.65?ease((c-.35)/.3):1,toss=c<.65?0:c<.85?ease((c-.65)/.2):1-ease((c-.85)/.15);
     const dir=pond&&spec.kit==='handler'?-1:spec.toss||1;
     torso.rotation.x=-(.5*drive-.32*lift);torso.rotation.y=dir*.95*toss;pelvis.position.y=(rig?.414:.48)-.06*drive+.05*lift;
     legs[0][0].rotation.x=.45;legs[0][1].rotation.x=-.55*drive;legs[1][0].rotation.x=-.25;legs[1][1].rotation.x=-.3*drive;
     L[0].rotation.x=.7+.3*drive-.15*lift;R[0].rotation.x=.4+.5*lift;L[1].rotation.x=.4;R[1].rotation.x=.6;inward(0,.3);inward(1,.25);
     t.g.rotation.set(0,0,0);t.shaft.rotation.x=-.95*drive+.55*lift+.25*toss;t.shaft.rotation.z=dir*-.9*toss;
     t.load.visible=c>.33&&c<.8;break}
    case 'detector':{show('detector');const sweep=Math.sin(τ*1.3);
     R[0].rotation.x=1.05+.25*Math.sin(τ*.7);R[1].rotation.x=.35;R[0].rotation.z=-.15+.4*sweep;
     L[0].rotation.x=.2;L[1].rotation.x=.3;torso.rotation.y=-.2*sweep;head.rotation.y=-.35*sweep;head.rotation.x=-.05;
     legs[0][0].rotation.x=.15;if(tools.detector)tools.detector.led.material.emissiveIntensity=Math.sin(τ*9)>0?2:.2;break}
    case 'harvest':{const t=tools.pole;if(!t)break;show('pole');const saw=Math.sin(τ*5),done=τ>5.2;
     torso.rotation.x=.1;head.rotation.x=.5;legs[0][0].rotation.x=.25;legs[1][0].rotation.x=-.2;
     L[0].rotation.x=2.35-(done?.6:0);R[0].rotation.x=2.1-(done?.6:0);L[1].rotation.x=R[1].rotation.x=.45+.12*saw;inward(0,.35);inward(1,.3);
     t.g.rotation.set(0,0,0);t.g.position.set(.03,.3,-.06);t.shaft.rotation.x=(done?.75:1.12)+.05*saw;break}
    case 'gather':{const reach=ease(Math.min(1,τ/.8))-ease((τ-2.2)/.8);torso.rotation.x=-1.05*reach;pelvis.position.y=(rig?.416:.48)-.12*reach;
     for(const [h,k] of legs){h.rotation.x=.7*reach;k.rotation.x=-.8*reach}L[0].rotation.x=R[0].rotation.x=1.2*reach+.2;L[1].rotation.x=R[1].rotation.x=.25;inward(0,.25);inward(1,.25);head.rotation.x=-.2;
     if(τ>1.4)show('ffb');break}
    case 'load':{const s=ease(τ/1)-ease((τ-1.6)/.8);show(τ<1.3?'ffb':'');L[0].rotation.x=R[0].rotation.x=.8+1.1*s;L[1].rotation.x=R[1].rotation.x=.6-.4*s;inward(0,.25);inward(1,.25);torso.rotation.x=-.2+.2*s;break}
    case 'signal':{
     const wave=ease(τ/.68)*(1-ease((τ-3.22)/.78));
     R[0].rotation.z=-wave*(1.96+.23*Math.sin(τ*4));
     R[1].rotation.x=.52*wave;hands[1].rotation.z=wave*.35*Math.sin(τ*6);
     torso.rotation.y=.28*wave;head.rotation.y=.4*Math.sin(τ*1.15);L[1].rotation.x=.35;break}
    // Looking first: each role has its own way of checking before touching anything.
    case 'watch':{
     const s=ease(Math.min(1,τ/.5)),scan=Math.sin(τ*2.1),kind=extra.kind||spec.kit;
     if(kind==='tech'){
      torso.rotation.x=-.3*s;torso.rotation.y=.12*s;head.rotation.x=-.12*s;head.rotation.z=.1*s;
      R[0].rotation.x=.95*s;R[1].rotation.x=.5+.1*scan;inward(1,.2*s);L[0].rotation.x=-.16*s;L[1].rotation.x=1.05*s;inward(0,-.28*s)
     }else if(kind==='sampler'){
      torso.rotation.x=-.42*s;head.rotation.x=-.14*s;head.rotation.y=.24*scan*s;
      L[0].rotation.x=.5*s;L[1].rotation.x=.2*s;inward(0,.1);R[0].rotation.x=.5*s;R[1].rotation.x=.24*s;inward(1,.1)
     }else if(kind==='analyst'){
      torso.rotation.x=-.2*s;head.rotation.x=-.3*s;head.rotation.y=.16*scan*s;
      for(const i of [0,1]){arms[i][0].rotation.x=-.32*s;arms[i][1].rotation.x=.75*s;inward(i,.24*s)}
     }else if(kind==='harvester'){
      torso.rotation.x=.1*s;head.rotation.x=.46*s;head.rotation.y=.3*scan*s;L[0].rotation.x=2.3*s;L[1].rotation.x=2.1*s;inward(0,.55*s)
     }else if(kind==='officer'){
      head.rotation.x=.24*s;head.rotation.y=.62*scan*s;torso.rotation.y=.14*scan*s;R[0].rotation.x=.45*s;R[1].rotation.x=1.35*s;inward(1,.2*s);show('detector')
     }else{
      // Operator and sludge handler: one hand on the hip, a slow look from side to side.
      torso.rotation.x=-.2*s;head.rotation.x=-.2*s;head.rotation.y=.4*scan*s;
      L[0].rotation.x=-.12*s;L[0].rotation.z=-.62*s;L[1].rotation.x=1.35*s;L[1].rotation.z=.5*s;R[0].rotation.x=.3*s;R[1].rotation.x=.3*s;inward(1,.08)
     }
     break}
    case 'hold':{
     const s=ease(Math.min(1,τ/.6))*(1-ease((τ-1.8)/.6));show('bottle');
     R[0].rotation.x=.5+.72*s;R[1].rotation.x=.8+.5*s;inward(1,.16);
     L[0].rotation.x=.4+.6*s;L[1].rotation.x=.6+.72*s;inward(0,.34);hands[0].rotation.z=.2*Math.sin(τ*6)*s;
     head.rotation.x=-.16*s;head.rotation.y=-.1*s;torso.rotation.x=-.04;break}
    case 'radio':{
     const s=ease(Math.min(1,τ/.5))*(1-ease((τ-3.7)/.5));show('radio');
     R[0].rotation.x=.62*s;R[1].rotation.x=2.05*s;inward(1,.34*s);head.rotation.y=-.22*s;head.rotation.x=-.12*s+.03*Math.sin(τ*4)*s;
     L[0].rotation.x=-.1*s;L[0].rotation.z=-.55*s;L[1].rotation.x=1.25*s;L[1].rotation.z=.45*s;break}
    // Leave a note in a colleague's pocket, then take the one that is waiting.
    case 'post':{
     const give=ease((τ-.35)/.6)*(1-ease((τ-1.55)/.5)),take=ease((τ-2.75)/.55)*(1-ease((τ-3.6)/.55)),k=Math.max(give,take);
     torso.rotation.x=-.05-.1*k;torso.rotation.y=.1*k;head.rotation.x=-.16-.06*k;head.rotation.y=.12*Math.sin(τ*.9);
     R[0].rotation.x=.45+.6*k;R[1].rotation.x=.85-.3*k;inward(1,.16);L[0].rotation.x=.2;L[1].rotation.x=.5;
     if(props.slip)props.slip.visible=τ<1.3||extra.took&&τ>3.3;break}
    case 'look':{L[0].rotation.x=2.3;L[1].rotation.x=2.1;inward(0,.55);head.rotation.y=.6*Math.sin(τ*.8);head.rotation.x=.08;R[1].rotation.x=.2;break}
    case 'fish':{const t=tools.rod;if(!t)break;show('rod');const c=(τ%12)/12,cast=c>.72&&c<.86?Math.sin((c-.72)/.14*Math.PI):0;
     pelvis.position.y=.29;legs.forEach(([h,k])=>{h.rotation.x=1.45;k.rotation.x=-1.5});torso.rotation.x=-.12+.15*cast;head.rotation.x=-.1;
     L[0].rotation.x=R[0].rotation.x=.95+.6*cast;L[1].rotation.x=R[1].rotation.x=.55;inward(0,.3);inward(1,.2);
     t.g.rotation.set(0,0,0);t.g.position.set(.06,.2,-.1);t.shaft.rotation.x=.5+.05*Math.sin(τ*1.3)+1.1*cast;break}
    case 'tip':{const s=ease(τ/1.2)-ease((τ-2.4)/1);torso.rotation.x=-.12-.1*s;
     L[0].rotation.x=R[0].rotation.x=.55+.65*s;L[1].rotation.x=R[1].rotation.x=.15;inward(0,.08);inward(1,.08);
     legs[0][0].rotation.x=.3;legs[1][0].rotation.x=-.2;break}
   }
  }
  // Blend from the previous pose so job changes and stops ease in, then add breath and blinks.
  const blendJoints=[pelvis,torso,head,...legs.flat(),...arms.flat(),...hands],memory=blendJoints.map(j=>[j.rotation.x,j.rotation.y,j.rotation.z]);let memY=rig?.416:.48,memX=0,lastTime=null;
  function settle(time,walk,pace=0,attend=false){
   const dt=lastTime===null?1:time-lastTime;lastTime=time;const k=dt<0||dt>.5?1:1-Math.exp(-dt*(walk>0?16+44*pace:9));
   blendJoints.forEach((j,i)=>{const m=memory[i];m[0]+=(j.rotation.x-m[0])*k;m[1]+=(j.rotation.y-m[1])*k;m[2]+=(j.rotation.z-m[2])*k;j.rotation.set(m[0],m[1],m[2])});
   memY+=(pelvis.position.y-memY)*k;memX+=(pelvis.position.x-memX)*k;pelvis.position.y=memY;pelvis.position.x=memX;
   const b=.83*Math.sin(time*(1.48+.08*index)+index)+.17*Math.sin(time*3.12+index);if(chest)chest.scale.set(1+.012*b,1+.006*b,1+.018*b);
   if(rig){
    torso.position.y+=.0032*b;
    if(!walk){torso.rotation.x+=.012*b;head.rotation.x+=.016*Math.sin(time*1.7+index);torso.rotation.z+=.008*Math.sin(time*1.35+index)}
   }
   if(rig){
    const f=expression.update(dt,{talking,level:actor.voiceLevel,tone:actor.voiceTone,attend,walk:walk>0,gazeX:actor.gazeX,gazeY:actor.gazeY}),speech=f.open;
    portrait.apply(f);
    // Gaze leads a nod. Subtle head stabilisation damps shoulder roll on a run.
    head.rotation.z-=.38*torso.rotation.z;
    // Keep a carried sample upright while the forearm moves.
    if(props.bottle?.visible){
     const arm=arms[1];
     props.bottle.rotation.x=-(torso.rotation.x+arm[0].rotation.x+arm[1].rotation.x+hands[1].rotation.x);
     props.bottle.rotation.z=-arm[0].rotation.z
    }
    if(talking){head.rotation.x+=.05*(f.raise-.3)+.022*Math.sin(time*6.5)*speech;head.rotation.y+=.035*Math.sin(time*3.1)}
    head.rotation.y-=.22*f.x;head.rotation.z+=attend&&!talking?.035*Math.sin(time*.55+index):0;return
   }
   const cycle=3.18+index*.135,phase=time+index*1.3,blink=phase%cycle;
   // A short lid closure followed by a slower reopening, with an occasional second blink.
   const lid=blink>.24&&Math.floor(phase/cycle)%4===1?blink-.29:blink;
   eyes.scale.y=lid<0||lid>.2?1:1-.96*Math.sin(Math.PI*.5*(lid<.064?lid/.064:(.2-lid)/.136));
   const speech=Math.abs(Math.sin(time*17)*Math.sin(time*5.3+index));
   mouth.scale.y+=((talking?1+3*speech:1)-mouth.scale.y)*k
  }
  const actor={g,pose,touch:rig?touchArms({arms,hands,grips}):null,arms,hands,torso,head,setTag,tag,tools,props,spec,heading:0,lookYaw:0,talkingNow:false,expression,talk(on){talking=on;this.talkingNow=on},react(kind){expression?.react(kind)}};
  return actor;
 }

 // Build the crew and their personal kit.
 yield 611;
 const hire=(spec,i)=>{
  spec.person=KIT_PEOPLE[spec.kit]||PEOPLE[i];
  const actor=worker(spec,i),{props,tools,hands,torso}=actor;
  const kit=spec.kit;
  if(kit==='operator'){tools.rake=rakeTool(torso);props.rake=tools.rake.g;props.clipboard=clipboardProp(hands[0]);props.pen=penProp(hands[1]);props.walkie=box(torso,dark,.09,.32,-.09,.03,.07,.02)}
  if(kit==='sampler'){tools.dipper=dipperTool(torso);props.dipper=tools.dipper.g;props.bottle=bottleProp(hands[1]);props.clipboard=clipboardProp(hands[0]);props.pen=penProp(hands[1]);props.probe=probeProp(hands[1])}
  if(kit==='tech'){tools.tablet=tabletProp(hands[0]);props.tablet=tools.tablet.g;props.wrench=wrenchProp(hands[1])}
  if(kit==='handler'){tools.shovel=shovelTool(torso);props.shovel=tools.shovel.g}
  if(kit==='officer'){tools.detector=detectorProp(hands[1]);props.detector=tools.detector.g;props.clipboard=clipboardProp(hands[0]);props.pen=penProp(hands[1])}
  if(kit==='guard'){props.clipboard=clipboardProp(hands[0]);props.pen=penProp(hands[1]);props.walkie=box(torso,dark,.09,.32,-.09,.03,.07,.02)}
  if(kit==='harvester'){tools.pole=poleTool(torso);props.pole=tools.pole.g;props.ffb=ffbProp(torso);if(reactor)mergeJoint(props.ffb)}
  if(kit==='angler'){tools.rod=rodTool(torso);props.rod=tools.rod.g}
  const compiled=(extra=[],at=0)=>{
   if(!rig)return compile(spec);
   const rows=workOrder(spec.plan,kit,extra,at),made=compile({...spec,plan:rows.map(r=>r.task)});
   made.steps.forEach((step,j)=>{step.key=rows[j].key});return made
  };
  if(pond&&kit==='tech')props.radio=radioProp(hands[1]);
  if(rig&&layout.board?.people.includes(spec.person))props.slip=slipProp(hands[1]);
  const plan=compiled();
  if(reactor){
   // Each inspection starts and ends on the worker's ordinary route. Changing
   // pathway mid-inspection never moves a worker to a different position.
   const extra=inspectionRound(spec);
   if(extra){
    const expanded=compiled(extra.tasks,extra.at);
    for(const step of expanded.steps)if(step.key===null)step.round=true;
    plan.rounds=[{steps:plan.steps,total:plan.total},expanded]
   }
  }
  actor.heading=plan.steps[0].h1??0;
  return {name:spec.name,person:spec.person,actor,spec,...plan,offset:i*3.7,phase0:i*3.7,hold:null,visit:visits(),aside:0,shift:[0,0],state:{job:'',label:'',τ:0}};
 };
 const roles=[];for(const [i,spec] of layout.roles.entries()){roles.push(hire(spec,i));yield 643}
 yield 644;
 if(rig)sharedSpots(roles.map(r=>(r.rounds||[r]).flatMap(p=>p.steps)));
 yield 645;
 const turns=turnTaking(),shiftNotes=shiftBoard(layout.board?.people||[]);
 yield 646;
 const player=roles[0].actor;

 yield 648;
 /* ---------- shared world props: skip, valve wheel, stile, barrow, compost heap ---------- */
 yield 649;
 const skip=new T.Group();skip.position.set(layout.skip[0],Y0-.02,layout.skip[1]);scene.add(skip);
 yield 650;
 box(skip,mat(0x2f6b5a,.6,.3),0,.2,0,.62,.4,.44);box(skip,dark,0,.41,0,.66,.03,.48);
 yield 651;
 const skipFill=box(skip,screenings,0,.38,0,.56,.06,.38);for(let k=0;k<7;k++)oval(skip,screenings,-.22+k*.075,.43,(k%3-1)*.1,.05,.035,.04);
 yield 652;
 const valve=new T.Group();valve.position.set(...layout.valve);scene.add(valve);
 yield 653;
 rod(valve,steel,0,-.17,0,.035,.34);box(valve,dark,0,-.36,0,.12,.1,.12);
 yield 654;
 const wheel=new T.Group();wheel.position.y=.02;valve.add(wheel);
 yield 655;
 const rim=new T.Mesh(new T.TorusGeometry(.13,.014,8,28),mat(0xb8382c,.5,.2));rim.castShadow=true;wheel.add(rim);
 yield 656;
 for(let k=0;k<3;k++){const sp=box(wheel,mat(0xb8382c,.5,.2),0,0,0,.25,.016,.016);sp.rotation.z=k*Math.PI/3}
 yield 657;
 rod(wheel,steel,0,0,0,.02,.05).rotation.x=Math.PI/2;
 yield 658;
 if(layout.stile){const [sx,sz]=layout.stile,stile=new T.Group();stile.position.set(sx,.09,sz);scene.add(stile);
  box(stile,mat(0x9aa7a0,.4,.6),0,.19,0,.42,.035,.46);for(const dz of [-.37,.37])box(stile,mat(0x9aa7a0,.4,.6),0,.09,dz,.42,.03,.2);
  for(const dx of [-.2,.2]){for(const dz of [-.18,.18])box(stile,steel,dx,.095,dz,.03,.2,.03);box(stile,brass,dx,.48,0,.025,.025,.5);for(const dz of [-.22,.22])box(stile,brass,dx,.34,dz,.025,.3,.025)}}
 yield 661;
 const heap=new T.Group();heap.position.set(layout.heap[0],Y0-.02,layout.heap[1]);scene.add(heap);
 yield 662;
 for(let k=0;k<9;k++){const a=k*2.3,r=k?.18+.06*(k%3):0;oval(heap,cake,Math.cos(a)*r,.06+(k?0:.08),Math.sin(a)*r,.24-r*.4,.13+(k?0:.05),.22-r*.3)}
 yield 663;
 for(let k=0;k<3;k++)oval(heap,leaf,-.2+k*.18,.05,.28,.06,.03,.05);
 yield 664;
 const barrow=new T.Group();scene.add(barrow);
 yield 665;
 const axle=pivot(barrow,0,.14,-.33),tray=pivot(axle,0,-.14,.33),barrowPaint=mat(0x4f8db0,.5,.4);
 yield 666;
 box(tray,barrowPaint,0,.34,0,.42,.04,.52);for(const s of [-1,1]){const side=box(tray,barrowPaint,s*.22,.42,0,.03,.17,.52);side.rotation.z=s*.25}
 yield 667;
 box(tray,barrowPaint,0,.42,-.27,.44,.17,.03);box(tray,barrowPaint,0,.42,.27,.44,.17,.03);
 yield 668;
 for(const s of [-1,1]){rod(tray,steel,s*.17,.34,.45,.014,.6).rotation.x=Math.PI/2;rod(tray,steel,s*.15,.2,.22,.012,.3)}
 yield 669;
 const tyre=new T.Mesh(new T.TorusGeometry(.11,.035,8,18),rubber);tyre.rotation.y=Math.PI/2;tyre.position.set(0,.14,-.33);tyre.castShadow=true;tray.add(tyre);
 yield 670;
 const barrowLoad=oval(tray,cake,0,.4,0,.17,.08,.22);
 yield 671;
 tray.traverse(o=>{if(o.isMesh)o.castShadow=false});const barrowBlob=blobShadow(.42,.32);barrowBlob.position.set(0,.006,0);barrow.add(barrowBlob);
 yield 672;
 for(const group of [tray,heap,skip,wheel,valve])mergeStatic(group,new Set([tyre,barrowLoad,skipFill]));
 yield 675;
 const parked=layout.parked?new T.Vector3(layout.parked[0],Y0+.006,layout.parked[1]):reactor?new T.Vector3(4.75,.09,-1.4):new T.Vector3(-1.98,.006,-6.75);let lastBarrow=false;
 yield 676;
 let barrowPos=new T.Vector3(layout.barrow[0],Y0-.02,layout.barrow[1]),barrowHeading=0;

 yield 678;
 /* ---------- shift board: one pocket per colleague for handover notes ---------- */
 yield 679;
 let board=null;
 yield 680;
 if(layout.board&&rig){
  const [px,pz]=layout.board.at,face=pond||reactor?-1:1,g=new T.Group();g.position.set(px,Y0-.02,pz);scene.add(g);
  const frameMat=mat(0x2b5a4c,.55,.25),backMat=mat(0xe7e2cf,.85);
  for(const s of [-1,1]){box(g,steel,s*.33,.47,.03,.03,.94,.03);box(g,dark,s*.33,.015,0,.05,.03,.3)}
  box(g,frameMat,0,.72,.03,.72,.46,.022);box(g,backMat,0,.7,.016,.67,.37,.008);
  const art=document.createElement('canvas');art.width=512;art.height=96;const artTex=new T.CanvasTexture(art);artTex.colorSpace=T.SRGBColorSpace;artTex.anisotropy=4;
  const c2=art.getContext('2d',{willReadFrequently:true}),drawTitle=()=>{c2.fillStyle='#173b31';c2.fillRect(0,0,512,96);c2.fillStyle='#e8f6c4';c2.font='bold 44px Arial';c2.textAlign='center';put(c2,'SHIFT BOARD',256,63,480)};drawTitle();repaint(artTex,drawTitle);
  const artMat=new T.MeshStandardMaterial({map:artTex,roughness:.7});
  {const title=part(g,new T.PlaneGeometry(.68,.075),artMat,0,.9,.017,1,1,1);title.rotation.y=Math.PI}
  // The side the visitor sees: the name of the board, large, and what it is for.
  const rear=document.createElement('canvas');rear.width=512;rear.height=304;const rearTex=new T.CanvasTexture(rear);rearTex.colorSpace=T.SRGBColorSpace;rearTex.anisotropy=8;
  const c3=rear.getContext('2d',{willReadFrequently:true}),drawRear=()=>{for(const [k,q] of [['#173b31',0],['#e8f6c4',8],['#173b31',16]]){c3.fillStyle=k;c3.fillRect(q,q,512-2*q,304-2*q)}c3.fillStyle='#e8f6c4';c3.textAlign='center';c3.font='bold 104px Arial';word('SHIFT BOARD').split(' ').slice(0,2).forEach((t,i)=>c3.fillText(t,256,122+i*104,452));c3.font='bold 34px Arial';put(c3,'Notes for the next shift',256,274,440)};drawRear();repaint(rearTex,drawRear);
  part(g,new T.PlaneGeometry(.68,.404),new T.MeshStandardMaterial({map:rearTex,roughness:.7}),0,.72,.043,1,1,1);
  const cards=layout.board.people.map((name,i)=>{
   const x=(1-i)*.21,vest=KIT_VEST[Object.keys(KIT_PEOPLE).find(k=>KIT_PEOPLE[k]===name)];
   box(g,mat(vest,.6),x,.6,-.012,.17,.12,.012);
   const card=new T.Group();card.position.set(x,.69,.002);g.add(card);box(card,paper,0,0,0,.12,.16,.006);box(card,mat(vest,.7),0,.055,-.004,.12,.022,.004);for(let k=0;k<3;k++)box(card,dark,-.012+k*.004,.022-k*.026,-.004,.075-k*.012,.006,.003);card.visible=false;return card
  });
  mergeStatic(g,new Set(cards));for(const card of cards)mergeStatic(card);
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.userData.info='shift board'}});
  board={g,cards,pocket:i=>pocketAt.set(px+(1-i)*.21,Y0-.02+.735,pz-.03)}
 }
 // The right hand follows the real pocket. The note changes place while the hand is there.
 yield 699;
 function handOver(r,step,τ){
  const people=layout.board.people,mine=people.indexOf(r.person),theirs=people.indexOf(step.give.to);
  if(τ>1.3&&r.visit.once('post'))shiftNotes.post(r.person,step.give.to,step.give.note);
  if(τ>3.25&&r.visit.once('take'))r.note=shiftNotes.take(r.person);
  const give=τ<2.3,grip=give?ease((τ-.35)/.6)*(1-ease((τ-1.5)/.6)):ease((τ-2.75)/.5)*(1-ease((τ-3.5)/.6));
  return {press:board.pocket(give?theirs:mine),grip,took:!!r.note}
 }

 yield 707;
 /* ---------- instanced backdrop: fence, shed, pipe rack, palms, bench, dial ---------- */
 yield 708;
 const batches=new Map();
 yield 709;
 function repeat(geo,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const key=geo.uuid+m.uuid;if(!batches.has(key))batches.set(key,{geo,m,list:[]});
  const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix();batches.get(key).list.push(o.matrix);
 }
 yield 713;
 const po=new T.Object3D(),backdropTrees=[];
 yield 714;
 if(layout.backdrop!==false){
 for(let i=-10;i<=10;i++){repeat(cube,steel,i,-.03+.66,-4.6,.048,1.4,.048);if(i<10)for(const y of [.35,.9])repeat(cube,steel,i+.5,y,-4.6,1,.03,.035)}
 yield 716;
 for(let i=0;i<6;i++){repeat(cube,brass,-5.7+i*2.2,.112,2.91,.9,.011,.055)}
 yield 717;
 box(scene,base,-6,.8,-7,4.6,1.9,2.35);for(let i=0;i<45;i++)repeat(cube,roof,-8.24+i*.102,.9,-5.81,.039,1.94,.04);
 yield 718;
 for(const side of [-1,1])repeat(cube,steel,-6,2.03,-7+side*.64,4.94,.095,1.4,-side*.19);
 yield 719;
 for(let i=0;i<4;i++){repeat(cube,dark,-7.55+i*.88,1.25,-5.77,.54,.46,.08);for(let k=0;k<5;k++)repeat(cube,steel,-7.55+i*.88,1.08+k*.076,-5.72,.51,.019,.035)}
 yield 720;
 for(const z of [-5.9,-6.48]){repeat(cube,steel,1.52,.53,z,.09,1.1,.09);repeat(cube,steel,4.18,.53,z,.09,1.1,.09);repeat(cube,brass,2.85,.71,z,2.83,.055,.065)}
 yield 721;
 for(let k=0;k<5;k++)repeat(tube,steel,2.85,.84,-5.88-k*.145,.07,3.4,.07,0,0,Math.PI/2);
 // Background oil palms (instanced, sway in the wind).
 yield 723;
 const backPalms=nature?new T.InstancedMesh(nature.palm(1,{height:2.9}),nature.palmMaterial(1,{tone:pond?1:.78}),22):new T.InstancedMesh(oilPalm({fronds:16,leaflets:9,height:2.9,seed:31,bunches:1,lod:1}),palmMaterial(.012),22);
 yield 724;
 for(let i=0;i<22;i++){const x=-18+(i%11)*3.5,z=-11-Math.floor(i/11)*5-Math.sin(i*3)*1.3,h=2.8+.48*Math.sin(i*5.2);po.position.set(x,layout.harvest?.y??0,z);po.rotation.set(0,i*1.7,0);po.scale.setScalar(h/2.9);po.updateMatrix();backPalms.setMatrixAt(i,po.matrix)}
 yield 725;
 backPalms.castShadow=true;backPalms.receiveShadow=true;backPalms.userData.info='palm';scene.add(backPalms);backdropTrees.push(backPalms);
 }
 yield 727;
 /* ---------- harvest block: palms with ripe bunches, collection pile ---------- */
 yield 728;
 let harvestPalms=null;const harvest=layout.harvest,harvestState=[];
 yield 729;
 if(harvest){const hp=nature?new T.InstancedMesh(nature.palm(0,{height:2.6,seed:5}),nature.palmMaterial(0,{tone:pond?1:.78}),harvest.palms.length):new T.InstancedMesh(oilPalm({estate:pond,fronds:pond?33:24,leaflets:pond?31:15,height:2.6,seed:61,bunches:pond?4:2,lod:pond?0:1}),palmMaterial(.02),harvest.palms.length);harvestPalms=hp;hp.userData.info=pond?'ponds:palm':'palm';
  harvest.palms.forEach(([x,z],k)=>{po.position.set(x,harvest.y,z);po.rotation.set(0,k*2.1,0);po.scale.setScalar(1);po.updateMatrix();hp.setMatrixAt(k,po.matrix)});hp.castShadow=hp.receiveShadow=true;scene.add(hp);
  const red=mat(0xc4461f,.7),dk=mat(0x2a1512,.7);
  const bunch=(p,size)=>{const m=new T.Mesh(nature.shape('ripe'),nature.palmMaterial(0)[2]);m.scale.setScalar(size);m.castShadow=m.receiveShadow=true;p.add(m)};
  harvest.palms.forEach(([x,z],k)=>{const g=new T.Group();if(nature)bunch(g,1.15);else for(let j=0;j<16;j++){const a=j*2.4,r=.07+.03*(j%3);oval(g,j%3?red:dk,Math.cos(a)*r,(j%5)*.03-.05,Math.sin(a)*r,.036,.036,.036)}if(rig&&!nature)mergeJoint(g);scene.add(g);harvestState.push({g,x,z,crown:harvest.y+2.25})});
  const pile=new T.Group();pile.position.set(harvest.pile[0],harvest.y,harvest.pile[1]);scene.add(pile);pile.userData.info='ffb pile';
  for(let j=0;j<10;j++){const b=new T.Group();if(nature){bunch(b,.8);b.rotation.set(j,j*2.1,0)}else for(let q=0;q<9;q++){const a=q*2.4;oval(b,q%3?red:dk,Math.cos(a)*.06,(q%3)*.03,Math.sin(a)*.06,.034,.034,.034)}b.position.set((j%4-1.5)*.17,.05+Math.floor(j/4)*.09,(Math.floor(j/2)%2-.5)*.16);if(rig&&!nature)mergeJoint(b);pile.add(b)}
  harvest.pileGroup=pile;box(pile,mat(0x3a4a3a,.8),0,.01,0,.9,.02,.6);
  // Where each bunch hangs (on the path side of the crown) and where it lands when cut.
  const hr=roles[harvest.worker];harvestState.forEach(h=>{const k=hr.steps.findIndex(s=>s.job==='harvest'&&s.face&&Math.hypot(s.face[0]-h.x,s.face[1]-h.z)<.01);h.hs=k;
   const sx=k>=0?hr.steps[k].at[0]:h.x+1,sz=k>=0?hr.steps[k].at[1]:h.z,d=Math.hypot(sx-h.x,sz-h.z)||1;h.cx=h.x+(sx-h.x)/d*.24;h.cz=h.z+(sz-h.z)/d*.24;h.gx=h.x+(sx-h.x)*.55;h.gz=h.z+(sz-h.z)*.55})}
 yield 739;
 const fishing=layout.fishing;let line=null,bobber=null,fish=null;
 yield 740;
 if(fishing){for(const [x,z] of fishing.spots){box(scene,wood,x,Y0,z+.05,.2,.18,.18);rod(scene,mat(0x3f6fa0,.5),x+.25,.07,z,.06,.14)}
  line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xe8e8e0,transparent:true,opacity:.7}));scene.add(line);
  bobber=new T.Group();oval(bobber,mat(0xd83a2a,.4),0,.015,0,.022,.022,.022);oval(bobber,mat(0xf4f1e6,.4),0,-.005,0,.02,.016,.02);scene.add(bobber);
  fish=new T.Group();oval(fish,mat(0xa9b8b8,.3,.6),0,0,0,.08,.03,.025);fish.visible=false;scene.add(fish)}
 // Sampling bench with capped vials, a pH meter with a live display and a wash bottle.
 yield 745;
 const [bx,bz]=layout.bench;
 yield 746;
 repeat(cube,steel,bx,.58,bz,.82,.055,.47);
 yield 747;
 for(const dx of [-.32,.32])for(const dz of [-.16,.16])repeat(cube,dark,bx+dx,.31,bz+dz,.045,.54,.045);
 yield 748;
 for(let k=0;k<4;k++){repeat(round,stripe,bx-.26+k*.10,.66,bz,.036,.08,.036);repeat(cube,navy,bx-.26+k*.1,.74,bz,.042,.025,.042)}
 yield 749;
 box(scene,mat(0x31363a,.5),bx+.2,.66,bz-.05,.16,.1,.12);
 yield 750;
 const meterCanvas=document.createElement('canvas');meterCanvas.width=128;meterCanvas.height=64;const meterTex=new T.CanvasTexture(meterCanvas);meterTex.colorSpace=T.SRGBColorSpace;
 yield 751;
 const meterFace=part(scene,new T.PlaneGeometry(.13,.065),new T.MeshStandardMaterial({map:meterTex,emissive:0xffffff,emissiveMap:meterTex,emissiveIntensity:.7}),bx+.2,.672,bz+.012,1,1,1);meterFace.castShadow=false;
 yield 752;
 let meterText='';function meter(text){if(text===meterText)return;meterText=text;const c=meterCanvas.getContext('2d',{willReadFrequently:true});c.fillStyle='#16302a';c.fillRect(0,0,128,64);c.fillStyle='#9ff5b8';c.font='bold 30px monospace';c.textAlign='center';c.fillText(text,64,44);meterTex.needsUpdate=true}
 yield 753;
 meter('--.-');
 yield 754;
 rod(scene,mat(0xe8eef0,.3),bx+.3,.67,bz+.12,.03,.12);
 yield 755;
 const c=document.createElement('canvas');c.width=256;c.height=256;const ctx=c.getContext('2d',{willReadFrequently:true});
 yield 756;
 const dialTex=new T.CanvasTexture(c);dialTex.colorSpace=T.SRGBColorSpace;
 yield 757;
 let dial=.62;repaint(dialTex,()=>drawDial(dial));
 yield 758;
 function drawDial(v){dial=v;ctx.fillStyle='#dedcc8';ctx.fillRect(0,0,256,256);ctx.strokeStyle='#33403d';ctx.lineWidth=4;
  for(let k=0;k<=20;k++){const a=2.5+k*.223;ctx.beginPath();ctx.moveTo(128+Math.cos(a)*78,128+Math.sin(a)*78);ctx.lineTo(128+Math.cos(a)*91,128+Math.sin(a)*91);ctx.stroke()}
  if(!reactor){const a=2.5+v*4.46;ctx.strokeStyle='#a7412e';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(128,128);ctx.lineTo(128+Math.cos(a)*70,128+Math.sin(a)*70);ctx.stroke()}
  ctx.fillStyle='#33403d';ctx.font='bold 24px sans-serif';ctx.textAlign='center';put(ctx,'FLOW m³/h',128,182,150);dialTex.needsUpdate=true}
 yield 762;
 drawDial(.62);
 yield 763;
 const [ix,iz]=layout.dial;
 yield 764;
 const dialArm=reactor?pivot(scene,ix,.92,iz+.051):null;
 yield 765;
 if(dialArm)box(dialArm,mat(0xb92a16),.038,0,0,.077,.008,.004);
 yield 766;
 repeat(cube,steel,ix,.48,iz,.055,.82,.055);repeat(cube,dark,ix,.92,iz,.31,.33,.085);
 yield 767;
 part(scene,new T.PlaneGeometry(.28,.28),new T.MeshStandardMaterial({map:dialTex}),ix,.92,iz+.047,1,1,1);
 yield 768;
 for(const {geo,m,list} of batches.values()){const o=new T.InstancedMesh(geo,m,list.length);list.forEach((matrix,i)=>o.setMatrixAt(i,matrix));o.castShadow=o.receiveShadow=true;scene.add(o)}

 yield 770;
 /* ---------- shift scheduler ---------- */
 yield 771;
 let controlled=null,tagsOn=true,lastDial=-1,playerPos=null,valveSpin=0,lastAnim=null,riverClean=()=>true;const events=[],memo={};const tipW=new T.Vector3();
 yield 772;
 function pointAt(step,d){let seg=step.segs[0];for(const s of step.segs)if(d>=s.from)seg=s;const f=seg.l?Math.min(1,(d-seg.from)/seg.l):1;const p=[seg.a[0]+(seg.b[0]-seg.a[0])*f,seg.a[1]+(seg.b[1]-seg.a[1])*f,seg.a[2]+(seg.b[2]-seg.a[2])*f];return rig?roundRoute(step,d,p):p}
 yield 773;
 function locate(r,t){
  const local=((t+r.offset)%r.total+r.total)%r.total;
  let step=r.steps[0];for(const s of r.steps)if(local>=s.start)step=s;
  return {step,τ:local-step.start};
 }
 // Keep walkers from passing through each other. Everybody moves to their own left.
 yield 779;
 const sideOf=(r,i)=>({x:r.actor.g.position.x,z:r.actor.g.position.z,heading:r.actor.heading,walking:!!r.moving,order:i});
 yield 780;
 function pass(r,i,step,left,dt){
  let want=0;
  if(rig&&left>.35){
   const at=r.actor.g.position,d=step.len-left,people=[];
   for(let j=0;j<roles.length;j++)if(j!==i){
    const o=roles[j].actor.g.position;if(Math.hypot(o.x-at.x,o.z-at.z)>1.9)continue;
    // Someone about to arrive counts as standing at their place already.
    const goal=roles[j].goal,end=goal||[o.x,o.z];let best=9,spot=0;
    for(let s=-.4;s<=1.9&&s<=left;s+=.1){if(d+s<0)continue;const q=pointAt(step,d+s),e=Math.hypot(q[0]-end[0],q[1]-end[1]);if(e<best){best=e;spot=d+s}}
    const q=pointAt(step,spot),b=pointAt(step,Math.max(0,spot-.12)),c=pointAt(step,Math.min(step.len,spot+.12)),h=faceTo(b,c);
    const fx=-Math.sin(h),fz=-Math.cos(h),dx=end[0]-q[0],dz=end[1]-q[1],hj=roles[j].actor.heading;
    // Past the end of my lane or behind its start, they are not in the way.
    const beyond=dx*fx+dz*fz;if(Math.abs(beyond)>.42)continue;
    people.push({along:spot-d+beyond,side:dx*fz-dz*fx,walking:!!roles[j].moving&&!goal,same:-Math.sin(hj)*fx-Math.cos(hj)*fz>.35,first:i<j})
   }
   want=passing(people,r.aside);
   // The way back to the lane ends before the worker arrives.
   want*=Math.min(1,(left-.35)/.5)
  }
  // The offset is kept in the scene's own directions, so it does not swing round at a corner.
  const slide=Math.max(0,Math.min(.2,dt)),px=-Math.cos(r.course),pz=Math.sin(r.course),shift=r.shift;
  const ex=px*want-shift[0],ez=pz*want-shift[1],e=Math.hypot(ex,ez);
  if(e>1e-5){const move=Math.min(e*(1-Math.exp(-slide*7)),slide*.46)/e;shift[0]+=ex*move;shift[1]+=ez*move}
  if(Math.hypot(...shift)<.0005)shift[0]=shift[1]=0;
  r.aside=shift[0]*px+shift[1]*pz;
  return shift
 }
 yield 807;
 const pocketAt=new T.Vector3();
 yield 808;
 function animate(t){
  const gdt=lastAnim===null?0:Math.max(0,Math.min(.2,t-lastAnim));lastAnim=t;
  for(const r of roles){
   let {step,τ}=locate(r,t);const a=r.actor;
   if(r.rounds&&step.key!=null&&!r.hold&&a!==controlled&&!a.route?.length){
    const next=r.rounds[Number(integrated)];
    if(next.steps!==r.steps){
     const target=next.steps.find(s=>s.key===step.key);
     r.steps=next.steps;r.total=next.total;r.offset=target.start+τ-t;step=target
    }
   }
   if(a===controlled){turns.release(roles.indexOf(r));r.aside=r.shift[0]=r.shift[1]=0;r.moving=false;r.goal=null;if(rig){r.offset-=gdt;r.state.job='player';r.state.label='On manual duty';a.tag.visible=false;continue}r.state.job=step.kind==='do'?step.job:'walk';r.state.label=step.label;r.state.τ=τ;r.state.step=step;a.tag.visible=false;continue}
   const dt=a.lastT===undefined?1:t-a.lastT;a.lastT=t;const k=dt<0||dt>.5?1:1-Math.exp(-dt*7);
   // Awareness of the player: wait if they block the path, stop to talk, glance at them.
   let blocked=false,near=Infinity;
   if(playerPos){near=Math.hypot(playerPos.x-a.g.position.x,playerPos.z-a.g.position.z);
    if(step.kind==='go'&&!a.route?.length){const d=walkDistance(step,τ),ahead=pointAt(step,Math.min(step.len,d+.45));blocked=Math.hypot(playerPos.x-ahead[0],playerPos.z-ahead[1])<.5||near<.42}}
   // One person at a time at a shared spot. The next one waits a step away.
   const who=roles.indexOf(r),next=r.steps[(r.steps.indexOf(step)+1)%r.steps.length];
   let queue=null;
   if(rig){
    const back=a.route?.length?Math.hypot(a.route[0].x-a.g.position.x,a.route[0].z-a.g.position.z):null,gone=walkDistance(step,τ);
    const free=back!==null?back>1.1||turns.ask(who,step,next,0,0):turns.ask(who,step,next,step.len-gone,gone);
    if(!free)queue=roles[turns.holder((step.kind==='do'?step:next).spot)]
   }
   let through=null;
   if(rig&&step.kind==='go'&&!queue&&!a.route?.length){
    const me=sideOf(r,who);me.heading=r.course??a.heading;
    through=roles.find((o,j)=>j!==who&&o.actor!==controlled&&givesWay(me,sideOf(o,j)))||null
   }
   if(r.hold||blocked||queue||through){
    r.moving=false;r.goal=null;
    r.offset-=gdt;({step,τ}=locate(r,t));
    if(blocked&&!r.blockedSaid){r.blockedSaid=true;events.push({type:'blocked',i:roles.indexOf(r)})}
    const want=(queue||through)&&!r.hold&&!blocked?a.heading:a.radioHeading??(playerPos&&(r.hold||near<1.6)?faceTo([a.g.position.x,a.g.position.z],[playerPos.x,playerPos.z]):a.heading);
    a.heading+=wrapAngle(want-a.heading)*(1-Math.exp(-Math.max(0,dt)*5));a.g.rotation.y=a.heading;
    r.state.job=step.kind==='do'?step.job:'walk';r.state.label=r.hold==='talk'?'Talking with you':blocked?'Waiting for you to pass':queue?'Waiting for '+queue.person:'Letting '+through.person+' pass';r.state.wait=!r.hold;r.state.τ=τ;r.state.step=step;
    a.tag.visible=tagsOn&&(!rig||!r.hold);a.setTag(r.state.label);
    a.pose(t+r.phase0,0,r.hold==='talk'&&a.talkingNow?'talk':'',t,{attend:!(queue||through)||!!r.hold});continue;
   }
   r.state.wait=false;
   if(!blocked)r.blockedSaid=false;
   if(rig&&a.route?.length){
    r.moving=true;r.offset-=gdt;returnToShift(a,gdt,terrain||returnGround);
    r.state.job='return';r.state.label='Returning to duty';a.tag.visible=tagsOn;a.setTag(r.state.label);
    a.pose(t+r.phase0,1,'',t,{phase:a.returnPhase,stride:RETURN_STRIDE});continue
   }
   r.state.job=step.kind==='do'?step.job:'walk';r.state.label=step.label;r.state.τ=τ;r.state.step=step;r.visit.at(step);
   if(reactor){
    const progress=τ/step.dur;
    if(step.job==='test')r.state.label=progress<.45?'Preparing sample and reading pH':progress<.7?'Measuring dissolved oxygen':'Recording the COD result';
    if(step.job==='shovel')r.state.label=progress<.31?'Breaking up the dry cake':'Loading the barrow · scoop '+Math.min(3,1+Math.floor(τ/3.2))+' / 3';
    if(step.job==='kneel')r.state.label=progress<.5?'Checking the engine filter':'Tightening the cover with a wrench';
    if(step.job==='harvest'&&τ>5.2)r.state.label='Watching the bunch land';
    if(step.job==='tip'&&integrated)r.state.label='Unloading cake for EFB co-composting';
    if(step.round&&!integrated)r.state.label='Finishing the inspection round'
   }
   a.tag.visible=tagsOn;a.setTag(r.state.label);
   if(step.kind==='go'){
    const d=walkDistance(step,τ),p=pointAt(step,d),ahead=pointAt(step,Math.min(step.len,d+.35)),speed=walkSpeed(step,τ);r.moving=speed>.25;r.goal=step.len-d<1.3&&next.kind==='do'?step.segs.at(-1).b:null;
    if(rig){
     r.lane=p;r.course=Math.hypot(ahead[0]-p[0],ahead[1]-p[1])>.02?faceTo(p,ahead):a.heading;
     const shift=pass(r,who,step,step.len-d,dt);
     p[0]+=shift[0];p[1]+=shift[1];ahead[0]+=shift[0];ahead[1]+=shift[1]
    }
    a.g.position.set(p[0],terrain?terrain(p[0],p[1]):Y0+p[2],p[1]);
    const want=Math.hypot(ahead[0]-p[0],ahead[1]-p[1])>.02?faceTo(p,ahead):faceTo(step.segs.at(-1).a,step.segs.at(-1).b);
    // A person turns through a half circle in steps, not in one spin.
    const swing=wrapAngle(want-a.heading)*k,most=rig&&dt>0&&dt<.5?dt*5.2:Infinity;
    a.heading+=T.MathUtils.clamp(swing,-most,most);a.g.rotation.y=a.heading;
    const grade=T.MathUtils.clamp(((terrain?terrain(ahead[0],ahead[1]):Y0+ahead[2])-a.g.position.y)/.35,-.39,.39);
    a.pose(t+r.phase0,rig?speed:.25+.75*speed,'',τ,{...step.opts,grade,...(rig?{phase:strideAngle(d,step.stride??=fitStride(step.len,CREW_STRIDE)),stride:step.stride,left:step.len-d}:{phase:d/STRIDE*Math.PI*2}),loaded:step.opts.loaded});
   }else{
    r.moving=false;r.aside=r.shift[0]=r.shift[1]=0;r.goal=null;
    a.g.position.set(step.at[0],terrain?terrain(step.at[0],step.at[1]):Y0+(step.at[2]||0),step.at[1]);
    const turn=wrapAngle(step.h1-a.heading);a.heading+=turn*(dt<0||dt>.5?1:1-Math.exp(-dt*4.5));a.g.rotation.y=a.heading;
    // Small shuffling steps while turning on the spot, then the job pose.
    if(Math.abs(turn)>.16){a.turnPhase=(a.turnPhase||0)+Math.abs(turn)*Math.max(0,dt)*9;a.pose(t+r.phase0,Math.min(.45,Math.abs(turn)),'',τ,{phase:a.turnPhase,turning:true})}
    else if(step.job==='post')a.pose(t+r.phase0,0,'post',τ,handOver(r,step,τ));
    else a.pose(t+r.phase0,0,step.job,τ);
   }
   // Glance at the player when they are close.
   const look=playerPos&&near<2.6?Math.max(-1.1,Math.min(1.1,wrapAngle(faceTo([a.g.position.x,a.g.position.z],[playerPos.x,playerPos.z])-a.heading))):0;
   a.lookYaw+=(look*(step.kind==='do'?.55:.8)-a.lookYaw)*(1-Math.exp(-Math.max(0,dt)*4));a.head.rotation.y+=a.lookYaw;
  }
  // Harvest: bunches fall when cut, are gathered and carried to the pile.
  if(harvest&&roles[harvest.worker].actor!==controlled&&roles[harvest.worker].state.job!=='return'){const r=roles[harvest.worker],si=r.steps.indexOf(r.state.step),τh=r.state.τ,loop=Math.floor((t+r.offset)/r.total);
   harvestState.forEach((h,p)=>{let x=h.cx,z=h.cz,y=h.crown,vis=true;const hs=h.hs;
    if(hs>=0){
     if(si===hs){if(τh>1.5&&memo['chop'+p]!==loop){memo['chop'+p]=loop;events.push({type:'chop',x:h.x,z:h.z})}
      if(τh>=5){const f=Math.min(1,(τh-5)/.55);x=h.cx+(h.gx-h.cx)*f;z=h.cz+(h.gz-h.cz)*f;y=h.crown+(harvest.y+.06-h.crown)*f*f;if(f>=1&&memo['thud'+p]!==loop){memo['thud'+p]=loop;events.push({type:'thud',x:h.gx,z:h.gz})}}}
     else if(si===hs+1){x=h.gx;z=h.gz;y=harvest.y+.06;vis=τh<1.4}
     else if(si>hs+1)vis=false}
    h.g.visible=vis;h.g.position.set(x,y,z)});
   const loads=r.steps.filter((s,k)=>s.job==='load'&&(k<si||(k===si&&τh>1.3))).length;harvest.pileGroup.children.forEach((b,j)=>{if(j<10)b.visible=j<6+loads*3})}
  // Angler: line to the bobber, a catch only when the river is clean.
  if(fishing){const r=roles[fishing.worker],a=r.actor,st=r.state,fishing_=st.job==='fish'&&!r.hold&&a!==controlled;line.visible=bobber.visible=fishing_;fish.visible=false;
   if(fishing_){const c=(st.τ%12)/12,h=a.heading,bx=a.g.position.x-Math.sin(h)*1.35,bz=a.g.position.z-Math.cos(h)*1.35;a.tools.rod?.tip.getWorldPosition(tipW);
    const cast=c>.72&&c<.86;bobber.position.set(bx,.1+.008*Math.sin(t*3),bz);bobber.visible=!cast;
    const lp=line.geometry.attributes.position;lp.setXYZ(0,tipW.x,tipW.y,tipW.z);lp.setXYZ(1,cast?tipW.x:bx,cast?tipW.y-.4:.11,cast?tipW.z:bz);lp.needsUpdate=true;
    const loop=Math.floor(st.τ/12);if(c>.86&&c<.9&&memo.splash!==loop+'_'+st.step.start){memo.splash=loop+'_'+st.step.start;events.push({type:'splash',x:bx,z:bz})}
    if(riverClean()&&c>.5&&c<.68&&loop%2===0){const f=(c-.5)/.18;fish.visible=true;fish.position.set(bx+(tipW.x-bx)*f,.1+(tipW.y-.35-.1)*Math.sin(f*Math.PI*.5),bz+(tipW.z-bz)*f);fish.rotation.z=Math.sin(t*20)*.6;if(memo.catch!==loop+'_'+st.step.start){memo.catch=loop+'_'+st.step.start;events.push({type:'catch',x:bx,z:bz})}}}}
  // Valve wheel spins while the operator turns it.
  const op=roles[0].state;
  if(rig){
   if(op.job==='valve'&&!roles[0].hold){
    const stroke=1.12*(Math.floor(op.τ)+T.MathUtils.smoothstep(op.τ%1,0,.72));
    if(memo.stroke!=null)valveSpin+=Math.max(0,stroke-memo.stroke);
    memo.stroke=stroke
   }else memo.stroke=null;
   wheel.rotation.z=-valveSpin
  }else wheel.rotation.z=(op.job==='valve'&&!roles[0].hold?-op.τ*2.2:0)-valveSpin;
  if(board){
   shiftNotes.waiting().forEach((n,i)=>{board.cards[i].visible=!!n})
  }
  // Skip fills a little each time screenings are tipped.
  if(reactor){
   // A load stays in the bin until collection. Pausing a task can't double count it.
   if(op.job==='dump'&&!roles[0].hold&&op.τ>1.05&&roles[0].visit.once('dump'))memo.loads=((memo.loads||0)+1)%8;
   skipFill.scale.y=.06+.013*(memo.loads||0)
  }else skipFill.scale.y=.06+.05*((t/40)%1);
  // Field meter cycles through readings while the sampler tests.
  const sm=roles[1].state;
  if(sm.job==='test'&&!roles[1].hold){const c=(sm.τ%9)/9;meter(pond?(c<.47?(riverClean()?'pH 8.1':'pH 7.4'):(riverClean()?'DO 3.4':'DO 0.8')):c<.45?'pH 7.4':c<.7?'DO 2.1':'COD 96')}else if(sm.job!=='clipboard')meter('--.-');
  // The flow dial needle trembles with the pumped flow.
  const dv=.6+.04*Math.sin(t*1.3)+.015*Math.sin(t*7.1);if(dialArm)dialArm.rotation.z=-2.5-dv*4.46;else if(Math.abs(dv-lastDial)>(rig?.015:.004)){lastDial=dv;drawDial(dv)}
  // Wheelbarrow travels in front of the sludge handler while pushed, otherwise stays parked.
  const sh=roles[3],ss=sh.state;
  if(rig&&sh.actor!==controlled&&!sh.hold&&ss.job==='shovel'){
   const k=lastBarrow?1-Math.exp(-gdt*5):1;
   barrowPos.lerp(parked,k);barrowHeading+=wrapAngle((reactor?0:-Math.PI/2)-barrowHeading)*k;lastBarrow=true
  }
  if(sh.actor!==controlled&&(!rig||!sh.hold)&&(ss.job==='walk'&&ss.step.opts.push||ss.job==='tip')){
   const h=sh.actor.heading;barrowHeading=h;lastBarrow=true;
   barrowPos.set(sh.actor.g.position.x-Math.sin(h)*.62,pond||layout.parked?.006:.09,sh.actor.g.position.z-Math.cos(h)*.62);
  }
  barrow.position.copy(barrowPos);barrow.rotation.y=barrowHeading;
  const pushing=ss.job==='walk'&&!sh.hold;axle.rotation.x=ss.job==='tip'?-.9*(ease(ss.τ/1.2)-ease((ss.τ-2.4)/1)):pushing?-.14:0;
  if(pushing)tyre.rotation.x=-walkDistance(ss.step,ss.τ)/.11;
  const fill=ss.job==='shovel'?(rig?Math.min(1,(Math.floor(ss.τ/3.2)+T.MathUtils.smoothstep(ss.τ%3.2,2.41,2.81))/3):Math.min(1,ss.τ/ss.step.dur)):ss.job==='tip'?Math.max(0,1-ss.τ/1.8):(ss.step.opts?.full?1:0);
  barrowLoad.visible=fill>.05;barrowLoad.scale.set(.17,.03+.09*fill,.22);barrowLoad.position.y=.36+.05*fill;
 }
 yield 950;
 animate(0);
 return {
  createAnalyst(){
   const actor=worker({name:'Laboratory analyst',person:'Nadia',kit:'sampler',skin:0x9b6950,helmet:0xe9f3ec},6);
   actor.props.clipboard=clipboardProp(actor.hands[0]);actor.props.pen=penProp(actor.hands[1]);actor.tag.visible=false;
   return actor
  },
  roles,animate,harvestPalms,backdropTrees,set returnGround(fn){returnGround=fn},setIntegrated(on){integrated=on},set terrain(fn){terrain=fn},
  control(actor){
   if(controlled)controlled.tag.visible=tagsOn;
   if(rig&&actor!==controlled&&actor){actor.route??=[];rememberPath(actor.route,actor.g.position)}
   controlled=actor
  },
  activity(i){return roles[i]?.state},
  shiftNotes,board:rig?layout.board:null,
  setPlayer(p){playerPos=p;if(rig&&controlled&&p)rememberPath(controlled.route,p)},
  hold(i,mode){const r=roles[i];if(r){r.actor.radioHeading=null;r.hold=mode||null}},
  turnValve(dt){valveSpin+=dt*2.6},
  valvePosition:new T.Vector3(...layout.valve),
  takeEvents(){return events.splice(0)},
  emit(e){events.push(e)},
  setRiverHealth(fn){riverClean=fn},
  // Give any worker a tool or hand prop (used when the player picks something up).
  equip(actor,name){const {tools,props,hands,torso}=actor;if(props[name])return props[name];
   if(name==='rake'){tools.rake=rakeTool(torso);props.rake=tools.rake.g}
   else if(name==='dipper'){tools.dipper=dipperTool(torso);props.dipper=tools.dipper.g}
   else if(name==='shovel'){tools.shovel=shovelTool(torso);props.shovel=tools.shovel.g}
   else if(name==='detector'){tools.detector=detectorProp(hands[1]);props.detector=tools.detector.g}
   else if(name==='bottle')props.bottle=bottleProp(hands[1]);
   else if(name==='probe')props.probe=probeProp(hands[1]);
   else if(name==='extinguisher')props.extinguisher=extinguisherProp(hands[1]);
   else if(name==='pole'){tools.pole=poleTool(torso);props.pole=tools.pole.g}
   else if(name==='ffb')props.ffb=ffbProp(torso);
   if(props[name])props[name].visible=false;return props[name]},
  status(){return roles.map(r=>({name:r.name,label:r.actor===controlled?'Controlled by you':r.state.label,job:r.state.job}))},
  tags(on){tagsOn=on;for(const r of roles)r.actor.tag.visible=on&&r.actor!==controlled}
 };
}
export const populate=(...a)=>whole(populateParts(...a)),populateInSteps=(step,...a)=>inParts(populateParts(...a),step,'populate');
