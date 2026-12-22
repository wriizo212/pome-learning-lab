// Each role offers a short field observation, a choice, and an explanation.
export const shifts=[
 {voice:0,job:'screen',hello:"Hey, I'm Azlan. See that gold sheen between the baffles? That's what I'm skimming off.",
 work:"The baffles slow the flow. I lift out floating oil and fibre before they reach the first pond.",
 rain:"Look at that waterline! With less room above the water, another surge could carry waste over the bank.",
 ask:"Where does the oil go?",question:"Imagine a drop of oil drifting in with the water. Where would you expect to find it?",
 choices:["At the surface","In the bottom sludge"],correct:0,
 yes:"Exactly. Most free oil is lighter than water. Watch the slick break apart as I skim it.",
 no:"Heavy grit settles there. Free oil is less dense, so look for it floating up here.",
 task:"Grab the rake beside the trap. Face the yellow rail and press F. Watch the floating pieces disappear.",
 thanks:"Nice work! See the clear patch? More oil will drift in as the mill keeps running."},
 {voice:1,job:'sample',hello:"Hi, I'm Mei Ling. Come and look at the sample bench. The colour only tells us part of the story.",
 work:"I collect a sample and check the oxygen and pH. Oxygen demand needs a separate lab test.",
 rain:"That brown plume worries me. More organic matter means more oxygen gets used up downstream.",
 ask:"Can we trust the colour?",question:"Suppose the final sample looks clear. What would you do before deciding if it can leave the mill?",
 choices:["Trust the colour","Check the test results"],correct:1,
 yes:"Good call. Dissolved pollution can be invisible. We compare the results with the limits for this site.",
 no:"Clear water can still contain dissolved waste. We need the test results before we can judge it.",
 task:"Take the bottle from the bench. Fill it on the aerobic bank with F, then return to the bench and press E.",
 thanks:"Thanks! Compare that result with a sample from the first pond. Look at how much the oxygen demand changes."},
 {voice:2,job:'power',hello:"I'm Ravi. Hear that hum? That's the transfer pump. I check its readings against the shift log.",
 work:"I compare the flow meter with pond levels. If the flow rises, the water has less time here.",
 rain:"The level is high. A sudden rush can push partly treated water through the system much too soon.",
 ask:"Why does flow matter?",question:"If twice as much water enters the same pond each hour, what happens to the average time it spends here?",
 choices:["It doubles","It halves"],correct:1,
 yes:"Right. Same volume, twice the flow, half the time. That's why we track both level and flow.",
 no:"Think of a queue moving twice as fast. At the same volume, water spends about half as long here.",
 task:"Head to the pump house door and press E. Look for the flow reading and the level in the first pond.",
 thanks:"Great. Notice the pump uses electricity, but the open ponds aren't capturing gas to make any."},
 {voice:3,job:'cake',hello:"Hi, I'm Siti. See those ridges? The dark patches are still wet underneath.",
 work:"I turn the sludge on the drying bed. Water drains away and the exposed surface dries in the sun.",
 rain:"The rain is soaking the beds again. Even the cake that looked dry on top is getting heavy.",
 ask:"Why remove sludge?",question:"What happens to the pond if we let sludge build up on the bottom for years?",
 choices:["Less room for water","More room for water"],correct:0,
 yes:"Exactly. Sludge takes up useful space. The same flow now passes through in less time.",
 no:"The bank stays the same height. As the bottom fills up, there's less space left for water.",
 task:"Find the shovel beside the drying beds. Press F at the edge to expose a strip of wet sludge.",
 thanks:"That's it! The darker strip is freshly turned. Now the sun can reach it."},
 {voice:4,job:'gas',hello:"I'm Farid. See those bubbles breaking through the crust? There's more than one gas in there.",
 work:"I check the air above the open pond. My detector can pick up gases that we can't see.",
 rain:"The wind has shifted with the rain. I still rely on the detector, even if the smell has gone.",
 ask:"Which gas smells?",question:"That rotten egg smell near the first pond. Do you think it's methane or hydrogen sulphide?",
 choices:["Methane","Hydrogen sulphide"],correct:1,
 yes:"That's right. Methane has no smell. And smell alone can't tell us whether the air is safe.",
 no:"Methane is odourless. Hydrogen sulphide gives that smell, but our noses aren't reliable detectors.",
 task:"Pick up the detector by the pump house. On the first bank, press F to see a simulated reading.",
 thanks:"Good. Compare the readings at different spots. The open pond is where most of our gas escapes."},
 {voice:6,hello:"Hey, I'm Joko. Look up, just below the fronds. Can you spot the orange fruit?",
 work:"I collect the ripe bunches and loose fruit. The mill presses the fruit for oil, and that process also produces wastewater.",
 rain:"See the water running off the track? A storm adds water to the ponds as well as the fields.",
 ask:"How do you tell it's ripe?",question:"Which clue would you look for under a palm that's ready to harvest?",
 choices:["Loose ripe fruit","A bare trunk"],correct:0,
 yes:"You've got it! Some ripe fruitlets detach naturally. We collect those along with the bunch.",
 no:"Look closer to the ground. A few fallen ripe fruitlets are a much better clue."},
 {voice:7,hello:"Hi, I'm Ali. This stretch of river is where I fish. What happens up at the mill matters down here.",
 work:"I watch the fish and the current. For actual water quality, I ask the team for the oxygen readings.",
 rain:"See that dark streak coming from the outlet? After an overflow, the oxygen can drop and the fish move away.",
 ask:"Why do the fish leave?",question:"After a spill, tiny organisms start breaking down the waste. What do they use up that fish also need?",
 choices:["Dissolved oxygen","Oil"],correct:0,
 yes:"Exactly. That's why a change upstream can affect the whole fishing spot, even after the colour fades.",
 no:"Fish need oxygen dissolved in the water. When microbes use it up, fish struggle to breathe."}
];
export const fieldNotes={
 'ponds:ch4':['Methane','Microbes in oxygen-free sludge produce methane. In an uncovered pond it escapes into the air instead of being collected.'],
 'ponds:h2s':['Hydrogen sulphide','This gas can form in oxygen-free water. It can smell like rotten eggs. The green markers show its path through the air.'],
 'ponds:transfer':['Transfer chamber','Water passes between ponds through a pipe. The grille gives access to the chamber and the moving streaks show the direction of flow.'],
 'ponds:weir':['V-notch weir','A triangular opening concentrates the flow. The water level upstream of the notch helps the team estimate the discharge rate.'],
 'ponds:sludge pump':['Floating sludge pump','This pump floats on the anaerobic pond. It lifts settled sludge through a hose to the drying bed, which leaves more room for water.'],
 'ponds:gauge':['Level staff','Read the waterline against the bands. Switch on the storm to see the gap between the water and the bank shrink.'],
 'ponds:danger':['Deep water','The sloping banks lead into deep wastewater. Stay on the crest to inspect the water.'],
 'ponds:notice':['Effluent ponds','These are treatment ponds. Only authorised workers enter the operating area.'],
 'ponds:caution':['Biogas warning','Methane escapes from these open ponds. Workers monitor the air for methane and hydrogen sulphide.'],
 'ponds:palm':['Oil palm','The long leaves are fronds. Bunches of oil-rich fruit grow close to the trunk below the crown. Milling this fruit produces oily wastewater.'],
 'ponds:oil':['Floating oil','Free oil collects on the surface between the baffles. Use the skimming rake from the front of the trap to remove it.'],
 'ponds:aerator':['Paddle wheel aerator','The motor turns a shaft between two floats. Paddles lift water into the air and mix oxygen into the pond.'],
 'ponds:bench':['Field bench','Take the bottle, collect a sample and bring it back here. The simulation combines field readings with illustrative laboratory results.']
};
const farewell=[
 "All right, back to the oil trap for me!",
 "See you at the bench!",
 "I'll be at the pump house if you need me.",
 "Thanks for stopping by the beds!",
 "Stay safe on the banks.",
 "See you under the palms!",
 "Thanks for looking out for our river."
];
const passing=[
 "Can I get through to the inlet?",
 "Careful, I've got a sample here!",
 "Mind if I get past to check the pump?",
 "A little room for the barrow, please!",
 "Excuse me, I'm on my rounds.",
 "Let me through to the palms, please.",
 "Mind if I pass? I'm heading down the bank."
];
export function pondTalk({quests,renderQuests,isPolluted}){
 return shifts.map((d,i)=>{
  const q=quests[d.job];
  return {bye:farewell[i],passing:passing[i],start:()=>isPolluted()?d.rain:d.hello,work:d.work,question:d.question,yes:d.yes,no:d.no,
   task:()=>{q.on=true;renderQuests();return d.task},thanks:d.thanks,
   options:id=>id==='question'?[...d.choices.map((label,i)=>[label,i===d.correct?'yes':'no']),['Back','start'],['Bye','end']]:
    [['What are you checking?','work'],[d.ask,'question'],...(q?[q.done?['I finished the job.','thanks']:['Can I help?','task']]:[]),['Bye','end']]
  }
 })
}
