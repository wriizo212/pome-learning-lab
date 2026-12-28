import {proofCard,keep} from './proof-card.mjs?v=lab104';
import {store} from './learner.mjs?v=lab100';
// The stars of the games belong to the learner who is using this device.
ArcadeLevel.use(store);dispatchEvent(new Event('pome-arcade-best'));
/* When a game ends: Quiz Arena keeps its own score, every other game asks one question. */
let card=null;
window.pomeCheck=n=>{if(card?.box.isConnected)card.key(n)};
addEventListener('pome-game-over',e=>{
 const {id,banner,score}=e.detail;card=null;if(score){keep(id,score.right,score.of);return}
 card=proofCard(id);if(!card)return;banner.after(card.box);card.box.querySelector('h3').focus({preventScroll:true})
});
