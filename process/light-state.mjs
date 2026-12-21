// All four light signals are invented teaching examples, independent of the
// settling curves. No field measurement or compliance inference is made.
const transmission={A:45,B:75,C:60,D:30};
export const reference=80;
export const narration=[
 'Here are your two samples after settling. Choose the clear reference first, so we can compare their light readings.',
 'Start with the clear reference. It gives us a baseline for this lamp.',
 'The reference gave eighty units. Pick either sample and watch the sensor below the glass.',
 'Now slide the other sample into the beam. Keep the same reference for both readings.',
 'Which sample let more light through? Compare the numbers on the meter.',
 'What percentage of the reference signal reached the sensor? Divide the higher sample reading by eighty, then multiply by a hundred.',
 'Can we tell which sample has a lower chemical oxygen demand just from these light readings?',
 'Exactly. We measured how much light passed through. Chemical oxygen demand needs its own test.',
 'Check the readings again. The larger number means more light reached the sensor.',
 'Think about what the detector measures. Colour and particles can both affect the light that reaches it.'
];
export function lightCase(left,right){
 if(!left||!right||!Object.hasOwn(transmission,left.name)||!Object.hasOwn(transmission,right.name)||left.name===right.name)throw Error('Two distinct example samples required');
 const samples=[left,right].map(({name,end})=>({name,end,percent:transmission[name],signal:reference*transmission[name]/100}));
 const high=samples[0].signal>samples[1].signal?0:1;
 const answer=samples[high].percent;
 const options=[answer,samples[high].signal,100-answer].sort((a,b)=>a-b);
 return {samples,high,answer,options}
}
export function nextReading(mask,slot){
 if(!Number.isInteger(slot)||slot<0||slot>2)return 'invalid';
 if(!(mask&1)&&slot!==0)return 'reference';
 if(mask&(1<<slot))return 'repeat';
 return 'scan'
}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function railPose(t,from,to,out={}){
 out.grip=smooth(t/.45)*smooth((1.95-t)/.53);
 out.position=from+(to-from)*smooth((t-.5)/.84);
 out.power=smooth((t-1.4)/.25)*smooth((2.42-t)/.24);
 out.done=t>=2.42;
 return out
}
