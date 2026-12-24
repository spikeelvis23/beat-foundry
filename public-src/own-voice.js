'use strict';
// The person's own vocal: trimmed, levelled and handed to the engine as one more sample.
window.F4Voice = { slot: null };
(() => {
  const say = (text) => { $('f4VoiceStatus').textContent = text; };
  $('f4VoiceAdd').onclick = () => $('f4VoiceFile').click();
  $('f4VoiceFile').onchange = async ({ target }) => {
    const file = target.files[0]; target.value = ''; if (!file) return;
    try {
      const audio = await getContext().decodeAudioData(await file.arrayBuffer()); const rate = audio.sampleRate / 44100; const src = audio.getChannelData(0); let peak = 0; src.forEach((x) => { peak = Math.max(peak, Math.abs(x)); });
      if (peak < .001) throw Error('that file is silent');
      let first = 0; while (Math.abs(src[first]) < peak * .04) first += 1; const size = Math.min(Math.floor((src.length - first) / rate) - 1, 44100 * 8); const bytes = new Uint8Array(size * 2); const view = new DataView(bytes.buffer);
      for (let i = 0; i < size; i += 1) { const x = first + i * rate; const k = Math.floor(x); view.setInt16(i * 2, Math.round((src[k] + (src[k + 1] - src[k]) * (x - k)) * (.9 / peak) * 32767), true); }
      let text = ''; for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
      F4Voice.slot = { name: 'own-vocal', root: 60, pcm: btoa(text) }; $('f4Vocal').value = 'own'; $('f4Vocal').dispatchEvent(new Event('change', { bubbles: true })); say(`${file.name} is loaded (${(size / 44100).toFixed(1)} seconds). It plays in every hook.`);
    } catch (e) { say(`Could not use that file: ${e.message}`); }
  };
  $('f4Vocal').addEventListener('change', () => { if ($('f4Vocal').value === 'own' && !F4Voice.slot) say('Tap the button and pick a vocal first. Until then you get the built-in voice.'); });
})();
