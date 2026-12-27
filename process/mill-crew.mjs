/*
 Six people at work in the mill (crew.mjs draws and moves them). The index is fixed by the crew
 module: 0 works a valve, 3 pushes the barrow. All of them keep to the aisle in front of the machines.
*/
export const MILL_CREW={
 y0:0,lane:3.1,backdrop:false,parked:[12.1,1.05],
 skip:[-9.95,1.55],heap:[18.55,-2.75],valve:[-3.62,.84,1.02],stile:null,barrow:[12.1,1.05],bench:[19.1,4.35],dial:[1.0,1.25],
 roles:[
  {name:'Press operator',kit:'operator',skin:0xb98767,helmet:0xf0ede0,start:[-8.4,2.6],toss:1,plan:[
   ['do','rake',9,[-8.4,1.6],'Raking up loose fruit from the floor'],
   ['go',[[-9.95,2.35]],{tool:'rake',loaded:true,label:'Carrying loose fruit to the bin'}],
   ['do','dump',3,[-9.95,1.55],'Putting loose fruit in the bin'],
   ['go',[[-8.4,3.0],[-6.6,4.2],[-4.2,4.2],[-3.62,2.6],[-3.62,1.62]],{tool:'rake',label:'Walking to the screw press'}],
   ['do','valve',6,[-3.62,1.02],'Setting the hot water for the press'],
   ['go',[[-1.9,2.3]],{label:'Moving to the front of the press'}],
   ['do','clipboard',7,[-1.9,.4],'Writing down the pressure of the screws'],
   ['go',[[-3.4,4.2],[-6.6,4.2],[-8.4,2.6]],{label:'Going back to the thresher'}]
  ]},
  {name:'Mill sampler',kit:'sampler',skin:0x875846,helmet:0xffbf39,start:[2.35,2.5],plan:[
   ['do','clipboard',7,[2.35,1.0],'Checking how thick the oil layer is'],
   ['go',[[4.6,3.0],[4.6,2.55]],{label:'Walking to the sludge separator'}],
   ['do','clipboard',5,[4.6,.9],'Reading the sludge separator'],
   ['go',[[6.2,3.6],[18.3,3.6],[19.1,3.75]],{carry:'bottle',label:'Carrying a POME sample to the bench'}],
   ['do','test',9,[19.1,4.35],'Testing the POME sample'],
   ['do','clipboard',4,[19.1,4.35],'Writing down the POME results'],
   ['go',[[18.3,3.6],[6.2,3.6],[2.35,2.5]],{label:'Going back to the settling tank'}]
  ]},
  {name:'Boiler technician',kit:'tech',skin:0xc59878,helmet:0xffc548,start:[13.6,.42],plan:[
   ['do','tablet',7,[13.6,-.6],'Checking the steam pressure of the boiler'],
   ['go',[[12.9,.6],[12.9,2.5],[15.6,2.5],[15.6,2.15]],{label:'Walking to the turbine'}],
   ['do','tablet',7,[15.6,1.0],'Reading how much electricity the turbine makes'],
   ['go',[[17.9,2.5],[17.9,1.0],[17.4,.35]],{label:'Walking to the switch cabinets'}],
   ['do','tablet',5,[17.2,-1.1],'Checking the switch cabinets'],
   ['go',[[17.9,1.0],[17.9,2.5],[12.9,2.5],[12.9,.6],[13.6,.42]],{label:'Going back to the boiler'}]
  ]},
  {name:'Ash handler',kit:'handler',skin:0x9c6b4f,helmet:0x74c8a4,start:[12.1,1.65],toss:1,plan:[
   ['do','shovel',10,[12.9,.35],'Shovelling ash from the boiler'],
   ['go',[[12.1,3.0],[18.55,3.0],[18.55,-1.4]],{push:true,full:true,label:'Wheeling the ash outside'}],
   ['do','tip',3.5,[18.55,-2.75],'Tipping the ash'],
   ['go',[[18.55,3.0],[12.1,3.0],[12.1,1.65]],{push:true,label:'Coming back with the empty barrow'}]
  ]},
  {name:'Steriliser officer',kit:'officer',skin:0xa77657,helmet:0xf4f1e6,start:[-16.7,2.1],plan:[
   ['do','detector',7,[-16.7,.8],'Checking the door seal for steam leaks'],
   ['go',[[-14.2,2.5]],{label:'Walking to the steam gauge'}],
   ['do','clipboard',8,[-14.2,.8],'Writing down the cooking time and pressure'],
   ['go',[[-11.6,2.2]],{label:'Walking to the far door'}],
   ['do','detector',5,[-11.4,.8],'Checking the far door for steam leaks'],
   ['go',[[-14.2,2.8],[-16.7,2.1]],{label:'Going back to the front door'}]
  ]},
  {name:'Ramp marshal',kit:'guard',skin:0x8a5a40,helmet:0x23324a,start:[-19.3,3.4],plan:[
   ['do','signal',4,[-24,1.2],'Guiding the lorry on the ramp'],
   ['do','clipboard',8,[-20.8,1.4],'Counting the loads of fruit bunches'],
   ['go',[[-18.4,3.9]],{label:'Looking along the rails'}],
   ['do','look',4,[-18.4,0],'Checking that the rails are clear'],
   ['go',[[-19.3,3.4]],{label:'Going back to the ramp'}]
  ]}
 ]};
// Where a visitor cannot walk: x0, x1, z0, z1.
export const SOLID=[[-33,-20.2,-1.9,1.9],[-17.3,-11.1,-1.05,1.05],[-9.3,-4.9,-1.25,1.25],[-6.35,-4.6,0,3.65],[-10.4,-9.45,1.15,1.95],[-5,-4.1,-.55,.55],[-4,-.85,-.95,.95],[-.5,.7,-.55,.55],[1.1,3.6,-1.25,1.3],[3.7,5.55,-1.45,1.45],[6.85,11.5,-1.85,1.3],[12.15,15.1,-3.1,-.3],[14.15,17.45,.45,1.65],[16.4,17.95,-1.6,-.55],[19.8,24.5,-1.85,1.85],[24.3,33,-2.4,2.3],[-1.65,7.3,-1.75,-1.05],[15.4,17.2,-3.6,-1.7],[18.4,19.8,4.0,4.8]];
