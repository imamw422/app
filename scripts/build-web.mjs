import { build } from 'esbuild';
import fs from 'node:fs';

fs.rmSync('www', { recursive: true, force: true });
fs.mkdirSync('www', { recursive: true });

await build({
  entryPoints: ['src/shim.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2019',
  outfile: 'www/shim.js',
});

for (const f of fs.readdirSync('web')) fs.copyFileSync(`web/${f}`, `www/${f}`);
console.log('www siap:', fs.readdirSync('www').join(', '));
