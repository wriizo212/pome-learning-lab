// What a face does over time: lips from the clip being heard, irregular blinks,
// small eye movements, and a different look for explaining, waiting and feedback.
// Pure state, stepped by the worker's pose clock, so it can be tested on its own.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const LOOKS={
 // smile, worry, brow raise
 work:[.05,.16,0],walk:[.08,0,.05],wait:[.3,0,.28],explain:[.1,0,.3],good:[1,0,.62],fix:[-.12,.85,.5]
};
export const HOLD=2.8;

export function createExpression(index=0){
 let seed=0;const chance=()=>{const s=Math.sin(++seed*127.1+index*311.7)*43758.5453;return s-Math.floor(s)};
 const state={open:0,round:0,wide:0,smile:.05,worry:0,raise:0,blink:0,x:0,y:0},memory={smile:.05,worry:0,raise:0};
 let clock=0,lid=-1,second=false,next=.6+2.6*chance(),glance=.5+chance(),gx=0,gy=0,stress=0,reaction='',left=0,look='work';
 // 70 ms to close, a short hold, then a slower opening.
 const shape=t=>t<0?0:t<.07?Math.sin(t/.07*Math.PI/2):t<.095?1:t<.25?.5+.5*Math.cos((t-.095)/.155*Math.PI):0;
 function blink(){lid=0;second=chance()<.14;next=1.7+4.4*chance()**1.25}
 function update(dt,{talking=false,level=null,tone=0,attend=false,walk=false,gazeX=null,gazeY=null}={}){
  const jump=!(dt>=0&&dt<.5);if(jump)dt=.016;clock+=dt;
  // Browser voices give no waveform. Use a plain syllable rhythm for them only.
  const heard=!talking?0:level??Math.max(0,.62*Math.abs(Math.sin(clock*13.2+index))-.12)*(Math.sin(clock*1.9+index)>-.72?1:0);
  const want=clamp((heard-.05)/.8)**.72,k=1-Math.exp(-dt*(want>state.open?52:talking?30:46));
  state.open+=(want-state.open)*k;if(!want&&state.open<.012)state.open=0;
  const form=clamp(tone,-1,1)*clamp(want*3),soft=1-Math.exp(-dt*24);
  state.round+=(Math.max(0,-form)-state.round)*soft;state.wide+=(Math.max(0,form)-state.wide)*soft;
  stress+=((talking?heard:0)-stress)*(1-Math.exp(-dt*4));

  left=Math.max(0,left-dt);if(!left)reaction='';
  look=reaction||(talking?'explain':walk?'walk':attend?'wait':'work');
  const [smile,worry,raise]=LOOKS[look],ease=jump?1:1-Math.exp(-dt*(reaction?9:4.5));
  memory.smile+=(smile-memory.smile)*ease;memory.worry+=(worry-memory.worry)*ease;memory.raise+=(raise-memory.raise)*ease;
  state.smile=memory.smile*(1-.35*state.open);state.worry=memory.worry;state.raise=clamp(memory.raise+(talking?.75*(stress-.2):0),-.2,1.1);

  // The eyes hold still, then jump. A big jump often brings a blink with it.
  glance-=dt;if(glance<=0){
   glance=(look==='work'?.5:.9)+1.9*chance();const wide=look==='work'?.17:look==='wait'?.07:.1,x=(chance()*2-1)*wide,y=(chance()-(look==='work'?.75:.5))*wide*.9;
   if(Math.abs(x-gx)>.16&&next<1.4)next=0;gx=x;gy=y
  }
  const dart=jump?1:1-Math.exp(-dt*42),fx=gazeX==null?gx:clamp(gazeX/.0145,-.36,.36)+gx*.3,fy=gazeY==null?gy:clamp(gazeY/.0145,-.24,.24)+gy*.3;
  state.x+=(fx-state.x)*dart;state.y+=(fy-state.y)*dart;

  if(lid>=0){lid+=dt;if(second&&lid>.3){lid=0;second=false}else if(!second&&lid>.25)lid=-1}
  else if((next-=dt)<=0)blink();
  state.blink=shape(lid);
  return state
 }
 return {state,update,react(kind){reaction=kind||'';left=kind?HOLD:0},get look(){return look}}
}
