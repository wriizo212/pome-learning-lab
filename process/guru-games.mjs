import {pick} from './words.mjs?v=lab101';
import {el,put,link} from './class-view.mjs?v=lab123';
import {past,find} from './team-game.mjs?v=lab124';
/* The class game on the teacher's page: the way in, and what earlier games on this device showed. */
export function gamesPanel(code=''){
 const mine=past(localStorage).filter(g=>!code||g.code===code).reverse().slice(0,5),name=r=>{const x=find(r);return x.name||x.ask};
 const im=el('img');im.src='./process/my-river/3.webp';im.alt='';im.width=640;im.height=240;
 // Rounds that went badly in these games, the weakest first.
 const sum=new Map();for(const g of mine)for(const r of g.rounds){const s=sum.get(r.id)||{r,right:0,of:0,sure:0};s.right+=r.right;s.of+=r.of;s.sure+=r.sureWrong||0;sum.set(r.id,s)}
 const hard=[...sum.values()].filter(s=>s.of&&s.right/s.of<.6).sort((a,b)=>a.right/a.of-b.right/b.of).slice(0,3);
 return put(el('section','gu-play'),im,put(el('div'),el('h2','','Play with the whole class|Main bersama kelas'),el('p','','Teams answer together on the big screen and clear one river. It takes about 15 or 30 minutes.|Pasukan menjawab serentak pada skrin besar dan memulihkan satu sungai. Masanya kira-kira 15 atau 30 minit.'),link('gu-open','Open the game|Buka permainan','permainan.html'+(code?'?kelas='+encodeURIComponent(code):'')),
  mine.length?put(el('div','gu-played'),el('h3','','Earlier games|Permainan terdahulu'),put(el('ul'),mine.map(g=>el('li','',[0,1].map(j=>[g.cls,new Date(g.at).toLocaleDateString(j?'ms-MY':'en-GB'),[`${g.teams} teams`,`${g.teams} pasukan`][j],[`${g.total} of ${g.top} drops`,`${g.total} daripada ${g.top} titisan`][j]].filter(Boolean).join(', ')).join('|')))),
   hard.length&&el('h3','','Hardest questions|Soalan paling sukar'),hard.length&&put(el('ul'),hard.map(s=>put(el('li'),document.createTextNode(pick(name(s.r))+' '),el('small','',`${s.right} of ${s.of} right${s.sure?`, ${s.sure} sure but wrong`:''}|${s.right} daripada ${s.of} betul${s.sure?`, ${s.sure} yakin tetapi salah`:''}`))))):null))}
