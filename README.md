# 23VM Beat Foundry 4.1.1

Built on the 3.0 source below. New in 4.0: `producer-engine-v4.js` (recorded instruments, genre rules, melody, mix, MIDI), `sound-bank.js` (loads notes), `page-kit.js` (saving and questions), `sounds/` (see CREDITS.md). Beats saved in 3.0 still render with the 3.0 engine.

**Published revision:** Site version 17 (application version 3.0).  
**Exact source commit:** d22bedb372110a4522a67c52d82dadcd27852e11  
**Original site:** https://beat-foundry-23vm.chalkyprimrose129.chatgpt.site

This ZIP contains every one of the 55 files tracked in that published source commit,
without edits or truncation, including the generated Worker build, all 20 bundled
MP3s, original HTML/CSS/JavaScript and the backend/build script. This README is the
only added file. No package.json or package lock exists in the original source.
There is no npm install step for the local free engine.

## Run locally on Linux, Chromebook (Linux terminal), macOS or Windows

1. Extract the ZIP and enter its `Beat-Foundry-3.0` directory.
2. Install Python 3 if it is not already available.
3. From that directory, run:

   ```sh
   python3 -m http.server 8000 --bind 127.0.0.1 --directory public-src
   ```

   On Windows, use `py -3 -m http.server 8000 --bind 127.0.0.1 --directory public-src` if needed.
4. Open http://127.0.0.1:8000/ in Chrome or another modern browser that supports
   Web Audio, Web Workers, IndexedDB and MediaRecorder. Allow microphone access
   when recording. Serve through HTTP on localhost rather than opening HTML files
   directly. Stop the server with Ctrl+C.

The free procedural engine and bundled samples do not require a provider API key.
The simple Python server serves only the frontend: paid-generation API routes will
be unavailable, and cloud authentication is not reproduced. Browser permissions,
memory limits and device support affect recording and long renders. Extra remote
sample catalog entries require an internet connection.

## Hosted Worker build (optional)

Run `python3 scripts/build-worker.py` from the extracted project root to regenerate
the embedded-asset Worker at `dist/server/index.js`. Uses only Python's standard library.
The original generated Worker is already included; you do not need to rebuild
to inspect or use the original version. The worker exports an ES-module Fetch handler
for a compatible Cloudflare Worker environment. The accompanying .openai manifests
retain the original Site project identity for reference; do not use that identity
to publish a separate project. A different deployment needs its own trusted
authentication layer, server-side environment bindings and hosting configuration.
The paid API expects a trusted platform-provided `oai-authenticated-user-id` header;
never accept that header directly from an untrusted client or publish paid endpoints
without proper authenticated access. The existing hosted project has private access.

To enable optional paid fal endpoints, set a secret `FAL_KEY` (legacy alias:
`Fal-key`) in the hosting environment. Never put it in client JS, ZIPs or Git.
Provider requests may incur charges. No provider calls are necessary for free generation.

## File guide

### Application pages
- `public-src/index.html` — main producer dashboard, beat generation, listening, mixer and catalog.
- `public-src/workshop.html` — detailed workshop and original synthesis/sequencing controls.
- `public-src/vault.html` — sample browser, auditioning and sample management.
- `public-src/record.html` — microphone recording, takes and vocal processing controls.
- `public-src/music-hub.html` — music project library and clip editor.

### Styles
- `public-src/dashboard.css` — dashboard visual theme and responsive producer-engine panels.
- `public-src/producer.css` — main producer workspace layout and controls.
- `public-src/style.css` — detailed workshop and sequencer styling.
- `public-src/studio.css` — recording and music-hub styles.
- `public-src/vault.css` — sound-vault layout and sample cards.

### JavaScript
- `public-src/app.js` — original synthesis, drum voices, project arrangement, workshop, WAV/MIDI/ZIP utilities.
- `public-src/dashboard.js` — dashboard helper controls and display updates.
- `public-src/easy.js` — easy/pro navigation and simplified presets.
- `public-src/free-engine-config.js` — maps producer settings into local project configuration.
- `public-src/free-engine-worker.js` — background rendering of masters, sample phrases and aligned stem ZIPs.
- `public-src/free-engine.js` — drum-bank loading, PCM conversion and browser-worker communication.
- `public-src/fx-rack.js` — audio-effect processing and mix rack.
- `public-src/music-hub.js` — saved songs, clip trimming, preview and export.
- `public-src/producer-engine-ui.js` — v3 sample generator, sample attachment, timeline and stems export UI.
- `public-src/producer-engine-v3.js` — v3 arrangement, instrumental event generation, synthesis, mixing and stems.
- `public-src/producer.js` — main producer catalog, playback, waveform, mixing and local persistence.
- `public-src/prompt-presets.js` — one-tap genre and musical settings presets.
- `public-src/record.js` — microphone capture, recording and vocal/beat workflow.
- `public-src/render-worker.js` — original workshop background audio rendering.
- `public-src/studio-audio.js` — shared recording/audio processing and storage helpers.
- `public-src/upgrade.js` — enhanced genre settings, history, free/paid generation and provider job workflow.
- `public-src/vault-data.js` — remote and bundled sample catalog with source links and license metadata.
- `public-src/vault-generated.js` — generated synth and FX sample catalog and procedural sounds.
- `public-src/vault-transfer.js` — sample transfer into workshop from vault.
- `public-src/vault.js` — sound library interface and sample playback/import/selection.

