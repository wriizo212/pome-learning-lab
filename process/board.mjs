/*
 Painted signs in the learner's language. A sign is drawn once with the current words and
 painted again when the BM/EN button is pressed. Weak links let a closed scene be freed.
*/
export const word=text=>globalThis.window?.pomeT?.(text)??text;
const signs=new Set();
export function repaint(texture,draw){
 if(!texture.userData)return texture;
 texture.userData.repaint=draw;if(typeof WeakRef==='function')signs.add(new WeakRef(texture));return texture
}
globalThis.window?.addEventListener?.('pome-lang',()=>{
 for(const link of signs){const texture=link.deref();if(!texture){signs.delete(link);continue}
  try{texture.userData.repaint();texture.needsUpdate=true}catch{signs.delete(link)}}
});
// Write inside a given width: long words get smaller type, never cut letters.
export function put(g,text,x,y,width){
 const t=word(text),w=g.measureText?.(t)?.width||0,font=g.font;
 if(width&&w>width)g.font=font.replace(/([\d.]+)px/,(_,n)=>(n*width/w).toFixed(1)+'px');
 g.fillText(t,x,y);g.font=font
}
/*
 The board of a 3D sign, on a 512 x 96 picture: only as wide as its words, so that signs can
 stand close together without touching. Returns the used part of the width (userData.fit).
*/
export function plaque(g,text,{color='#e3ead9',ground='#172d2b',ink=color,badge=false}={}){
 const room=badge?398:470,side=badge?64:0;
 g.clearRect(0,0,512,96);g.font='bold 46px Arial';g.textAlign='center';
 const wide=Math.min(508,Math.min(room,g.measureText?.(word(text))?.width||room)+side+(badge?34:46)),x=256-wide/2;
 g.fillStyle=ground;g.beginPath();g.roundRect(x,4,wide,88,22);g.fill();g.strokeStyle=badge?color:color+'70';g.lineWidth=2;g.stroke();
 if(badge){g.fillStyle=color;g.beginPath();g.arc(x+40,48,21,0,7);g.fill();g.font='bold 31px Arial';g.fillStyle='#14312c';g.fillText('i',x+40,59);g.font='bold 46px Arial'}
 g.fillStyle=ink;put(g,text,256+(side?side/2-3:0),64,room);
 return (wide+4)/512
}
