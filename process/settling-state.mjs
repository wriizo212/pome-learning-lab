// Illustrative volumes only. This exercise never supplies a Field Shift reading.
export const scenarios=[
 {name:'A',end:300,rate:3.8},{name:'B',end:550,rate:2.3},{name:'C',end:200,rate:4.6},
 {name:'D',end:450,rate:2.9}
];
export const lines=[
 "Let's watch the particles settle. Where do you think the dark layer will end up?",
 "Watch the boundary between the two layers. You can pause or move the clock.",
 "Slide the gold marker to the top of the dark layer. Each small tick is fifty millilitres.",
 "That looks right. What can we actually tell from this reading?",
 "We can see the volume of settled material. We still need a separate test for dissolved pollutants.",
 "Look at the boundary again. Follow the top of the dark layer, not the surface of the water.",
 "Two samples, one clock. Which will have the smaller dark layer after thirty minutes? Make a prediction.",
 "Watch both boundaries. Pause the clock or drag the time control to compare the samples.",
 "Now read the two scales. What is the difference between the settled volumes?",
 "Read each dark layer in millilitres. Subtract the smaller volume from the larger one.",
 "Good comparison. The gap tells us how much the settled volumes differ. It cannot tell us which sample is safer.",
 "Notice how the gap changes over time. Try the next pair to test your prediction."
];
export function volume(sample,minute){
 const t=Math.max(0,Math.min(30,minute))/30;
 const progress=Math.expm1(-sample.rate*t)/Math.expm1(-sample.rate);
 return 1000-(1000-sample.end)*progress
}
export function verdict(sample,minute,reading){
 if(minute<30)return 'wait';
 if(reading===sample.end)return 'ok';
 return reading>sample.end?'lower':'raise'
}

export function pairCase(index){
 const [left,right]=[[0,1],[3,2],[1,3],[2,0],[3,0],[1,2]][index%6].map(k=>scenarios[k]);
 const gap=Math.abs(left.end-right.end),correct=left.end<right.end?0:1;
 const choices=[gap,left.end+right.end,Math.max(left.end,right.end)];
 const slot=(index*2+1)%3;
 return {left,right,correct,gap,slot,options:choices.map((_,i)=>choices[(3+i-slot)%3])}
}
