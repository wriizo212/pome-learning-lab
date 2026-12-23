import {pick} from './words.mjs?v=lab55';
/* The learning tools of a 3D view stand together at the start of its toolbar. */
export function learnTools(bar,buttons){
 const box=document.createElement('div'),name=document.createElement('b');box.className='tool-group';box.dataset.noi18n='';box.setAttribute('role','group');
 const label=()=>{name.textContent=pick('Learn|Belajar');box.setAttribute('aria-label',pick('Learning tools|Alat belajar'))};label();addEventListener('pome-lang',label);
 box.append(name,...buttons);bar.prepend(box);return box
}
