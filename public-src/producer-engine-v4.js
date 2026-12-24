'use strict';
// Beat Foundry 4.1: recorded instruments, riffs, vocal samples, genre rules, phrased melodies and a real mix bus.
// Runs in the worker after producer-engine-v3.js. Beats saved by 3.0 still render with the 3.0 engine.
const F4_NAMES = ['Kick', 'Snare-clap', 'Hats', 'Bass', 'Chords', 'Lead', 'Sample-chops', 'Percussion', 'Countermelody', 'Texture', 'Vocal-sample'];
const [KICK, SNARE, HATS, BASS, CHORDS, LEAD, CHOPS, PERC, COUNTER, TEXTURE, VOX] = F4_NAMES.keys();

// Semitones above each chord's root.
const F4_CHORD = {
  m: [0, 3, 7], M: [0, 4, 7], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], M7: [0, 4, 7, 11], M9: [0, 4, 7, 11, 14],
  7: [0, 4, 7, 10], 9: [0, 4, 7, 10, 14], '7b9': [0, 4, 7, 10, 13], 13: [0, 4, 10, 14, 21], h7: [0, 3, 6, 10], s9: [0, 5, 10, 14], m11: [0, 3, 7, 10, 17],
};
const chordsOf = (text) => text.split(' ').map((c) => { const [step, kind] = c.split(':'); return { step: +step, kind }; });

// One entry per sound. Steps are 16ths of a bar. chance < 1 hits come and go.
// swing: how late off 16ths land. late: seconds the snare drags (+) or rushes (-).
const F4_STYLES = {
  gfunk: { swing: .14, late: .004, kick: [[0, 3, 10], [0, 3, 7, 10], [0, 6, 10, 11]], snare: [4, 12], hat: 8, bass: 'moog', keys: ['rhodes', 'clav', 'rhodes'], lead: ['sax', 'synth', 'muted'], counter: 'choir', comp: [[0, 6], [2, 7, 10]], line: 'funk', perc: 'shaker tamb', minor: ['0:m9 0:m9 5:9 5:9', '0:m9 8:M7 5:m9 7:7b9', '0:m9 10:s9 8:M7 7:7b9'], riff: .45 },
  west: { swing: .08, late: 0, kick: [[0, 3, 10], [0, 6, 10], [0, 3, 7, 10]], snare: [4, 12], hat: 8, bass: '808', keys: ['piano', 'pluck', 'rhodes'], lead: ['synth', 'sax', 'pluck'], counter: 'choir', comp: [[0, 10], [0, 6]], line: 'kick', perc: 'shaker', minor: ['0:m 0:m 8:M 7:M', '0:m 0:m 0:m 10:M', '0:m 8:M 0:m 7:m'], riff: 1 },
  club: { swing: 0, late: -.004, kick: [[0, 3, 6, 10], [0, 3, 8, 11], [0, 6, 10, 14]], snare: [4, 12], hat: 0, offhat: [2, 6, 10, 14], bass: '808', keys: ['pluck', 'piano', 'muted'], lead: ['synth', 'sax'], counter: 'brass', comp: [[0, 3, 6], [0, 3, 6, 10]], line: 'kick', perc: 'shaker', minor: ['0:m 0:m 0:m 0:m', '0:m 0:m 8:M 7:M', '0:m 0:m 10:M 8:M'], riff: 1 },
  detroit: { swing: 0, late: -.014, kick: [[0, 3, 7, 10], [0, 5, 8, 11, 14], [0, 3, 6, 9, 14]], snare: [4, 12], hat: 0, offhat: [2, 6, 10, 14], bass: '808', keys: 'piano', lead: ['piano', 'synth'], counter: 'choir', comp: [[0, 2, 4, 6, 8, 10, 12, 14]], line: 'busy', perc: 'cowbell', minor: ['0:m 0:m 8:M 7:M', '0:m 1:M 0:m 7:M', '0:m 8:M 5:m 7:M'], arp: true, riff: 1 },
  soul: { swing: .30, late: .010, kick: [[0, 7, 10], [0, 2, 10], [0, 7, 10, 15]], snare: [4, 12], hat: 8, ghost: true, bass: 'upright', keys: ['rhodes', 'piano'], lead: ['sax', 'brass', 'sax'], counter: 'choir', comp: [[0, 7], [0, 10]], line: 'walk', perc: 'tamb', chops: true, minor: ['0:m9 5:m9 2:h7 7:7b9', '5:m9 10:13 3:M9 7:7b9', '0:m9 3:M9 8:M7 7:7b9'] },
  jazz: { swing: .34, late: .008, kick: [[0, 10], [0, 7, 10], [0, 3, 10]], snare: [4, 12], hat: 8, ghost: true, bass: 'upright', keys: ['piano', 'rhodes'], lead: ['sax', 'brass'], counter: 'rhodes', comp: [[0, 7], [3, 10], [0, 6, 13]], line: 'walk', perc: '', chops: true, minor: ['2:h7 7:7b9 0:m9 0:m9', '5:m9 10:13 3:M9 8:M7', '0:m11 5:9 0:m11 7:7b9'] },
  rnb: { swing: .16, late: .012, kick: [[0, 7, 10], [0, 3, 11], [0, 10]], snare: [4, 12], hat: 8, ghost: true, bass: 'finger', keys: 'rhodes', lead: ['sax', 'guitar', 'synth'], counter: 'choir', comp: [[0, 6], [0, 11]], line: 'walk', perc: 'shaker', minor: ['5:m9 10:13 3:M9 8:M9', '8:M9 7:7b9 0:m9 0:m11', '0:m9 5:m9 8:M9 7:7b9'] },
  trap: { swing: 0, late: 0, kick: [[0, 6, 10], [0, 3, 10, 14], [0, 7, 11]], snare: [8], hat: 8, rolls: true, bass: '808', keys: ['piano', 'pluck', 'guitar'], lead: ['synth', 'pluck', 'sax'], counter: 'choir', comp: [[0]], line: 'kick', slide: true, perc: '', minor: ['0:m 0:m 8:M 7:M', '0:m 8:M 5:m 7:M', '0:m 0:m 1:M 0:m', '0:m 3:M 8:M 7:M'], arp: true, riff: 1 },
  drill: { swing: 0, late: 0, kick: [[0, 3, 10], [0, 7, 13], [0, 3, 6, 11]], snare: [6, 12], hat: 0, offhat: [0, 3, 6, 8, 11, 14], rolls: true, bass: '808', keys: ['piano', 'strings', 'pluck'], lead: ['synth', 'piano'], counter: 'choir', comp: [[0]], line: 'busy', slide: true, perc: '', minor: ['0:m 8:M 5:m 7:M', '0:m 1:M 0:m 10:m', '0:m 3:M 8:M 7:M'], riff: 1 },
  afro: { swing: .06, late: 0, kick: [[0, 6, 8, 14], [0, 3, 8, 11]], snare: [3, 6, 11, 14], soft: true, hat: 16, bass: 'finger', keys: 'rhodes', lead: ['sax', 'guitar'], counter: 'muted', comp: [[2, 6, 10, 14], [0, 6, 11]], line: 'afro', perc: 'shaker conga', minor: ['0:m7 10:M 8:M7 10:M', '0:m7 5:m7 8:M7 10:M'], riff: .6 },
  piano: { swing: .08, late: 0, kick: [[0, 4, 8, 12]], snare: [], hat: 0, offhat: [2, 6, 10, 14], bass: 'log', keys: 'piano', lead: 'rhodes', counter: 'strings', comp: [[0, 3, 6, 11], [0, 6, 10]], line: 'log', perc: 'shaker conga', minor: ['0:m9 5:m9 8:M9 7:m7', '5:m9 7:m7 0:m9 0:m11'] },
  house: { swing: .05, late: 0, kick: [[0, 4, 8, 12]], snare: [4, 12], hat: 0, offhat: [2, 6, 10, 14], bass: 'moog', keys: 'piano', lead: 'analog', counter: 'strings', comp: [[0, 3, 6, 10], [2, 5, 10, 13]], line: 'off', perc: 'shaker tamb', minor: ['0:m9 8:M7 3:M7 10:9', '0:m7 5:m7 8:M7 10:M'] },
  country: { swing: .10, late: .004, kick: [[0, 7, 8], [0, 8, 10]], snare: [4, 12], hat: 8, bass: 'finger', keys: 'guitar', lead: 'guitar', counter: 'strings', comp: [[0, 4, 6, 10, 12], [0, 3, 6, 8, 11, 14]], line: 'walk', perc: 'tamb', minor: ['0:m 8:M 3:M 10:M', '0:m 10:M 8:M 10:M'], arp: true },
  film: { swing: .04, late: .004, kick: [[0, 10], [0, 7, 10]], snare: [4, 12], hat: 8, bass: '808', keys: 'strings', lead: ['sax', 'piano'], counter: 'choir', comp: [[0]], line: 'kick', perc: 'tamb', minor: ['0:m9 8:M7 5:m9 7:7b9', '0:m 3:M 8:M7 7:M'], riff: .5 },
};
const F4_MAJOR = ['0:M9 9:m9 2:m9 7:13', '5:M9 4:m7 2:m9 7:13', '0:M7 7:M 9:m7 5:M7'];
const f4StyleName = ({ genre = '', lane = '' }) => {
  if (genre === 'West Coast') return /club|bay/i.test(lane) ? 'club' : /funk|lowrider/i.test(lane) ? 'gfunk' : /cinematic/i.test(lane) ? 'film' : 'west';
  return { Trap: 'trap', Drill: 'drill', 'Boom bap': 'soul', 'Jazz hip-hop': 'jazz', 'R&B / Soul': 'rnb', Afrobeats: 'afro', Amapiano: 'piano', EDM: 'house', 'Detroit / Flint': 'detroit', Country: 'country', Cinematic: 'film' }[genre] || 'west';
};

