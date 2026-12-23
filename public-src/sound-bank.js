'use strict';
// Loads only the recorded notes a beat asks for, once per visit.
window.SoundBank = (() => {
  const loaded = new Map(); let index = null;
  const note = async (item, file) => {
    const audio = await getContext().decodeAudioData(file.slice(...item.at)); const src = audio.getChannelData(0); const rate = audio.sampleRate / 44100; const size = Math.floor(src.length / rate); let a = new Float32Array(size); let peak = 0;
    for (let i = 0; i < size; i += 1) { const x = i * rate; const k = Math.floor(x); a[i] = src[k] + ((src[k + 1] || 0) - src[k]) * (x - k); peak = Math.max(peak, Math.abs(a[i])); }
    let first = 0; while (first < size && Math.abs(a[first]) < peak * .02) first += 1; // browsers disagree on MP3 padding, so find the hit
    a = a.slice(Math.max(0, first - 40)); return { root: item.root, v: item.v, a };
  };
  const instrument = (name) => { if (!loaded.has(name)) loaded.set(name, fetch(`sounds/${name}.mp3`).then((res) => { if (!res.ok) throw Error(`Missing ${name}`); return res.arrayBuffer(); }).then((file) => Promise.all(index[name].map((item) => note(item, file)))).catch((e) => { loaded.delete(name); throw e; })); return loaded.get(name); };
  const load = async (names) => {
    try { index ??= await (await fetch('sounds/bank.json')).json(); } catch { return {}; }
    const got = await Promise.all(names.filter((n) => index[n]).map((n) => instrument(n).then((notes) => [n, notes], () => null)));
    return Object.fromEntries(got.filter(Boolean));
  };
  return { load };
})();
