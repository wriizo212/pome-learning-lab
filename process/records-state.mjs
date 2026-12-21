// Independent example reports. These are not inferred from optical signals.
const cod={A:420,B:680,C:260,D:870};
export const prompts=[
 "These samples also have separate reports for chemical oxygen demand. Which one do you predict has the lower value?",
 "Let's check your prediction. Choose a sample on the printer.",
 "One report is ready. Print the other one, so we can compare them.",
 "Read the chemical oxygen demand on both reports. Which sample has the lower value?",
 "Find the gap between the two readings, in milligrams of oxygen per litre.",
 "Could you use light transmission alone to predict chemical oxygen demand for the next sample?",
 "Good catch. The clearer sample had higher oxygen demand. Dissolved material can still contribute to that result.",
 "The clearer sample had lower oxygen demand this time. Another pair could show the opposite pattern.",
 "Read the numbers marked C O D. The percentages belong to the light test.",
 "Subtract the smaller reading from the larger one. Keep the same units.",
 "Light and chemical oxygen demand tell us different things. We need an independent result."
];
export function recordCase(task){
 const rows=task.samples.map(s=>({...s,cod:cod[s.name]}));
 if(rows.length!==2||rows.some(r=>!Number.isFinite(r.cod))||rows[0].name===rows[1].name)throw Error('Invalid sample pair');
 const low=Number(rows[0].cod>rows[1].cod);
 const gap=rows[1-low].cod-rows[low].cod;
 const sum=rows[0].cod+rows[1].cod;
 const options=[sum/2,sum];
 options.splice((rows[0].end/50)%3,0,gap);
 return {rows,low,gap,options,agrees:rows[low].percent>rows[1-low].percent}
}
export function recordCSV(task){
 return ['sample,settled_mL,transmitted_percent,COD_mg_O2_per_L,source',
  ...task.rows.map(r=>[r.name,r.end,r.percent,r.cod,'simulated practice'].join(','))].join('\r\n')+'\r\n'
}
function ease(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
export function pressPose(t,out={}){
 out.look=ease(t/.32)*ease((2.82-t)/.52);
 out.reach=ease((t-.1)/.56)*ease((1.6-t)/.49);
 out.drop=ease((t-.66)/.16)*ease((1.11-t)/.14);
 out.feed=ease((t-1.02)/1.32);
 out.done=t>=2.82;
 return out
}
