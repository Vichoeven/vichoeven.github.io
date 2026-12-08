// Self-check, run with `npm run check` (builds first).
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { DRAWINGS } from '../src/data/drawings.ts';
import { TRACES } from '../src/data/traces.ts';
import { drawCar, projector } from '../src/scripts/draw.ts';
import { enginesFor, gearboxesFor, engineName, specText, OTHER } from '../src/scripts/spec.ts';

const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const [en, nl, fr] = ['en', 'nl', 'fr'].map((l) => json(`src/i18n/${l}.json`));

// Translations: identical structure in all three languages.
const shape = (v) => Array.isArray(v) ? v.map(shape)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).filter((k) => k !== 'terms').sort().map((k) => [k, shape(v[k])]))
  : typeof v;
assert.deepEqual(shape(nl), shape(en), 'nl.json differs in structure from en.json');
assert.deepEqual(shape(fr), shape(en), 'fr.json differs in structure from en.json');
assert.deepEqual(Object.keys(nl.terms).sort(), Object.keys(fr.terms).sort(), 'terms differ between nl and fr');

// Car data.
const cars = json('src/data/cars.json');
for (const make of cars.makes) for (const model of make.models) for (const g of model.generations) {
  const id = `${make.name} ${model.name} ${g.name}`;
  assert.equal(typeof g.verified, 'boolean', `${id}: verified missing`);
  for (const b of g.bodies) assert.ok(b in en.specBuilder.bodies, `${id}: unknown body ${b}`);
  for (const b of g.bodies) assert.ok(enginesFor(g, b).length, `${id}: no engine for ${b}`);
  assert.ok(DRAWINGS[g.drawing], `${id}: unknown drawing ${g.drawing}`);
  for (const b of g.bodies) for (const e of ['', ...g.engines.map(engineName)]) assert.doesNotMatch(drawCar(g.drawing, b, e), /NaN|undefined|Infinity/, `${id}: broken drawing ${b} ${e}`);
  for (const e of g.engines) {
    for (const b of e.bodies ?? []) assert.ok(g.bodies.includes(b), `${id}: ${engineName(e)} has body ${b}`);
    for (const x of gearboxesFor(g, engineName(e))) assert.ok(g.gearboxes.includes(x), `${id}: ${engineName(e)} has gearbox ${x}`);
  }
  for (const c of g.colours) assert.match(c.hex, /^#[0-9A-F]{6}$/i, `${id}: ${c.name}`);
}

// Traced drawings: used by a real generation, and exactly as long, high and far between the wheels as the factory car.
const drawings = cars.makes.flatMap((m) => m.models.flatMap((x) => x.generations));
for (const [id, bodies] of Object.entries(TRACES)) for (const [body, trace] of Object.entries(bodies)) {
  assert.ok(drawings.some((g) => g.drawing === id && g.bodies.includes(body)), `trace ${id}/${body} is never shown`);
  const points = trace.body.split(/\s+/).map((p) => { const [x, y] = p.replace('!', '').split(',').map(Number); return projector(trace)([x, y, false]); });
  const [L, H] = trace.size;
  const xs = points.map((p) => p[0]), top = Math.max(...points.map((p) => p[1]));
  assert.ok(Math.abs(Math.max(...xs) - Math.min(...xs) - L) < 0.5 && Math.abs(top - H) < 0.5, `trace ${id}/${body}: size`);
  assert.ok(points.every(([x, y]) => x > -1 && x < L + 1 && y > 0 && y <= H + 0.5), `trace ${id}/${body}: point outside the car`);
  assert.doesNotMatch(drawCar(id, body), /NaN|undefined|Infinity/, `trace ${id}/${body}`);
  const [, , wb, fo, r] = trace.size;
  [...drawCar(id, body).matchAll(/class="well" d="([^"]+)"/g)].forEach(([, d], i) => {
    const across = d.match(/-?[\d.]+/g).map(Number).filter((_, n) => n % 2 === 0);
    const hub = fo + i * wb;
    assert.ok(Math.min(...across) < hub - r * 0.9 && Math.max(...across) > hub + r * 0.9, `trace ${id}/${body}: wheel well ${i} does not span the wheel`);
  });
}

// Spec logic.
const gen = { engines: ['A', { name: 'B', bodies: ['coupe'], gearboxes: ['Manual'] }], gearboxes: ['Manual', 'PDK'] };
assert.deepEqual(enginesFor(gen, 'targa'), ['A']);
assert.deepEqual(enginesFor(gen, OTHER), ['A', 'B']);
assert.deepEqual(gearboxesFor(gen, 'B'), ['Manual']);
assert.deepEqual(gearboxesFor(gen, 'A'), ['Manual', 'PDK']);
assert.equal(specText([['Make', 'BMW'], ['Model', '']]), 'Make: BMW');

// Colour contrast (WCAG AA, normal text).
const css = readFileSync('src/styles/global.css', 'utf8');
const token = (n) => css.match(new RegExp(`--${n}: (#[0-9a-f]{6})`))[1];
const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(token(a)), lum(token(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
for (const [fg, bg] of [
  ['ivory', 'ink'], ['ivory', 'graphite'], ['stone-light', 'ink'], ['stone-light', 'graphite'], ['champagne', 'ink'], ['champagne', 'graphite'],
  ['ink', 'ivory'], ['stone-deep', 'ivory'], ['stone-deep', 'paper'], ['champagne-deep', 'ivory'], ['champagne-deep', 'paper'], ['ink', 'champagne'],
]) assert.ok(ratio(fg, bg) >= 4.5, `contrast ${fg} on ${bg}: ${ratio(fg, bg).toFixed(2)}`);

// Built pages.
const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));
const titles = new Set(), descriptions = new Set();
const fieldNames = new Set();
for (const file of pages) {
  const html = readFileSync(`dist/${file}`, 'utf8');
  const lang = file.startsWith('nl/') ? 'nl-BE' : file.startsWith('fr/') ? 'fr-BE' : 'en';
  assert.ok(html.includes(`<html lang="${lang}"`), `${file}: lang`);
  assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${file}: needs exactly one h1`);
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  const description = html.match(/<meta name="description" content="(.*?)"/)[1];
  assert.ok(!titles.has(title), `${file}: duplicate title`);
  assert.ok(!descriptions.has(description) || file === '404.html', `${file}: duplicate description`);
  titles.add(title); descriptions.add(description);
  if (!html.includes('content="noindex"')) assert.equal(html.match(/hreflang="[a-z-]+" href="http/g)?.length, 4, `${file}: hreflang`);
  for (const [, href] of html.matchAll(/(?:href|action)="(\/[^"]*)"/g)) {
    const [target, anchor] = href.split('#');
    const out = `dist${target.endsWith('/') ? `${target}index.html` : target}`;
    assert.ok(existsSync(out), `${file}: broken link ${href}`);
    if (anchor) assert.ok(readFileSync(out, 'utf8').includes(`id="${anchor}"`), `${file}: missing anchor ${href}`);
  }
  if (file.endsWith('contact/index.html')) {
    assert.match(html, /<form[^>]*name="request"[^>]*data-netlify="true"[^>]*data-netlify-honeypot="bot-field"/, `${file}: Netlify form`);
    const form = html.slice(html.indexOf('<form'), html.indexOf('</form>'));
    fieldNames.add([...form.matchAll(/<(?:input|select|textarea)[^>]*? name="([^"]+)"/g)].map((m) => m[1]).join());
  }
}
assert.equal(fieldNames.size, 1, 'form fields differ between languages');
console.log(`✓ checks passed (${pages.length} pages; form fields: ${[...fieldNames][0]})`);
