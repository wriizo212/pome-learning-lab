import {NEED,standing} from './goal-model.mjs?v=lab107';
/*
 "My river": one step for every activity that counts towards a goal, nine in all. The river shows
 what the learner has done. It is a sign of progress and says nothing about a real river, but the
 order is the one the learner meets in the lessons: the water clears first, then oxygen rises and
 the fish return last. No drawing here. Text is 'English|Bahasa Melayu'.
*/
export const STEPS=9,FISH=12,SEEN='pome-river-seen';
// murk 0 to 1, oxygen in mg/L (only moves the fish, never shown as a number), fish, COD of the outlet.
const LOOK=[[1,1,0,50000],[.84,1.7,0,24000],[.68,2.6,0,11000],[.52,3.6,1,5200],[.37,4.6,3,2500],[.25,5.4,5,1300],[.15,6.1,7,760],[.08,6.7,9,480],[.03,7.1,11,340],[0,7.5,12,250]];
export function lookAt(level){
 const x=Math.max(0,Math.min(STEPS,level)),i=Math.min(STEPS-1,Math.floor(x)),f=x-i,[murk,oxygen,fish,cod]=LOOK[i].map((v,k)=>k===3?Math.exp(Math.log(v)+(Math.log(LOOK[i+1][3])-Math.log(v))*f):v+(LOOK[i+1][k]-v)*f);
 return {murk,oxygen,fish:Math.round(fish+1e-6),share:fish/FISH,outlet:cod}
}
export const WATER=[[1,'Brown|Perang'],[4,'Cloudy|Keruh'],[7,'Almost clear|Hampir jernih'],[9,'Clear|Jernih']];
export const water=level=>WATER.find(w=>Math.round(level)<=w[0])[1];
// What stays in the river once a goal is reached.
export const GIFTS={harm:{id:'lily',name:'Water lilies|Bunga teratai'},systems:{id:'dragonfly',name:'Dragonflies|Pepatung'},choose:{id:'jetty',name:'A jetty and a boat|Jeti dan perahu'}};
export function myRiver(list,goals){
 const now=standing(list,goals);
 return {level:Math.min(STEPS,now.reduce((s,g)=>s+g.have,0)),goals:now.map(g=>({id:g.id,have:g.have,done:g.have>=NEED,gift:GIFTS[g.id]}))}
}
// Which still picture stands for the river outside the 3D view.
export const still=level=>level>=STEPS?3:level>=6?2:level>=3?1:0;
export const ABOUT='This river is yours. It gets cleaner with every activity you pass.|Sungai ini milik anda. Ia semakin bersih dengan setiap aktiviti yang anda lulus.';
export const NOTE='The river shows your progress. It is not a forecast for a real river.|Sungai ini menunjukkan kemajuan anda. Ia bukan ramalan untuk sungai sebenar.';
