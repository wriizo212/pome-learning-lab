/*
 Mill Arcade: three levels, one challenge a day, and the best stars of each game.
  1 With help: a clue comes by itself.   2 Usual: a clue when asked for.   3 Hard: no clues, and
  the clock runs in the games that have one.
 The challenge of the day is worked out from the date alone, so a whole class gets the same game
 with the same questions, without a server. Stars are kept for each learner on this device.
 Text is 'English|Bahasa Melayu'.
*/
(() => {
  'use strict';
  const KEY = 'pome.arcade.v1', LEVELS = [
    {n: 1, name: 'With help|Dengan bantuan', say: 'A clue appears by itself.|Petunjuk muncul sendiri.'},
    {n: 2, name: 'Usual|Biasa', say: 'Ask for a clue when you need one.|Minta petunjuk apabila perlu.'},
    {n: 3, name: 'Hard|Sukar', say: 'No clues. The clock runs in games that have one.|Tiada petunjuk. Jam berjalan dalam permainan yang ada jam.'}
  ];
  // Games whose questions are all dealt at the start, so the day decides everything in them.
  const POOL = ['arena', 'leak', 'courier', 'sorter', 'evidence', 'train', 'flow'];
  const pad = n => String(n).padStart(2, '0');
  const dayOf = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const count = day => { const [y, m, d] = day.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const gameOf = day => POOL[count(day) % POOL.length];
  // A small generator of numbers that always gives the same row for the same word.
  function row(word) {
    let h = 2166136261; for (const c of word) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  let level = 2, day = null, dice = null, store = null;
  const box = () => store || (() => { try { return globalThis.localStorage || null; } catch { return null; } })();
  const clean = v => { const o = {v: 1, best: {}, day: null}; if (v?.v !== 1) return o;
    for (const [id, b] of Object.entries(v.best || {})) if (/^[a-z]+$/.test(id) && Number.isInteger(b) && b >= 11 && b <= 33 && b % 10 >= 1 && b % 10 <= 3) o.best[id] = b;
    if (/^\d{4}-\d\d-\d\d$/.test(v.day?.at) && [1, 2, 3].includes(v.day.stars)) o.day = {at: v.day.at, stars: v.day.stars}; return o; };
  const read = () => { try { return clean(JSON.parse(box()?.getItem(KEY) || 'null')); } catch { return clean(null); } };
  const write = v => { try { box()?.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } };
  globalThis.ArcadeLevel = {
    LEVELS, POOL, KEY, dayOf, gameOf, row,
    get level() { return day ? 2 : level; }, set level(n) { if ([1, 2, 3].includes(n)) level = n; },
    get chosen() { return level; },
    get daily() { return day; },
    // The day's challenge is always at the usual level.
    play(at) { day = at || null; dice = null; },
    deal() { dice = day ? row(day + ':' + gameOf(day)) : null; },
    random() { return dice ? dice() : Math.random(); },
    use(s) { store = s; },
    read,
    // Best result of a game as level and stars in one number: 32 is two stars at level 3.
    keep(id, stars) {
      const v = read(), mark = this.level * 10 + stars; if (!(stars >= 1 && stars <= 3)) return v;
      if (!(v.best[id] >= mark)) v.best[id] = mark;
      // The first result of the day counts.
      if (day && v.day?.at !== day) v.day = {at: day, stars};
      write(v); return v;
    }
  };
})();