function f4Plan(cfg, slots) {
  const base = f3Plan({ ...cfg, sampleSource: null, ...(cfg.sampleSource ? { key: cfg.sampleSource.key, mode: cfg.sampleSource.mode, bpm: cfg.sampleSource.bpm } : {}) }, slots);
  const { p, sections, beat, step, root } = base;
  const asked = cfg.sampleSource?.mode || cfg.mode; const major = asked === 'major' || (asked !== 'minor' && (/Bright/i.test(cfg.harmony) || (/celebratory/i.test(cfg.mood) && ['Afrobeats', 'EDM', 'Country', 'R&B / Soul'].includes(cfg.genre)))); // hip-hop leans minor unless asked
  const name = f4StyleName(cfg); const st = F4_STYLES[name]; const r = rng((p.seed ^ 0x5bd1e995) >>> 0); for (let i = 0; i < 8; i += 1) r();
  const pick = (list) => list[Math.floor(r() * list.length)]; const oneOf = (x) => (Array.isArray(x) ? pick(x) : x);
  const vocal = Math.max(0, Math.min(1, (cfg.space ?? 80) / 100));
  const busy = cfg.drums === 'busy'; const sparse = cfg.drums === 'sparse';

  // Harmony. An attached sample decides the chords, so the beat always agrees with it.
  const from = cfg.sampleSource || cfg; const chordStyle = F4_STYLES[f4StyleName(from)]; const hr = rng((from.seed ^ 0x2f6e2b1) >>> 0); for (let i = 0; i < 6; i += 1) hr();
  let options = major ? F4_MAJOR : chordStyle.minor;
  if (!major && /Simple/i.test(from.harmony)) options = ['0:m7 0:m7 8:M7 8:M7', '0:m7 0:m7 10:M 10:M'];
  let prog = chordsOf(options[Math.floor(hr() * options.length)]);
  if (/Dark minor/i.test(from.harmony)) prog = prog.map((c) => ({ ...c, kind: { m9: 'm', m7: 'm', m11: 'm', M9: 'M', M7: 'M', 9: 'M', 13: 'M', '7b9': 'M' }[c.kind] || c.kind }));
  const fold = (n, low, high) => { let v = n; while (v < low) v += 12; while (v > high) v -= 12; return v; };
  const voicing = (c, before, low = 52, high = 71) => { // drop the root when the bass has it, move each voice the shortest way
    const tones = F4_CHORD[c.kind]; const used = tones.length > 4 ? tones.slice(1) : tones; const centre = before ? before.reduce((a, b) => a + b, 0) / before.length : (low + high) / 2;
    const notes = used.map((t) => fold(48 + root + c.step + t, low, low + 11)).sort((a, b) => a - b); let best = null;
    for (let turn = 0; turn < notes.length; turn += 1) { const v = [...notes.slice(turn), ...notes.slice(0, turn).map((n) => n + 12)]; if (v.at(-1) > high + 3) continue; let cost = Math.abs(v.reduce((a, b) => a + b, 0) / v.length - centre); v.forEach((n, i) => { if (i && n - v[i - 1] === 1) cost += 1.5; }); if (!best || cost < best.cost) best = { cost, v }; }
    return best ? best.v : notes;
  };
  const chords = []; prog.forEach((c, i) => chords.push(voicing(c, chords[i - 1])));
  const bassNote = (c, low, high) => fold(24 + root + c.step, low, high);
  const scale = major ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10];
  const inKey = (n, c) => scale.includes((((n - root) % 12) + 12) % 12) || F4_CHORD[c.kind].some((t) => (n - root - c.step - t) % 12 === 0);
  const chordTone = (near, c) => { for (let d = 0; d < 12; d += 1) for (const n of [near + d, near - d]) if (F4_CHORD[c.kind].some((t) => (((n - root - c.step - t) % 12) + 12) % 12 === 0)) return n; return near; };
  const stepFrom = (n, dir, c) => { let v = n + dir; while (!inKey(v, c)) v += dir; return v; };

  const events = F4_NAMES.map(() => []); const swing = /Laid back/i.test(cfg.groove) ? st.swing * 1.25 + .04 : /Tight/i.test(cfg.groove) ? st.swing * .4 : st.swing;
  const time = (bar, i, loose = .004) => Math.max(0, (bar * 16 + i) * step + (Math.round(i) === i && i % 2 ? swing * step : 0) + (r() - .5) * 2 * loose);
  const add = (t, at, d, v, n = 0, extra = {}) => { if (at >= 0 && at < p.bars * 16 * step && d > 0) events[t].push({ n, d, at, v: Math.min(1, v), ...extra }); };

  // Sounds: what the person picked wins, otherwise the genre decides.
  const bank = cfg.bank && cfg.bank !== 'auto' ? cfg.bank : ({ story: 'organ', dark: 'strings', dust: 'rhodes' }[cfg.palette] || oneOf(st.keys));
  const bass = { sub: 'sub', glide: '808', funk: 'funk', finger: 'finger', upright: 'upright', analog: 'moog' }[cfg.bass] || st.bass;
  const lead = { piano: 'piano', guitar: 'muted', clav: 'clav', high: 'glide', bell: 'bell', sax: 'sax', synth: 'synth', none: '' }[cfg.lead] ?? oneOf(st.lead); const riffing = r() < (st.riff || 0); const singing = cfg.vocal !== 'off'; const ownVoice = !!slots?.[6];
  const chop = cfg.chop && cfg.chop !== 'auto' ? cfg.chop : (st.chops || cfg.sampleSource ? 'shuffle' : 'off');
  const chopping = chop !== 'off'; const longBass = ['808', 'sub', 'moog'].includes(bass);
  const [bassLow, bassHigh] = { 808: [26, 37], sub: [26, 37], log: [29, 40], moog: [27, 38] }[bass] || [28, 39];

  // One two-bar idea, then an answer. Every hook and verse is built from it, so the beat has a tune you can hum.
  const rhythms = { trap: [[0, 6, 12], [0, 3, 6, 11]], drill: [[0, 3, 6, 12], [2, 8, 11]], detroit: [[0, 3, 6, 10], [2, 6, 11]], club: [[0, 3, 6, 11], [3, 6, 10]], afro: [[2, 5, 8, 13], [0, 3, 6, 11]] }[name] || [[0, 3, 6, 10], [2, 6, 11], [0, 6, 7, 10]];
  const askRhythm = pick(rhythms); const answerRhythm = pick([[0, 4], [0, 3, 8], [2, 6]]); const shape = askRhythm.map((_, i) => (i ? pick([-1, -1, 1, 1, 2, -2]) : 0));
  const riffRhythms = { trap: [[0, 3, 6, 8, 11, 14], [0, 2, 6, 8, 10, 14], [0, 3, 6, 10, 12]], drill: [[0, 3, 6, 8, 11, 14], [0, 3, 8, 11]], detroit: [[0, 2, 4, 6, 8, 10, 12, 14], [0, 2, 3, 6, 8, 10, 11, 14]], club: [[0, 3, 6, 10, 12], [0, 3, 4, 7, 10], [2, 3, 6, 10, 11]], afro: [[0, 3, 6, 10, 14], [2, 5, 8, 11, 14]] }[name] || [[0, 3, 6, 7, 10, 14], [0, 3, 6, 10, 11], [0, 2, 3, 7, 10, 12]];
  // A riff is one bar you remember, played again and again. Bar 2 ends differently and bar 4 turns around.
  const five = [0, 3, 5, 7, 10, 12, 15]; const riffStart = 57 + ((root + 3) % 12); const riffSteps = pick(riffRhythms); let spot = pick([0, 0, 3, 5]); const degrees = riffSteps.map((_, i) => { if (i) { const x = r(); const jump = x < .22 ? 0 : x < .55 ? 1 : x < .78 ? 2 : 3; spot = Math.max(0, Math.min(five.length - 1, spot + (r() < (spot > 3 ? .7 : .4) ? -jump : jump))); } return five[spot]; }); degrees[0] = pick([0, 0, 7, 12]);
  const riffHome = riffStart > 63 ? riffStart - 12 : riffStart; const turn = [pick([8, 7, 5]), pick([7, 3, 2])];
  const riffBar = (bar, four, c, track, v, shift = 0, cut = 16, thin = false) => riffSteps.forEach((i, j) => { if (i >= cut || (thin && j % 2 && j !== riffSteps.length - 1)) return; const left = riffSteps.length - j; let deg = degrees[j]; if (four % 2 === 1 && left === 1) deg = turn[0]; if (four === 3 && left <= 2) deg = turn[left % 2]; let n = riffHome + deg + (major && deg === 3 ? 1 : 0) + shift; const tones = F4_CHORD[c.kind].map((x) => (root + c.step + x) % 12); if (i % 4 === 0 && tones.some((x) => (n - x + 1200) % 12 === 1 || (x - n + 1200) % 12 === 1) && !tones.includes(n % 12)) n = chordTone(n, c); const gap = (riffSteps[j + 1] ?? 16) - i; add(track, time(bar, i, .004), step * Math.min(gap, 2.6) * .8, v * (i % 4 === 0 ? 1 : .8) * (.94 + r() * .1), n); });
  const centre = lead === 'glide' || lead === 'bell' ? 74 : lead === 'brass' ? 58 : lead === 'sax' ? 63 : name === 'detroit' ? 60 : 65;
  const phrase = (bar, c, bars, track, v, octave = 0, thin = false) => {
    const last = bars === 3; const ask = bars % 2 === 0; const steps = ask ? askRhythm : answerRhythm; let n = chordTone(centre + octave + (ask ? 0 : 2), c); const line = [];
    steps.forEach((i, j) => { if (j && ask) { const moves = Math.abs(shape[j]); for (let k = 0; k < moves; k += 1) n = stepFrom(n, Math.sign(shape[j]), c); } else if (j) n = stepFrom(n, last ? -1 : 1, c); if (n > centre + octave + 9) n -= 12; if (n < centre + octave - 9) n += 12; if (i % 8 === 0 || j === steps.length - 1) n = chordTone(n, c); line.push([i, n]); });
    line.forEach(([i, note], j) => { if (thin && j % 2 === 1) return; const next = line[j + 1]?.[0] ?? Math.min(16, i + 6); add(track, time(bar, i, .007), step * Math.min(next - i, 6) * (lead === 'sax' ? .95 : ['piano', 'rhodes', 'guitar'].includes(lead) ? .9 : .7), v * (j ? .82 + r() * .12 : 1), note); });
  };

  for (let bar = 0; bar < p.bars; bar += 1) {
    const s = sections.find((x) => bar >= x.startBar && bar < x.startBar + x.bars); const local = bar - s.startBar; const four = local % 4; const c = prog[four]; const next = prog[(four + 1) % 4]; const chord = chords[four];
    const hook = /hook/i.test(s.name); const final = /final/i.test(s.name); const verse = /verse/i.test(s.name); const second = s.name === 'Verse 2'; const intro = s.name === 'Intro'; const outro = s.name === 'Outro'; const bridge = s.name === 'Bridge';
    const end = local === s.bars - 1; const drums = !outro && !(intro && local < 2) && !bridge; const drop = verse && four === 3 && !end && local % 8 === 7; // a beat of silence before the next eight
    const until = drop ? 12 : 16; const level = hook ? 1 : .92;
    let kick = [...(st.kick[(local + (second ? 1 : 0)) % st.kick.length] || st.kick[0])]; if (intro) kick = [0]; if (sparse) kick = kick.slice(0, 2); if (hook && busy) kick.push(14);
    kick = [...new Set(kick)].filter((i) => i < until && !st.snare.includes(i)).sort((a, b) => a - b);

    if (drums) {
      kick.forEach((i) => add(KICK, time(bar, i, .002), .5, i === 0 ? 1 : .82 + r() * .12));
      if (!intro || end) st.snare.filter((i) => i < until).forEach((i) => add(SNARE, time(bar, i, .002) + st.late, .5, st.soft ? .55 + r() * .15 : .92 + r() * .08));
      if (st.ghost && !sparse && !intro) [[7, .5], [9, .7], [15, .4]].forEach(([i, chance]) => { if (i < until && r() < chance) add(SNARE, time(bar, i, .006) + st.late, .3, .13 + r() * .1, 0, { ghost: true }); });
      if (end && !intro && !sparse) (st.rolls ? [12, 12.67, 13.33, 14, 14.5, 15, 15.5] : [13, 14, 15]).forEach((i, j) => add(SNARE, time(bar, i, .003), .25, .3 + j * .08, 0, { ghost: j < 2 }));
      const grid = st.hat === 16 ? 1 : st.hat === 8 ? 2 : 0; const hats = grid ? Array.from({ length: 16 / grid }, (_, i) => i * grid) : [...(st.offhat || [])];
      if (hook && !grid && name !== 'house') hats.push(0, 4, 8, 12);
      hats.filter((i) => i < until).forEach((i) => { if (sparse && i % 4) return; add(HATS, time(bar, i, .004), .2, (i % 4 === 0 ? .72 : i % 2 === 0 ? .5 : .34) * (.88 + r() * .2) * level); });
      if (st.rolls && (four === 1 || four === 3 || (hook && busy)) && !sparse && !drop) { const at = pick([6, 10, 14]); const n = pick([3, 4, 6]); for (let j = 1; j < n; j += 1) add(HATS, time(bar, at + (j * 2) / n, 0), .06, .28 + (j / n) * .3); }
      if ((hook && four % 2 === 1) || (st.ghost && four === 3)) add(HATS, time(bar, name === 'house' ? 2 : 14, .003), .55, .55, 0, { open: true });
      if (['house', 'piano', 'club'].includes(name) && !intro) [2, 6, 10, 14].forEach((i) => add(HATS, time(bar, i, .002), .28, .4, 0, { open: true }));
      const kinds = st.perc.split(' ').filter(Boolean); const late = second || hook || local >= s.bars / 2;
      if (kinds.includes('shaker') && late) for (let i = 0; i < until; i += 1) add(PERC, time(bar, i, .005), .2, (i % 4 === 2 ? .5 : i % 2 ? .2 : .32), 0, { fx: 'shaker' });
      if (kinds.includes('tamb') && hook) [4, 12].forEach((i) => add(PERC, time(bar, i, .006) + .004, .3, .5, 0, { fx: 'tamb' }));
      if (kinds.includes('conga')) [[3, 'quinto'], [6, 'conga'], [7, 'conga'], [11, 'quinto'], [14, 'conga'], [15, 'tumba']].forEach(([i, fx]) => { if (r() < .8) add(PERC, time(bar, i, .006), .4, .45 + r() * .25, 0, { fx }); });
      if (kinds.includes('cowbell') && hook) [0, 3, 6, 11].forEach((i) => add(PERC, time(bar, i, .003), .2, .3, 0, { fx: 'cowbell' }));
    } else if (bridge) { if (local % 2) add(SNARE, time(bar, 12), .5, .5); [0, 4, 8, 12].forEach((i) => add(HATS, time(bar, i), .2, .3)); }

    // Bass answers the kick, walks between chords, and leaves gaps.
    const low = bassNote(c, bassLow, bassHigh); const fifth = low + (c.kind === 'h7' ? 6 : 7); const target = bassNote(next, bassLow, bassHigh); const approach = target + (r() < .5 ? -1 : target > low ? -2 : 2);
    if (!outro && !(intro && !longBass) && !bridge) {
      const lines = {
        kick: kick.map((i, j) => [i, i >= 10 && four === 3 && st.slide ? low + 12 : low, j]),
        busy: [...new Set([...kick, ...(four === 3 ? [12, 14] : [])])].filter((i) => !st.snare.includes(i) || st.slide).map((i) => [i, i >= 12 ? target + (four === 3 ? 1 : 0) : i === 7 || i === 9 ? low + 3 : low]),
        funk: [[0, low], [3, low + 12], [6, low + 10], [7, low + 12], [10, low], ...(four % 2 ? [[13, fifth], [14, approach]] : [[14, low + 12]])],
        walk: four % 2 ? [[0, low], [6, fifth], [10, low + (F4_CHORD[c.kind][1] || 3)], [14, approach]] : [[0, low], [7, low], [10, fifth], ...(r() < .5 ? [[14, approach]] : [])],
        afro: [[0, low], [3, low], [6, fifth], [10, low], [13, fifth]], off: [2, 6, 10, 14].map((i, j) => [i, j === 3 ? fifth : low]), log: [[3, low], [6, low], [7, low + 12], [10, low], [11, fifth], [14, approach]],
      };
      let line = lines[st.line].filter(([i]) => i < until).sort((a, b) => a[0] - b[0]); if (intro) line = [[0, low]]; if (verse && vocal > .6 && st.line === 'funk') line = line.filter(([i]) => i !== 6 && i !== 13);
      line.forEach(([i, n], j) => { const gap = (line[j + 1]?.[0] ?? until) - i; const hold = bass === '808' || bass === 'sub' ? Math.min(gap, 7) : Math.min(gap, bass === 'upright' ? 5 : 4) * .92; const slide = st.slide && bass === '808' && gap >= 3 && four === 3 && j === line.length - 1 ? target - n + (target < n ? 12 : 0) : 0; add(BASS, time(bar, i, .003) + .002, step * hold, (i === 0 ? .95 : .8 + r() * .1) * level, n, { slide }); });
    } else if (bridge || outro) add(BASS, time(bar, 0), beat * 3.4, .7, low);

    // Chords: verses stay light when chops carry the harmony, hooks open up.
    const pattern = st.comp[(Math.floor(local / 4) + (hook ? 1 : 0) + (second ? 1 : 0)) % st.comp.length]; const pad = ['strings', 'organ', 'brass'].includes(bank); const light = chopping && verse ? .55 : 1;
    if (riffing && !outro) { // the riff carries the beat; hooks add chord hits under it
      const rest = verse && vocal > .6 && four === 1 && local % 8 > 3; if (!rest) riffBar(bar, four, c, CHORDS, (hook ? .8 : intro || bridge ? .6 : .68) * (pad ? .9 : 1), 0, until, bridge || (verse && vocal > .85));
      if (hook) [0, ...(four % 2 ? [10] : [])].forEach((i) => chord.slice(0, 3).forEach((n, k) => add(CHORDS, time(bar, i) + k * .005, step * 5, .36, n - (n > 64 ? 12 : 0))));
    } else if (st.arp && !pad) { // a rolling figure instead of block chords
      const notes = [chord[0], chord[1], chord[2], chord[1]]; const each = name === 'detroit' ? 2 : 4; for (let i = 0; i < until; i += each) if (!(verse && vocal > .7 && i >= 8 && four % 2 === 0 && name !== 'detroit')) add(CHORDS, time(bar, i, .004), step * each * (name === 'detroit' ? .9 : 1.9), (.5 + (i % 8 === 0 ? .2 : 0) + r() * .06) * level, notes[(i / each) % 4] - (name === 'detroit' ? 12 : 0));
      if (hook) chord.forEach((n, k) => add(CHORDS, time(bar, 0) + k * .006, step * 14, .34, n));
    } else if (!(verse && light < 1 && four === 2)) (intro || bridge || outro || pad ? [0] : pattern).filter((i) => i < until).forEach((i, j, all) => chord.forEach((n, k) => add(CHORDS, time(bar, i, .003) + k * (.004 + r() * .006), step * Math.min((all[j + 1] ?? until) - i, 15) * (pad ? 1 : .94), (hook ? .62 : .5) * light * (j ? .84 : 1) * (.94 + r() * .1), n)));
    if (outro && end) chord.forEach((n, k) => add(CHORDS, time(bar, 0) + .02 + k * .02, beat * 4, .5, chords[0][k % chords[0].length]));

    // Lead: in verses it only answers, so a voice has the first two bars to itself.
    if (lead && !outro) { if (hook) { if (riffing && lead !== 'sax') { riffBar(bar, four, c, LEAD, .8, 12 * (lead === 'piano' ? -1 : riffHome < 60 ? 1 : 0), 16, /Minimal/i.test(cfg.hook)); if (final) riffBar(bar, four, c, LEAD, .45, 12 * (riffHome < 60 ? 1 : 0) - 5); } else phrase(bar, c, four, LEAD, .8, 0, /Minimal/i.test(cfg.hook)); if (lead === 'sax') events[LEAD].filter((e) => e.at >= bar * 16 * step - .01 && !e.under).forEach((e) => { if (local >= 4 || final) add(LEAD, e.at + .012, e.d, e.v * .55, chordTone(e.n - 4, c), { under: true }); }); } else if (verse && four === 3 && local % 8 === (second ? 3 : 7) && !drop) phrase(bar, c, 1, LEAD, .5, 0, vocal > .7); else if (verse && vocal < .5) phrase(bar, c, four, LEAD, .5, 0, true); else if ((bridge || intro) && four % 2 === 0) phrase(bar, c, 0, LEAD, .5, 0, true); }
    if (hook && (final || local >= 4 || /Big harmonic/i.test(cfg.hook))) { const top = chordTone(chord.at(-1) + 5, c); add(COUNTER, time(bar, 0), beat * 2 * .98, .5, top); add(COUNTER, time(bar, 8), beat * 2 * .98, .46, stepFrom(top, four % 2 ? -1 : 1, c)); if (final) add(COUNTER, time(bar, 0), beat * 3.9, .4, chordTone(chord[0] - 5, c)); }

    // Vocal sample: chopped oohs in the hook, one answer at the end of a verse, or the person's own recording.
    if (singing && !outro) { const high = fold(chord.at(-1), 62, 73); const say = (i, len, v, n, vowel) => add(VOX, time(bar, i, .003), step * len, v, n, { vowel }); if (ownVoice) { if (hook && four === 0) add(VOX, time(bar, 0, 0), step * 60, .9, 0, { own: true }); if ((verse || intro) && end) [10, 12, 13, 14, 15].forEach((i, j) => add(VOX, time(bar, i, 0), step * .95, .5 + j * .08, 0, { own: true })); } else if (hook) { if (four % 2 === 0) { say(0, 2.4, .8, high, 'ah'); say(3, 1.6, .7, high, 'ah'); say(6, 3, .8, stepFrom(high, 1, c), 'oh'); } else if (four === 3) { say(4, 4, .75, chordTone(high + 3, c), 'oh'); say(10, 5, .7, high, 'ah'); } } else if ((verse && four === 3 && local % 8 === 3) || (intro && four === 1)) say(8, 6, .55, high, 'oh'); }
    if (chopping && !outro) { const order = { flip: [2, 0, 3, 1], shuffle: [0, 1, 0, 2], straight: [0, 1, 2, 3] }[chop] || [0, 1, 2, 3]; const at = verse ? [[0, 6, 10], [0, 7]][four % 2] : [0, 4, 7, 12]; at.filter((i) => i < until).forEach((i, j, all) => add(CHOPS, time(bar, i, .003), step * ((all[j + 1] ?? until) - i) * .97, hook ? .72 : .62, 0, { bar: four, slice: order[(j + (second ? 1 : 0)) % 4], reverse: chop === 'flip' && j === 1 })); }
    if (end && !outro && p.bars > 8) add(TEXTURE, time(bar, 8, 0), beat * 2, .5, 0, { fx: 'rise' }); if (local === 0 && (hook || verse || bridge) && bar) add(TEXTURE, time(bar, 0, 0), beat * 4, hook ? .7 : .35, 0, { fx: 'crash' });
    if (name === 'soul' || name === 'jazz') add(TEXTURE, bar * 16 * step, 16 * step, .5, 0, { fx: 'vinyl', n: bar });
  }
  events.forEach((list) => list.sort((a, b) => a.at - b.at));
  const real = { strings: ['cello', 'viola', 'violin'], 808: [], sub: [], moog: [], organ: [], analog: [], clav: [], glide: [], bell: [], log: [], choir: [], pluck: [], synth: [] }; const wants = new Set();
  [bank, events[LEAD].length && lead, events[COUNTER].length && st.counter, bass].filter(Boolean).forEach((x) => (real[x] || [x]).forEach((y) => wants.add(y)));
  const kit = p.samples?.[0]?.name || ''; const acoustic = /soulful/.test(kit); ['snare', 'hat', 'open'].forEach((x) => wants.add(x)); if (acoustic) wants.add('kick'); if (bass === 'log') wants.add('logdrumlo');
  events[PERC].forEach((e) => wants.add(e.fx));
  return { p, cfg, st, style: name, major, prog, chords, sections, events, beat, step, root, inst: bank, bass, lead, counter: st.counter, kit, acoustic, riffing, ownVoice, needs: [...wants], seconds: p.bars * 4 * beat + 2.2 };
}

