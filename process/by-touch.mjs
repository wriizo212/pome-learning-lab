/*
 A phone has no E, F or Q key. On a touch screen every instruction names the button on the
 picture instead. It works on the finished English or Malay sentence, so no text is kept twice.
*/
export const onTouch=()=>!!globalThis.matchMedia?.('(pointer:coarse)').matches;
const EN={E:'Interact',F:'Use',Q:'Drop'},MS={E:'Buat',F:'Guna',Q:'Letak'};
const same=(from,to)=>/^[A-Z]/.test(from)?to[0].toUpperCase()+to.slice(1):to;
export function byTouch(text){
 if(!/\b[EFQ]\b/.test(text))return text;
 return text
  .replace(/\b(press) ([EFQ])\b(?!·)/gi,(_,w,k)=>same(w,'tap ')+EN[k])
  .replace(/\bwith ([EFQ])\b/g,(_,k)=>'with '+EN[k])
  .replace(/\b(tekan) ([EFQ])\b/gi,(_,w,k)=>same(w,'ketik ')+MS[k])
  .replace(/\bdengan ([EFQ])\b/g,(_,k)=>'dengan butang '+MS[k])
}
/*
 A thumb stick: how far it is pushed sets the walking speed, and the outer edge means run.
 x to the right, y forward, both from -1 to 1. A small dead zone keeps a resting thumb still.
*/
export function stickAt(dx,dy,radius){
 const d=Math.hypot(dx,dy)/radius;if(d<.16)return{x:0,y:0,run:false};
 const n=Math.min(1,d),k=n/(d*radius);
 return{x:dx*k,y:-dy*k,run:d>=.94}
}
