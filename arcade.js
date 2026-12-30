(() => {
  const el = id => document.getElementById(id);
  const tr = window.roleText;
  // Two-language text is written as 'English|Bahasa Melayu'; other text is left to the page translator.
  const put = (node, text) => { node.toggleAttribute('data-noi18n', text.includes('|')); node._two = text; node.textContent = tr(text); };
  const sites = {
    intake: 'Intake · Hot raw POME (about 80 °C) arrives from the mill. Floating fibre and shell are raked off, oil droplets float to the top, and water, dissolved organics (COD) and ammonium flow on to the digester.',
    digester: 'Digester · Inside the covered tank, microbes break organic matter down to acetate, then methanogens turn it into biogas (CH₄ + CO₂, with a trace of H₂S). Open ponds make the same gas but let it escape to the air.',
    polish: 'Polishing · Diffusers bubble air through the basin. Bacterial flocs use the dissolved O₂ to oxidise leftover organics to CO₂ + H₂O and to turn ammonium into nitrate. Check final quality for its intended destination.',
    gas: 'Energy unit · The engine burns biogas with air (CH₄ + 2O₂ → CO₂ + 2H₂O) and drives a generator that feeds the mill grid. Gas the engine cannot use is burnt safely at the flare.',
    sludge: 'Sludge yard · Waste sludge drains through sand and gravel and dries in the sun. The cake is shovelled out and composted, and the warm compost heaps steam. Check quality before considering beneficial use.',
    river: 'Receiving river · Clean discharge keeps dissolved O₂ high, so fish and reeds thrive. Organic pollution feeds bacteria that use up that oxygen, so the fish disappear and scum forms.'
  };
  const Level = window.ArcadeLevel;
  let active, game, history = [], finished = false, result = null;
  const stationPicker = document.createElement('select');
  stationPicker.setAttribute('aria-label', 'Inspect a plant unit');
  stationPicker.add(new Option('Inspect a unit…', ''));
  Object.entries(sites).forEach(([id, description]) => {
    stationPicker.add(new Option(description.split(' · ')[0], id));
  });
  // A numbered marker, or the unit under it, is an answer while a role challenge is open.
  function touch(id) {
    if (id.startsWith('spot:')) game?.spot?.(id.slice(5));
    else if (!game?.spot?.(id)) inspect(id);
  }
  function inspect(id) {
    stationPicker.value = id;
    el('inspect').textContent = sites[id] || 'Select a plant unit to inspect it.';
    model.update({stage:id});
  }
  const modelState = {};
  let renderer = Plant.mount(el('plant'), touch);
  let autoOrbit = false;
  const model = {
    update(change){Object.assign(modelState,change);renderer.update(change);},
    zoom(value){renderer.zoom(value);},
    reset(){autoOrbit=false;renderer.reset();},
    spin(value){autoOrbit=value;renderer.spin(value);}
  };
  stationPicker.onchange = () => inspect(stationPicker.value);
  const cameraBar = document.createElement('div');
  cameraBar.className = 'camera-bar';
  for (const [title, glyph, run] of [
    ['Zoom out','−',() => model.zoom(-.12)],
    ['Zoom in','+',() => model.zoom(.12)],
    ['Reset view','↺',() => {model.reset(); orbit=false; el('orbit').textContent='Auto-orbit';}]
  ]) {
    const control = document.createElement('button');
    control.textContent = glyph;
    control.title = title;
    control.setAttribute('aria-label', title);
    control.onclick = run;
    cameraBar.append(control);
  }
  // Zoom beside the title, the unit list beside its description: the picture gets the rest.
  const world = document.querySelector('.world'), title = world.querySelector('.toolbar b'), hint = world.querySelector('.toolbar small');
  title.parentElement.append(cameraBar);
  el('inspect').before(stationPicker); el('inspect').parentElement.classList.add('unit-bar');
  // What the picture shows, and how to use it, in each game.
  const PLACE = {rescue: 'The pond on a stormy night|Kolam pada malam ribut', train: 'The building table|Meja binaan', biogas: 'The control room|Bilik kawalan', manager: 'Your mill site|Tapak kilang anda', sorter: 'The yard behind the mill|Laman di belakang kilang', leak: 'Where the POME comes from|Tempat asal POME', courier: 'Across the river|Seberang sungai', flow: 'Under the ground|Bawah tanah', evidence: 'The investigator’s desk|Meja penyiasat', arena: 'The quiz stage|Pentas kuiz'};
  function caption() {
    put(title, PLACE[active.id] || 'Mill grounds|Kawasan kilang');
    put(hint, active.group === 'role' ? 'Drag to turn · Choose a numbered marker or a button beside it|Seret untuk putar · Pilih penanda bernombor atau butang di sebelah' : 'Drag to turn · Scroll to zoom|Seret untuk putar · Skrol untuk zum');
  }
  const track = document.createElement('div');
  track.className = 'mission-track';
  track.setAttribute('aria-hidden','true');
  el('progress').after(track);
  // The game area replaces the old answer list; games build their own controls inside it.
  const stage = el('actions');
  stage.className = 'game-stage';
  // Keyboard 1-4 and the camera gestures both arrive here.
  function choose(index) { if (finished) window.pomeCheck?.(index); else game?.key?.(index); }
  window.PomeMission = {
    choose, next(){ if (!el('next').hidden) el('next').click(); },
    state(){ const s = game?.state?.() || {}; return {locked: !!s.locked, finished: finished || !!s.finished}; },
    rotate(x,y){renderer.rotate(x,y);}, zoom: model.zoom
  };
  let audio, audible = false, orbit = false, paused = false;
  el('sound').setAttribute('aria-pressed', 'false');
  el('sound').onclick = () => {
    audible = !audible;
    if (audible && window.AudioContext) {
      audio ||= new AudioContext();
      audio.resume().catch(() => {});
    }
    dispatchEvent(new CustomEvent('pome-sound', {detail: audible}));
    el('sound').textContent = audible ? 'Sound on' : 'Sound off';
    el('sound').setAttribute('aria-pressed', String(audible));
  };
  // Short synthesised effects, distinct for each kind of event.
  const SOUNDS = {good:[[660,.09],[880,.12]], bad:[[240,.18]], tick:[[520,.04]], alarm:[[740,.08],[520,.08],[740,.08]], win:[[523,.1],[659,.1],[784,.1],[1047,.22]]};
  function sound(kind) {
    if (!audible || audio?.state !== 'running') return;
    window.pomeFx = performance.now();
    let t = audio.currentTime;
    for (const [freq, len] of SOUNDS[kind] || SOUNDS.tick) {
      const tone = audio.createOscillator(), volume = audio.createGain();
      tone.type = kind === 'alarm' ? 'square' : kind === 'bad' ? 'sawtooth' : 'triangle';
      tone.frequency.value = freq;
      volume.gain.setValueAtTime(.05, t);
      volume.gain.exponentialRampToValueAtTime(.001, t + len);
      tone.connect(volume).connect(audio.destination);
      tone.start(t); tone.stop(t + len + .02); t += len * .9;
    }
  }
  el('orbit').onclick = () => {
    model.spin(orbit = !orbit);
    el('orbit').textContent = orbit ? 'Stop orbit' : 'Auto-orbit';
  };
  el('motion').onclick = () => {
    model.update({paused: paused = !paused});
    el('motion').textContent = paused ? 'Resume motion' : 'Pause motion';
  };
  const join = (...parts) => parts.some(p => p.includes('|')) ? [0,1].map(k => parts.map(p => p.split('|')[k] ?? p).join(' · ')).join('|') : parts.join(' · ');
  const api = {
    get scenario(){ return Level.daily ? 'medium' : el('scenario').value; },
    model(change){ model.update({mode: active.id, ...change}); },
    focus(id){ if (!sites[id]) return; stationPicker.value = id; el('inspect').textContent = sites[id]; model.update({mode: active.id, stage: id}); },
    sound,
    feedback(text, tone){ const f = el('feedback'); f.replaceChildren(...[].concat(text || []).filter(Boolean).map(part => Object.assign(document.createElement('span'), {textContent: part + ' '}))); f.className = 'result' + (tone ? ' ' + tone : ''); f.hidden = !text; },
    progress(label, step, total){
      // While a game runs, the picture keeps only the controls the game needs.
      world.classList.toggle('game-on', !/^Ready/.test(label));
      put(el('progress'), join(active.title, label));
      track.replaceChildren(...Array.from({length: total}, (_, index) => {
        const segment = document.createElement('span');
        segment.className = index < step - 1 ? 'complete' : index === step - 1 ? 'current' : '';
        return segment;
      }));
    },
    log(choice, success, feedback){ history.push({choice, success, feedback}); },
    finish(summary, lesson, score){
      if (finished) return;
      finished = true; result = {summary, lesson};
      if (/^★★/.test(summary)) model.update({celebrate: true});
      const earned = (summary.match(/^[★☆]{3}/)?.[0].match(/★/g) || []).length;
      if (earned && !turn.on) { Level.keep(active.id, earned); paintBest(); }
      window.stopCamera?.(true);
      const banner = document.createElement('div');
      banner.className = 'game-over';
      banner.innerHTML = '<span class="over-stars" role="img" data-noi18n></span><b></b><p></p><div class="g-row"><button type="button" class="g-cta over-again"></button><button type="button" class="g-ghost over-up"></button><button type="button" class="g-ghost over-other"></button></div>';
      world.classList.remove('game-on');
      // Every game ends the same way: stars, the result, what was learned, and what to do next.
      const won = (summary.match(/^[★☆]{3}/) || [''])[0], count = (won.match(/★/g) || []).length, stars = banner.querySelector('.over-stars');
      stars.hidden = !won; stars.replaceChildren(...[...won].map(s => Object.assign(document.createElement('i'), {className: s === '★' ? 'on' : '', textContent: s}))); stars.setAttribute('aria-label', count + ' / 3');
      put(banner.querySelector('b'), summary.split('|').map(t => t.replace(/^[★☆]{3}\s*/, '')).join('|'));
      put(banner.querySelector('.over-again'), 'Play again|Main semula'); banner.querySelector('.over-again').onclick = () => start(active.id, Level.daily);
      // Three stars open the way to the next level.
      const up = banner.querySelector('.over-up'), higher = !Level.daily && count === 3 && Level.LEVELS[Level.level];
      up.hidden = !higher; if (higher) { put(up, ['Try the level: ', 'Cuba tahap: '].map((t, k) => t + higher.name.split('|')[k]).join('|')); up.onclick = () => { Level.level = higher.n; paintLevels(); start(active.id); }; }
      put(banner.querySelector('.over-other'), 'Choose another game|Pilih permainan lain'); banner.querySelector('.over-other').onclick = () => { document.querySelector('.arc-top').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); document.querySelector('.games [aria-pressed=true]')?.focus({preventScroll: true}); };
      put(banner.querySelector('p'), lesson || '');
      stage.prepend(banner);
      el('next').textContent = 'View mission record';
      el('next').hidden = false;
      el('next').focus({preventScroll:true});
      paintTurn();
      window.dispatchEvent(new CustomEvent('pome-game-over', {detail: {id: active.id, banner, score}}));
    }
  };
  function start(id, daily) {
    Level.play(daily);
    window.stopCamera?.(true);
    game?.destroy?.();
    active = Missions.games.find(g => g.id === id);
    history = []; finished = false; result = null;
    model.update({role:null, play3d:null, success:null, pathway:'uasb', mode:id, storm:0, alarm:false});
    el('record').hidden = true;
    el('reflection').value = '';
    el('next').hidden = true;
    api.feedback('');
    document.querySelectorAll('.games button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.id === id)));
    put(el('mission'), active.title.split('|').map(t => active.icon + ' ' + t).join('|'));
    put(el('brief'), active.subtitle);
    document.querySelector('.layout').classList.add('role-game');
    stage.closest('article').dataset.game = id; document.body.dataset.level = Level.level;
    paintDaily();
    caption();
    game = null; game = Missions.mount(id, stage, api);
    window.PomeMission.game = game;
    paintTurn();
    window.dispatchEvent(new CustomEvent('pome-game-start', {detail: id}));
  }
  function finish() {
    el('record').hidden = false;
    el('next').hidden = true;
    put(el('summary'), active.group === 'role' ? join(active.title, result?.summary || '') : active.title + ' · ' + el('scenario').selectedOptions[0].text + ' · ' + (result?.summary || ''));
    el('log').toggleAttribute('data-noi18n', active.group === 'role');
    el('log').replaceChildren(...history.map(turn => {
      const item = document.createElement('li');
      item.textContent = (turn.success ? '✔ ' : '✖ ') + turn.choice + (turn.feedback ? ' — ' + turn.feedback : '');
      return item;
    }));
    el('record').scrollIntoView();
  }
  // Games stand under the goal they serve, the same three goals as everywhere on this site.
  const GROUPS = {harm: ['Harm to the river|Kesan kepada sungai', ['courier', 'leak', 'rescue']], choose: ['Choose with reasons|Pilih dengan alasan', ['evidence', 'manager']], systems: ['How the systems work|Cara sistem berfungsi', ['train', 'flow', 'sorter', 'biogas', 'arena']]};
  const show = () => document.querySelector('.layout').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start'});
  put(el('gamesTitle'), 'Choose a game|Pilih permainan');
  for (const [goal, [name, ids]] of Object.entries(GROUPS)) { const box = document.querySelector('.game-groups [data-goal=' + goal + ']'), row = box.querySelector('.games'); put(box.querySelector('h3'), name); ids.forEach(id => {
    const g = Missions.games.find(x => x.id === id);
    const button = document.createElement('button');
    const picture = Object.assign(new Image(), {className: 'game-pic', alt: '', loading: 'lazy', decoding: 'async', width: 640, height: 360, src: 'process/games/' + g.id + '.webp'});
    const best = document.createElement('span'); best.className = 'game-best'; best.hidden = true;
    const icon = document.createElement('span');
    icon.className = 'game-icon';
    icon.textContent = g.icon;
    const title = document.createElement('strong');
    put(title, g.title);
    const description = document.createElement('small');
    put(description, g.subtitle);
    button.append(picture, icon, title, description, best);
    button.dataset.id = g.id;
    button.onclick = () => { start(g.id); show(); };
    row.append(button);
  }); }
  const starText = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  // The best stars of this learner, with the level they were earned at.
  function paintBest() {
    const best = Level.read().best;
    document.querySelectorAll('.games button').forEach(b => { const v = best[b.dataset.id], s = b.querySelector('.game-best'); s.hidden = !v; if (v) put(s, Level.LEVELS[Math.floor(v / 10) - 1].name.split('|').map(t => starText(v % 10) + ' ' + t).join('|')); });
    paintDaily();
  }
  function paintLevels() {
    const box = el('levels'), row = document.createElement('div'), head = document.createElement('h3'), say = document.createElement('small');
    row.className = 'level-row'; row.setAttribute('role', 'group'); put(head, 'Level|Tahap'); row.setAttribute('aria-label', tr('Level|Tahap')); put(say, Level.LEVELS[Level.chosen - 1].say);
    const had = box.contains(document.activeElement);
    for (const l of Level.LEVELS) { const b = document.createElement('button'); b.type = 'button'; put(b, l.name); b.dataset.level = l.n; b.setAttribute('aria-pressed', String(l.n === Level.chosen)); b.onclick = () => { Level.level = l.n; paintLevels(); if (!Level.daily) start(active.id); }; row.append(b); }
    box.replaceChildren(head, row, say); if (had) box.querySelector('[aria-pressed=true]').focus({preventScroll: true});
  }
  // One game a day, dealt the same for everyone who opens this page on that date.
  function paintDaily() {
    const box = el('daily'), at = Level.dayOf(), g = Missions.games.find(x => x.id === Level.gameOf(at)), done = Level.read().day, mine = !turn.on && done?.at === at ? done.stars : 0;
    const [y, m, d] = at.split('-').map(Number), date = l => new Date(y, m - 1, d).toLocaleDateString(l, {day: 'numeric', month: 'long'});
    box.classList.toggle('on', !!Level.daily); box.classList.toggle('done', !!mine); box.dataset.game = g.id;
    const pic = Object.assign(new Image(), {alt: '', width: 640, height: 360, src: 'process/games/' + g.id + '.webp'}), text = document.createElement('div'), head = document.createElement('h3'), name = document.createElement('b'), say = document.createElement('small'), go = document.createElement('button');
    put(head, 'Today’s challenge, ' + date('en-GB') + '|Cabaran hari ini, ' + date('ms-MY')); put(name, g.title.includes('|') ? g.title : g.title);
    if (!g.title.includes('|')) name.removeAttribute('data-noi18n');
    put(say, mine ? 'Your first result today: ' + starText(mine) + '|Keputusan pertama anda hari ini: ' + starText(mine) : 'The whole class gets the same questions.|Seluruh kelas mendapat soalan yang sama.');
    go.type = 'button'; go.className = 'daily-go'; put(go, mine ? 'Play again|Main semula' : 'Play today’s challenge|Main cabaran hari ini'); go.onclick = () => { start(g.id, at); show(); };
    text.append(head, name, say); box.replaceChildren(pic, text, go);
  }
  window.addEventListener('pome-arcade-best', () => paintBest());
  el('next').onclick = () => finished ? finish() : null;
  el('again').onclick = () => start(active.id, Level.daily);
  el('print').onclick = () => window.print();
  el('scenario').onchange = () => start(active.id);
  document.addEventListener('keydown', event => {
    if (el('modal').open || cover.open || !el('cameraHelp').hidden || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input,textarea,select')) return;
    if (/^[1-4]$/.test(event.key)) choose(Number(event.key) - 1);
  });
  /* ---- taking turns on one device ---- */
  // Nothing from one player is kept or shown to the next: no names, no table of scores.
  const turn = window.MillTurns = {on: false, player: 1};
  const bar = el('turns'), cover = el('passCover');
  function paintTurn() {
    if (!bar) return;
    const [mode, who, pass] = bar.children;
    put(mode, turn.on ? 'Taking turns: on|Bergilir-gilir: hidup' : 'Take turns on this device|Bergilir pada peranti ini');
    // Notebook and trail progress belong to whoever owns this device.
    document.body.classList.toggle('taking-turns', turn.on);
    mode.setAttribute('aria-pressed', String(turn.on));
    who.hidden = pass.hidden = !turn.on;
    put(who, 'Player ' + turn.player + '|Pemain ' + turn.player);
    put(pass, finished ? 'Clear my result and pass the device|Padam keputusan saya dan serahkan peranti' : 'End my turn|Tamatkan giliran saya');
    pass.classList.toggle('ready', finished);
  }
  function wipe() {
    history = []; result = null; el('learner').value = ''; el('reflection').value = '';
    el('log').replaceChildren(); el('summary').textContent = ''; el('record').hidden = true; api.feedback('');
    window.dispatchEvent(new Event('pome-pass'));
  }
  bar.children[0].onclick = () => { turn.on = !turn.on; turn.player = 1; wipe(); start(active.id); };
  bar.children[2].onclick = () => {
    wipe(); turn.player++; start(active.id);
    put(cover.querySelector('h2'), 'Pass the device to Player ' + turn.player + '|Serahkan peranti kepada Pemain ' + turn.player);
    put(cover.querySelector('p'), 'The last player’s answers and result have been cleared.|Jawapan dan keputusan pemain sebelum ini telah dipadam.');
    put(cover.querySelector('button'), 'I’m Player ' + turn.player + '. Ready|Saya Pemain ' + turn.player + '. Sedia');
    cover.showModal();
  };
  cover.addEventListener('cancel', event => event.preventDefault());
  cover.querySelector('button').onclick = () => { cover.close(); stage.querySelector('.g-start')?.focus({preventScroll:true}); };
  window.addEventListener('pome-lang', () => {
    document.querySelectorAll('[data-noi18n]').forEach(node => { if (node._two) node.textContent = tr(node._two); });
    game?.lang?.();
  });
  paintLevels(); paintBest();
  start(Missions.games[0].id);
  if(location.protocol !== 'file:') {
    Promise.all([
      import('./process/three.module.min.js'),
      import('./mill-gpu.mjs?v=lab123'),
      import('./process/progress.mjs?v=lab101')
    ]).then(async ([three, assets, {progressCard}]) => {
      const loading=progressCard();el('plant').before(loading.card);loading.start('arcade');
      const enhanced=await assets.mount(three,el('plant'),touch).finally(()=>loading.card.remove());
      renderer.destroy();renderer=enhanced;renderer.update(modelState);renderer.spin(autoOrbit);
    }).catch(error=>console.info('Using lightweight plant renderer.',error.message));
  }
})();