### Audio
- `public-src/audio/night-drive.mp3` — bundled demo instrumental.
- `public-src/audio/southside-cruise.mp3` — bundled demo instrumental.
- `public-src/samples/bounce-808.mp3` — bounce bank, 808 one-shot.
- `public-src/samples/bounce-clap.mp3` — bounce bank, clap one-shot.
- `public-src/samples/bounce-hi-hat.mp3` — bounce bank, hi-hat one-shot.
- `public-src/samples/bounce-kick.mp3` — bounce bank, kick one-shot.
- `public-src/samples/bounce-perc.mp3` — bounce bank, perc one-shot.
- `public-src/samples/bounce-snare.mp3` — bounce bank, snare one-shot.
- `public-src/samples/hard-trap-808.mp3` — hard-trap bank, 808 one-shot.
- `public-src/samples/hard-trap-clap.mp3` — hard-trap bank, clap one-shot.
- `public-src/samples/hard-trap-hi-hat.mp3` — hard-trap bank, hi-hat one-shot.
- `public-src/samples/hard-trap-kick.mp3` — hard-trap bank, kick one-shot.
- `public-src/samples/hard-trap-perc.mp3` — hard-trap bank, perc one-shot.
- `public-src/samples/hard-trap-snare.mp3` — hard-trap bank, snare one-shot.
- `public-src/samples/soulful-vintage-808.mp3` — soulful-vintage bank, 808 one-shot.
- `public-src/samples/soulful-vintage-clap.mp3` — soulful-vintage bank, clap one-shot.
- `public-src/samples/soulful-vintage-hi-hat.mp3` — soulful-vintage bank, hi-hat one-shot.
- `public-src/samples/soulful-vintage-kick.mp3` — soulful-vintage bank, kick one-shot.
- `public-src/samples/soulful-vintage-perc.mp3` — soulful-vintage bank, perc one-shot.
- `public-src/samples/soulful-vintage-snare.mp3` — soulful-vintage bank, snare one-shot.

The bundled drum catalog identifies its upstream samples as Boochi44 / free-drum-samples,
CC0 1.0. Preserve the original license/source entries in vault-data.js; review rights
for any imported or separately generated audio before commercial distribution.
Only the assets actually contained in the source repository are bundled; remote sample
catalog references and links are preserved exactly, not downloaded as extra material.
User-created projects, recordings, and imported samples kept in browser IndexedDB/local
storage are runtime data, not tracked source, and cannot be recovered from this ZIP.

### Backend, build and deployment files
- `worker/api.mjs` — optional paid fal generation/status/audio API, server-side credential binding and checks.
- `scripts/build-worker.py` — embeds public source assets into the deployable Worker.
- `dist/server/index.js` — complete original generated Worker with embedded copies of all public assets.
- `.openai/hosting.json` — original Site identity manifest.
- `dist/.openai/hosting.json` — original build's hosting manifest.

## Credential-removal report

- Hardcoded API keys removed: none found.
- Hardcoded passwords removed: none found.
- Private keys or literal access tokens removed: none found.
- The fal secret is referenced by environment variable name only. Its value was not
  exported or retrieved. Runtime secrets, repository access credentials, Git history,
  .git metadata, browser cookies, session data and untracked local configuration are
  not included; they are not part of the 55-file published source tree.
- The project ID and provider URLs are non-secret configuration and are preserved.
- This is a code/config credential scan for recognizable key/token formats and literal
  secret assignments, not a guarantee against every conceivable secret.

## Verification

All 55 original files were extracted directly from the exact published commit.
The 50 public-source assets embedded in the generated Worker match their standalone
source bytes. ZIP validation checks all original entries against Git blob bytes.
No original source or audio was rewritten. This export does not modify the live site.
