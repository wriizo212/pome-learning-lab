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
 "Look at the boundary again. Follow the top of the dark layer, not the surface of the water."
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
