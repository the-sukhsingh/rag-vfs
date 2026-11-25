import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

dns.setDefaultResultOrder('ipv4first');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ENV_PATH = path.resolve(ROOT, '..', '.env');

function loadSarvamKey() {
  if (process.env.SARVAM_API_KEY) return process.env.SARVAM_API_KEY.trim();
  const raw = fs.readFileSync(ENV_PATH, 'utf8');
  const line = raw.split(/\r?\n/).find((l) => l.startsWith('SARVAM_API_KEY='));
  if (!line) throw new Error('SARVAM_API_KEY not found in .env');
  return line.slice('SARVAM_API_KEY='.length).trim().replace(/^["']|["']$/g, '');
}

const API_KEY = loadSarvamKey();
const SPEAKER = process.env.SARVAM_SPEAKER || 'shubh_en_narration';

import { SCENES } from '../src/script.ts';

const TMP_DIR = path.join(ROOT, 'tmp-audio');
const OUT_DIR = path.join(ROOT, 'public', 'audio');
fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

function ffprobeDuration(filePath) {
  const out = execSync(
    `ffprobe -v error -show_entries format=duration -of csv=p=0 "${filePath}"`,
    { encoding: 'utf8' }
  ).trim();
  return parseFloat(out);
}

async function synthesizeCue(text, outWavPath) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch('https://api.sarvam.ai/text-to-speech', {
        method: 'POST',
        headers: {
          'api-subscription-key': API_KEY,
          'content-type': 'application/json',
        },
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify({
          text,
          language_code: 'en-IN',
          model: 'bulbul:v4-flash',
          speaker: SPEAKER,
          pace: 1.15,
          enable_preprocessing: true,
          speech_sample_rate: 24000,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Sarvam TTS failed (${res.status}): ${errText}`);
      }
      const data = await res.json();
      const b64 = data.audios?.[0];
      if (!b64) throw new Error('No audio returned by Sarvam TTS');
      fs.writeFileSync(outWavPath, Buffer.from(b64, 'base64'));
      return;
    } catch (err) {
      lastErr = err;
      if (attempt < 3) await new Promise((r) => setTimeout(r, 1200 * attempt));
    }
  }
  throw lastErr;
}

// Create a 140ms 24kHz mono silence WAV for clean inter-cue spacing
const GAP_SEC = 0.14;
const silenceWav = path.join(TMP_DIR, 'silence.wav');
execSync(
  `ffmpeg -y -f lavfi -i anullsrc=r=24000:cl=mono -t ${GAP_SEC} -acodec pcm_s16le "${silenceWav}"`,
  { stdio: 'ignore' }
);

const manifest = {};
let totalAudioSeconds = 0;

for (const scene of SCENES) {
  console.log(`Generating voiceover for ${scene.id} (${scene.cues.length} cues)...`);
  const cueFiles = [];
  const timedCues = [];
  let cursor = 0;

  for (let i = 0; i < scene.cues.length; i++) {
    const cue = scene.cues[i];
    const rawWav = path.join(TMP_DIR, `${scene.id}_cue${i}_raw.wav`);
    const trimmedWav = path.join(TMP_DIR, `${scene.id}_cue${i}.wav`);

    if (!fs.existsSync(trimmedWav)) {
      await synthesizeCue(cue.ttsText ?? cue.text, rawWav);
      // Trim only excessive trailing/leading silence so transitions stay crisp
      execSync(
        `ffmpeg -y -i "${rawWav}" -af "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,areverse,aresample=24000" -ac 1 -acodec pcm_s16le "${trimmedWav}"`,
        { stdio: 'ignore' }
      );
    }

    const dur = ffprobeDuration(trimmedWav);
    timedCues.push({
      start: +cursor.toFixed(3),
      end: +(cursor + dur).toFixed(3),
      text: cue.text,
    });
    cueFiles.push(trimmedWav);
    cursor += dur;

    if (i < scene.cues.length - 1) {
      cueFiles.push(silenceWav);
      cursor += GAP_SEC;
    }
  }

  const concatList = path.join(TMP_DIR, `${scene.id}_concat.txt`);
  fs.writeFileSync(
    concatList,
    cueFiles.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n')
  );

  const outMp3 = path.join(OUT_DIR, `${scene.id}.mp3`);
  execSync(
    `ffmpeg -y -f concat -safe 0 -i "${concatList}" -ar 24000 -ac 1 -b:a 192k "${outMp3}"`,
    { stdio: 'ignore' }
  );

  const finalDur = ffprobeDuration(outMp3);
  totalAudioSeconds += finalDur;
  manifest[scene.id] = {
    audioDuration: +finalDur.toFixed(3),
    cues: timedCues,
  };
  console.log(`  -> ${scene.id}.mp3: ${finalDur.toFixed(2)}s`);
}

fs.writeFileSync(
  path.join(ROOT, 'src', 'audio-manifest.ts'),
  `export const AUDIO_MANIFEST = ${JSON.stringify(manifest, null, 2)} as const;\n`
);

console.log(`\nDone! Total spoken audio: ${totalAudioSeconds.toFixed(2)}s (speaker: ${SPEAKER})`);
