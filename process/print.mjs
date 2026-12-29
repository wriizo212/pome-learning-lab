/* One printed page for the whole site: hand over the parts, and only they go on paper. */
export const sheet=document.createElement('article');sheet.className='print-sheet';sheet.dataset.noi18n='';document.body.append(sheet);
addEventListener('afterprint',()=>{document.body.classList.remove('print-record');sheet.replaceChildren()});
export function printPage(html){sheet.innerHTML=html;document.body.classList.add('print-record');
 // A picture must be ready before the page is, or its place stays empty on paper.
 const pics=[...sheet.querySelectorAll('img')];if(!pics.length){window.print();return}
 Promise.allSettled(pics.map(i=>i.decode())).then(()=>window.print())}