// ---- Voices -------------------------------------------------------------------------------------
const f4Bank = {}; // filled by the page: { rhodes: [{ root, v, a: Float32Array }] }
const f4Saw = (ph, dt) => { let v = 2 * ph - 1; if (ph < dt) { const t = ph / dt; v -= t + t - t * t - 1; } else if (ph > 1 - dt) { const t = (ph - 1) / dt; v -= t * t + t + t + 1; } return v; };
const f4Ends = (i, len, attack, release) => Math.min(1, i / (attack * SR + 1), (len - i) / (release * SR));
function f4Played(notes, n, d, v, turn, release = .14) {
  const top = Math.max(...notes.map((x) => x.v)); const wantV = Math.round(Math.max(0, Math.min(1, v * 1.15 - .1)) * top); const matched = notes.filter((x) => x.v === wantV); const layer = matched.length ? matched : notes; const near = Math.min(...layer.map((x) => Math.abs(x.root - n))); const close = layer.filter((x) => Math.abs(x.root - n) < near + .3); const { a, root } = close[turn % close.length];
  const rate = 2 ** ((n - root) / 12); const len = Math.min(Math.floor((d + release) * SR), Math.floor((a.length - 4) / rate)); const out = new Float32Array(Math.max(1, len));
  for (let i = 0; i < len; i += 1) { const x = i * rate + 1; const k = Math.floor(x); const f = x - k; const y0 = a[Math.max(0, k - 1)]; const y1 = a[k]; const y2 = a[Math.min(a.length - 1, k + 1)]; const y3 = a[Math.min(a.length - 1, k + 2)]; const c1 = .5 * (y2 - y0); const c2 = y0 - 2.5 * y1 + 2 * y2 - .5 * y3; const c3 = .5 * (y3 - y0) + 1.5 * (y1 - y2); out[i] = (((c3 * f + c2) * f + c1) * f + y1) * Math.min(1, i / 40, ((len - i) / (release * SR)) ** 1.5); }
  return out;
}
function f4Synth(kind, n, d, v, slide = 0) {
  const len = Math.floor((d + .12) * SR); const out = new Float32Array(len); const hz = freq(n); let ph = 0; let ph2 = .37; let ph3 = .71; let lp = 0; let bp = 0; const two = 2 * Math.PI;
  for (let i = 0; i < len; i += 1) {
    const t = i / SR; let y = 0;
    if (kind === '808' || kind === 'sub') { const glide = slide ? slide / (1 + Math.exp(-(t - d * .62) * 38)) : 0; ph += (hz * 2 ** (glide / 12) * (1 + (kind === '808' ? 1.6 : .3) * Math.exp(-t * 55))) / SR; const s = Math.sin(two * ph); y = kind === '808' ? (Math.tanh(s * 2.6 * (1 + .5 * Math.exp(-t * 9))) * .82 + .12 * Math.sin(two * 2 * ph) * Math.exp(-t * 4)) * Math.exp(-t * .9) : (s + .16 * Math.sin(two * 2 * ph)) * .9; y *= f4Ends(i, len, .002, .06); }
    else if (kind === 'moog') { ph = (ph + hz / SR) % 1; ph2 = (ph2 + (hz * 1.004) / SR) % 1; const dt = hz / SR; const x = .5 * f4Saw(ph, dt) + .35 * f4Saw(ph2, dt) + .5 * Math.sin(two * ph); const cut = Math.min(.45, two * (190 + 1500 * v * Math.exp(-t * 7) + hz * 2) / SR); lp += cut * bp; bp += cut * (x - lp - .75 * bp); y = Math.tanh(lp * 1.5) * f4Ends(i, len, .004, .05); }
    else if (kind === 'organ') { const wob = 1 + .0022 * Math.sin(two * 6.1 * t); ph += (hz * wob) / SR; y = [.5, .8, .55, .35, .22, .12, .1].reduce((a, g, k) => a + g * Math.sin(two * ph * [.5, 1, 1.5, 2, 3, 4, 6][k]), 0) * .36; y = Math.tanh(y * 1.4) * (.88 + .12 * Math.sin(two * 6.1 * t + 1)) * f4Ends(i, len, .008, .09) + (i < 220 ? .12 * Math.sin(i * 1.9) * (1 - i / 220) : 0); }
    else if (kind === 'clav') { ph = (ph + hz / SR) % 1; const dt = hz / SR; const x = f4Saw(ph, dt) - f4Saw((ph + .22) % 1, dt); const cut = Math.min(.5, two * (700 + 3200 * v * Math.exp(-t * 13)) / SR); lp += cut * bp; bp += cut * (x - lp - .45 * bp); y = (.55 * lp + .5 * bp) * Math.exp(-t * 4.2) * f4Ends(i, len, .001, .03); }
    else if (kind === 'glide') { ph += (hz * (1 + .006 * Math.sin(two * 5.4 * t) * Math.min(1, t * 4))) / SR; y = (Math.sin(two * ph) + .14 * Math.sin(two * 2 * ph)) * .55 * f4Ends(i, len, .03, .09); }
    else if (kind === 'pluck') { ph = (ph + hz / SR) % 1; ph2 = (ph2 + (hz * 1.005) / SR) % 1; const dt = hz / SR; const x = .6 * f4Saw(ph, dt) + .4 * f4Saw(ph2, dt) + .5 * Math.sin(two * ph); const cut = Math.min(.5, two * (420 + 4200 * v * Math.exp(-t * 11)) / SR); lp += cut * bp; bp += cut * (x - lp - .6 * bp); y = lp * Math.exp(-t * 3.4) * f4Ends(i, len, .002, .07); }
    else if (kind === 'synth') { const wob = 1 + .004 * Math.sin(two * 5.2 * t) * Math.min(1, t * 3); const lift = 2 ** ((-.8 * Math.exp(-t * 40)) / 12); ph = (ph + (hz * wob * lift) / SR) % 1; ph2 = (ph2 + (hz * wob * lift * 1.007) / SR) % 1; ph3 = (ph3 + (hz * wob * lift * .5) / SR) % 1; const dt = hz / SR; const x = .5 * f4Saw(ph, dt) + .4 * f4Saw(ph2, dt) + .3 * f4Saw(ph3, dt * .5); const cut = Math.min(.5, two * (900 + 2800 * v * Math.exp(-t * 5)) / SR); lp += cut * bp; bp += cut * (x - lp - .5 * bp); y = Math.tanh(lp * 1.6) * .7 * f4Ends(i, len, .006, .06); }
    else if (kind === 'bell') { ph += hz / SR; y = Math.sin(two * ph + 1.6 * Math.exp(-t * 5) * Math.sin(two * ph * 3.5)) * Math.exp(-t * 3.2) * .6 * f4Ends(i, len, .001, .1); }
    else { ph = (ph + hz / SR) % 1; ph2 = (ph2 + (hz * 1.006) / SR) % 1; ph3 = (ph3 + (hz * .994) / SR) % 1; const dt = hz / SR; const x = (f4Saw(ph, dt) + f4Saw(ph2, dt) + f4Saw(ph3, dt)) / 3; const cut = Math.min(.5, two * (500 + 2600 * Math.exp(-t * 3)) / SR); lp += cut * bp; bp += cut * (x - lp - .8 * bp); y = lp * .9 * f4Ends(i, len, .012, .1); }
    out[i] = y;
  }
  return out;
}
// A sung vowel built from scratch: three voices, vibrato, breath and mouth shape. Nobody's recording.
const F4_VOWEL = { ah: [[820, 1], [1250, .62], [2850, .22], [3900, .10]], oh: [[500, 1], [900, .5], [2700, .10], [3600, .05]] };
function f4Sing(vowel, n, d, v, turn, soft) {
  const len = Math.floor((d + (soft ? .35 : .1)) * SR); const out = new Float32Array(len); const hz = freq(n); const r = rng(n * 131 + turn * 17 + 5); const ph = [r(), r(), r()]; const off = soft ? [.994, 1, 1.007] : [.997, 1, 1.004]; const mouth = F4_VOWEL[vowel].map(([f, g]) => ({ f: 2 * Math.sin((Math.PI * f) / SR), g, lp: 0, bp: 0 })); let tilt = 0; const two = 2 * Math.PI;
  for (let i = 0; i < len; i += 1) { const t = i / SR; const vib = 1 + (.007 * Math.min(1, t * 3)) * Math.sin(two * 5.6 * t + turn) + .004 * Math.sin(two * 1.3 * t); const scoop = 2 ** ((soft ? -.2 : -1.1) * Math.exp(-t * 26) / 12); let x = 0; for (let k = 0; k < 3; k += 1) { const dt = (hz * off[k] * vib * scoop) / SR; ph[k] = (ph[k] + dt) % 1; x += f4Saw(ph[k], dt); } tilt += .35 * (x / 3 - tilt); const air = (r() * 2 - 1) * (.05 + .12 * Math.exp(-t * 30)); let y = 0; for (const m of mouth) { m.lp += m.f * m.bp; m.bp += m.f * (tilt + air - m.lp - .11 * m.bp); y += m.bp * m.g; } out[i] = Math.tanh(y * .16) * f4Ends(i, len, soft ? .16 : .022, soft ? .3 : .07); }
  return out;
}
function f4Note(kind, n, d, v, turn, slide) {
  if (kind === 'choir') return f4Sing('ah', n, d, v, turn, true);
  if (kind === 'sax' && f4Bank.sax) { const a = f4Played(f4Bank.sax, n, d, v, 0, .08); const out = new Float32Array(a.length); for (let i = 0; i < a.length; i += 1) { const t = i / SR; const x = i - 26 - 26 * Math.sin(2 * Math.PI * 5.1 * t - 1.57) * Math.min(1, Math.max(0, t - .16) * 5); const k = Math.max(0, Math.floor(x)); out[i] = ((a[k] || 0) + ((a[k + 1] || 0) - (a[k] || 0)) * (x - k)) * Math.min(1, i / 300); } return out; }
  if (kind === 'strings') { const part = n < 55 ? 'cello' : n < 74 ? 'viola' : 'violin'; if (!f4Bank[part]) return f3Instrument('strings', n, d, 7, v); const a = f4Played(f4Bank[part], n, d, v, turn, .35); for (let i = 0; i < Math.min(a.length, 3500); i += 1) a[i] *= i / 3500; return a; }
  if (f4Bank[kind]) return f4Played(f4Bank[kind], n, d, v, turn, ['rhodes', 'piano', 'guitar'].includes(kind) ? .22 : .09);
  if (['rhodes', 'piano', 'guitar', 'brass', 'muted', 'sax'].includes(kind)) return f3Instrument(kind === 'muted' ? 'guitar' : kind === 'sax' ? 'brass' : kind, n, d, 7 + n, v); // recording did not load
  return f4Synth(['finger', 'funk', 'upright'].includes(kind) ? 'moog' : kind === 'log' ? '808' : kind, n, d, v, slide);
}
function f4Hit(name, v, turn) { const all = f4Bank[name]; if (!all || !all.length) return null; const top = Math.max(...all.map((x) => x.v)); const layer = all.filter((x) => x.v === Math.min(top, Math.floor(v * (top + 1)))); const pool = layer.length ? layer : all; return pool[turn % pool.length].a; }
function f4Kick(plan, own, v, turn) { // a tuned body under the kit's own kick, so every kit has weight
  const len = Math.floor(.42 * SR); const out = new Float32Array(len); const deep = plan.bass === '808' || plan.bass === 'sub'; let ph = 0; const real = plan.acoustic ? f4Hit('kick', v, turn) : null; const top = real || own;
  const push = plan.acoustic ? 1.7 : 1.9; for (let i = 0; i < len; i += 1) { const t = i / SR; ph += (50 + 115 * Math.exp(-t * 48) + 260 * Math.exp(-t * 320)) / SR; const body = Math.sin(2 * Math.PI * ph) * Math.exp(-t * (deep ? 17 : 11)) * (plan.acoustic ? .6 : .85); out[i] = Math.tanh((body + (top && i < top.length ? top[i] * (real ? .8 : .5) : 0)) * push) * Math.min(1, (len - i) / 900); }
  return out;
}
function f4Snare(plan, own, v, turn, ghost) {
  const real = f4Hit('snare', ghost ? v * .8 : v, turn); const len = Math.floor((plan.acoustic ? .4 : .34) * SR); const out = new Float32Array(len); const clap = plan.acoustic ? 0 : 1; const noise = rng(91 + turn); let hp = 0;
  for (let i = 0; i < len; i += 1) { const t = i / SR; const z = noise() * 2 - 1; hp += .18 * (z - hp); const y = (real && i < real.length ? real[i] * (clap ? .42 : 1) : 0) + (clap && !ghost && own && i < own.length ? own[i] * .95 : 0) + (z - hp) * .16 * Math.exp(-t * 19) * (ghost ? .3 : 1); out[i] = Math.tanh(y * 1.3) * Math.min(1, (len - i) / 1800); }
  return out;
}
function f4Hat(plan, own, v, turn, open, hold) {
  const real = plan.acoustic || !own ? f4Hit(open ? 'open' : 'hat', v, turn) : null; const len = Math.floor((open ? Math.min(hold, .5) : .13) * SR); const out = new Float32Array(len); const rate = 1 + ((turn % 3) - 1) * .018; const tight = open ? f4Hit('open', v, turn) : null;
  for (let i = 0; i < len; i += 1) { const k = i * rate; const j = Math.floor(k); const src = real || tight || own; const y = src && j + 1 < src.length ? src[j] + (src[j + 1] - src[j]) * (k - j) : 0; out[i] = y * Math.min(1, (len - i) / (open ? 1200 : 700)); }
  return out;
}

