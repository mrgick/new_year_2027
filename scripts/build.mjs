import { readFile, writeFile, mkdir, rm, cp, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { transformAsync } from '@babel/core';
import presetEnv from '@babel/preset-env';
import { minify } from 'terser';
import { browserslistToTargets, transform } from 'lightningcss';
import browserslist from 'browserslist';

const root = fileURLToPath(new URL('../', import.meta.url));
const src = join(root, 'src');
const out = join(root, 'dist');
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
const html = await readFile(join(src, 'index.html'), 'utf8');
const tags = [...html.matchAll(/<script src="([^"]+)"\s*><\/script>/g)];
if (!tags.length) throw new Error('No game scripts found');
const sources = await Promise.all(tags.map((tag) => readFile(join(src, tag[1]), 'utf8')));
// Classic scripts share lexical bindings. Preserve exactly their HTML order and scope.
// The IIFE isolates the bundle from unrelated site scripts.
const combined = '(function(){\n' + sources.join('\n;\n') + '\n})();\n';
const compiled = await transformAsync(combined, {
  filename: 'game.js',
  sourceType: 'script',
  babelrc: false,
  configFile: false,
  comments: false,
  presets: [[presetEnv, {
    targets: { browsers: pkg.browserslist },
    modules: false,
    bugfixes: true
  }]]
});
const result = await minify(compiled.code, {
  ecma: 2017,
  compress: { passes: 2 },
  mangle: true,
  safari10: true,
  format: { comments: false, ascii_only: false }
});
if (!result.code) throw new Error('Empty JavaScript bundle');
const css = await readFile(join(src, 'style.css'));
const minCss = transform({
  filename: 'style.css', code: css, minify: true,
  targets: browserslistToTargets(browserslist(pkg.browserslist))
}).code;
const hash = (content) => createHash('sha256').update(content).digest('hex').slice(0, 12);
const jsName = 'game.' + hash(result.code) + '.js';
const cssName = 'style.' + hash(minCss) + '.css';
const builtHtml = html
  .replace(/<script src="[^"]+"\s*><\/script>\s*/g, '')
  .replace('</body>', '<script src="' + jsName + '"></script>\n</body>')
  .replace('href="style.css"', 'href="' + cssName + '"');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(src, 'assets'), join(out, 'assets'), { recursive: true });
await writeFile(join(out, '.nojekyll'), '');
await writeFile(join(out, jsName), result.code);
await writeFile(join(out, cssName), minCss);
await writeFile(join(out, 'index.html'), builtHtml);
await writeFile(join(out, 'version.json'), JSON.stringify({
  version: pkg.version,
  js: jsName,
  css: cssName
}, null, 2) + '\n');
console.log('JS:', Buffer.byteLength(sources.join('')), '→', Buffer.byteLength(result.code), 'bytes');
console.log('CSS:', css.length, '→', minCss.length, 'bytes');
console.log('Built:', (await readdir(out)).join(', '));
