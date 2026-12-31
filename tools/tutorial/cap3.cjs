module.exports=async(p,SEG)=>{const S=JSON.stringify;
 await p.ev(`(async()=>{await __clock.hold();for(let i=0;i<40;i++)__clock.step(33)})()`);
 const ez=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},m=(type,x,y,b)=>p.send('Input.dispatchMouseEvent',{type,x,y,button:b?'left':'none',buttons:b?1:0,clickCount:type==='mouseMoved'?0:1});
 const rect=s=>p.ev(`(()=>{const e=[...document.querySelectorAll(${S(s)})].find(e=>e.getClientRects().length);if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]})()`);
 let x=1130,y=250,on=0,wh=0,goal=null,from=null,hit=0,bar=null,b0=null,hit2=0;
 SEG.step=async(t,n)=>{let ev='',down=0,cam={x:.5,y:.5,k:1};
  if(t>=.5&&t<3.4){const k=(t-.5)/2.9,a=k<.5?ez(k*2):1-ez(k*2-1)*.72;x=1130-360*a;y=250+34*Math.sin(k*3.14);if(!on){on=1;await m('mousePressed',1130,250,1);ev='down'}await m('mouseMoved',x,y,1);down=1}
  else if(on===1){on=2;await m('mouseReleased',x,y,1);ev='up'}
  if(t>=3.6&&t<4.9&&n%5===0){await p.send('Input.dispatchMouseEvent',{type:'mouseWheel',x,y,deltaX:0,deltaY:-100});ev='wheel'}
  if(t>=5.1){if(!goal){const r=await rect(SEG.goal||'.rv-go, dialog[open] .primary');goal=r||[900,500,100,40];from=[x,y]}const k=ez((t-5.1)/.9);x=from[0]+(goal[0]-from[0])*k;y=from[1]+(goal[1]-from[1])*k;await m('mouseMoved',x,y);const z=ez((t-5.3)/1);cam={x:goal[0]/1280,y:goal[1]/720,k:1+.3*z};if(t>=6.9&&!hit){hit=1;await m('mousePressed',x,y,1);await m('mouseReleased',x,y,1);ev='click'}if(hit)cam.k=1.3-.3*ez((t-8.2)/.8);if(t>=9.1){if(!bar){bar=await rect('.class-bar a');b0=[x,y]}const q=ez((t-9.1)/.9);x=b0[0]+(bar[0]-b0[0])*q;y=b0[1]+(bar[1]-b0[1])*q;await m('mouseMoved',x,y);if(t>=10.6&&!hit2){hit2=1;ev='click'}}}
  await p.ev('__clock.step('+1000/30+')');return {x,y,cam,ev,down}}
};
