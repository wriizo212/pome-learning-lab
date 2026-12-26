import {cases,tests,ranks,metrics,assets,score,simulate} from './shift-cases.mjs?v=shift41';

const labels=['Briefing','Field lab','Crew radio','Microverse','Plant builder','Case file','Record'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=n=>String(n).padStart(2,'0');
const b=(id,text,style='',disabled=false)=>`<button type="button" class="${style}" data-do="${id}" ${disabled?'disabled':''}>${text}</button>`;
const pills=(items,selected,id)=>`<div class="sh-row">${items.map((x,i)=>b(id+i,x,selected===i?'chosen':'')).join('')}</div>`;
const hint=text=>`<p class="sh-hint">${text}</p>`;
const title=(tag,text)=>`<small>${tag}</small><h2>${text}</h2>`;
const panel=(body,aside)=>`<div class="sh-cols"><section>${body}</section><aside>${aside}</aside></div>`;
const model=()=>`<div class="sh-model"><div class="sh-mount"></div><div class="sh-zoom">${b('out','−')}${b('in','+')}</div><span>Drag to rotate</span></div>`;
const values=items=>`<div class="sh-values">${items.map(([name,v])=>`<div><small>${name}</small><strong>${v}</strong></div>`).join('')}</div>`;
const micro=[
 ['Process route','Start at the inlet. The tall UASB vessel collects gas. The next stage adds oxygen, then solids settle.','Which stage receives air?',['Aeration','UASB','Screen']],
 ['Inside the UASB','Granules remain in the lower bed as gas rises. Use X-ray to follow the bubbles towards the separator.','What moves towards the gas collector?',['Biogas','Screenings','Sand']],
 ['Sludge granule','The coloured shapes represent a community of microorganisms. Their combined activity changes organic matter into simpler compounds and gas.','What is this granule?',['A microbial community','An air bubble','A pump impeller']],
 ['Gas molecules','Dark atoms represent carbon. White atoms are hydrogen and red atoms are oxygen. Rotate the two molecules and count the bonds around carbon.','Which gas has four hydrogen atoms?',['Methane','Carbon dioxide','Oxygen']]
];
const progress=['Collect','Bench','Readings','Evidence','Decision','Review'];
export const stages=['sample','bench','lab','detect','respond','debrief'];
export function tablet(s,u,env){
 const c=cases[s.index],n=s.history.length,grade=u.skills||{rank:Math.min(n,ranks.length-1),next:null},rank=ranks[grade.rank],xp=n*150+s.scan.length*25+s.plans.length*50;
 const step=stages.indexOf(s.stage),id='AB–'+pad(s.stage==='debrief'?n:n+1);
 const readings=()=>values(metrics.map(([m,unit],i)=>[m+(unit?' · '+unit:''),s.lab.includes(i)?c.readings[i]:'—']));
 const trail=()=>`<div class="sh-steps">${progress.map((l,i)=>`<div class="${i===step?'now':i<step?'done':''}"><i>${i<step?'✓':i+1}</i>${l}</div>`).join('')}</div>`;
 const nav=`<nav aria-label="Engineer tablet">${labels.map((x,i)=>b('tab'+i,`<em>${pad(i+1)}</em>${x}`,u.page===i?'chosen':'')).join('')}</nav>`;
 const field=b('field',s.stage==='sample'?'Find the basin ↗':'Find the bench ↗','primary');
 const questions=(q,opts,id,offset)=>`<h3>${q}</h3><div class="sh-stack">${opts.map((_,i)=>{const k=(i+offset)%opts.length;return b(id+k,opts[k])}).join('')}</div>`;
 function page(){
  if(u.quiz){
   const answers=s[u.quiz],i=answers.length,[q,...a]=tests[i];
   const k=u.quiz==='pre'?'Entry':'Exit';
   return panel(title(k+' assessment · '+(i+1)+' / '+tests.length,'Knowledge check')+questions(q,a.slice(0,3),'answer',(i*2+(u.quiz==='pre'?1:2))%3),'<h3>Your progress</h3><progress max="5" value="'+i+'"></progress>'+hint('Each response is recorded once on this device. Review the explanations in Record after your exit assessment.')+b('later','Save and return'))
  }
  if(u.page===0){
   const actions=[
    ['Collect a basin sample','Follow the gold marker to the walkway beside the aeration basin. Press G when you arrive.'],
    ['Carry the sample to the bench','Walk to the field bench or visit the 3D lab. Press G to log bottle '+id+'.'],
    ['Analyse '+id,'Use each instrument and record three independent observations.'],
    ['Investigate the incident','Inspect both crew records and compare them with your measurements.'],
    ['Decide what to do','Choose a response supported by the readings and crew records.'],
    ['Shift complete',c.why]
   ];
   const call=step<0? s.pre.length<tests.length?b('pre','Start entry check →','primary'):b('start','Start field round →','primary'):step<2?field:step===2?b('tab1','Open field lab →','primary'):step<5?b('tab5','Open case file →','primary'):b('next','Next case →','primary')+(s.post.length<5?b('post','Take exit check'):b('tab6','Review record'));
   const profile=`<small>Employee card · Level ${grade.rank+1}</small><h3>${rank}</h3><label>Call sign <input maxlength="24" placeholder="Your name" autocomplete="off" value="${esc(s.name)}"></label><progress value="${grade.rank}" max="6"></progress>${hint(grade.next?'Next rank · '+grade.next.name+' · needs '+grade.next.need.map(x=>({units:'reading units',evidence:'checking evidence',uncertainty:'explaining uncertainty',any:'any skill'})[x.skill]+' '+x.have+'/'+x.of).join(', '):grade.rank>5?'Senior rank achieved':'')}`;
   const brief=`<div class="sh-poster ${c.sky}"><small>FIELD SHIFT &nbsp; / &nbsp; CASE ${pad(s.index+1)} OF 08</small><h2>${c.title}</h2><span>${env.mode.integrated?'Resource recovery':'UASB + aerobic'} &nbsp; · &nbsp; ${['Daylight','Monsoon','Dusk'][['day','rain','dusk'].indexOf(c.sky)]}</span></div>`;
   return panel(brief+trail()+`<small>${step<0?'MIRA  /  DISPATCH':'OBJECTIVE  /  '+id}</small><h3>${step<0?'Your assignment':actions[step][0]}</h3><p>${step<0?c.brief:actions[step][1]}</p>${step<0?`<p class="aim"><span><b>Goal:</b> Describe how three treatment systems work.</span><span><b>Done when</b> you solve two cases.</span></p>`:''}<div class="sh-row">${call}${step<5?b("voice0","▷ Mira’s briefing"):""}</div>`,profile+
    '<small>Weather preview</small>'+pills(['Day','Rain','Dusk'],['day','rain','dusk'].indexOf(env.weather.mode),'sky')+hint('Preview changes lighting and rainfall. Recorded case readings stay fixed.')+b('visit','Visit 3D lab ↗','primary')+b('back','Return to the plant ↗')+hint('Press T in the 3D view to reopen your tablet.'))
  }
  if(u.page===1){
   const i=u.metric,complete=s.lab.includes(i);
   return panel(title('Virtual laboratory · '+id,metrics[i][2])+model()+pills(metrics.map(x=>x[0]),i,'meter'),'<small>Aeration basin</small><h3>Sample notebook</h3>'+readings()+
    ((s.signoffs||[]).some(r=>r.id===id)?hint('Verified with Nadia · '+s.signoffs.filter(r=>r.id===id).map(r=>metrics[r.metric][0]).join(', ')):s.lab.length?hint('Press H in the 3D lab to verify the latest reading with Nadia.'):'')+
    hint(['A second oxygen reading can help check the fixed sensor.','Compare acidity with the process log. pH has no units.','This reader uses a simulated, preprocessed vial. Reaction time is compressed.'][i])+
    (step<0?b('tab0','Start a shift to collect'):step<2?field:step>2?b('tab5','Compare evidence →','primary'):complete?b('meter'+[0,1,2].find(j=>!s.lab.includes(j)),'Next instrument →','primary'):b('measure',u.measuring?'Reading…':i===2?'Load vial & read':'Lower probe & read','primary',u.measuring))+
    b('visit','Visit 3D lab ↗')+hint('Illustrative measurements only. No discharge limits are assumed.'))
  }
  if(u.page===2){
   return title('Radio channel 04','Meet your crew')+(step>=0&&step<5?'<div class="sh-row">'+[c.log,c.meter].map((txt,j)=>b('dispatch'+j,'▷ '+txt.split(' • ')[0]+' · incident report')).join('')+'</div>':'')+hint('Call a colleague in the 3D plant. Use Sound on to hear the available voice lines.')+`<div class="sh-crew">${env.world.roles.map(({person,name,state},i)=>`<article><small>${pad(i+1)} &nbsp; ${name}</small><h3>${person}</h3><p>${esc(state.label||'On station')}</p>${b('radio'+i,env.visitor.isWalking()&&env.visitor.roleIndex()===i?'Your role':'Call '+person+' ↗','',env.visitor.isWalking()&&env.visitor.roleIndex()===i)}</article>`).join('')}</div>`
  }
  if(u.page===3){
   const [name,desc,q,opts]=micro[u.scale];
   return panel(title('Scale explorer · '+s.scan.length+' / 4',name)+model()+pills(['Plant','Tank','Microbes','Molecules'],u.scale,'scale')+
    '<div class="sh-row">'+b('pause','Freeze')+b('slow','Slow motion')+([1,2].includes(u.scale)?b('xray','X-ray'):'')+'</div>', '<small>Mira · field notes</small><p>'+desc+'</p>'+(s.scan.includes(u.scale)?'<h3>✓ Scan logged</h3><p>'+q+' '+opts[0]+'</p>'+b('scale'+((u.scale+1)%4),'Change scale →'):questions(q,opts,'scan',1+u.scale%2))+hint('Conceptual view. Sizes and colours are symbolic.')+b('fly','Launch Aqua One ↗'))
  }
  if(u.page===4){
   const r=simulate(s.chain);
   return panel(title('Design sandbox · 110 credits · 85 land units','Build a treatment train')+model()+
    '<div class="sh-row">'+assets.map(([name,cost],i)=>b('unit'+i,name+' · '+cost,'',s.chain.includes(i))).join('')+'</div>',
    '<small>Site layout</small><p>'+(s.chain.map(i=>assets[i][0]).join(' → ')||'Choose a unit to place it. The next one connects automatically.')+'</p>'+values([['Cost',r.cost],['Land',r.land],['COD out',r.cod],['Energy in',r.demand],['Recovery',r.recovery],['Removal',((1000-r.cod)/10)+'%']])+
    hint(r.issues[0]||'Layout fits the site. Save the design in your record.')+'<div class="sh-row">'+b('undo','Undo','',!s.chain.length)+b('reset','Clear')+b('save','Save plan','primary',!!r.issues.length)+'</div>'+hint('Game weights use inlet COD 1,000 mg/L. Recovery modules represent side streams. Scores illustrate trade-offs.'))
  }
  if(u.page===5){
   const items=[c.log,c.meter];
   const evid=items.map((text,i)=>s.logs.includes(i)?'<div class="sh-note">'+text+'<br>'+b('voice'+(i+1),'▷ Replay '+text.split(' • ')[0])+'</div>':b('log'+i,['Read shift log','Read instrument log'][i])).join('');
   const opts=[c,cases[(s.index+2)%8],cases[(s.index+5)%8]];
   return panel(title('Environmental detective · '+id,c.title)+'<p>'+c.brief+'</p>'+readings()+'<div class="sh-stack">'+evid+'</div>',
   step<3?'<h3>Evidence required</h3>'+hint('Collect a sample, then record all three readings before making a decision.')+b('tab0','Back to your objective'):
   step===5?'<h3>✓ Case closed</h3><p>'+c.why+'</p>'+b('tab0','Return to briefing','primary'):
   s.logs.length<2?hint('Open both records and compare them with your field measurements.'):
   step===3?questions('Which explanation fits best?',opts.map(o=>o.cause),'cause',(s.index+1)%3):questions('What should the team do next?',opts.map(o=>o.response),'respond',(s.index+2)%3))
  }
  const done=s.post.length===5;
  const chart='<div class="sh-chart"><small>Lecturer view · Assessment</small>'+[['Entry',s.pre],['Exit',s.post]].map(([k,a])=>'<label>'+k+'<progress value="'+a.filter(Boolean).length+'" max="5"></progress><b>'+a.filter(Boolean).length+'/5</b></label>').join('')+
   hint(done?'Score change · '+(score(s.post)-score(s.pre))+' percentage points. Review any missed concepts below.':'Attempted '+s.pre.length+' entry and '+s.post.length+' exit questions.')+'</div>';
  const badges=[['Field analyst',n>0||s.lab.length===3],['Investigator',n>0],['Microscopist',s.scan.length===4],['Designer',s.plans.length>0],['Shift lead',n>=3],['Director',n>=6]];
  return title('Learning record · '+esc(s.name||'Guest')+' · '+rank,'Shift report')+
   values([['Entry',s.pre.length===5?score(s.pre)+'%':'—'],['Exit',done?score(s.post)+'%':'—'],['Cases',n],['Scans',s.scan.length+'/4'],['Plans',s.plans.length],['XP',xp]])+
   chart+'<div class="sh-row">'+badges.filter(x=>x[1]).map(([badge])=>'<span class="sh-badge">✓ '+badge+'</span>').join('')+'</div>'+
   (n&&done?'<div class="sh-note"><small>Certificate of participation · POME Lab</small><h3>'+esc(s.name||'Guest')+'</h3>Completed '+n+' simulated field case(s) and both assessments.</div>':'')+
   '<div class="sh-row">'+(!done&&n?b('post','Take exit check','primary'):'')+b('print','Print / PDF')+b('csv','Export CSV')+'</div>'+
   hint('XP: 150 for a solved case, 25 for a scan, 50 for a saved layout. Rank comes from the skills you show, listed under My skills. This record stays on this browser. The CSV has a learner number and no name.')+
   s.history.map(h=>'<p class="sh-note">'+h.date+' · '+cases[h.id].title+' · '+h.errors+(h.errors===1?' retry':' retries')+'<br>'+cases[h.id].why+'</p>').join('')+
   s.plans.map((p,i)=>'<p>Layout '+(i+1)+' · '+p.map(j=>assets[j][0]).join(' → ')+' · COD out '+simulate(p).cod+' mg/L</p>').join('')+
   (done?tests.map(([q,a,,,why],i)=>'<p><b>'+q+'</b><br>Entry '+(s.pre[i]?'✓':'×')+' · Exit '+(s.post[i]?'✓':'×')+' · '+a+'. '+why+'</p>').join(''):'')+
   (u.reset?b('confirm','Erase local record & start again')+b('cancel','Cancel'):b('new','Erase this shift record'))
 }
 return `<header><strong><i>◈</i> POME LAB</strong><span>${rank} &nbsp; / &nbsp; ${xp} XP</span>${b('back','Close ×')}</header><div class="sh-layout">${nav}<main>${page()}<output role="status">${esc(u.msg)}</output></main></div>`
}
