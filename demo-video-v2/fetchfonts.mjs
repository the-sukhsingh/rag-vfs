import fs from 'node:fs';
let out='';
for (const f of fs.readdirSync('public/fonts').filter(f=>f.startsWith('_'))) {
  const css = fs.readFileSync('public/fonts/'+f,'utf8');
  const blocks = css.split('@font-face').slice(1).filter((b,i,a)=>/\/\* latin \*\//.test(css.split('@font-face')[i]||'') );
  const parts = css.split(/\/\* (\S+(?:-\S+)?) \*\//).slice(1);
  for (let i=0;i<parts.length;i+=2) {
    if (parts[i] !== 'latin') continue;
    const b = parts[i+1];
    const url = b.match(/url\((.*?)\)/)[1];
    const fam = b.match(/font-family: '(.*?)'/)[1], w = b.match(/font-weight: (\d+)/)[1];
    const name = `${fam.replace(/\s/g,'')}-${w}.woff2`;
    fs.writeFileSync('public/fonts/'+name, Buffer.from(await (await fetch(url)).arrayBuffer()));
    out += `@font-face{font-family:'${fam}';font-weight:${w};font-style:normal;src:url(fonts/${name}) format('woff2');font-display:block}\n`;
  }
  fs.rmSync('public/fonts/'+f);
}
fs.writeFileSync('src/fonts.css', out); console.log(out);
