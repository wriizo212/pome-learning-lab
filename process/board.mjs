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
