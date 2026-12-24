'use strict';
importScripts('app.js', 'free-engine-config.js', 'producer-engine-v3.js', 'producer-engine-v4.js');
// New beats use engine 4. Anything saved before it still renders with engine 3, so old stems keep matching.
let waiting = null;
const askForSounds = (need) => new Promise((resolve) => { waiting = resolve; self.postMessage({ need }); });
const stemsZip = (names, plan, render, info, gain, format, extra = []) => {
  const entries = [];
  names.forEach((name, t) => { if (!plan.events[t].length) return; self.postMessage({ progress: `Rendering ${name}…` }); entries.push([`${name}.wav`, render(t)]); });
  entries.push(...extra, ['Arrangement.json', new TextEncoder().encode(JSON.stringify({ bpm: plan.p.bpm, key: `${plan.p.key} ${info.mode}`, ...info, normalizationGain: gain, format }, null, 2))]);
  self.postMessage({ ok: true, blob: zip(entries) });
};
const flipped = (src) => { const n = Math.floor(src.length / 4); const out = new Float32Array(n * 4); [2, 0, 3, 1].forEach((k, j) => { for (let i = 0; i < n; i += 1) out[j * n + i] = src[k * n + (j === 1 ? n - 1 - i : i)] * Math.min(1, i / 220, (n - i) / 220); }); return out; };

self.onmessage = async ({ data }) => {
  if (data.sounds) { waiting?.(data.sounds); return; }
  try {
    const { config, slots, action = 'master', gain } = data; if (config.sound === 4) throw Error('This beat came from the first 4.0 test. Your WAV is safe. Make a new beat to get matching stems.'); const four = config.sound === 5; const plan = (four ? f4Plan : f3Plan)(config, slots);
    if (four) Object.assign(f4Bank, await askForSounds(plan.needs));
    const info = (four ? f4Info : f3Info)(plan);
    if (action === 'stems') {
      if (four) { const phrase = plan.events[6].length ? f4Phrase(plan) : null; stemsZip(F4_NAMES, plan, (t) => f4StemWav(plan, t, phrase, gain), info, gain, '44.1 kHz 16-bit stereo WAV, all starting at zero. Stems are the mix before the final compressor and limiter.', [['Beat.mid', f4Midi(plan)]]); return; }
      const source = f3Source(plan); stemsZip(F3_NAMES, plan, (t) => f3StemWav(plan, t, source, gain), info, gain, '44.1 kHz 16-bit stereo WAV; summed stems recreate original free master before WAV rounding'); return;
    }
    if (action === 'sample') {
      let src = four ? f4Phrase(plan) : f3Source(plan); if (config.sampleFlip && !four) src = flipped(src);
      const bytes = wav({ L: src, R: src }); self.postMessage({ ok: true, bytes: bytes.buffer, seconds: src.length / SR, key: plan.p.key, mode: info.mode, bpm: plan.p.bpm }, [bytes.buffer]); return;
    }
    const b = (four ? f4Master : f3Master)(plan); const bytes = wav(b);
    self.postMessage({ ok: true, bytes: bytes.buffer, bpm: plan.p.bpm, key: plan.p.key, mode: info.mode, seconds: b.seconds, genre: config.genre, peak: b.peak, rms: b.rms, gain: b.gain, lufs: b.lufs, levels: b.levels, info }, [bytes.buffer]);
  } catch (err) { self.postMessage({ ok: false, error: err.message || 'Local render failed' }); }
};