// The sample lab's phrase: four bars played by the bank, then worn in like a record. Slices line up with the chords.
function f4Phrase(plan) {
  const own = plan.cfg.sampleSource; const src = own ? f4Plan({ ...own, sampleSource: null }, []) : plan; const inst = own ? src.inst : plan.inst; const barLen = Math.round(plan.step * 16 * SR); const out = new Float32Array(barLen * 4); const put = (a, at, g) => { const s = Math.floor(at * SR); for (let i = 0; i < a.length && s + i < out.length; i += 1) out[s + i] += a[i] * g; }; const r = rng(src.p.seed ^ 77);
  src.chords.forEach((chord, bar) => { const at = bar * 16 * plan.step; [0, 6].forEach((i) => chord.forEach((n, k) => put(f4Note(inst, n, plan.step * (i ? 9 : 6), .6, bar + k), at + i * plan.step + k * .007, .26))); [3, 7, 10, 12, 14].forEach((i) => { if (r() < .75) put(f4Note(inst === 'strings' ? 'piano' : inst, chord[Math.floor(r() * chord.length)] + 12, plan.step * 2, .5, i), at + i * plan.step, .2); }); });
  let lp = 0; let lp2 = 0; let hp = 0; const worn = new Float32Array(out.length); const cut = plan.st.chops ? .42 : .6;
  for (let i = 0; i < out.length; i += 1) { const x = i + 9 * Math.sin((i / SR) * 3.4) + 9; const k = Math.min(out.length - 2, Math.floor(x)); const y = out[k] + (out[k + 1] - out[k]) * (x - k); lp += cut * (y - lp); lp2 += cut * (lp - lp2); hp += .012 * (lp2 - hp); worn[i] = Math.tanh((lp2 - hp) * 2.1) * .7; }
  if (own?.sampleFlip || plan.cfg.sampleFlip) { const q = Math.floor(barLen / 4); const src2 = worn.slice(); for (let bar = 0; bar < 4; bar += 1) [2, 0, 3, 1].forEach((s, j) => { for (let i = 0; i < q; i += 1) worn[bar * barLen + j * q + i] = src2[bar * barLen + s * q + (j === 1 ? q - 1 - i : i)] * Math.min(1, i / 220, (q - i) / 220); }); }
  return worn;
}

