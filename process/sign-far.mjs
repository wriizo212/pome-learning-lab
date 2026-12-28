import * as T from './three.module.min.js';
import {repaint,put,word} from './board.mjs?v=lab78';
/*
 A safety board in two pictures. From far away the small lines on a board are only grey stripes, so it
 then shows its colour, its mark and its one word, as large as the board allows. Close up, or on foot, it
 shows the whole text again. signs.mjs decides which one, by how wide the board is in the picture.
*/
export const NEAR=190,BACK=165;/* px: the full text from NEAR on, and until the board is smaller than BACK */
export const wantsFull=(px,full)=>full?px>=BACK:px>=NEAR;
// Two words stand in two rows, so that both can be large.
export function rows(text){const w=text.split(' ');return w.length<2||text.length<8?[text]:[w.slice(0,Math.ceil(w.length/2)).join(' '),w.slice(Math.ceil(w.length/2)).join(' ')]}
export function farSign({title,band='#d8352a',symbol='!'},w=512,h=320){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});
 const draw=()=>{
  const lines=rows(word(title)),big=h*(lines.length>1?.27:.36);
  g.fillStyle=band;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=12;g.strokeRect(14,14,w-28,h-28);
  // Dark type on yellow, white on red, blue and green.
  const ink=band==='#e0a321'||band==='#e2b03a'?'#1d2221':'#fff';g.fillStyle=ink;g.textAlign='center';
  g.font=`bold ${h*.34}px Arial`;g.fillText(symbol,w/2,h*.40);
  g.font=`bold ${big}px Arial`;lines.forEach((l,i)=>put(g,l,w/2,lines.length>1?h*(.64+i*.255):h*.79,w*.84))
 };draw();
 const t=repaint(new T.CanvasTexture(c),draw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
// Give a finished board (a mesh whose map is the full text) its far picture.
export function twoViews(mesh,spec){const m=mesh.material;mesh.userData.views={full:m.map,far:farSign(spec),on:false,width:mesh.geometry.parameters.width};m.map=mesh.userData.views.far;return mesh}
