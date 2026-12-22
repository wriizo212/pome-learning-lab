/*
 Where everything goes in the UASB plant and the integrated plant. The pipes, the light
 bands that run along them, the step-by-step tour and the recovery trails share this table.
 Coordinates are scene metres.
*/
const X=-1.4;
// Every unit as a box: x0,x1, y0,y1, z0,z1.
export const units={
 exchanger:[-7.5,-6.6,-.3,.6,1.7,2.2],inlet:[-5.65,-3.4,0,1.35,.05,1.75],uasb:[-2.7,-.1,.2,4.35,-1.3,1.3],
 aeration:[.45,3.18,.1,1.7,-.75,1.75],outlet:[4,5.5,.1,1.25,-.05,1.45],engine:[-1.4,.55,.05,1.1,-2.95,-1.7],
 bed:[2.2,4.2,.1,.8,-2.5,-1.4],tank:[7.55,9.3,-.3,1.8,.9,2.7],membrane:[6.35,7.35,-.3,.5,-.25,.5],
 holder:[-4.9,-3.7,-.3,.4,-4.5,-3.3],scrubber:[-2.7,-2.2,-.3,1.5,-4.15,-3.65],cng:[2.7,4.9,-.3,.4,-4.35,-3.6],
 press:[5.1,6,-.3,.45,-3.95,-3.3],compost:[6.5,8.9,-.3,.5,-4.45,-3.05],oil:[-5.35,-4.65,0,.95,-1.6,-.9],
 blowers:[6.6,8.6,-.3,.9,-2.6,-1.1],mill:null,grid:null,drain:null
};
export const lines={
 hotFeed:{from:'mill',to:'exchanger',in:2,r:.05,path:[[-6.2,2.05,1.45],[-7.05,2.05,1.45],[-7.05,2.05,1.95],[-7.05,.46,1.95]]},
 coolFeed:{from:'exchanger',to:'inlet',in:2,r:.045,path:[[-6.7,-.15,1.95],[-6.25,-.15,1.95],[-6.25,1.28,1.95],[-6.2,1.28,1.45],[-5.45,1.28,1.45],[-5.45,1.02,1.45]]},
 feed:{from:'inlet',to:'uasb',r:.085,path:[[-3.44,.57,.91],[X,.57,.91],[X,.57,.48]]},
 overflow:{from:'uasb',to:'aeration',r:.105,path:[[X+1.17,3.35,0],[.2,3.35,0],[.2,1.18,0],[.78,1.18,0]]},
 toOutlet:{from:'aeration',to:'outlet',r:.095,path:[[3.16,.74,.5],[3.96,.74,.5],[3.96,1.18,.5],[4.49,1.18,.5]]},
 out:{from:'outlet',to:'tank',r:.07,path:[[5.38,.34,.7],[6.15,.34,.7],[7.25,.34,.7],[7.25,.34,1.75],[7.6,.34,1.75]]},
 gas:{from:'uasb',to:'engine',in:1,r:.077,path:[[X,4.16,0],[X,4.16,-1.55],[-.46,4.16,-1.55],[-.46,.96,-1.55],[-.46,.96,-2.18]]},
 gasStore:{from:'uasb',to:'holder',in:2,r:.05,path:[[X,4.16,0],[X,4.16,-1.55],[-4.3,4.16,-1.55],[-4.3,4.16,-3.6],[-4.3,.12,-3.6]]},
 gasClean:{from:'holder',to:'scrubber',in:2,r:.05,path:[[-3.75,0,-3.9],[-2.67,0,-3.9]]},
 gasEngine:{from:'scrubber',to:'engine',in:2,r:.05,path:[[-2.45,1.46,-3.9],[-2.45,2.1,-3.9],[-.9,2.1,-3.9],[-.9,2.1,-2.85],[-.9,.95,-2.85]]},
 gasFuel:{from:'gasEngine',to:'cng',in:2,r:.035,path:[[-.9,2.1,-3.5],[3.2,2.1,-3.5],[3.2,.16,-3.75]]},
 power:{from:'engine',to:'grid',r:.014,path:[[.42,.62,-2.42],[.62,.62,-2.95],[.62,1.42,-2.98],[.62,1.42,-3.4]]},
 oil:{from:'inlet',to:'oil',in:2,r:.03,path:[[-5,.86,.1],[-5,.86,-1.25]]},
 sludge:{from:'aeration',to:'bed',r:.07,path:[[2.95,.5,-.5],[3.1,.5,-.98],[3.1,.7,-1.95]]},
 cake:{from:'bed',to:'press',in:2,by:'barrow',path:[[3.9,.62,-2.3],[4.75,.5,-2.85],[5.25,.36,-3.4]]},
 compost:{from:'press',to:'compost',in:2,by:'barrow',path:[[5.9,.3,-3.6],[6.6,.34,-3.75]]},
 polish:{from:'out',to:'membrane',in:2,r:.035,path:[[6.6,.34,.7],[6.6,.34,.42]]},
 permeate:{from:'membrane',to:'tank',in:2,r:.04,path:[[7.1,.28,.42],[7.5,.28,.42],[7.5,.28,1.05],[7.74,.28,1.29]]},
 reject:{from:'membrane',to:'aeration',in:2,r:.035,path:[[6.4,.3,-.16],[6.4,2.35,-.16],[2.6,2.35,-.16],[2.6,1.14,-.16]]},
 drain:{from:'out',to:'drain',path:[[6.15,.34,.7],[6.23,.14,1],[6.23,.14,3.15],[6.23,-.24,3.5],[6.23,-.24,5]]},
 air:{from:'blowers',to:'aeration',r:.055,path:[[6.95,.41,-1.85],[6.95,1.62,-1.85],[3.62,1.62,-1.85],[3.62,1.62,-.7],[3.09,1.62,-.7],[3.09,1.52,-.7]]}
};
// Inside the reactor: water climbs between the hoods and turns to the weir at the top.
export const rising=[[-.78,.42],[-.3,.78],[.3,.8],[.78,.4],[0,.62]].map(([a,z])=>[[X+a*.7,1.02,z*.8],[X+a*.85,1.9,z*.9],[X+a*1.02,2.75,z*1.08],[X+a*1.05,3.28,z*1.02]]);
export const gasRise=[-.55,0,.55].map(h=>[[X+h*.8,1.3,.3],[X+h,2.2,.16],[X+h,2.72,.06],[X+h,3.32,.05]]);
export const airRise=[-.28,.4,1.08].flatMap(z=>[1.15,1.8,2.45].map(x=>[[x,.55,z],[x,.92,z]]));
export const settle=[-.3,.28].map(z=>[[X-.9,2.35,z+.5],[X-.86,1.35,z*.8+.4]]);
export const spiral=Array.from({length:30},(_,i)=>{const k=i/29,a=3.5+k*5.2,r=.56*(1-k*k)+.05;return [4.74+r*Math.cos(a),1.02-.5*k,.7+r*Math.sin(a)]});
export function inside(unit,p,slack=.12){const b=units[unit];return !b||[0,1,2].every(k=>p[k]>=b[k*2]-slack&&p[k]<=b[k*2+1]+slack)}
export function onLine(name,p){
 const q=lines[name].path;let best=1e9;
 for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],d=b.map((v,k)=>v-a[k]),l=d.reduce((s,v)=>s+v*v,0),t=Math.max(0,Math.min(1,p.reduce((s,v,k)=>s+(v-a[k])*d[k],0)/l));best=Math.min(best,Math.hypot(...p.map((v,k)=>v-a[k]-d[k]*t)))}
 return best
}