// ---- Mixing -------------------------------------------------------------------------------------
// gain, pan, low cut Hz, high cut Hz, reverb send, echo send, width (seconds between ears)
const F4_MIX = [[.88, 0, 25, 14000, 0, 0, 0], [1.15, 0, 130, 19500, .10, 0, .0006], [.78, .22, 420, 20000, .02, 0, 0], [.62, 0, 22, 6500, 0, 0, 0], [.62, -.12, 190, 14000, .16, 0, .011], [.56, .16, 170, 13000, .20, .22, .004], [.60, .06, 190, 12000, .10, .05, .009], [.62, -.34, 220, 19500, .10, 0, .003], [.36, .30, 200, 11000, .30, .08, .013], [.32, 0, 220, 15000, .12, 0, .010], [.5, .08, 230, 14000, .24, .20, .008]];
// How loud each played part should sit while it is playing. Set by measuring, so every instrument lands in the same place in the mix.
const F4_LEVEL = { [BASS]: .29, [CHORDS]: .082, [LEAD]: .095, [CHOPS]: .088, [COUNTER]: .042, [VOX]: .066 };
function f4Active(a) { const size = 2205; const q = []; for (let s = 0; s + size < a.length; s += size) { let x = 0; for (let i = s; i < s + size; i += 1) x += a[i] * a[i]; q.push(Math.sqrt(x / size)); } const top = Math.max(...q); const on = q.filter((x) => x > top * .06).sort((x, y) => x - y); return on.length ? on[Math.floor(on.length * .7)] : 1; }
function f4Pole(a, hz, high) { const k = 1 - Math.exp((-2 * Math.PI * hz) / SR); for (let pass = 0; pass < 2; pass += 1) { let z = 0; for (let i = 0; i < a.length; i += 1) { z += k * (a[i] - z); a[i] = high ? a[i] - z : z; } } }
function f4Room(send, L, R, amount) { // small diffuse room, different in each ear
  const make4 = (sizes) => sizes.map((s) => ({ buf: new Float32Array(s), at: 0, z: 0 })); const sides = [make4([1557, 1617, 1491, 1422, 1277]), make4([1580, 1640, 1514, 1445, 1300])]; const pass = [[225, 556, 441], [248, 579, 464]].map((x) => x.map((s) => ({ buf: new Float32Array(s), at: 0 })));
  for (let i = 0; i < send.length; i += 1) for (let side = 0; side < 2; side += 1) { let y = 0; for (const c of sides[side]) { const o = c.buf[c.at]; c.z = o * .68 + c.z * .32; c.buf[c.at] = send[i] + c.z * .80; c.at = (c.at + 1) % c.buf.length; y += o; } for (const c of pass[side]) { const o = c.buf[c.at]; c.buf[c.at] = y + o * .5; c.at = (c.at + 1) % c.buf.length; y = o - y * .5; } (side ? R : L)[i] += y * amount * .28; }
}
function f4Stem(plan, t, phrase) {
  const n = Math.ceil(plan.seconds * SR); const mono = new Float32Array(n); const { events, p } = plan; const list = events[t]; const [gain, pan, low, high, room, echo, wide] = F4_MIX[t]; const own = (p.samples || []).map((x) => (x ? unpackSample(x) : null)); const cache = new Map();
  const kind = { [BASS]: plan.bass, [CHORDS]: plan.inst, [LEAD]: plan.lead, [COUNTER]: plan.counter }[t]; const noise = rng(p.seed ^ (t * 7919)); const chokes = t === HATS ? list.map((e) => e.at) : [];
  list.forEach((e, index) => {
    let a; const v = Math.max(.02, e.v); const turn = index;
    if (t === KICK) a = f4Kick(plan, own[0], v, turn); else if (t === SNARE) a = f4Snare(plan, own[1], v, turn, e.ghost); else if (t === HATS) a = f4Hat(plan, own[2], v, turn, e.open, e.open ? Math.max(.08, (chokes.find((x) => x > e.at + .02) ?? e.at + .5) - e.at) : .13);
    else if (t === PERC) a = f4Hit(e.fx, v, turn) || new Float32Array(1);
    else if (t === CHOPS) { const bar = Math.floor(phrase.length / 4); const q = Math.floor(bar / 4); const from = e.bar * bar + e.slice * q; const len = Math.min(Math.floor(e.d * SR), (e.bar + 1) * bar - from); a = new Float32Array(Math.max(1, len)); for (let i = 0; i < len; i += 1) a[i] = (phrase[e.reverse ? from + Math.min(len, q) - 1 - i : from + i] || 0) * Math.min(1, i / 160, (len - i) / 500); }
    else if (t === TEXTURE) { const len = Math.floor(e.d * SR); a = new Float32Array(len); let z = 0; let pop = 0; for (let i = 0; i < len; i += 1) { const x = i / len; const w = noise() * 2 - 1; z += (e.fx === 'rise' ? .05 + x * .5 : .12) * (w - z); if (e.fx === 'rise') a[i] = z * x * x * Math.min(1, (1 - x) * 40) * .7; else if (e.fx === 'crash') a[i] = (w - z) * Math.exp(-x * 7) * .34; else { if (noise() < .00006) pop = (noise() - .5) * .5; pop *= .86; a[i] = (w - z) * .006 + pop * .5; } } }
    else if (t === VOX) { if (e.own) { const x = own[6]; if (!x || !x.length) { a = new Float32Array(1); } else { const len = Math.min(x.length, Math.floor(e.d * SR)); a = new Float32Array(len); for (let i = 0; i < len; i += 1) a[i] = x[i] * Math.min(1, i / 60, (len - i) / 500); } } else a = f4Sing(e.vowel, e.n, e.d, v, turn, false); }
    else { const tag = `${e.n}:${Math.round(e.d * 200)}:${Math.round(v * 6)}:${e.slide || 0}:${turn % 2}`; a = cache.get(tag); if (!a) { a = f4Note(kind, e.n, e.d, v, turn, e.slide); if (t === BASS && !['808', 'sub'].includes(kind)) { const deep = f4Synth('sub', e.n, e.d, v, 0); const under = e.n > 39 ? .35 : .85; for (let i = 0; i < Math.min(a.length, deep.length); i += 1) a[i] = a[i] * .8 + deep[i] * under * .55; } if (cache.size > 160) cache.clear(); cache.set(tag, a); } }
    const from = Math.floor(e.at * SR); const g = t < 3 || t === PERC ? v ** (t === HATS ? 1.1 : .9) : v; const end = Math.min(a.length, n - from); // one bass note at a time: the next one stops the last
    const stop = t === BASS && list[index + 1] ? Math.min(end, Math.floor((list[index + 1].at - e.at) * SR)) : end; for (let i = 0; i < stop; i += 1) mono[from + i] += a[i] * g * (stop < end ? Math.min(1, (stop - i) / 260) : 1);
  });
  f4Pole(mono, low, true); f4Pole(mono, high, false);
  if (t === BASS && !['808', 'sub'].includes(kind)) { let z = 0; for (let i = 0; i < n; i += 1) { z += .012 * (mono[i] - z); mono[i] = Math.tanh((mono[i] + z * .9) * 1.5) * .8; } }
  if ([CHORDS, CHOPS, COUNTER].includes(t)) { const w = (2 * Math.PI * 340) / SR; let lp = 0; let bp = 0; for (let i = 0; i < n; i += 1) { lp += w * bp; bp += w * (mono[i] - lp - 1.1 * bp); mono[i] -= bp * .5; } } // clear the mud so the bass has the bottom
  if (t >= BASS && t !== PERC && t !== TEXTURE) { const deep = t === BASS ? (['808', 'sub'].includes(kind) ? .72 : .45) : .14; const slow = .11; for (const hit of events[KICK]) { const s = Math.floor(hit.at * SR); const len = Math.floor(slow * SR); for (let i = 0; i < len && s + i < n; i += 1) mono[s + i] *= 1 - deep * Math.min(1, i / 90) * (1 - i / len) ** 1.4; } }
  if (plan.sections[0].name === 'Intro' && (t === CHORDS || t === CHOPS)) { const until = Math.floor(plan.sections[0].bars * plan.beat * 4 * SR); let z = 0; for (let i = 0; i < until; i += 1) { z += (.05 + .5 * (i / until) ** 2) * (mono[i] - z); mono[i] = z + (mono[i] - z) * (i / until) ** 4; } } // intro opens up like a filter sweep
  const L = new Float32Array(n); const R = new Float32Array(n); const g = F4_LEVEL[t] ? F4_LEVEL[t] / Math.max(1e-4, f4Active(mono)) : gain; const gl = g * Math.cos((pan + 1) * Math.PI / 4) * 1.414; const gr = g * Math.sin((pan + 1) * Math.PI / 4) * 1.414; const shift = Math.floor(wide * SR);
  for (let i = 0; i < n; i += 1) { const side = shift && i >= shift ? mono[i - shift] : 0; L[i] = (mono[i] + side * .32) * gl; R[i] = (mono[i] - side * .32) * gr; }
  if (echo) { const d = Math.floor(plan.beat * .75 * SR); const tail = new Float32Array(n); let z = 0; for (let i = d; i < n; i += 1) { z += .3 * (mono[i - d] + tail[i - d] * .38 - z); tail[i] = z; } for (let i = 0; i < n; i += 1) { L[i] += tail[i] * echo * g * .6; if (i > d / 2) R[i] += tail[i - (d >> 1)] * echo * g * .6; } }
  if (room) { const send = new Float32Array(n); for (let i = 0; i < n; i += 1) send[i] = mono[i] * g; f4Room(send, L, R, room); }
  return { L, R, seconds: plan.seconds };
}
function f4Loud(L, R) { // integrated loudness (BS.1770 style: K weighting, 400 ms blocks, gated)
  const filter = (x) => { const y = new Float32Array(x.length); const run = (inp, b0, b1, b2, a1, a2) => { let x1 = 0; let x2 = 0; let y1 = 0; let y2 = 0; for (let i = 0; i < inp.length; i += 1) { const v = b0 * inp[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = inp[i]; y2 = y1; y1 = v; y[i] = v; } }; run(x, 1.5308412, -2.6509799, 1.1690790, -1.6636551, .7125954); run(y, 1, -2, 1, -1.9891696, .9891990); return y; };
  const a = filter(L); const b = filter(R); const size = Math.floor(.4 * SR); const blocks = []; for (let s = 0; s + size <= a.length; s += size >> 2) { let q = 0; for (let i = s; i < s + size; i += 1) q += a[i] * a[i] + b[i] * b[i]; blocks.push(q / size); }
  const lufs = (q) => -.691 + 10 * Math.log10(Math.max(1e-12, q)); const mean = (list) => list.reduce((x, y) => x + y, 0) / Math.max(1, list.length); const loud = blocks.filter((q) => lufs(q) > -70); const gate = lufs(mean(loud)) - 10; return lufs(mean(loud.filter((q) => lufs(q) > gate)));
}
function f4Limit(L, R, ceiling) { // looks 3 ms ahead, so peaks are turned down instead of clipped
  const n = L.length; const ahead = Math.floor(.003 * SR); const need = new Float32Array(n + ahead); for (let i = 0; i < n; i += 1) { const mid = i ? Math.max(Math.abs(L[i] + L[i - 1]), Math.abs(R[i] + R[i - 1])) * .5 * 1.1 : 0; const pk = Math.max(Math.abs(L[i]), Math.abs(R[i]), mid); need[i] = pk > ceiling ? ceiling / pk : 1; } need.fill(1, n);
  const hold = new Float32Array(n); const queue = new Int32Array(n + ahead); let head = 0; let tail = 0; for (let i = 0; i < n + ahead; i += 1) { while (tail > head && need[queue[tail - 1]] >= need[i]) tail -= 1; queue[tail] = i; tail += 1; if (i >= ahead) { while (queue[head] < i - ahead) head += 1; hold[i - ahead] = need[queue[head]]; } }
  let g = 1; const up = 1 - Math.exp(-1 / (.09 * SR)); const down = 1 - Math.exp(-1 / (.0007 * SR)); for (let i = 0; i < n; i += 1) { g += (hold[i] < g ? down : up) * (hold[i] - g); L[i] = Math.max(-ceiling, Math.min(ceiling, L[i] * g)); R[i] = Math.max(-ceiling, Math.min(ceiling, R[i] * g)); }
}
function f4Master(plan) {
  const n = Math.ceil(plan.seconds * SR); const L = new Float32Array(n); const R = new Float32Array(n); const phrase = plan.events[CHOPS].length ? f4Phrase(plan) : null; const levels = {}; let top = 0;
  F4_NAMES.forEach((name, t) => { if (!plan.events[t].length) return; const b = f4Stem(plan, t, phrase); let q = 0; for (let i = 0; i < n; i += 1) { L[i] += b.L[i]; R[i] += b.R[i]; q += b.L[i] * b.L[i] + b.R[i] * b.R[i]; top = Math.max(top, Math.abs(b.L[i]), Math.abs(b.R[i])); } levels[name] = +(10 * Math.log10(q / n / 2 + 1e-12)).toFixed(1); });
  const stemGain = Math.min(1, .89 / Math.max(.001, top)); let env = 0; for (const x of [L, R]) { let z = 0; for (let i = 0; i < n; i += 1) { z += .62 * (x[i] - z); x[i] += .55 * (x[i] - z); } } // a little air on top
  const goal = 10 ** ((-14 - f4Loud(L, R)) / 20); // gentle bus compression at a known level, then loudness, then limiter
  for (let i = 0; i < n; i += 1) { const l = L[i] * goal; const r = R[i] * goal; const pk = Math.max(Math.abs(l), Math.abs(r)); env += (pk > env ? .0015 : .00016) * (pk - env); const g = env > .32 ? (.32 / env) ** .35 : 1; L[i] = Math.tanh(l * g * 1.05) / 1.05; R[i] = Math.tanh(r * g * 1.05) / 1.05; }
  const rise = 10 ** ((-11.5 - f4Loud(L, R)) / 20); const fade = Math.floor(1.2 * SR); for (let i = 0; i < n; i += 1) { const out = Math.min(1, (n - i) / fade); L[i] *= rise * out; R[i] *= rise * out; } f4Limit(L, R, .84);
  let peak = 0; let sq = 0; for (let i = 0; i < n; i += 1) { peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); sq += (L[i] * L[i] + R[i] * R[i]) * .5; }
  return { L, R, seconds: plan.seconds, peak, rms: Math.sqrt(sq / n), gain: stemGain, lufs: f4Loud(L, R), levels };
}
function f4StemWav(plan, t, phrase, gain) { const b = f4Stem(plan, t, phrase); for (let i = 0; i < b.L.length; i += 1) { b.L[i] *= gain; b.R[i] *= gain; } return wav(b); }
function f4Midi(plan) { // drums on channel 10, everything pitched on its own track
  const q = 480; const tick = (s) => Math.round((s / plan.beat) * q); const len = (x) => { const o = [x & 127]; let v = x >> 7; while (v) { o.unshift((v & 127) | 128); v >>= 7; } return o; }; const four = (x) => [x >>> 24, (x >> 16) & 255, (x >> 8) & 255, x & 255]; const chunk = (list, name) => { const body = [0, 255, 3, name.length, ...[...name].map((c) => c.charCodeAt(0))]; let last = 0; list.sort((a, b) => a[0] - b[0] || a[1][0] - b[1][0]).forEach(([at, bytes]) => { body.push(...len(Math.max(0, at - last)), ...bytes); last = Math.max(last, at); }); body.push(0, 255, 47, 0); return [77, 84, 114, 107, ...four(body.length), ...body]; };
  const us = Math.round(plan.beat * 1e6); const parts = [chunk([[0, [255, 81, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255]]], plan.p.name || 'Beat')]; const drum = { [KICK]: () => 36, [SNARE]: () => 38, [HATS]: (e) => (e.open ? 46 : 42), [PERC]: (e) => ({ shaker: 70, tamb: 54, conga: 63, quinto: 62, tumba: 64, cowbell: 56 }[e.fx] || 70) };
  F4_NAMES.forEach((name, t) => { if (!plan.events[t].length || t === CHOPS || t === TEXTURE || (t === VOX && plan.ownVoice)) return; const ch = drum[t] ? 9 : t === 9 ? 11 : t; const list = []; plan.events[t].forEach((e) => { const n = drum[t] ? drum[t](e) : Math.round(e.n); list.push([tick(e.at), [144 | ch, n, Math.max(1, Math.round(e.v * 127))]], [tick(e.at + e.d * .96), [128 | ch, n, 0]]); }); parts.push(chunk(list, name)); });
  return Uint8Array.from([77, 84, 104, 100, 0, 0, 0, 6, 0, 1, 0, parts.length, q >> 8, q & 255, ...parts.flat()]);
}
const f4Info = (plan) => ({ sections: plan.sections.map((s) => ({ ...s, start: s.startBar * 4 * plan.beat, seconds: s.bars * 4 * plan.beat })), chords: plan.prog.map((c) => keys[(plan.root + c.step) % 12] + { m: 'm', M: '', M7: 'maj7', M9: 'maj9', h7: 'm7b5', s9: '9sus' , ...Object.fromEntries(['m7', 'm9', 'm11', '7', '9', '13', '7b9'].map((k) => [k, k])) }[c.kind]), bank: plan.inst, bass: plan.bass, lead: plan.lead, melody: plan.riffing ? 'riff' : 'chords', vocal: !plan.events[VOX].length ? 'none' : plan.ownVoice ? 'yours' : 'synth voice', tracks: F4_NAMES.filter((_, i) => plan.events[i].length), mode: plan.major ? 'major' : 'minor', missing: plan.needs.filter((x) => !f4Bank[x]) });
