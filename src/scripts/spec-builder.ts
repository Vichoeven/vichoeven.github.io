import cars from '../data/cars.json';
import { drawCar } from './draw';
import { OTHER, enginesFor, gearboxesFor, saveSpec, specText, type Generation } from './spec';

const { s, terms, whatsapp } = JSON.parse(document.getElementById('sb-data')!.textContent!);
const tr = (value: string): string => terms[value] ?? value;
const $ = <T extends HTMLElement = HTMLInputElement>(id: string) => document.getElementById(id) as T;
const root = document.querySelector<HTMLElement>('.builder')!;
const form = root.querySelector('form')!;
const select = (level: string) => $<HTMLSelectElement>(`sb-${level}`);

const make = () => cars.makes.find((m) => m.name === select('make').value);
const model = () => make()?.models.find((m) => m.name === select('model').value);
const generation = () => model()?.generations.find((g) => g.name === select('generation').value) as Generation | undefined;

/** Refills one level; keeps the visitor's choice when it is still possible. Disabled until its parent is chosen. */
function refill(level: string, parent: string, values: string[], label: (v: string) => string = tr) {
  const el = select(level);
  const previous = el.value;
  el.replaceChildren(new Option(s.choose, ''));
  el.disabled = !parent;
  if (!parent) return;
  for (const value of values) el.add(new Option(label(value), value));
  el.add(new Option(s.other, OTHER));
  el.value = previous === OTHER || values.includes(previous) ? previous : '';
}

function cascade() {
  refill('make', 'root', cars.makes.map((m) => m.name));
  const mk = select('make').value;
  refill('model', mk, make()?.models.map((m) => m.name) ?? []);
  const md = select('model').value;
  const generations = model()?.generations ?? [];
  refill('generation', md, generations.map((g) => g.name), (name) => `${name} (${generations.find((g) => g.name === name)!.years})`);
  const gn = select('generation').value;
  const gen = generation();
  refill('body', gn, gen?.bodies ?? Object.keys(s.bodies), (b) => s.bodies[b]);
  refill('engine', gn, gen ? enginesFor(gen, select('body').value) : []);
  refill('gearbox', gn, gen ? gearboxesFor(gen, select('engine').value) : ['Manual', 'Automatic']);
}

let shownGeneration: Generation | undefined | null = null;
function renderGeneration() {
  const gen = generation();
  if (gen === shownGeneration) return;
  shownGeneration = gen;

  const swatch = (value: string, name: string, hex: string) => {
    const label = document.createElement('label');
    label.className = 'swatch';
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'colour', value });
    input.dataset.hex = hex;
    const chip = Object.assign(document.createElement('span'), { className: 'chip' });
    chip.style.background = hex || 'conic-gradient(#c8102e, #f6c700, #00584f, #1e3b82, #c8102e)';
    label.append(input, chip, name);
    return label;
  };
  $('sb-colours').replaceChildren(
    ...(gen?.colours.map((c) => swatch(c.name, c.name, c.hex)) ?? []),
    swatch(OTHER, s.other, ''),
  );
  $('sb-packages').replaceChildren(
    ...(gen?.packages.map((name) => {
      const label = Object.assign(document.createElement('label'), { className: 'check' });
      const input = Object.assign(document.createElement('input'), { type: 'checkbox', name: 'package', value: tr(name) });
      label.append(input, tr(name));
      return label;
    }) ?? []),
  );
  $('sb-packages-hint').hidden = Boolean(gen);
}

let shownDrawing = '';
/** Draws the chosen generation; with only a model chosen, its newest one. */
function renderDrawing() {
  const gen = generation() ?? (model()?.generations.at(-1) as Generation | undefined);
  const chosen = select('body').value;
  const body = chosen in s.bodies ? chosen : (gen?.bodies[0] ?? 'coupe');
  const engine = select('engine').value;
  const caption = gen ? `${make()!.name} ${tr(model()!.name)} · ${gen.name}` : s.drawingEmpty;
  const key = [caption, body, engine].join('|');
  if (key === shownDrawing) return; // redrawing would cancel the paint transition
  shownDrawing = key;
  const art = drawCar(gen?.drawing, body, engine);
  for (const svg of root.querySelectorAll('.car-art')) svg.innerHTML = art;
  for (const name of root.querySelectorAll('.car-name')) name.textContent = caption;
}

/** Dark paint needs light panel lines. */
function paint(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  root.style.setProperty('--car', hex);
  root.style.setProperty('--detail', 0.299 * r + 0.587 * g + 0.114 * b < 70 ? 'rgb(255 255 255 / 0.38)' : 'rgb(0 0 0 / 0.42)');
}

/** Shows the free-text field when "Other" is chosen and returns what the visitor means. */
function choice(id: string, chosen: boolean, label: string) {
  const input = $(`sb-${id}-other`);
  input.hidden = !chosen;
  return chosen ? input.value.trim() || s.other : label;
}

const fromSelect = (id: string) => {
  const el = select(id);
  return choice(id, el.value === OTHER, el.value ? el.selectedOptions[0].text : '');
};

const checked = (name: string, moreId: string, otherId: string) => {
  const values = [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map((i) => i.value);
  const extra = choice(otherId, $(moreId).checked, '');
  return [...values, extra].filter(Boolean).join(', ');
};

function update() {
  cascade();
  renderGeneration();

  const colour = form.querySelector<HTMLInputElement>('input[name="colour"]:checked');
  paint(colour?.dataset.hex || '#8c877c');
  renderDrawing();

  const f = s.fields;
  const mileage = $('sb-mileage').value;
  const rows: [string, string][] = [
    ...['make', 'model', 'generation', 'body', 'engine', 'gearbox'].map((id): [string, string] => [f[id], fromSelect(id)]),
    [f.colour, choice('colour', colour?.value === OTHER, colour?.value ?? '')],
    [f.interior, fromSelect('interior')],
    [f.packages, checked('package', 'sb-package-more', 'package')],
    [f.yearFrom, $('sb-from').value],
    [f.yearTo, $('sb-to').value],
    [f.mileage, mileage && `${Number(mileage).toLocaleString(document.documentElement.lang)} km`],
    [f.budget, fromSelect('budget')],
    [f.history, checked('history', 'sb-history-more', 'history')],
  ];

  $('sb-summary').replaceChildren(
    ...rows.filter(([, value]) => value).map(([label, value]) => {
      const row = document.createElement('div');
      row.append(
        Object.assign(document.createElement('dt'), { textContent: label }),
        Object.assign(document.createElement('dd'), { textContent: value }),
      );
      return row;
    }),
  );
  const text = specText(rows);
  $('sb-empty').hidden = Boolean(text);
  $<HTMLAnchorElement>('sb-whatsapp').href =
    `https://wa.me/${whatsapp}?text=${encodeURIComponent(`${s.whatsappIntro}\n\n${text}`)}`;
}

function save() {
  const text = specText(
    [...$('sb-summary').children].map((row) => [row.firstChild!.textContent!, row.lastChild!.textContent!]),
  );
  const budget = select('budget').selectedIndex;
  if (text) saveSpec({ text, budget: budget > 0 ? budget - 1 : null });
}

form.addEventListener('input', update);
form.addEventListener('change', update);
form.addEventListener('submit', (e) => e.preventDefault());
$('sb-send').addEventListener('click', save);
$('sb-reset').addEventListener('click', () => {
  form.reset();
  for (const level of ['make', 'model', 'generation', 'body', 'engine', 'gearbox']) select(level).value = '';
  shownGeneration = null;
  update();
});
update();
