// Generates one WAV per narration cue (Sarvam TTS) and writes assets/vo/manifest.json with durations.
import fs from 'node:fs';
import {execSync} from 'node:child_process';
import {CUES} from './script.mjs';

const env = fs.readFileSync('../.env', 'utf8');
const KEY = (process.env.SARVAM_API_KEY || env.split(/\r?\n/).find(l => l.startsWith('SARVAM_API_KEY=')).slice(15)).trim().replace(/^["']|["']$/g, '');
const SPEAKER = process.env.SARVAM_SPEAKER || 'shubh_en_narration';
fs.mkdirSync('assets/vo', {recursive: true});
const dur = f => parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${f}"`, {encoding: 'utf8'}));

async function tts(text, out) {
  let err;
  for (let i = 1; i <= 3; i++) {
    try {
      const r = await fetch('https://api.sarvam.ai/text-to-speech', {
        method: 'POST', headers: {'api-subscription-key': KEY, 'content-type': 'application/json'},
        signal: AbortSignal.timeout(40000),
        body: JSON.stringify({text, language_code: 'en-IN', model: 'bulbul:v4-flash', speaker: SPEAKER, pace: 1.08, enable_preprocessing: true, speech_sample_rate: 24000}),
      });
      if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
      const d = await r.json();
      fs.writeFileSync(out, Buffer.from(d.audios[0], 'base64'));
      return;
    } catch (e) { err = e; await new Promise(r => setTimeout(r, 1500 * i)); }
  }
  throw err;
}

const manifest = {};
for (const c of CUES) {
  const raw = `assets/vo/${c.id}.raw.wav`, out = `assets/vo/${c.id}.wav`;
  if (!fs.existsSync(out)) {
    await tts(c.say ?? c.text, raw);
    execSync(`ffmpeg -y -v error -i "${raw}" -af "silenceremove=start_periods=1:start_silence=0.03:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,aresample=48000" -ac 1 "${out}"`);
    fs.rmSync(raw);
  }
  manifest[c.id] = +dur(out).toFixed(3);
  console.log(c.id, manifest[c.id]);
}
fs.writeFileSync('assets/vo/manifest.json', JSON.stringify(manifest, null, 2));
