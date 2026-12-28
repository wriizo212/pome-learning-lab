/*
 POME Lab · Mill Arcade games. Five games, five different mechanics:
  - POME Rescue: a real-time storm defence (pick the right tool before incidents expire)
  - Build the Treatment Train: a pipe puzzle you assemble, then run
  - Biogas Mission: a live control room (keep the digester healthy and the power on)
  - POME Manager Challenge: a three-year card strategy game with a budget
  - Quiz Arena: ten questions with a second try, a reason for each wrong answer and combos
 Each game states the job and the learning goal, gives free clues, says why a choice was
 wrong and lists what to review at the end. The clock is off unless the learner turns it on.
 Every game exposes up to four main actions as [data-answer="0..3"] so the keyboard (1-4)
 and the camera gesture controls work in all of them. Numbers are game values for
 learning, not plant data. Written for secondary-school (SMK) learners.
*/
(() => {
  'use strict';
  // New text is written once as 'English|Bahasa Melayu' and handed to the page translator.
  let words = []; const told = new Set();
  const tell = () => { if (!words.length) return; if (window.pomeWords) window.pomeWords(words); else (window.pomeWordsWaiting ??= []).push(words); words = []; };
  const L = t => { const i = t.indexOf('|'), en = t.slice(0, i); if (!told.has(en)) { told.add(en); words.push([en, t.slice(i + 1)]); if (ready) tell(); } return en; };
  let ready = false;
  const games = [
    {id:'rescue', icon:'⛈️', title:'POME Rescue', subtitle:'Storm night: stop the pond overflowing and save the river.'},
    {id:'train', icon:'🧩', title:'Build the Treatment Train', subtitle:'Snap the plant together in the right order, then switch it on.'},
    {id:'biogas', icon:'🎛️', title:'Biogas Mission', subtitle:'Run the control room and keep the power on.'},
    {id:'manager', icon:'🃏', title:'POME Manager Challenge', subtitle:'Three years, one budget: build the best mill.'},
    {id:'arena', icon:'⚡', title:'Quiz Arena', subtitle:L('Ten questions. Correct your mistakes and build a combo.|Sepuluh soalan. Betulkan kesilapan dan bina kombo.')}
  ];

  /* ---------- tiny DOM helpers ---------- */
  function h(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v;
      else if (k === 'style') n.style.cssText = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return n;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Write text only when it changes (loops run every frame; rewriting would rebuild icons and translations).
  const setText = (el, v) => { if (el._t !== v) { el._t = v; el.textContent = v; } };
  const shuffle = list => { const c = list.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(ArcadeLevel.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  function meter(label, icon) {
    const fill = h('i'), value = h('b');
    const root = h('div', {class: 'g-meter'}, h('span', {}, icon + ' ' + label), h('div', {class: 'g-bar'}, fill), value);
    return {root, set(v, text, tone) { fill.style.width = clamp(v, 0, 100) + '%'; value.textContent = text ?? Math.round(v) + '%'; root.dataset.tone = tone || ''; }};
  }
  // A simple loop that keeps running while the tab is visible and stops on destroy.
  function loop(step) {
    let last = performance.now(), id = 0, live = true;
    const run = now => { if (!live) return; const dt = Math.min(.25, (now - last) / 1000); last = now; if (!document.hidden) step(dt * (window.__gameSpeed || 1)); /* __gameSpeed: test hook only */ id = requestAnimationFrame(run); };
    id = requestAnimationFrame(run);
    return () => { live = false; cancelAnimationFrame(id); };
  }

  let clockOn = false;
  window.addEventListener('pome-pass', () => { clockOn = false; });
  // Clue button and the list of things to review, the same in every game.
  function coach(root, api, clue) {
    const notes = new Map(), level = ArcadeLevel.level, line = document.getElementById('feedback'); let told = '', seen = '', since = 0;
    const button = h('button', {class: 'g-ghost g-clue', onclick: () => { const c = clue(); if (c) api.feedback([L('Clue:|Petunjuk:'), c], 'clue'); }}, L('Show a clue|Tunjuk petunjuk'));
    // Level 1 tells the clue by itself when nothing else is being said; level 3 has none.
    if (level === 3) { button.remove(); button.classList.add('g-none'); }
    const watch = level === 1 ? setInterval(() => { if (!button.isConnected) { clearInterval(watch); return; } const said = line.textContent.trim(), now = performance.now(); if (said !== seen) { seen = said; since = now; } if (button.hidden) return; const c = clue(); if (c && (!said || c !== told && now - since > 4500 && !line.classList.contains('bad'))) { told = c; api.feedback([L('Clue:|Petunjuk:'), c], 'clue'); } }, 500) : 0;
    return {
      button, stop() { clearInterval(watch); }, get size() { return notes.size; },
      wrong(title, why) { if (!notes.has(title)) notes.set(title, why); },
      finish() {
        clearInterval(watch); button.remove(); if (!notes.size) return;
        root.append(h('section', {class: 'g-review'}, h('h3', {}, L('Look at these again|Lihat semula perkara ini')), h('ul', {}, [...notes].slice(0, 6).map(([t, w]) => h('li', {}, h('b', {}, t), h('span', {}, w))))));
      }
    };
  }

  /* =========================================================================
     1. POME RESCUE · storm defence in real time
     ========================================================================= */
  function rescue(root, api) {
    const uses = {small: 3, medium: 4, large: 5}[api.scenario] || 4;
    const S = {t: 0, end: clockOn ? 90 : 60, right: 0, pond: 52, river: 100, storage: uses, cooldown: 0, score: 0, next: 4, active: [], solved: 0, missed: 0, over: false, picked: null, done: []};
    const TOOLS = [
      {icon: '🛢️', name: 'Storage tank', hint: 'Lowers the pond', does: L('The storage tank only makes room in the pond.|Tangki simpanan hanya mengosongkan ruang dalam kolam.')},
      {icon: '🧽', name: 'Oil skimmer', hint: 'Removes floating oil', does: L('The skimmer only takes oil off the top of the water.|Pengaut minyak hanya mengambil minyak di permukaan air.')},
      {icon: '🧪', name: 'Test kit', hint: 'Measures DO and BOD', does: L('The test kit gives a reading. It does not remove or hold anything back.|Kit ujian memberi bacaan. Ia tidak membuang atau menahan apa-apa.')},
      {icon: '🧱', name: 'Sludge barrier', hint: 'Stops sludge washing away', does: L('The barrier only holds sludge in place.|Penghadang hanya menahan enap cemar di tempatnya.')}
    ];
    const INCIDENTS = [
      {at: 'oil', stage: 'intake', icon: '🛢️', need: L('This oil is floating. It has to be taken off the surface.|Minyak ini terapung. Ia perlu diambil dari permukaan.'), title: 'Oil slick at the inlet', tool: 1, fact: 'Oil floats and stops oxygen getting into water. Skim it early. The oil can even be sold.'},
      {at: 'fish', stage: 'river', icon: '🐟', need: L('We do not know yet how much oxygen is left in the river. Measure it first.|Kita belum tahu baki oksigen dalam sungai. Ukur dahulu.'), title: 'Fish gasping downstream', tool: 2, fact: 'Test dissolved oxygen (DO) and BOD. Rotting waste uses up the oxygen that fish need.'},
      {at: 'foam', stage: 'polish', icon: '🫧', need: L('Foam alone does not tell us the cause. A reading is needed first.|Buih sahaja tidak memberitahu puncanya. Bacaan diperlukan dahulu.'), title: 'Brown foam on the basin', tool: 2, fact: 'Foam can mean the bacteria are stressed. Test the water before anything leaves the plant.'},
      {at: 'sludge', stage: 'sludge', icon: '🟫', need: L('The sludge is moving towards the drain. It has to be held back.|Enap cemar sedang bergerak ke longkang. Ia perlu ditahan.'), title: 'Sludge sliding in the rain', tool: 3, fact: 'Rain can wash sludge into drains. Contain it, so the pollution does not just move somewhere else.'},
      {at: 'villager', stage: 'river', icon: '🧑‍🌾', need: L('Looking is not enough to answer this. A measured number is needed.|Melihat sahaja tidak cukup untuk menjawabnya. Nombor yang diukur diperlukan.'), title: 'Villager: “Is the river safe?”', tool: 2, fact: 'Only a test can tell. Clear-looking water can still have a high BOD.'},
      {at: 'grease', stage: 'intake', icon: '🧴', need: L('Grease is a kind of oil. It has to be taken off before it blocks the pump.|Gris ialah sejenis minyak. Ia perlu dibuang sebelum menyumbat pam.'), title: 'Grease blocking the screen', tool: 1, fact: 'Fat and oil clog pumps and screens. Removing them protects the rest of the plant.'}
    ];
    const pondM = meter('Pond level', '🌊'), riverM = meter('River health', '🐟');
    const clock = h('div', {class: 'g-clock'}), rain = h('div', {class: 'g-rain'});
    const list = h('div', {class: 'rescue-incidents', 'aria-live': 'polite'});
    const tools = TOOLS.map((tool, i) => h('button', {class: 'g-tool', 'data-answer': i, onclick: () => use(i)}, h('kbd', {}, String(i + 1)), h('span', {class: 'g-tool-icon'}, tool.icon), h('b', {}, tool.name), h('small', {}, tool.hint)));
    const storeLabel = h('em');
    tools[0].append(storeLabel);
    const urgent = () => S.active.find(a => a.at === S.picked) || S.active.slice().sort((a, b) => a.left - b.left)[0];
    const help = coach(root, api, () => urgent()?.need || L('No alert now. Watch the pond level and keep room for more rain.|Tiada amaran sekarang. Perhatikan aras kolam dan sediakan ruang untuk hujan.'));
    root.append(h('div', {class: 'g-hud rescue-hud'}, clock, rain, help.button), h('div', {class: 'g-meters'}, pondM.root, riverM.root), list, h('div', {class: 'g-tools'}, tools));
    api.focus('intake');
    function spawn(kind) {
      const pick = kind || shuffle(INCIDENTS.filter(x => !S.active.some(a => a.title === x.title)))[0];
      if (!pick) return;
      const card = h('div', {class: 'rescue-card'}, h('span', {class: 'rescue-icon'}, pick.icon), h('b', {}, pick.title), h('i', {class: 'rescue-timer'}));
      card.addEventListener('click', () => choose(pick.at));
      const item = {...pick, left: pick.urgent ? 7 : 9, total: pick.urgent ? 7 : 9, card};
      S.active.push(item); list.append(card); api.focus(pick.stage); api.sound('alarm');
    }
    // An alert can be chosen on its card or at its place in the picture; the tools then work on that one.
    function choose(at) {
      const a = S.active.find(x => x.at === at); if (!a || S.over) return;
      S.picked = S.picked === at ? null : at; for (const x of S.active) x.card.classList.toggle('picked', x.at === S.picked);
      api.sound('tick'); if (S.picked) api.feedback([a.title, '—', L('Which tool solves this?|Alat manakah menyelesaikannya?')]);
    }
    function solve(item) {
      S.done.push(item.at); setTimeout(() => S.done.splice(S.done.indexOf(item.at), 1), 6000); if (S.picked === item.at) S.picked = null;
      S.active.splice(S.active.indexOf(item), 1); S.solved++; if (!item.slips) S.right++; S.score += 100 + Math.round(item.left * 10);
      item.card.classList.add('solved'); setTimeout(() => item.card.remove(), 450);
      api.feedback('✔ ' + item.fact, 'good'); api.sound('good'); api.log(TOOLS[item.tool].name + ' → ' + item.title, true, item.fact);
    }
    function use(i) {
      if (S.over) return;
      const chosen = S.active.find(a => a.at === S.picked), need = chosen ? chosen.tool === i ? chosen : null : S.active.find(a => a.tool === i);
      if (i === 0) {
        if (S.storage <= 0 || S.cooldown > 0) { api.feedback(S.storage <= 0 ? 'The storage tank is full. Keep the river safe with your other tools.' : 'The pump is still moving water. Wait a moment.', 'bad'); api.sound('bad'); return; }
        S.storage--; S.cooldown = 6; S.pond = Math.max(0, S.pond - 24); api.sound('good');
        if (need) solve(need); else { const a = urgent(); api.feedback(['Water pumped into the storage tank. The pond has room again.', a && L('The alert is still waiting.|Amaran itu masih menunggu.')], 'good'); }
        return;
      }
      if (need) { solve(need); return; }
      S.river = Math.max(0, S.river - 3); api.sound('bad');
      const open = urgent();
      if (open) {
        open.slips = (open.slips || 0) + 1; help.wrong(open.title, open.need);
        api.feedback([L('Not this tool.|Bukan alat ini.'), TOOLS[i].does, open.need], 'bad'); api.log(TOOLS[i].name + ' → ' + open.title, false, open.need); return;
      }
      api.feedback('Nothing needs the ' + TOOLS[i].name.toLowerCase() + ' right now. Read the alerts first.', 'bad');
    }
    const stop = loop(dt => {
      if (S.over) return;
      S.cooldown = Math.max(0, S.cooldown - dt);
      // Without the clock the storm waits while an alert is open, so there is time to think.
      const hold = !clockOn && S.active.length > 0; if (hold) dt = 0;
      S.t += dt;
      const storm = .55 + .9 * (S.t / S.end) + (Math.sin(S.t * .7) > .85 ? .8 : 0);
      S.pond += storm * dt * 1.15;
      if (S.pond >= 100) { S.pond = 100; S.river -= 5 * dt; riverM.root.classList.add('shake'); } else riverM.root.classList.remove('shake');
      if (S.pond > 86 && S.storage > 0 && !S.active.some(a => a.tool === 0)) spawn({at: 'full', stage: 'intake', icon: '🌊', need: L('The pond needs room now, before it spills into the river.|Kolam memerlukan ruang sekarang, sebelum melimpah ke sungai.'), title: 'Pond almost full!', tool: 0, urgent: true, fact: 'Storage buys time in a storm. An overflow sends untreated POME straight to the river.'});
      S.next -= dt; if (S.next <= 0) { spawn(); S.next = clockOn ? 8 + ArcadeLevel.random() * 4 - S.t / 30 : 5; }
      for (const a of S.active.slice()) {
        a.left -= dt; a.card.querySelector('.rescue-timer').style.setProperty('--p', clamp(a.left / a.total, 0, 1));
        if (a.left <= 0) {
          help.wrong(a.title, a.need);
          S.active.splice(S.active.indexOf(a), 1); if (S.picked === a.at) S.picked = null; S.missed++; S.river -= a.tool === 0 ? 8 : 12; a.card.classList.add('missed'); setTimeout(() => a.card.remove(), 450);
          api.feedback('✖ Too late: ' + a.title.toLowerCase() + '. ' + a.fact, 'bad'); api.sound('bad'); api.log('Missed: ' + a.title, false, a.fact);
        }
      }
      S.river = clamp(S.river, 0, 100);
      pondM.set(S.pond, Math.round(S.pond) + '%', S.pond > 86 ? 'bad' : S.pond > 70 ? 'warn' : '');
      riverM.set(S.river, Math.round(S.river) + '%', S.river < 40 ? 'bad' : S.river < 70 ? 'warn' : 'good');
      const left = Math.max(0, Math.ceil(S.end - S.t));
      setText(clock, hold ? L('The storm waits for you|Ribut menunggu anda') : '⏱ Storm ends in 0:' + String(left).padStart(2, '0'));
      setText(rain, storm > 1.4 ? '🌧️🌧️🌧️ Heavy rain' : storm > 1 ? '🌧️🌧️ Rain' : '🌦️ Drizzle');
      setText(storeLabel, S.cooldown > 0 ? 'pumping…' : S.storage + ' left');
      tools[0].disabled = S.storage <= 0;
      root.dataset.wait = String(hold);
      api.model({success: S.river >= 45, storm: clamp(.35 + .65 * S.t / S.end, 0, 1), play3d: view()});
      api.progress('Storm ' + Math.round(S.t / S.end * 100) + '% · Score ' + S.score, Math.min(5, 1 + Math.floor(S.t / S.end * 5)), 5);
      if (S.t >= S.end && !S.active.length || S.t >= S.end && clockOn || S.river <= 0) end();
    });
    const view = () => ({id: 'rescue', pond: S.pond, river: S.river, storage: S.storage, uses, pumping: S.cooldown > 0, storm: S.over ? 0 : clamp(.35 + .65 * S.t / S.end, 0, 1), picked: S.picked, done: S.done, alerts: S.over ? [] : S.active.map(a => ({at: a.at, left: clamp(a.left / a.total, 0, 1)}))});
    function end() {
      S.over = true; stop(); api.model({storm: 0, play3d: view()});
      const n = S.river >= 75 ? 3 : S.river >= 45 ? 2 : S.river > 0 ? 1 : 0;
      api.sound(n >= 2 ? 'win' : 'bad');
      help.finish();
      api.finish(`${stars(n)} River health ${Math.round(S.river)}% · ${S.solved} alerts solved, ${S.missed} missed · score ${S.score}. · Right on the first try: ${S.right} of ${S.solved + S.missed}`,
        n >= 2 ? 'You kept the river alive through the storm. Ponds have little spare room, which is why storage and quick action matter.' : 'The river suffered. Open ponds overflow in storms; covered tanks and storage give the plant more control.');
    }
    return {key: use, spot(w) { const [what, v] = w.split(':'); if (what === 'alert') choose(v); if (what === 'tool') use(+v); return true; }, state: () => ({locked: S.over, finished: S.over}), destroy: () => { S.over = true; stop(); api.model({storm: 0}); }};
  }

  /* =========================================================================
     2. BUILD THE TREATMENT TRAIN · pipe puzzle, then run it
     ========================================================================= */
  function train(root, api) {
    const TILES = {
      screen: {icon: '🧹', order: L('Fibre and oil would block the next tank, so they come out first.|Serat dan minyak akan menyumbat tangki seterusnya, jadi keduanya dibuang dahulu.'), lane: L('It cleans the raw water, so it belongs on the water line.|Ia membersihkan air mentah, jadi tempatnya di laluan air.'), name: 'Screen & oil trap', line: 'water', at: 0, stage: 'intake', fact: 'Screens catch fibre and shell; the oil trap skims oil. Both protect the pumps.'},
      cool: {icon: '❄️', order: L('Water at 80 °C would harm the digester bacteria. Cool it after screening and before the digester.|Air 80 °C akan merosakkan bakteria pencerna. Sejukkan selepas ditapis dan sebelum pencerna.'), lane: L('It cools the raw water, so it belongs on the water line.|Ia menyejukkan air mentah, jadi tempatnya di laluan air.'), name: 'Cooling tank', line: 'water', at: 1, stage: 'intake', fact: 'Raw POME is about 80 °C. The digester bacteria like it near 37 °C, so it is cooled first.'},
      digester: {icon: '🦠', order: L('The digester needs water that is already screened and cooled. The air basin comes after it.|Pencerna memerlukan air yang sudah ditapis dan disejukkan. Besen udara datang selepasnya.'), lane: L('Gas and sludge come out of it, but the water goes in. Put it on the water line.|Gas dan enap cemar keluar daripadanya, tetapi air yang masuk. Letakkan di laluan air.'), name: 'UASB digester', line: 'water', at: 2, stage: 'digester', fact: 'No air inside: bacteria eat the waste and make biogas. Most of the pollution goes here.'},
      aeration: {icon: '💨', order: L('Air comes last. Most of the waste must be removed without air first.|Udara datang akhir sekali. Kebanyakan sisa perlu dibuang tanpa udara dahulu.'), lane: L('It puts air into water, so it belongs on the water line.|Ia memasukkan udara ke dalam air, jadi tempatnya di laluan air.'), name: 'Aeration basin', line: 'water', at: 3, stage: 'polish', fact: L('Air bubbles feed other bacteria that break down most of what is left. The water is still tested before it is released or reused.|Buih udara membekalkan oksigen kepada bakteria lain yang menguraikan kebanyakan baki sisa. Air masih diuji sebelum dilepaskan atau diguna semula.')},
      scrubber: {icon: '🧽', order: L('H₂S would corrode the engine, so clean the gas before it gets there.|H₂S akan mengakis enjin, jadi bersihkan gas sebelum sampai ke situ.'), lane: L('It cleans gas, not water or sludge.|Ia membersihkan gas, bukan air atau enap cemar.'), name: 'H₂S scrubber', line: 'gas', at: 0, stage: 'gas', fact: 'Hydrogen sulphide smells of rotten eggs and corrodes engines. Scrub it out first.'},
      engine: {icon: '⚡', order: L('The engine must get clean gas, so it comes after the scrubber.|Enjin mesti menerima gas bersih, jadi ia datang selepas pencuci gas.'), lane: L('An engine burns gas, so it belongs on the gas line.|Enjin membakar gas, jadi tempatnya di laluan gas.'), name: 'Gas engine', line: 'gas', at: 1, stage: 'gas', fact: 'Burning the methane turns a greenhouse gas into electricity for the mill.'},
      press: {icon: '🗜️', order: L('Press the water out first. Very wet sludge is hard to compost.|Perah airnya dahulu. Enap cemar yang terlalu basah sukar dikompos.'), lane: L('It squeezes sludge, so it belongs on the sludge line.|Ia memerah enap cemar, jadi tempatnya di laluan enap cemar.'), name: 'Screw press', line: 'sludge', at: 0, stage: 'sludge', fact: 'Squeezes water out of the sludge so it is lighter and easier to handle.'},
      compost: {icon: '🌱', order: L('Composting needs drier sludge, so it comes after the press.|Pengomposan memerlukan enap cemar yang lebih kering, jadi ia datang selepas pemerah.'), lane: L('It turns sludge into fertiliser, so it belongs on the sludge line.|Ia menukar enap cemar menjadi baja, jadi tempatnya di laluan enap cemar.'), name: 'Compost with EFB', line: 'sludge', at: 1, stage: 'sludge', fact: 'Sludge mixed with empty fruit bunches becomes fertiliser for the palms, after a quality check.'},
      river: {icon: '🚫', name: 'Pipe to river', decoy: true, fact: 'Never! Raw POME would use up the river’s oxygen and kill the fish.'},
      pond: {icon: '🌫️', name: 'Open-air pond', decoy: true, fact: 'Open ponds let methane escape to the air. This plant captures it instead.'}
    };
    const LINES = [
      {id: 'water', gap: L('The water line has an empty slot, so the water stops there.|Laluan air ada petak kosong, jadi air berhenti di situ.'), label: '💧 Water line', start: '🔥 Raw POME', end: '🏞️ Clean water', slots: 4},
      {id: 'gas', gap: L('The gas line has an empty slot, so no power is made.|Laluan gas ada petak kosong, jadi tiada tenaga dihasilkan.'), label: '🔥 Gas line', start: '🦠 from digester', end: '🏭 Mill power', slots: 2},
      {id: 'sludge', gap: L('The sludge line has an empty slot, so sludge piles up there.|Laluan enap cemar ada petak kosong, jadi enap cemar bertimbun di situ.'), label: '🟫 Sludge line', start: '🦠 from tanks', end: '🌴 Palms', slots: 2}
    ];
    const placed = {}, far = {water: 0, gas: 0, sludge: 0}, names = Object.fromEntries(Object.entries(TILES).map(([k, t]) => [k, t.name])); let selected = null, flow = null, tip = null, value = null, runs = 0, running = false, done = false;
    const tray = h('div', {class: 'train-tray', 'aria-label': 'Station tiles'});
    const cod = h('div', {class: 'train-cod'}, h('span', {}, 'Pollution (COD)'), h('b', {}, '—'));
    const board = h('div', {class: 'train-board'});
    const slotEls = {};
    for (const line of LINES) {
      const row = h('div', {class: 'train-line', 'data-line': line.id}, h('span', {class: 'train-label'}, line.label), h('span', {class: 'train-end'}, line.start));
      for (let i = 0; i < line.slots; i++) {
        const slot = h('button', {class: 'train-slot', 'aria-label': line.label + ' slot ' + (i + 1), onclick: () => place(line.id, i)}, h('span', {class: 'train-pipe'}));
        slot.addEventListener('dragover', e => e.preventDefault());
        slot.addEventListener('drop', e => { e.preventDefault(); selected = e.dataTransfer.getData('text/plain') || selected; place(line.id, i); });
        slotEls[line.id + i] = slot; row.append(slot);
      }
      row.append(h('span', {class: 'train-end'}, line.end)); board.append(row);
    }
    const tileEls = {};
    const order = shuffle(Object.keys(TILES));
    for (const id of order) {
      const t = TILES[id];
      const tile = h('button', {class: 'train-tile', draggable: 'true', 'data-tile': id, onclick: () => select(id)}, h('span', {}, t.icon), t.name);
      tile.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', id); select(id); });
      tileEls[id] = tile; tray.append(tile);
    }
    const help = coach(root, api, () => null);
    const buttons = [
      h('button', {class: 'g-cta', 'data-answer': 0, onclick: run}, h('kbd', {}, '1'), '▶ Switch the plant on'),
      h('button', {class: 'g-ghost', 'data-answer': 1, onclick: hint}, h('kbd', {}, '2'), L('Show a clue|Tunjuk petunjuk')),
      h('button', {class: 'g-ghost', 'data-answer': 2, onclick: clearWrong}, h('kbd', {}, '3'), '↺ Clear red tiles')
    ];
    // With the builder's table on screen the flat board is folded away; it stays complete for buttons and keyboard.
    const flat = h('details', {class: 'g-flat', open: root.dataset.view !== '3d'}, h('summary', {}, L('Use buttons instead|Guna butang sahaja')), h('p', {class: 'g-tip'}, 'Tap a tile, then tap an empty slot (or drag it). Two tiles are traps!'), board, tray);
    root.append(h('p', {class: 'g-tip g-3d'}, L('Lift a model in the picture and set it down on a numbered pad. Two models are traps!|Angkat model dalam gambar dan letakkan di atas tapak bernombor. Dua model ialah perangkap!')), cod, h('div', {class: 'g-row'}, buttons), flat);
    const view = () => api.model({play3d: {id: 'train', order, names, placed: {...placed}, selected, flow, hint: tip, cod: value, far: {...far}, locked: running || done, ok: Object.keys(slotEls).filter(k => slotEls[k].classList.contains('ok')), bad: Object.keys(slotEls).filter(k => slotEls[k].classList.contains('bad'))}});
    function select(id) {
      if (running || done) return; selected = selected === id ? null : id;
      Object.entries(tileEls).forEach(([k, el]) => el.classList.toggle('picked', k === selected));
      if (selected) api.focus(TILES[selected].stage || 'intake'); api.sound('tick'); view();
    }
    function place(line, i) {
      if (running || done) return;
      const key = line + i, current = placed[key];
      if (slotEls[key].classList.contains('ok')) return;
      if (!selected) { if (current) { tray.append(tileEls[current]); delete placed[key]; slotEls[key].classList.remove('bad'); render(); } return; }
      for (const [k, v] of Object.entries(placed)) if (v === selected) { delete placed[k]; slotEls[k].classList.remove('bad'); }
      if (current) tray.append(tileEls[current]);
      placed[key] = selected; slotEls[key].classList.remove('bad'); slotEls[key].append(tileEls[selected]); tileEls[selected].classList.remove('picked'); selected = null; api.sound('tick'); render();
    }
    function render() { for (const [k, el] of Object.entries(slotEls)) el.classList.toggle('filled', !!placed[k]); view(); }
    function clearWrong() { for (const [k, el] of Object.entries(slotEls)) if (el.classList.contains('bad')) { tray.append(tileEls[placed[k]]); delete placed[k]; el.classList.remove('bad'); } render(); }
    function hint() {
      for (const line of LINES) for (let i = 0; i < line.slots; i++) {
        const k = line.id + i, want = Object.keys(TILES).find(id => TILES[id].line === line.id && TILES[id].at === i);
        if (placed[k] !== want) { api.feedback('💡 ' + line.label.slice(2) + ', step ' + (i + 1) + ': ' + TILES[want].fact, ''); slotEls[k].classList.add('glow'); tip = k; view(); setTimeout(() => { slotEls[k].classList.remove('glow'); tip = null; if (!done) view(); }, 1600); api.focus(TILES[want].stage); return; }
      }
    }
    const wait = ms => new Promise(r => setTimeout(r, ms));
    async function run() {
      if (running || done) return;
      running = true; runs++; let ok = true; const values = [50000, 46000, 45000, 6000, 250];
      cod.querySelector('b').textContent = '50,000 mg/L'; value = 50000; far.water = far.gas = far.sludge = 0;
      for (const line of LINES) {
        for (let i = 0; i < line.slots; i++) {
          const k = line.id + i, id = placed[k], slot = slotEls[k];
          slot.classList.add('flow'); flow = k; far[line.id] = (i + .55) / (line.slots + 1); view(); await wait(380); slot.classList.remove('flow'); flow = null; if (done) return;
          const t = TILES[id];
          if (!id || t.decoy || t.line !== line.id || t.at !== i) {
            ok = false; slot.classList.add('bad'); view(); api.sound('bad'); api.focus(line.id === 'water' ? 'intake' : line.id);
            const why = !id ? line.gap : t.decoy ? t.fact : t.line !== line.id ? t.lane : t.order;
            api.feedback([L('The plant stopped here.|Loji berhenti di sini.'), id && t.name, id && '—', why], 'bad'); if (id) help.wrong(t.name, why);
            api.log((id ? t.name : 'Empty slot') + ' → ' + line.label.slice(2), false, why);
            break;
          }
          if (!slot.classList.contains('ok')) { slot.classList.add('ok'); tileEls[id].disabled = true; api.feedback(['✔ ' + t.name, '—', t.fact], 'good'); api.log(t.name + ' connected', true, t.fact); }
          api.focus(t.stage); api.sound('tick');
          if (line.id === 'water') { cod.querySelector('b').textContent = values[i + 1].toLocaleString() + ' mg/L'; value = values[i + 1]; }
          far[line.id] = i === line.slots - 1 ? 1 : (i + 1.4) / (line.slots + 1); view();
          await wait(500);
        }
        if (!ok) break;
      }
      running = false; view();
      api.progress('Runs ' + runs + ' · ' + document.querySelectorAll('.train-slot.ok').length + ' / 8 connected', document.querySelectorAll('.train-slot.ok').length, 8);
      if (ok) {
        done = true; view(); help.finish(); api.sound('win'); api.focus('river'); api.model({success: true});
        const n = runs === 1 ? 3 : runs <= 3 ? 2 : 1;
        api.finish(`${stars(n)} The plant runs! Built in ${runs} ${runs === 1 ? 'try' : 'tries'}. COD fell from 50,000 to about 250 mg/L in this game.`, 'Order matters: clean and cool first, digest without air, then polish with air. Gas and sludge become energy and fertiliser.');
      }
    }
    api.progress('0 / 8 connected', 0, 8); api.focus('intake'); view();
    function spot(w) {
      const [what, a, b] = w.split(':'), pad = k => { const m = /^([a-z]+)(\d)$/.exec(k || ''); if (m) place(m[1], +m[2]); };
      if (running || done) return true;
      if (what === 'pick') select(a);
      if (what === 'hold') { selected = null; select(a); }
      if (what === 'pad') pad(a);
      if (what === 'put') { selected = a; pad(b); if (selected) { selected = null; tileEls[a].classList.remove('picked'); view(); } }
      if (what === 'home') { for (const [k, v] of Object.entries(placed)) if (v === a) { delete placed[k]; slotEls[k].classList.remove('bad'); } tray.append(tileEls[a]); selected = null; tileEls[a].classList.remove('picked'); render(); }
      return true;
    }
    return {spot, key(i) { buttons[i]?.click(); }, state: () => ({locked: running, finished: done}), destroy() { done = true; }};
  }

  /* =========================================================================
     3. BIOGAS MISSION · live control room
     ========================================================================= */
  function biogas(root, api) {
    const S = {t: 0, limit: clockOn ? 150 : Infinity, feed: 27, acid: 1.7, temp: 37, set: 37, scrub: false, health: 100, lime: 0, stable: 0, need: clockOn ? 40 : 25, ph: 6.6, power: 0, right: 0, wrong: 0, over: false, events: [{at: 18, done: false}, {at: 45, done: false}], hist: []};
    const TARGET = 650;
    function gauge(label, unit, min, max, lo, hi) {
      const needle = h('i', {class: 'gauge-needle'}), val = h('b');
      const g = h('div', {class: 'gauge'}, h('div', {class: 'gauge-dial', style: `--lo:${(lo - min) / (max - min)};--hi:${(hi - min) / (max - min)}`}, needle), val, h('span', {}, label));
      return {root: g, set(v) { needle.style.transform = `rotate(${-90 + 180 * clamp((v - min) / (max - min), 0, 1)}deg)`; val.textContent = (Math.abs(v) < 20 ? v.toFixed(1) : Math.round(v)) + unit; g.dataset.tone = v >= lo && v <= hi ? 'good' : 'bad'; }};
    }
    const gPH = gauge('pH', '', 5.5, 8, 6.8, 7.5), gT = gauge('Temperature', ' °C', 25, 50, 34, 40), gGas = gauge('Biogas', ' m³/h', 0, 450, 300, 450), gP = gauge('Power', ' kW', 0, 900, TARGET, 900);
    const health = meter('Engine health', '🔧'), stable = meter('Stable time', '✅');
    const chart = h('canvas', {class: 'bio-chart', width: 520, height: 90, 'aria-label': 'Power over time'});
    const alarm = h('div', {class: 'bio-alarm', 'aria-live': 'polite'});
    const feedOut = h('b'), heat = h('input', {type: 'range', min: 30, max: 42, step: .5, value: 37, 'aria-label': 'Heater set point'}), heatOut = h('b', {}, '37 °C');
    heat.oninput = () => { S.set = +heat.value; heatOut.textContent = S.set + ' °C'; };
    const warm = d => { if (S.over) return; heat.value = clamp(S.set + d * .5, 30, 42); heat.oninput(); api.sound('tick'); };
    heat.onchange = () => {
      if (S.over) return;
      if (S.set < 34) slip(L('Heater set too low|Pemanas terlalu rendah'), L('These bacteria slow down in a cold tank, so they make less gas. Aim for about 37 °C.|Bakteria ini menjadi perlahan dalam tangki sejuk, jadi gas berkurang. Sasarkan kira-kira 37 °C.'));
      else if (S.set > 40) slip(L('Heater set too high|Pemanas terlalu tinggi'), L('These bacteria also slow down when it is too hot. Aim for about 37 °C.|Bakteria ini juga menjadi perlahan apabila terlalu panas. Sasarkan kira-kira 37 °C.'));
      else { S.right++; api.feedback(L('This temperature suits the bacteria.|Suhu ini sesuai untuk bakteria.'), 'good'); }
    };
    const help = coach(root, api, () => S.ph < 6.8 ? (S.feed > 20 ? L('Look at the pH and the feed. Which one is making the acid?|Lihat pH dan suapan. Yang manakah menghasilkan asid?') : L('The feed is fine now. The acid that is left needs something to neutralise it.|Suapan sudah sesuai. Asid yang tinggal perlu dineutralkan.'))
      : !S.scrub ? L('One gas harms the engine. What removes it?|Satu gas merosakkan enjin. Apakah yang membuangnya?')
      : Math.abs(S.temp - 37) > 3 ? L('Compare the tank temperature with 37 °C.|Bandingkan suhu tangki dengan 37 °C.')
      : S.power < TARGET ? L('The digester is healthy. More food gives more gas, but go up one step at a time.|Pencerna sihat. Lebih banyak suapan memberi lebih banyak gas, tetapi naikkan satu demi satu.')
      : L('Everything is in range. Leave the controls and let it run.|Semuanya dalam julat. Biarkan kawalan dan teruskan.'));
    // A control that makes this reading worse still works, and the reason is shown at once.
    function slip(title, why) { S.wrong++; help.wrong(title, why); api.feedback([title, '—', why], 'bad'); api.sound('bad'); api.log(title, false, why); }
    const btn = [
      h('button', {class: 'g-tool', 'data-answer': 0, onclick: () => feed(-1)}, h('kbd', {}, '1'), h('span', {class: 'g-tool-icon'}, '⬇️'), h('b', {}, 'Less feed')),
      h('button', {class: 'g-tool', 'data-answer': 1, onclick: () => feed(1)}, h('kbd', {}, '2'), h('span', {class: 'g-tool-icon'}, '⬆️'), h('b', {}, 'More feed')),
      h('button', {class: 'g-tool', 'data-answer': 2, onclick: lime}, h('kbd', {}, '3'), h('span', {class: 'g-tool-icon'}, '🧂'), h('b', {}, 'Add lime'), h('small', {}, 'raises pH')),
      h('button', {class: 'g-tool', 'data-answer': 3, onclick: scrub}, h('kbd', {}, '4'), h('span', {class: 'g-tool-icon'}, '🧽'), h('b', {}, 'Scrubber'), h('small', {}, 'off'))
    ];
    root.append(alarm, h('div', {class: 'bio-gauges'}, gPH.root, gT.root, gGas.root, gP.root),
      h('div', {class: 'bio-controls'}, h('label', {}, 'Feed ', feedOut, ' m³/h'), h('label', {}, '🔥 Heater ', heat, heatOut)),
      h('div', {class: 'g-tools'}, btn), h('p', {class: 'g-tip g-3d'}, L('Turn the two hand wheels, push the lime button and flip the lever in the picture.|Pusing dua roda injap, tekan butang kapur dan angkat tuil dalam gambar.')), h('div', {class: 'g-row'}, help.button), chart, h('div', {class: 'g-meters'}, health.root, stable.root));
    api.focus('digester');
    // The hand wheel can move several steps before it is let go; the reason comes once, at the end.
    const move = d => { if (!S.over) { S.feed = clamp(S.feed + d, 0, 34); api.sound('tick'); } };
    function feed(d) { move(d); judge(d); }
    function judge(d) {
      if (S.over) return;
      if (d > 0 && S.ph < 6.8) return slip(L('More feed while the pH was low|Menambah suapan semasa pH rendah'), L('More food makes more acid, so the pH falls further. Feed less until it recovers.|Lebih banyak suapan menghasilkan lebih banyak asid, jadi pH semakin turun. Kurangkan suapan sehingga pulih.'));
      if (d > 0 && S.feed > 20) return slip(L('More feed than the digester can use|Suapan melebihi keupayaan pencerna'), L('Above 20 m³/h the acid builds up faster than the bacteria can use it.|Melebihi 20 m³/j, asid terkumpul lebih cepat daripada yang boleh digunakan oleh bakteria.'));
      if (d < 0 && S.ph >= 6.8 && S.feed < 18) return slip(L('Less feed while the pH was healthy|Mengurangkan suapan semasa pH sihat'), L('Less food means less gas, so the power falls below the target.|Kurang suapan bermaksud kurang gas, jadi kuasa jatuh di bawah sasaran.'));
      S.right++; api.feedback(d < 0 ? L('Less food gives the bacteria time to use up the acid.|Kurang suapan memberi bakteria masa untuk menggunakan asid itu.') : L('A little more food gives more gas. Watch the pH.|Tambah sedikit suapan memberi lebih banyak gas. Perhatikan pH.'), 'good');
    }
    function lime() { if (S.over) return; if (S.lime > 0) { api.feedback('The lime is still mixing in. Wait a few seconds.', 'bad'); return; } const fine = S.ph >= 7; S.acid = Math.max(0, S.acid - .7); S.lime = 6; if (fine) return slip(L('Lime when the pH was already fine|Kapur semasa pH sudah sesuai'), L('Lime only corrects acid. It gives no extra gas or power.|Kapur hanya membetulkan asid. Ia tidak memberi gas atau kuasa tambahan.')); S.right++; api.sound('good'); api.feedback('🧂 Lime added: it neutralises acid, so the pH goes up. It does not fix overfeeding.', 'good'); api.log('Added lime', true, 'Lime buffers acid in the digester.'); }
    function scrub() { if (S.over) return; S.scrub = !S.scrub; btn[3].querySelector('small').textContent = S.scrub ? 'on' : 'off'; btn[3].classList.toggle('on', S.scrub); api.focus('gas'); api.sound(S.scrub ? 'good' : 'tick'); if (!S.scrub) slip(L('Scrubber switched off|Pencuci gas ditutup'), L('H₂S now reaches the engine and corrodes it.|H₂S kini sampai ke enjin dan mengakisnya.')); if (S.scrub) { S.right++; api.feedback('🧽 Scrubber on: H₂S is removed before it reaches the engine.', 'good'); api.log('Scrubber switched on', true, 'H₂S corrodes engines.'); } }
    const ctx = chart.getContext('2d');
    function draw() {
      const w = chart.width, hh = chart.height; ctx.clearRect(0, 0, w, hh);
      ctx.fillStyle = 'rgba(215,248,142,.12)'; const ty = hh - TARGET / 900 * hh; ctx.fillRect(0, 0, w, ty);
      ctx.strokeStyle = 'rgba(215,248,142,.7)'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(w, ty); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 2; ctx.beginPath();
      S.hist.forEach((p, i) => { const x = i / 119 * w, y = hh - clamp(p / 900, 0, 1) * hh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      ctx.fillStyle = '#c3d6bf'; ctx.font = '11px system-ui'; ctx.fillText(window.pomeT?.('target ' + TARGET + ' kW') ?? 'target ' + TARGET + ' kW', 6, Math.max(12, ty - 4));
    }
    const view = () => ({id: 'biogas', ph: S.ph, temp: S.temp, gas: S.gas || 0, power: S.power, feed: S.feed, set: S.set, lime: S.lime, scrub: S.scrub, ok: !!S.ok || S.over});
    function spot(w) { const [what, v] = w.split(':'); ({feed: () => move(+v), feeddone: () => judge(+v), heat: () => warm(+v), heatdone: () => heat.onchange(), lime, scrub})[what]?.(); return true; }
    let tick = 0;
    const stop = loop(dt => {
      if (S.over) return;
      S.t += dt; S.lime = Math.max(0, S.lime - dt);
      const cap = 20;
      S.acid = clamp(S.acid + (S.feed - cap) / cap * .32 * dt, 0, 3.2);
      S.temp += (S.set - S.temp) * .12 * dt;
      for (const [i, e] of S.events.entries()) if (!e.done && S.t >= e.at) {
        e.done = true;
        if (i === 0) { S.feed = clamp(S.feed + 5, 0, 34); alarmMsg('🚚 The mill is busy: a surge of POME just arrived (feed +5).'); }
        else { S.temp -= 6; alarmMsg('🌧️ Cold rain cooled the tank by 6 °C. Turn up the heater?'); }
      }
      const pH = clamp(7.4 - .45 * S.acid, 5.5, 7.6);
      const tf = clamp(1 - Math.abs(S.temp - 37) / 10, 0, 1), pf = pH >= 6.8 ? 1 : pH <= 6 ? .1 : .1 + .9 * (pH - 6) / .8;
      const act = tf * pf, gas = Math.min(S.feed, cap * 1.1) * act * 18;
      if (!S.scrub) S.health = Math.max(clockOn ? 0 : 20, S.health - 1.3 * dt); else S.health = Math.min(100, S.health + 1.2 * dt); // The crew can service an engine that gets clean gas.
      const power = gas * 2 * (S.health / 100);
      S.ph = pH; S.power = power;
      const ok = power >= TARGET && pH >= 6.8 && pH <= 7.5 && S.scrub;
      if (ok) S.stable += dt;
      gPH.set(pH); gT.set(S.temp); gGas.set(gas); gP.set(power);
      health.set(S.health, Math.round(S.health) + '%', S.health < 40 ? 'bad' : S.health < 75 ? 'warn' : 'good');
      stable.set(S.stable / S.need * 100, Math.floor(S.stable) + ' / ' + S.need + ' s', 'good');
      feedOut.textContent = S.feed;
      if ((tick += dt) > .5) {
        tick = 0; S.hist.push(power); if (S.hist.length > 120) S.hist.shift(); draw();
        if (!alarm.dataset.hold) alarm.textContent = pH < 6.8 ? '🚨 pH is falling: acids are building up. The bacteria are being overfed.' : !S.scrub ? '🚨 H₂S alarm: the engine is corroding. Switch the scrubber on.' : Math.abs(S.temp - 37) > 3 ? '🌡️ The tank is ' + (S.temp < 37 ? 'too cold' : 'too hot') + ' for the bacteria.' : power < TARGET ? '⚡ Power is below target. Can the digester take a little more feed?' : '✅ Stable. Keep it steady!';
        alarm.dataset.tone = ok ? 'good' : 'bad';
      }
      Object.assign(S, {gas, ok}); api.model({success: pH >= 6.8, alarm: !ok, play3d: view()});
      api.progress((clockOn ? 'Time ' + Math.ceil(S.limit - S.t) + ' s · stable ' : 'Stable ') + Math.floor(S.stable) + ' / ' + S.need + ' s', Math.min(5, 1 + Math.floor(S.stable / S.need * 4)), 5);
      if (S.stable >= S.need) end(true); else if (S.t >= S.limit || S.health <= 0) end(false);
    });
    function alarmMsg(text) { alarm.textContent = text; alarm.dataset.hold = '1'; api.sound('alarm'); setTimeout(() => delete alarm.dataset.hold, 3500); }
    function end(win) {
      S.over = true; stop(); api.model({alarm: false, play3d: view()});
      const n = !win ? 0 : S.wrong <= 1 ? 3 : S.wrong <= 4 ? 2 : 1; help.finish();
      api.sound(win ? 'win' : 'bad'); api.log(win ? 'Power restored' : 'Mission failed', win, '');
      api.finish(win ? `${stars(n)} Power restored in ${Math.round(S.t)} s · engine health ${Math.round(S.health)}%. · Controls that did not help: ${S.wrong}` : `☆☆☆ ${S.health <= 0 ? 'The engine corroded: the H₂S was never scrubbed.' : 'Time ran out before the digester was stable.'}`,
        'A digester is alive: overfeeding makes acid, cold slows the bacteria, and H₂S damages engines. Steady feeding gives steady power.');
    }
    return {spot, key(i) { btn[i]?.click(); }, state: () => ({locked: false, finished: S.over}), destroy: () => { S.over = true; stop(); api.model({alarm: false}); }};
  }

  /* =========================================================================
     4. POME MANAGER CHALLENGE · three-year card strategy
     ========================================================================= */
  function manager(root, api) {
    const budget = {small: 4, medium: 6, large: 9}[api.scenario] || 6;
    const CARDS = {
      cover: {icon: '⛺', name: 'Cover the ponds', cost: 2, fx: {climate: 18, people: 10}, stage: 'digester', text: 'Catch methane under a cover instead of letting it escape.'},
      uasb: {icon: '🦠', name: 'UASB digester', cost: 4, fx: {river: 18, climate: 15, people: 6}, stage: 'digester', text: 'A closed tank that cleans faster and captures biogas.'},
      engine: {icon: '⚡', name: 'Biogas engine', cost: 2, needs: ['cover', 'uasb'], first: L('An engine needs gas to burn. An open pond loses its gas to the air.|Enjin memerlukan gas untuk dibakar. Kolam terbuka kehilangan gasnya ke udara.'), income: 3, fx: {climate: 6}, stage: 'gas', text: 'Turns captured methane into electricity. Earns money every year.'},
      aeration: {icon: '💨', name: 'Aeration polishing', cost: 3, fx: {river: 20}, stage: 'polish', text: 'Air and bacteria finish the clean-up before discharge.'},
      membrane: {icon: '🔬', name: 'Water reuse (UF/RO)', cost: 4, needs: ['aeration'], first: L('Waste would block the fine filters, so polish the water first.|Sisa akan menyumbat penapis halus, jadi gilap air dahulu.'), income: 2, fx: {river: 8, people: 6}, stage: 'polish', text: 'Filters treated water so the mill can reuse it. Needs polishing first.'},
      compost: {icon: '🌱', name: 'EFB compost yard', cost: 2, income: 1, fx: {river: 4, people: 8, climate: 4}, stage: 'sludge', text: 'Sludge + empty fruit bunches → fertiliser for the palms.'},
      training: {icon: '🎓', name: 'Train the operators', cost: 1, fx: {people: 6}, stage: 'intake', text: 'Skilled staff keep digesters stable and spot problems early.'},
      lab: {icon: '🧪', name: 'Water-testing lab', cost: 1, fx: {river: 6}, stage: 'river', text: 'Regular tests catch pollution before the inspector does.'}
    };
    const EVENTS = [
      {icon: '🕵️', name: 'DOE inspection', better: L('A water-testing lab or cleaner river water would have helped here.|Makmal ujian air atau air sungai yang lebih bersih akan membantu di sini.'), run: s => s.has.lab || s.m.river >= 60 ? ['Passed! The river samples meet the limit.', {people: 8}] : ['Failed. The mill is fined for polluting the river.', {money: -15, people: -8}]},
      {icon: '💡', name: 'Electricity price rises', better: L('A biogas engine makes power from gas the mill already has.|Enjin biogas menghasilkan kuasa daripada gas yang sudah ada di kilang.'), run: s => s.has.engine ? ['Your biogas engine saves money on the power bill.', {money: 10}] : ['The power bill goes up.', {money: -10}]},
      {icon: '👃', name: 'Neighbours complain about smell', better: L('A cover or a closed digester keeps the smelly gas inside.|Penutup atau pencerna tertutup menyimpan gas berbau di dalamnya.'), run: s => s.has.cover || s.has.uasb ? ['Covered tanks keep the smell in. Complaint closed.', {people: 4}] : ['Open ponds smell. The village is unhappy.', {people: -15}]},
      {icon: '☀️', name: 'Dry season', better: L('Reused water means the mill takes less from the river.|Air guna semula bermaksud kilang mengambil kurang air dari sungai.'), run: s => s.has.membrane ? ['Reused water keeps the mill running.', {money: 10}] : ['River water is scarce; the mill buys water.', {money: -6}]},
      {icon: '🧯', name: 'Digester upset', better: L('Trained operators notice overfeeding early.|Operator terlatih mengesan suapan berlebihan lebih awal.'), run: s => !s.has.uasb ? ['Nothing to upset this year.', {}] : s.has.training ? ['Your trained crew spotted it early.', {river: 4}] : ['Untrained staff overfed the digester. It turned sour.', {river: -10, climate: -6}]},
      {icon: '🌴', name: 'Fertiliser price rises', better: L('A compost yard makes fertiliser from sludge and empty bunches.|Kawasan kompos menghasilkan baja daripada enap cemar dan tandan kosong.'), run: s => s.has.compost ? ['Your compost saves money on fertiliser.', {money: 8}] : ['The estate pays more for fertiliser.', {money: -5}]}
    ];
    const S = {year: 1, coins: budget, m: {river: 40, climate: 30, money: 50, people: 50}, has: {}, hand: [], over: false, events: shuffle(EVENTS)};
    const meters = {river: meter('River', '🐟'), climate: meter('Climate', '🌍'), money: meter('Money', '💰'), people: meter('People', '👥')};
    const coins = h('div', {class: 'mgr-coins'}), yearEl = h('div', {class: 'mgr-year'});
    const hand = h('div', {class: 'mgr-hand'}), built = h('div', {class: 'mgr-built'});
    const endBtn = h('button', {class: 'g-cta', onclick: endYear}, '⏭ End the year');
    const undoBtn = h('button', {class: 'g-ghost mgr-undo', onclick: undo}, L('Undo the last card|Batalkan kad terakhir'));
    let last = null;
    const help = coach(root, api, () => {
      const hand = S.hand.filter(k => CARDS[k].cost <= S.coins && (!CARDS[k].needs || CARDS[k].needs.some(n => S.has[n])));
      if (!hand.length) return L('No card fits now. End the year and keep the budget that is left.|Tiada kad yang sesuai sekarang. Tamatkan tahun dan simpan baki bajet.');
      if (!S.has.cover && !S.has.uasb) return hand.some(k => k === 'cover' || k === 'uasb') ? L('Gas is escaping from the open ponds. Which card captures it?|Gas terlepas dari kolam terbuka. Kad manakah menangkapnya?') : L('No card here captures gas. Choose one that helps your lowest meter, or save your budget.|Tiada kad di sini yang menangkap gas. Pilih yang membantu meter terendah, atau simpan bajet.');
      if (!S.has.engine && hand.includes('engine')) return L('You capture gas now. Which card can use it?|Anda sudah menangkap gas. Kad manakah boleh menggunakannya?');
      return L('Find your lowest meter. Which card raises it?|Cari meter anda yang terendah. Kad manakah menaikkannya?');
    });
    root.append(h('div', {class: 'g-hud'}, yearEl, coins), h('div', {class: 'g-meters four'}, Object.values(meters).map(x => x.root)), hand, h('div', {class: 'g-row'}, endBtn, undoBtn, help.button), h('p', {class: 'g-tip g-3d'}, L('Tap a floating sign on the site to build that card there.|Ketik papan terapung di tapak untuk membina kad itu di situ.')), built);
    const apply = fx => { for (const [k, v] of Object.entries(fx || {})) S.m[k] = clamp(S.m[k] + v, 0, 100); };
    function deal() {
      const pool = shuffle(Object.keys(CARDS).filter(k => !S.has[k]));
      S.hand = pool.slice(0, 4); render();
    }
    function play(i) {
      if (S.over) return;
      const id = S.hand[i], c = CARDS[id]; if (!c) return;
      if (c.needs && !c.needs.some(n => S.has[n])) { api.feedback(['🔒 ' + c.name + ' needs ' + c.needs.map(n => CARDS[n].name).join(' or ') + ' first.', c.first], 'bad'); help.wrong(c.name, c.first); api.sound('bad'); return; }
      if (c.cost > S.coins) { api.feedback('Not enough budget. Save it for next year, or pick a cheaper card.', 'bad'); api.sound('bad'); return; }
      last = {id, i, m: {...S.m}, coins: S.coins, log: S.year};
      S.coins -= c.cost; S.has[id] = true; apply(c.fx); S.hand.splice(i, 1); api.focus(c.stage); api.sound('good');
      api.feedback('✔ Built: ' + c.name + '. ' + c.text, 'good'); api.log('Year ' + S.year + ': built ' + c.name, true, c.text);
      api.model({pathway: S.has.uasb || S.has.cover ? 'uasb' : 'pond'});
      render();
    }
    // A card can be taken back until the year ends, so a mistake costs nothing.
    function undo() {
      if (!last || S.over) return;
      S.m = last.m; S.coins = last.coins; delete S.has[last.id]; S.hand.splice(last.i, 0, last.id);
      api.model({pathway: S.has.uasb || S.has.cover ? 'uasb' : 'pond'}); api.log(CARDS[last.id].name, true, L('Taken back before the year ended|Dibatalkan sebelum tahun tamat'));
      last = null; api.sound('tick'); api.feedback(L('Card taken back. Your budget is restored.|Kad dibatalkan. Bajet anda dikembalikan.')); render();
    }
    function endYear() {
      if (S.over) return; last = null;
      const income = Object.keys(S.has).reduce((n, k) => n + (CARDS[k].income || 0), 0);
      if (income) S.m.money = clamp(S.m.money + income * 4, 0, 100);
      const e = S.events[S.year - 1], [msg, fx] = e.run(S); apply(fx);
      const good = Object.values(fx).reduce((a, b) => a + b, 0) >= 0;
      if (!good) help.wrong(e.name, e.better);
      api.feedback([`${e.icon} ${e.name}: ${msg}`, !good && e.better, income && 'Income from your plant: +' + income * 4 + ' money.'], good ? 'good' : 'bad');
      api.sound(good ? 'good' : 'bad'); api.log('Year ' + S.year + ' event: ' + e.name, good, msg);
      if (S.year === 3) return finish();
      S.year++; S.coins += budget; deal();
    }
    function render() {
      undoBtn.disabled = !last || S.over;
      yearEl.textContent = '📅 Year ' + S.year + ' of 3';
      coins.textContent = '🪙 Budget ' + S.coins + ' (+' + budget + ' a year)';
      for (const [k, x] of Object.entries(meters)) x.set(S.m[k], Math.round(S.m[k]), S.m[k] < 35 ? 'bad' : S.m[k] < 55 ? 'warn' : 'good');
      hand.replaceChildren(...S.hand.map((id, i) => {
        const c = CARDS[id], locked = c.needs && !c.needs.some(n => S.has[n]);
        const fx = Object.entries(c.fx).map(([k, v]) => ({river: '🐟', climate: '🌍', money: '💰', people: '👥'}[k] + '+' + v)).concat(c.income ? ['💰+' + c.income * 4 + '/yr'] : []).join('  ');
        return h('button', {class: 'mgr-card' + (locked ? ' locked' : '') + (c.cost > S.coins ? ' poor' : ''), 'data-answer': i, onclick: () => play(i)},
          h('kbd', {}, String(i + 1)), h('span', {class: 'mgr-cost'}, '🪙' + c.cost), h('span', {class: 'mgr-icon'}, c.icon), h('b', {}, c.name), h('small', {}, c.text), h('em', {}, locked ? '🔒 needs ' + c.needs.map(n => CARDS[n].name).join(' / ') : fx));
      }));
      built.replaceChildren(h('span', {}, 'Your plant: '), ...(Object.keys(S.has).length ? Object.keys(S.has).map(k => h('i', {}, CARDS[k].icon + ' ' + CARDS[k].name)) : [h('i', {}, 'open ponds only')]));
      api.model({play3d: {id: 'manager', has: {...S.has}, over: S.over, m: {...S.m}, hand: S.hand.map((id, i) => ({id, n: i + 1, locked: !!CARDS[id].needs && !CARDS[id].needs.some(n => S.has[n]), poor: CARDS[id].cost > S.coins}))}});
      api.progress('Year ' + S.year + ' / 3 · ' + Object.keys(S.has).length + ' upgrades', S.year, 3);
    }
    function finish() {
      S.over = true; endBtn.disabled = true; undoBtn.disabled = true; render(); help.finish();
      const avg = (S.m.river + S.m.climate + S.m.money + S.m.people) / 4, low = Math.min(...Object.values(S.m));
      const n = low >= 55 ? 3 : low >= 40 ? 2 : 1;
      const path = (S.has.uasb || S.has.cover) && S.has.engine && (S.has.membrane || S.has.compost) ? 'an integrated recovery plant' : S.has.uasb || S.has.cover ? 'a biogas plant (UASB/covered ponds)' : 'conventional open ponds';
      api.sound(n >= 2 ? 'win' : 'bad');
      api.finish(`${stars(n)} You built ${path}. River ${S.m.river} · Climate ${S.m.climate} · Money ${S.m.money} · People ${S.m.people} (average ${Math.round(avg)}).`,
        n === 3 ? 'The board approves! You balanced the river, the climate, money and people, often by upgrading step by step.' : 'The board wants a better balance. A staged plan (cover or digester first, then the engine, then polishing and reuse) usually scores better.');
    }
    deal(); api.focus('intake');
    return {key: play, spot(w) { const [what, id] = w.split(':'); if (what === 'card') play(S.hand.indexOf(id)); return true; }, state: () => ({locked: false, finished: S.over}), destroy: () => { S.over = true; }};
  }

  /* =========================================================================
     5. QUIZ ARENA · timer, lives, combos
     ========================================================================= */
  const BANK = [
    ['What does POME stand for?', ['Palm oil mill effluent', 'Plant oil made easy', 'Palm orchard mineral earth', 'Pure oil mill energy'], 'POME is the wastewater from palm oil mills.', 'intake', [L('Oil is the product. POME is the water that is left over.|Minyak ialah produknya. POME ialah air sisa yang tinggal.'), L('POME comes from the mill, not from the soil of the orchard.|POME datang dari kilang, bukan dari tanah ladang.'), L('POME is a wastewater. Energy can be made from it later.|POME ialah air sisa. Tenaga boleh dihasilkan daripadanya kemudian.')]],
    ['Why is raw POME harmful to a river?', ['Bacteria eating it use up the oxygen fish need', 'It is too cold', 'It has no colour', 'It contains too much oxygen'], 'High BOD means bacteria will use lots of dissolved oxygen.', 'river', [L('Raw POME is hot, not cold. The bigger problem is the waste in it.|POME mentah panas, bukan sejuk. Masalah lebih besar ialah sisa di dalamnya.'), L('Raw POME is dark brown. Its colour is not why fish suffocate.|POME mentah berwarna perang gelap. Warnanya bukan sebab ikan lemas.'), L('It is the opposite. The river loses oxygen.|Sebaliknya. Sungai kehilangan oksigen.')]],
    ['Hot POME leaves the mill at about…', ['80 °C', '10 °C', '37 °C', '150 °C'], 'It comes from steam sterilisation, so it is very hot.', 'intake', [L('10 °C is as cold as a fridge. The mill uses steam.|10 °C sesejuk peti sejuk. Kilang menggunakan stim.'), L('37 °C is the temperature the digester needs, after cooling.|37 °C ialah suhu yang diperlukan pencerna, selepas disejukkan.'), L('Water in an open drain boils at 100 °C, so it cannot be this hot.|Air dalam longkang terbuka mendidih pada 100 °C, jadi suhunya tidak boleh setinggi ini.')]],
    ['Which gas in biogas burns to make electricity?', ['Methane (CH₄)', 'Oxygen (O₂)', 'Nitrogen (N₂)', 'Helium (He)'], 'Methane burns in the engine to drive a generator.', 'gas', [L('Oxygen helps things burn, but it is not the fuel.|Oksigen membantu pembakaran, tetapi ia bukan bahan api.'), L('Nitrogen does not burn in the engine.|Nitrogen tidak terbakar dalam enjin.'), L('Helium does not burn, and biogas is not made of it.|Helium tidak terbakar, dan biogas tidak terdiri daripadanya.')]],
    ['True or false: an open pond lets methane escape to the air.', ['True', 'False'], 'True. Methane is a strong greenhouse gas, so capturing it helps the climate.', 'digester', [L('There is no cover on an open pond, so nothing holds the gas back.|Kolam terbuka tiada penutup, jadi tiada apa yang menahan gas.')]],
    ['A UASB digester works…', ['Without air', 'With lots of air', 'Only in sunlight', 'Only when frozen'], 'Anaerobic means “without air”. Those bacteria make biogas.', 'digester', [L('Air belongs in the aeration basin. The bacteria in a UASB work without it.|Udara digunakan dalam besen pengudaraan. Bakteria UASB bekerja tanpanya.'), L('The tank is closed and dark. These bacteria do not need sunlight.|Tangki itu tertutup dan gelap. Bakteria ini tidak memerlukan cahaya matahari.'), L('Bacteria stop working when they freeze.|Bakteria berhenti bekerja apabila beku.')]],
    ['Why do we bubble air into the aeration basin?', ['Bacteria there need oxygen to clean the water', 'To make it fizzy to drink', 'To cool the mill', 'To make more biogas'], 'Aerobic bacteria use oxygen to break down what is left.', 'polish', [L('Treated POME is not a drink. The bubbles are for the bacteria.|POME terawat bukan minuman. Buih itu untuk bakteria.'), L('The basin treats water. It is not a cooling system for the mill.|Besen itu merawat air. Ia bukan sistem penyejuk kilang.'), L('Biogas is made without air, in the digester.|Biogas dihasilkan tanpa udara, di dalam pencerna.')]],
    ['Which smell warns of hydrogen sulphide (H₂S)?', ['Rotten eggs', 'Roses', 'Fresh bread', 'No smell at all'], 'H₂S smells of rotten eggs and corrodes engines.', 'gas', [L('H₂S has a bad smell, not a sweet one.|H₂S berbau busuk, bukan wangi.'), L('A bread smell is not a gas warning.|Bau roti bukan amaran gas.'), L('H₂S does smell. A strong dose can also stop you from smelling it, so mills use gas detectors.|H₂S memang berbau. Kepekatan tinggi juga boleh menghilangkan deria bau, jadi kilang menggunakan pengesan gas.')]],
    ['True or false: clear water is always clean water.', ['True', 'False'], 'False. Only a test (such as BOD) shows how polluted it is.', 'river', [L('Dissolved waste can be invisible, so clear water can still be polluted.|Sisa terlarut boleh jadi tidak kelihatan, jadi air jernih masih boleh tercemar.')]],
    ['What can the sludge become after composting with EFB?', ['Fertiliser for the palms', 'Cooking oil', 'Drinking water', 'Plastic'], 'Composted sludge returns nutrients to the plantation after a quality check.', 'sludge', [L('The oil was already taken out in the mill. Sludge is not food.|Minyak sudah diambil di kilang. Enap cemar bukan makanan.'), L('Compost is a solid for soil. It cannot become drinking water.|Kompos ialah pepejal untuk tanah. Ia tidak boleh menjadi air minuman.'), L('Composting breaks down plant matter. It does not make plastic.|Pengomposan menguraikan bahan tumbuhan. Ia tidak menghasilkan plastik.')]],
    ['What does BOD measure?', ['How much oxygen bacteria need to break down the waste', 'How blue the water is', 'How deep the pond is', 'How fast the river flows'], 'BOD = biochemical oxygen demand.', 'river', [L('Colour is not oxygen demand.|Warna bukan permintaan oksigen.'), L('Depth is measured with a ruler or sensor, not with BOD.|Kedalaman diukur dengan pembaris atau penderia, bukan BOD.'), L('Speed is the flow rate. BOD is about oxygen.|Kelajuan ialah kadar aliran. BOD berkaitan oksigen.')]],
    ['Why cool POME before the digester?', ['The bacteria work best around 37 °C', 'To freeze the oil', 'To make it heavier', 'It does not need cooling'], 'Too hot and the microbes stop working.', 'intake', [L('The water is cooled to about 37 °C, far above freezing.|Air disejukkan kepada kira-kira 37 °C, jauh di atas takat beku.'), L('Weight is not the reason. The bacteria need the right temperature.|Berat bukan sebabnya. Bakteria memerlukan suhu yang sesuai.'), L('At 80 °C the digester bacteria would be harmed.|Pada 80 °C bakteria pencerna akan rosak.')]],
    ['If the flow of POME doubles, the pollution load each day…', ['Doubles', 'Halves', 'Stays the same', 'Disappears'], 'Load = flow × concentration.', 'intake', [L('Halving would need half the flow or half the concentration.|Untuk menjadi separuh, aliran atau kepekatan perlu dikurangkan separuh.'), L('The concentration is the same, but there is twice as much water.|Kepekatannya sama, tetapi airnya dua kali ganda.'), L('More water does not remove the waste in it.|Air yang lebih banyak tidak membuang sisa di dalamnya.')]],
    ['True or false: reusing treated water saves river water.', ['True', 'False'], 'True, as long as its quality suits the job.', 'polish', [L('Each litre used again is a litre not taken from the river.|Setiap liter yang diguna semula ialah satu liter yang tidak diambil dari sungai.')]],
    ['Which is a resource we can recover from POME?', ['Biogas energy', 'Gold', 'Sea salt', 'Petrol'], 'Biogas, reused water and fertiliser can all be recovered.', 'gas', [L('There is no gold to recover from POME.|Tiada emas untuk diperoleh daripada POME.'), L('Sea salt comes from sea water.|Garam laut datang daripada air laut.'), L('Petrol is made from crude oil, not from POME.|Petrol dihasilkan daripada minyak mentah, bukan POME.')]],
    ['What happens if a digester is overfed?', ['Acids build up and the pH falls', 'It makes more oxygen', 'It turns into ice', 'Nothing at all'], 'Too much food at once turns the digester sour.', 'digester', [L('Digester bacteria do not make oxygen.|Bakteria pencerna tidak menghasilkan oksigen.'), L('Feeding does not freeze the tank.|Suapan tidak membekukan tangki.'), L('Too much food changes the balance quickly.|Terlalu banyak suapan mengubah keseimbangan dengan cepat.')]],
    ['Which group in Malaysia sets the limits for what mills discharge?', ['Department of Environment (DOE)', 'The football association', 'The weather office', 'The post office'], 'The DOE sets discharge limits such as BOD.', 'river', [L('It makes rules for a sport, not for rivers.|Ia membuat peraturan sukan, bukan sungai.'), L('It forecasts rain. It does not set discharge limits.|Ia meramal hujan. Ia tidak menetapkan had pelepasan.'), L('It delivers letters. It has no role in water quality.|Ia menghantar surat. Ia tiada peranan dalam kualiti air.')]],
    ['Best first step before releasing treated water?', ['Test it against the limits', 'Check its colour only', 'Smell it', 'Release it at night'], 'Decisions need measurements.', 'river', [L('Clear water can still have a high COD or BOD.|Air jernih masih boleh mempunyai COD atau BOD yang tinggi.'), L('Smell cannot give a number, and some gases are harmful.|Bau tidak memberi nombor, dan sesetengah gas berbahaya.'), L('The river is harmed at any hour. Hiding it does not treat the water.|Sungai tetap terjejas pada bila-bila masa. Menyembunyikannya tidak merawat air.')]]
  ];
  // Questions answered by pointing at the plant. The parts are numbered in the picture.
  const PARTS = {
    intake: [L('Intake and oil trap|Salur masuk dan perangkap minyak'), L('This is where raw POME arrives. Fibre and floating oil are taken out here.|Di sinilah POME mentah masuk. Serat dan minyak terapung dibuang di sini.')],
    digester: [L('UASB digester|Pencerna UASB'), L('This closed tank has no air inside. Its bacteria make biogas.|Tangki tertutup ini tiada udara di dalamnya. Bakterianya menghasilkan biogas.')],
    polish: [L('Aeration basin|Besen pengudaraan'), L('Air is bubbled in here to clean what is left after the digester.|Udara dibuihkan di sini untuk membersihkan baki sisa selepas pencerna.')],
    gas: [L('Gas engine|Enjin gas'), L('Clean biogas is burned here to make electricity.|Biogas bersih dibakar di sini untuk menghasilkan elektrik.')],
    sludge: [L('Sludge and compost area|Kawasan enap cemar dan kompos'), L('Wet solids are pressed and composted here.|Pepejal basah diperah dan dikompos di sini.')],
    river: [L('River|Sungai'), L('This is the river. It is not a treatment step.|Ini sungai. Ia bukan langkah rawatan.')]
  };
  const POINT = [
    ['intake', L('Point to the place where raw POME first enters the plant.|Tunjukkan tempat POME mentah mula-mula masuk ke loji.')],
    ['intake', L('Which part takes out fibre and floating oil first?|Bahagian manakah membuang serat dan minyak terapung dahulu?')],
    ['digester', L('Point to the closed tank where bacteria work without air.|Tunjukkan tangki tertutup tempat bakteria bekerja tanpa udara.')],
    ['digester', L('Which part removes most of the pollution and makes biogas?|Bahagian manakah membuang kebanyakan pencemaran dan menghasilkan biogas?')],
    ['polish', L('Which part needs air bubbles so its bacteria can work?|Bahagian manakah memerlukan buih udara supaya bakterianya boleh bekerja?')],
    ['polish', L('Point to the last cleaning step before the water is tested.|Tunjukkan langkah pembersihan terakhir sebelum air diuji.')],
    ['gas', L('Point to the place where methane becomes electricity.|Tunjukkan tempat metana menjadi elektrik.')],
    ['gas', L('Which part corrodes if H₂S is not removed first?|Bahagian manakah terkakis jika H₂S tidak dibuang dahulu?')],
    ['sludge', L('Point to the place where wet solids become fertiliser.|Tunjukkan tempat pepejal basah menjadi baja.')],
    ['sludge', L('Where do the solids from the tanks go next?|Ke manakah pepejal dari tangki pergi seterusnya?')],
    ['river', L('Which place loses oxygen if raw POME escapes?|Tempat manakah kehilangan oksigen jika POME mentah terlepas?')],
    ['river', L('Where are fish at risk if the water is not tested first?|Di manakah ikan berisiko jika air tidak diuji dahulu?')]
  ];
  function arena(root, api) {
    const LIMIT = 20;
    // Each of the six parts is pointed at once; four questions with written answers come in between.
    const point = shuffle(Object.keys(PARTS)).map(id => { const [, q] = shuffle(POINT.filter(p => p[0] === id))[0]; return {q, stage: id, point: true, why: PARTS[id][1], options: shuffle([id, ...shuffle(Object.keys(PARTS).filter(k => k !== id)).slice(0, 3)]).map(k => ({id: k, label: PARTS[k][0], ok: k === id, why: PARTS[k][1]}))}; });
    const written = shuffle(BANK).slice(0, 4).map(([q, opts, why, stage, wrong]) => ({q, why, stage, options: shuffle(opts.map((label, i) => ({label, ok: i === 0, why: wrong[i - 1]})))}));
    const qs = [0, 1, 6, 2, 7, 3, 8, 4, 9, 5].map(i => i < 6 ? point[i] : written[i - 6]);
    // The numbers over the plant, with the same colours as the answer buttons.
    const pins = () => { const q = qs[S.i], state = (o, n) => S.locked && o.ok ? 'right' : opts.children[n]?.dataset.outcome === 'review' ? 'wrong' : 'open'; if (!S.lamps[S.i]) S.lamps[S.i] = 'now'; api.model({play3d: {id: 'arena', q: q.q, i: S.i, of: qs.length, point: !!q.point, locked: S.locked, over: S.over, score: S.score, streak: S.streak, mult: mult(), lamps: S.lamps.slice(), options: S.over ? [] : q.options.map((o, n) => ({key: String(n), id: o.id, n: n + 1, label: o.label, state: state(o, n)}))}, role: q.point && !S.over ? {kind: 'point', run: S.i, locked: S.locked, spots: q.options.map((o, n) => ({id: o.id, n: n + 1, state: S.locked && o.ok ? 'right' : opts.children[n]?.dataset.outcome === 'review' ? 'wrong' : 'open'}))} : null}); };
    const S = {i: 0, first: 0, fixed: 0, tries: 0, streak: 0, score: 0, best: window.MillTurns?.on || window.pomeDemo ? 0 : +(localStorage.getItem('pome-arena-best2') || 0), left: LIMIT, locked: false, over: false, ready: 0, lamps: Array(10).fill(null)};
    const hud = h('div', {class: 'g-hud arena-hud'}), timer = h('div', {class: 'arena-timer'}, h('i')), question = h('h3', {class: 'arena-q', tabindex: -1}), opts = h('div', {class: 'arena-opts'}), combo = h('div', {class: 'arena-combo'});
    const next = h('button', {class: 'g-cta arena-next', 'data-answer': 0, onclick: go, hidden: true});
    // The clue says what the question is about; the reason after an answer explains it.
    const about = {intake: L('Think about where this water comes from and how hot it is.|Fikirkan dari mana air ini datang dan betapa panasnya.'), river: L('Think about oxygen in the river, and what only a test can show.|Fikirkan tentang oksigen dalam sungai, dan perkara yang hanya ujian boleh tunjukkan.'), digester: L('Think about bacteria that live without air, and what they need.|Fikirkan tentang bakteria yang hidup tanpa udara dan keperluannya.'), gas: L('Think about which gas is useful and which one is harmful.|Fikirkan gas yang berguna dan gas yang berbahaya.'), polish: L('Think about the last step, after most of the waste is gone.|Fikirkan langkah terakhir, selepas kebanyakan sisa dibuang.'), sludge: L('Think about what the plantation can use again.|Fikirkan apa yang boleh digunakan semula oleh ladang.')};
    const help = coach(root, api, () => S.locked ? null : about[qs[S.i].stage]);
    timer.hidden = !clockOn;
    root.append(hud, timer, question, h('p', {class: 'g-tip arena-tip'}, L('Press an answer in the picture, or choose its number here.|Tekan jawapan dalam gambar, atau pilih nombornya di sini.')), opts, h('div', {class: 'g-row'}, next, help.button), combo);
    const mult = () => S.streak >= 6 ? 3 : S.streak >= 3 ? 2 : 1;
    function show() {
      const q = qs[S.i]; S.left = LIMIT; S.tries = 0; S.locked = false; S.ready = performance.now() + 300; next.hidden = true; help.button.hidden = false; if (!q.point) api.focus(q.stage); api.feedback('');
      root.dataset.point = String(!!q.point);
      question.textContent = q.q;
      opts.replaceChildren(...q.options.map((o, i) => h('button', {class: 'arena-opt', 'data-answer': i, onclick: () => answer(i)}, h('kbd', {}, String(i + 1)), o.label)));
      paint(); pins(); if (S.i) question.focus({preventScroll: true});
    }
    function paint() {
      hud.replaceChildren(h('span', {}, 'Q ' + (S.i + 1) + ' / ' + qs.length), h('span', {}, '⭐ ' + S.score), ...(window.MillTurns?.on ? [] : [h('span', {class: 'arena-best'}, '🏆 ' + S.best)]));
      combo.textContent = S.streak >= 3 ? '🔥 Combo ×' + mult() + ' · streak ' + S.streak : S.streak ? 'Streak ' + S.streak : '';
      combo.dataset.hot = String(S.streak >= 3);
      api.progress('Score ' + S.score, S.i + 1, qs.length);
    }
    function answer(i) {
      if (S.over) return;
      if (S.locked) { if (i === 0 && performance.now() > S.ready) go(); return; }
      if (performance.now() < S.ready) return;
      const q = qs[S.i], choice = q.options[i], box = opts.children[i]; if (i >= 0 && (!choice || box.disabled)) return;
      const ok = !!choice?.ok, title = q.q; S.tries++;
      const right = q.options.find(o => o.ok), last = i < 0 || S.tries > 1 || q.options.length < 3;
      if (ok) {
        const pts = S.tries === 1 ? (100 + (clockOn ? Math.round(S.left * 5) : 0)) * mult() : 50;
        S.score += pts; if (S.tries === 1) { S.first++; S.streak++; } else S.fixed++;
        api.feedback(['✔ +' + pts, S.tries > 1 && L('Corrected.|Dibetulkan.'), q.why], 'good'); api.sound('good');
      } else {
        S.streak = 0; help.wrong(title, q.why); api.sound('bad');
        if (box) { box.disabled = true; box.dataset.outcome = 'review'; }
        if (!last) { pins(); api.feedback([L('Not this one.|Bukan yang ini.'), choice.why, L('Try again.|Cuba lagi.')], 'bad'); S.ready = performance.now() + 300; api.log(q.q + ' → ' + choice.label, false, choice.why); paint(); opts.querySelector('button:not(:disabled)')?.focus({preventScroll: true}); return; }
        api.feedback([i < 0 ? L('Time is up.|Masa tamat.') : L('Not this one.|Bukan yang ini.'), choice?.why, L('The answer is shown in green.|Jawapan ditunjukkan dengan warna hijau.'), q.why], 'bad');
      }
      S.locked = true; S.ready = performance.now() + 300; S.lamps[S.i] = ok ? S.tries === 1 ? 'right' : 'fixed' : 'miss';
      [...opts.children].forEach((b, n) => { b.disabled = true; delete b.dataset.answer; if (q.options[n] === right) b.dataset.outcome = 'success'; });
      pins(); if (q.point) api.focus(q.stage);
      api.model({success: ok}); api.log(q.q + ' → ' + (choice?.label || 'no answer'), ok, ok ? q.why : choice?.why || q.why);
      next.replaceChildren(h('kbd', {}, '1'), S.i === qs.length - 1 ? L('See my result|Lihat keputusan saya') : L('Next question|Soalan seterusnya'));
      next.hidden = false; help.button.hidden = true; paint(); next.focus({preventScroll: true});
    }
    function go() { if (!S.locked || S.over) return; if (S.i === qs.length - 1) end(); else { S.i++; show(); } }
    const stop = clockOn ? loop(dt => {
      if (S.over || S.locked) return;
      S.left -= dt; timer.firstChild.style.width = clamp(S.left / LIMIT * 100, 0, 100) + '%'; timer.dataset.low = String(S.left < 5);
      if (S.left <= 0) answer(-1);
    }) : () => {};
    function end() {
      S.over = true; stop(); next.hidden = true; help.finish(); pins();
      // The best score belongs to one player's device, so it is neither shown nor saved while taking turns.
      const best = S.score > S.best && !window.MillTurns?.on && !window.pomeDemo;
      if (best) localStorage.setItem('pome-arena-best2', S.score);
      const n = S.first >= 8 ? 3 : S.first >= 5 ? 2 : 1;
      const rank = S.score >= 1700 ? 'Plant Hero' : S.score >= 1000 ? 'Shift Supervisor' : S.score >= 550 ? 'Operator' : 'Trainee';
      api.sound(n >= 2 ? 'win' : 'bad');
      api.finish(`${stars(n)} ${rank}! Score ${S.score}${best ? ' · new best!' : ''} · Right on the first try: ${S.first} of ${qs.length} · Corrected: ${S.fixed}`, L('Play again for a new mix of questions.|Main semula untuk campuran soalan baharu.'), {right: S.first, of: qs.length});
    }
    show();
    // A number in the picture, or the part itself, is an answer to a pointing question.
    function spot(id) {
      if (/^\d$/.test(id)) { if (!S.locked) answer(+id); return true; }
      const q = qs[S.i]; if (!q.point || S.locked || S.over) return S.over ? false : !!PARTS[id];
      const i = q.options.findIndex(o => o.id === id); if (i >= 0) answer(i); else if (PARTS[id]) api.feedback([L('Choose one of the numbered parts.|Pilih salah satu bahagian bernombor.')]);
      return true;
    }
    return {key: answer, spot, state: () => ({locked: !S.locked && performance.now() < S.ready, finished: S.over}), destroy: () => { S.over = true; stop(); }};
  }

  // The job and the goal come first, as in the newer games.
  const JOB = {
    rescue: [L('Storm crew leader|Ketua kru ribut'), L('Match a problem at the plant to the action that solves it.|Padankan masalah di loji dengan tindakan yang menyelesaikannya.')],
    train: [L('Plant builder|Pembina loji'), L('Put the treatment steps in order and say why each one comes there.|Susun langkah rawatan dan nyatakan sebab setiap satu berada di situ.')],
    biogas: [L('Control room operator|Operator bilik kawalan'), L('Read pH, temperature and gas, then change one control at a time.|Baca pH, suhu dan gas, kemudian ubah satu kawalan pada satu masa.')],
    manager: [L('Mill manager|Pengurus kilang'), L('Choose upgrades within a budget and explain the trade-offs.|Pilih naik taraf dalam bajet dan jelaskan kebaikan serta kekurangannya.')],
    arena: [L('Quiz player|Pemain kuiz'), L('Check what you know about POME and correct what you got wrong.|Semak pengetahuan anda tentang POME dan betulkan yang salah.')]
  };
  const HOWTO = {
    rescue: ['A storm is filling the pond with rain. Use the 🛢️ storage tank before it overflows into the river.', L('Alerts pop up. Read each one, then pick the tool that solves it.|Amaran akan muncul. Baca setiap satu, kemudian pilih alat yang menyelesaikannya.'), L('A wrong tool tells you why. Keys 1–4 or 1–4 fingers on the camera use the tools.|Alat yang salah akan diterangkan sebabnya. Guna kekunci 1–4 atau 1–4 jari pada kamera.')],
    train: ['Put eight stations on three lines: water, gas and sludge.', 'Watch out: two tiles are traps that a real mill should never use.', 'Switch the plant on to test it. Fewer tries means more stars.'],
    biogas: ['Alarm! The digester is sick and the pH is falling.', 'Change the feed, add lime, set the heater and switch on the H₂S scrubber.', L('Keep the power above 650 kW with pH 6.8–7.5 until the stable bar is full. A control that does not help tells you why.|Kekalkan kuasa melebihi 650 kW dengan pH 6.8–7.5 sehingga bar stabil penuh. Kawalan yang tidak membantu akan diterangkan sebabnya.')],
    manager: ['You run the mill for three years with a budget of coins.', 'Build upgrade cards. Some need another card first.', L('Each year an event tests your plan. You can take a card back before the year ends.|Setiap tahun satu kejadian menguji rancangan anda. Kad boleh dibatalkan sebelum tahun tamat.')],
    arena: [L('Six questions are answered by choosing a model on the stage. Four have written answers.|Enam soalan dijawab dengan memilih model di atas pentas. Empat ada jawapan bertulis.'), L('Ten questions. A wrong answer tells you why, then you try once more.|Sepuluh soalan. Jawapan salah diterangkan sebabnya, kemudian anda cuba sekali lagi.'), L('Three right in a row on the first try starts a combo.|Tiga betul berturut-turut pada cubaan pertama memulakan kombo.'), 'Keys 1–4, a click, or 1–4 fingers on the camera.']
  };
  words.push(['Right on the first try: {n} of {n}', 'Betul pada cubaan pertama: {n} daripada {n}'], ['River health {n}% · {n} alerts solved, {n} missed · score {n}. · Right on the first try: {n} of {n}', 'Kesihatan sungai {n}% · {n} amaran selesai, {n} terlepas · skor {n}. · Betul pada cubaan pertama: {n} daripada {n}'], ['{}! Score {n} · Right on the first try: {n} of {n} · Corrected: {n}', '{}! Skor {n} · Betul pada cubaan pertama: {n} daripada {n} · Dibetulkan: {n}'], ['{}! Score {n} · new best! · Right on the first try: {n} of {n} · Corrected: {n}', '{}! Skor {n} · rekod baharu! · Betul pada cubaan pertama: {n} daripada {n} · Dibetulkan: {n}'], ['Power restored in {n} s · engine health {n}%. · Controls that did not help: {n}', 'Kuasa dipulihkan dalam {n} s · kesihatan enjin {n}%. · Kawalan yang tidak membantu: {n}'], ['Stable {n} / {n} s', 'Stabil {n} / {n} s'], ['Empty slot', 'Petak kosong']);
  ready = true; tell();
  const factories = {rescue, train, biogas, manager, arena};
  const FOCUS = {rescue: 'intake', train: 'intake', biogas: 'digester', manager: 'intake', arena: 'river'}, FIRST = {};
  window.Missions = {
    games, kit: {h, L, stars, coach},
    // The games about the mill itself live in mill-games.js and are added here.
    add(g) { games.push(g); factories[g.id] = g.make; JOB[g.id] = [g.job, g.goal]; HOWTO[g.id] = g.how; FOCUS[g.id] = g.at; FIRST[g.id] = g.first; },
    // Every game opens with a short briefing and a Start button (key 1 / one finger), so timers never run before the player is ready.
    mount(id, root, api) {
      const make = factories[id]; if (!make) throw new Error('Unknown game');
      const info = games.find(g => g.id === id);
      root.replaceChildren(); root.dataset.game = id;
      let inner = null; delete root.dataset.view;
      const go = h('button', {class: 'g-cta g-start', 'data-answer': 0, onclick: begin}, h('kbd', {}, '1'), '▶ Start');
      // Only the games with a running clock offer the choice.
      const timed = {rescue: L('The clock is on: alerts run out.|Jam hidup: amaran akan tamat masa.'), biogas: L('The clock is on: 150 seconds to finish.|Jam hidup: 150 saat untuk selesai.'), arena: L('The clock is on: 20 seconds a question, with bonus points.|Jam hidup: 20 saat setiap soalan, dengan mata bonus.')}[id];
      if (timed && (ArcadeLevel.level !== 2 || ArcadeLevel.daily)) clockOn = ArcadeLevel.level === 3; else if (timed && root._was === 3) clockOn = false; root._was = ArcadeLevel.level;
      const pace = timed && ArcadeLevel.level === 2 && !ArcadeLevel.daily && h('button', {class: 'g-ghost g-pace', onclick: () => { clockOn = !clockOn; label(); }}), note = h('small', {class: 'role-note'});
      const label = () => { if (pace) { pace.textContent = clockOn ? L('Clock: on|Jam: hidup') : L('Clock: off|Jam: tutup'); pace.setAttribute('aria-pressed', String(clockOn)); } note.textContent = timed && clockOn ? timed : L('No time limit. Take as long as you need.|Tiada had masa. Ambil seberapa lama yang anda perlu.'); };
      label();
      const intro = h('div', {class: 'g-intro'}, h('span', {class: 'g-intro-icon'}, info.icon),
        h('p', {class: 'role-job'}, h('span', {}, L('Your job:|Tugas anda:')), ' ', h('span', {}, JOB[id][0])),
        h('p', {class: 'role-goal'}, h('b', {}, L('What you’ll learn|Apa yang anda belajar')), ' ', h('span', {}, JOB[id][1])),
        h('ol', {}, HOWTO[id].map(t => h('li', {}, t))), h('div', {class: 'g-row'}, go, pace), note);
      root.append(intro); api.progress('Ready', 1, 5); api.focus(FOCUS[id]);
      // The game's own place is built while the briefing is read. Without a 3D card the buttons are the game.
      const first = {rescue: {pond: 52, river: 100, storage: 1, uses: 1, storm: .35, alerts: [], done: []}, train: {placed: {}, names: {}, ok: [], bad: [], cod: null, locked: true}, biogas: {ph: 6.6, temp: 37, gas: 160, power: 320, feed: 27, set: 37, lime: 0, scrub: false, ok: false}, manager: {has: {}, hand: [], m: {river: 40, climate: 30, people: 50}}, arena: {wait: true, options: [], lamps: []}}[id] || FIRST[id];
      if (first) api.model({play3d: {id, ...first}});
      function begin() { if (inner) return; intro.remove(); api.sound('tick'); ArcadeLevel.deal(); inner = make(root, api); }
      return {
        key(i) { if (!inner) { if (i === 0) begin(); return; } inner.key?.(i); },
        spot(w) {
          if (w === 'ready') { root.dataset.view = '3d'; root.querySelector('.g-flat')?.removeAttribute('open'); return true; }
          return inner?.spot ? inner.spot(w) : first ? true : false;
        },
        state: () => inner ? inner.state() : {locked: false, finished: false},
        destroy() { inner?.destroy?.(); }
      };
    }
  };
})();
