import fs from 'node:fs';
import { execSync } from 'node:child_process';
const ids = ['s1','s2','s3','s4','s5','s6','s7','s8'];
const dur = (f) => parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${f}"`).toString());
const ts = (s) => { const [h,m,r] = s.split(':'); return +h*3600 + +m*60 + parseFloat(r.replace(',','.')); };
const scenes = ids.map((id) => {
  const audio = dur(`public/audio/${id}.mp3`);
  const clip = id === 's8' ? 0 : dur(`public/clips/${id}.mp4`);
  const vtt = fs.readFileSync(`audio/${id}.vtt`, 'utf8').replace(/\r/g,'').split(/\n\n+/);
  const cues = vtt.map((b) => b.split('\n')).filter((l) => l.length >= 3 && l[1].includes('-->'))
    .map((l) => { const [a,b] = l[1].split(' --> '); return { start: ts(a), end: ts(b), text: l.slice(2).join(' ').replace('S D K','SDK').replace('R E S T','REST') }; });
  return { id, audio: +audio.toFixed(3), clip: +clip.toFixed(3), cues };
});
fs.writeFileSync('src/data.ts', `export const scenes = ${JSON.stringify(scenes, null, 2)} as const;\n`);
console.log(scenes.map((s) => `${s.id} a=${s.audio} c=${s.clip} cues=${s.cues.length}`).join('\n'));

