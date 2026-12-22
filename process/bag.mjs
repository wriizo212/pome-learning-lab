// A shuffled bag: every case comes up once before any repeats, and a new bag
// never starts with the case that ended the last one.
export function shuffleBag(count,random=Math.random,first=null){
 let bag=[],last=-1;
 return ()=>{
  if(!bag.length){
   bag=Array.from({length:count},(_,i)=>i);
   for(let i=count-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
   if(first!=null){bag.splice(bag.indexOf(first),1);bag.unshift(first);first=null}
   if(count>1&&bag[0]===last)bag.push(bag.shift())
  }
  return last=bag.shift()
 }
}
// Order answers by a number from the case, so the right one is not always first.
export const rotate=(list,n)=>list.map((_,i)=>list[(i+n)%list.length]);
