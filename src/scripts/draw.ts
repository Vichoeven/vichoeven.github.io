// Side-view illustrations: traced over reference photos where available (src/data/traces.ts),
// otherwise built from each generation's proportions (src/data/drawings.ts).
// Units are centimetres, y points up, the car faces left. Pure functions: used at build time and in the browser.
import { DRAWINGS, type Drawing, type Shape } from '../data/drawings.ts';
import { TRACES, type Trace } from '../data/traces.ts';

type Point = [number, number, number?];
const n1 = (v: number) => Math.round(v * 10) / 10;
const xy = (p: number[]) => `${n1(p[0])} ${n1(p[1])}`;

/** Polyline whose corners are rounded with their own radius: small = boxy, large = flowing. */
function round(points: Point[], closed = false) {
  const list = closed ? [points.at(-1)!, ...points, points[0]] : points;
  let d = '';
  for (let i = 1; i < list.length - 1; i++) {
    const [p, c, n] = [list[i - 1], list[i], list[i + 1]];
    const toward = (o: Point) => {
      const length = Math.hypot(o[0] - c[0], o[1] - c[1]) || 1;
      const f = Math.min(c[2] ?? 0, length / 2) / length;
      return [c[0] + (o[0] - c[0]) * f, c[1] + (o[1] - c[1]) * f];
    };
    d += `${d ? 'L' : closed ? 'M' : `M${xy(list[0])}L`}${xy(toward(p))}Q${xy(c)} ${xy(toward(n))}`;
  }
  return closed ? `${d}Z` : `${d}L${xy(list.at(-1)!)}`;
}

const path = (cls: string, d: string, extra = '') => `<path class="${cls}" d="${d}"${extra}/>`;
const circle = (cls: string, x: number, y: number, r: number) => `<circle class="${cls}" cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}"/>`;
const oval = (cls: string, x: number, y: number, rx: number, ry: number, turn = 0) =>
  `<ellipse class="${cls}" cx="${n1(x)}" cy="${n1(y)}" rx="${rx}" ry="${ry}" transform="rotate(${turn} ${n1(x)} ${n1(y)})"/>`;
const box = (cls: string, x1: number, y1: number, x2: number, y2: number, r = 1.5) =>
  `<rect class="${cls}" x="${n1(x1)}" y="${n1(y1)}" width="${n1(x2 - x1)}" height="${n1(y2 - y1)}" rx="${r}"/>`;

/** Derives another body style from the base one; explicit per-body values in the drawing win. */
export function shapeFor(drawing: Drawing, body: string, engine = ''): Shape {
  let s: Shape = { ...drawing };
  if (body !== drawing.base) {
    const [p0 = s.q - 70] = s.p;
    const front = drawing.base === 'coupe' ? p0 - 22 : p0;
    const derived: Partial<Shape> =
      body === 'touring' ? { H: drawing.base === 'coupe' ? s.H + 3 : s.H, b: s.L - 52, d: [s.L - 15, s.c[1] + 18], t: s.c[1] + 9, q: s.L - 56, p: [front, front + 90] }
      : body === 'coupe' && drawing.base === 'saloon' ? { H: s.H - 4, a: s.a + 7, b: s.b - 9, p: [p0 + 24] }
      : body === 'saloon' && drawing.base === 'coupe' ? { H: s.H + 3, a: s.a - 6, b: s.b + 12, p: [p0 - 24] }
      : {};
    s = { ...s, ...derived, ...drawing.bodies?.[body] };
  }
  const variant = Object.entries(drawing.variants ?? {}).find(([name]) => engine.startsWith(name))?.[1];
  return variant ? { ...s, ...variant, extras: [...(s.extras ?? []), ...(variant.extras ?? [])] } : s;
}

/** Gradients shared by every drawing; put once on the page, outside any hidden element. */
const stops = (list: [number, string, number][]) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
const linear = (id: string, to: string, list: [number, string, number][]) => `<linearGradient id="${id}" ${to}>${stops(list)}</linearGradient>`;
const radial = (id: string, list: [number, string, number][]) => `<radialGradient id="${id}">${stops(list)}</radialGradient>`;
const up = 'x1="0" y1="0" x2="0" y2="1"'; // the drawing is flipped: 0 is the bottom of a shape, 1 its top
export const CAR_DEFS =
  linear('cg-body', up, [[0, '#000', 0.5], [0.2, '#000', 0.26], [0.38, '#000', 0.05], [0.47, '#fff', 0.02], [0.535, '#fff', 0.2], [0.58, '#000', 0.04], [0.74, '#fff', 0.03], [1, '#fff', 0.3]]) +
  linear('cg-glass', up, [[0, '#10161b', 1], [0.55, '#2c3843', 1], [1, '#71838f', 1]]) +
  linear('cg-reflect', 'x1="0" y1="0" x2="1" y2="0.55"', [[0.18, '#fff', 0], [0.19, '#fff', 0.17], [0.36, '#fff', 0.05], [0.365, '#fff', 0], [0.6, '#fff', 0], [0.61, '#fff', 0.11], [0.7, '#fff', 0.02], [0.71, '#fff', 0]]) +
  linear('cg-rim', 'x1="0.2" y1="1" x2="0.8" y2="0"', [[0, '#f4f5f6', 1], [0.5, '#c3c7cb', 1], [1, '#80858a', 1]]) +
  linear('cg-chrome', up, [[0, '#6f7478', 1], [0.55, '#f2f4f5', 1], [1, '#9da2a6', 1]]) +
  radial('cg-tyre', [[0.6, '#0c0c0d', 1], [0.8, '#26272a', 1], [0.92, '#161719', 1], [1, '#08080a', 1]]) +
  radial('cg-shadow', [[0, '#000', 0.5], [0.65, '#000', 0.28], [1, '#000', 0]]);

const polar = (x: number, y: number, radius: number, angle: number) => [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];

function wheel(x: number, r: number, style: 'holes' | 'slots' | 'spokes' | 'twin' | 'cap', count: number, size = 0.7, hole = [0.13, 0.18]) {
  const rim = r * size, y = r;
  const angle = (i: number) => Math.PI / 2 + (i * 2 * Math.PI) / count;
  let out = circle('tyre', x, y, r) + circle('sidewall', x, y, (r + rim) / 2) + circle('lip', x, y, rim + 0.9);
  if (style === 'spokes' || style === 'twin') {
    out += circle('barrel', x, y, rim - 0.6) + circle('disc', x, y, rim * 0.68) + box('caliper', x + rim * 0.34, y - rim * 0.34, x + rim * 0.62, y + rim * 0.3, 3);
    const wide = style === 'twin' ? 0.075 : count <= 5 ? 0.2 : count <= 10 ? 0.085 : 0.045;
    const angles = Array.from({ length: count }, (_, i) => (style === 'twin' ? [angle(i) - 0.16, angle(i) + 0.16] : [angle(i)])).flat();
    for (const a of angles) {
      out += path('alloy', `M${xy(polar(x, y, rim * 0.18, a - wide * 2.2))}L${xy(polar(x, y, rim * 0.95, a - wide * 0.8))}L${xy(polar(x, y, rim * 0.95, a + wide * 0.8))}L${xy(polar(x, y, rim * 0.18, a + wide * 2.2))}Z`);
    }
    out += circle('ring', x, y, rim * 0.93) + circle('alloy', x, y, rim * 0.27);
  } else {
    out += circle('alloy', x, y, rim - 0.6) + circle('dish', x, y, rim * 0.86);
    for (let i = 0; i < count && style !== 'cap'; i++) {
      const a = angle(style === 'holes' ? i + 0.5 : i), [cx, cy] = polar(x, y, rim * 0.63, a);
      out += style === 'holes' ? oval('hole', cx, cy, n1(rim * hole[0]), n1(rim * hole[1]), n1((a * 180) / Math.PI))
        : path('slot', `M${xy(polar(x, y, rim * 0.46, a))}L${xy(polar(x, y, rim * 0.79, a))}`, ` stroke-width="${n1(rim * 0.12)}"`);
    }
    out += circle('dish', x, y, rim * 0.34);
  }
  out += circle('hub', x, y, rim * 0.17);
  for (let i = 0; i < 5; i++) out += circle('bolt', ...(polar(x, y, rim * 0.25, Math.PI / 2 + (i * 2 * Math.PI) / 5) as [number, number]), rim * 0.035);
  return out;
}

type Traced = [number, number, boolean];
const parse = (points: string): Traced[] => points.trim().split(/\s+/).map((p) => {
  const [x, y] = p.replace('!', '').split(',').map(Number);
  return [x, y, p.endsWith('!')];
});

/** Smooth curve through the points; sharp points stay corners. */
export function smooth(points: Traced[], closed: boolean) {
  const count = points.length;
  const at = (i: number) => points[(i + count) % count];
  const tangent = (i: number) => {
    if (at(i)[2] || (!closed && (i === 0 || i === count - 1))) return null;
    const [p, q] = [at(i - 1), at(i + 1)];
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[0] - p[0]) / length, (q[1] - p[1]) / length];
  };
  let d = `M${xy(points[0])}`;
  for (let i = 0; i < (closed ? count : count - 1); i++) {
    const [p, q] = [at(i), at(i + 1)];
    const reach = Math.hypot(q[0] - p[0], q[1] - p[1]) / 3;
    const out = tangent(i), into = tangent((i + 1) % count);
    d += `C${xy(out ? [p[0] + out[0] * reach, p[1] + out[1] * reach] : p)} ${xy(into ? [q[0] - into[0] * reach, q[1] - into[1] * reach] : q)} ${xy(q)}`;
  }
  return closed ? `${d}Z` : d;
}

/**
 * Photo pixels to centimetres. The two wheels give the scale at each axle, which corrects tilt and a camera
 * that is not exactly square to the car; length, height and wheelbase are then pinned to the factory figures.
 */
export function projector(trace: Trace) {
  const [[fx, fy, fr], [tiltedX, tiltedY, rr]] = trace.wheels;
  // Level the photo first, so that both wheel centres sit on one horizontal line.
  const tilt = Math.atan((tiltedY - fy) / (tiltedX - fx));
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
  const level = (x: number, y: number) => [fx + (x - fx) * cos + (y - fy) * sin, fy - (x - fx) * sin + (y - fy) * cos];
  const rx = level(tiltedX, tiltedY)[0];
  const [L, H, wb, fo, r] = trace.size;
  const k0 = fr / r, slope = (rr / r - k0) / (rx - fx);
  const scale = (x: number) => k0 + slope * (x - fx);
  const along = (x: number) => (Math.abs(slope) < 1e-9 ? (x - fx) / k0 : Math.log(scale(x) / k0) / slope);
  const flat = (x: number) => fo + (along(x) / along(rx)) * wb;
  const above = (x: number, y: number) => (fy - y) / scale(x);
  const body = parse(trace.body).map(([x, y]) => level(x, y));
  const xs = body.map(([x]) => flat(x));
  const [min, max] = [Math.min(...xs), Math.max(...xs)];
  const top = Math.max(...body.map(([x, y]) => above(x, y)));
  return ([photoX, photoY, sharp]: Traced): Traced => {
    const [x, y] = level(photoX, photoY);
    let u = flat(x);
    // Perspective shortens the far-off tips, not the wheel arches: the correction grows towards the ends.
    const reach = (d: number, seen: number, real: number) => d + (real / seen - 1) * (d / seen) ** 2 * seen;
    if (u < fo) u = fo - reach(fo - u, fo - min, fo);
    else if (u > fo + wb) u = fo + wb + reach(u - fo - wb, max - fo - wb, L - fo - wb);
    const h = above(x, y);
    return [u, r + (h > 0 ? (h * (H - r)) / top : h), sharp];
  };
}

const OPEN = ['chrome', 'crease', 'shine', 'gap', 'strip'];

/** The traced points of one wheel opening: from its top over the hub down both sides, as far as the outline keeps falling. */
function arch(outline: Traced[], x: number, r: number): Traced[] {
  const at = (i: number) => outline[(i + outline.length) % outline.length];
  const near = ([u]: Traced, reach: number) => Math.abs(u - x) < r * reach;
  const above = outline.filter((p) => near(p, 0.45) && p[1] > r);
  const lowest = Math.min(...above.map((p) => p[1])); // the bonnet or roof over the hub is far higher than the arch
  const [apex] = above.filter((p) => p[1] < lowest + r * 0.3).sort((a, b) => b[1] - a[1]);
  const top = outline.indexOf(apex);
  let [from, to] = [top, top];
  while (near(at(from - 1), 1.7) && at(from - 1)[1] <= at(from)[1] + 0.3) from--;
  while (near(at(to + 1), 1.7) && at(to + 1)[1] <= at(to)[1] + 0.3) to++;
  const run = Array.from({ length: to - from + 1 }, (_, i) => at(from + i));
  return run.map(([u, v, sharp], i) => [u, v, sharp || i === 0 || i === run.length - 1]);
}

function drawTrace(trace: Trace) {
  const [L, , wb, fo, r] = trace.size;
  const to = projector(trace);
  const shape = (points: string, closed = true) => smooth(parse(points).map(to), closed);
  const body = shape(trace.body);
  let svg = oval('shadow', L / 2, 0, L / 2 + 20, 7);
  const outline = parse(trace.body).map(to);
  for (const x of [fo, fo + wb]) svg += path('well', smooth(arch(outline, x, r), true));
  svg += path('paint', body) + path('sheen', body);
  for (const [kind, points] of trace.parts) {
    const d = shape(points, !OPEN.includes(kind));
    svg += path(kind, d);
    if (kind === 'clad' || kind === 'mirror' || kind === 'fabric') svg += path('sheen', d);
    if (kind === 'glass' || kind === 'screen') svg += path('reflect', d);
  }
  const { style, count, size, hole } = trace.rim;
  svg += wheel(fo, r, style, count, size, hole) + wheel(fo + wb, r, style, count, size, hole);
  return `<g transform="translate(${n1((540 - L) / 2)} 208) scale(1 -1)">${svg}</g>`;
}

/** Inner SVG for a 540×215 viewBox. Unknown ids fall back to a neutral car. */
export function drawCar(id: string | undefined, body: string, engine = ''): string {
  const drawing = DRAWINGS[id ?? ''] ?? DRAWINGS.generic;
  const trace = TRACES[id ?? '']?.[body];
  // A trace shows the car that was photographed; engines with their own bodywork (wing, flares) use the parametric drawing.
  if (trace && !Object.keys(drawing.variants ?? {}).some((name) => engine.startsWith(name))) return drawTrace(trace);
  const s = shapeFor(drawing, body, engine);
  const { L, H, wb, fo, r, n, c, a, b, d, t, q, k } = s;
  const open = body === 'convertible';
  const suv = body === 'suv';
  const gc = s.gc ?? 17;
  const has = (extra: string) => s.extras?.includes(extra) ?? false;
  const xf = fo, xr = fo + wb, arch = r + 4.5;
  const half = Math.sqrt(arch ** 2 - (r - gc) ** 2);
  const mid = (xf + xr) / 2;

  const rear: Point[] = open ? [[q + 8, c[1] + 7, 12], [Math.max(d[0], q + 34), Math.min(d[1], c[1] + 9), 20]] : [];
  const roofline: [number, number][] = open ? [[rear[0][0], rear[0][1]], [rear[1][0], rear[1][1]], [L - 3, t]] : [[b, H - 5], d, [L - 3, t]];
  const yAt = (x: number) => {
    const i = Math.max(1, roofline.findIndex((p) => p[0] >= x));
    const [p, o] = [roofline[i - 1], roofline[i] ?? roofline.at(-1)!];
    return p[1] + ((o[1] - p[1]) * (x - p[0])) / (o[0] - p[0] || 1);
  };

  const outline: Point[] = [
    [6, gc + 5, 4],
    [s.shark ? 5 : 0, gc + 22, 12],
    [s.shark ? 0 : 3, n, 6 + 13 * k],
    ...(s.hood ?? []).map(([x, y]): Point => [x, y, 40]),
    [c[0], c[1], 3 + 13 * k],
    ...(open
      ? [[(c[0] + q) / 2, c[1] - 2, 40] as Point, ...rear]
      : ([[a, H - 4, 4 + 28 * k], [(a + b) / 2, H + 1.5, 130], [b, H - 5, 4 + 40 * k], [d[0], d[1], 3 + 22 * k]] as Point[])),
    [L - 3, t, 3 + 9 * k],
    [L, gc + 34, 3 + 12 * k],
    [L - 5, gc + 6, 4],
  ];
  const wheelArch = (x: number) => `L${xy([x + half, gc])}A${arch} ${arch} 0 1 1 ${xy([x - half, gc])}`;
  const upper = round(outline);
  let svg = oval('shadow', L / 2, 0, L / 2 + 20, 7);
  if (has('spare')) svg += box('paint', L - 3, 60, L + 17, 128, 9);
  const shell = `${upper}${wheelArch(xr)}${wheelArch(xf)}Z`;
  svg += path('paint', shell) + path('sheen', shell);

  // Greenhouse
  const by = c[1] + 2, ry = by + 4;
  if (open) {
    svg += path('glass soft', round([[c[0] + 4, by - 2], [a - 1, H - 8], [a + 5, H - 10], [c[0] + 24, by - 2]], true));
    svg += path('frame', `M${xy([c[0] + 3, c[1] - 1])}L${xy([a, H - 7])}`);
    for (const x of [c[0] + (q - c[0]) * 0.55, c[0] + (q - c[0]) * 0.78]) svg += box('seat', x, c[1] - 3, x + 15, c[1] + 17, 7);
  } else {
    const top = suv ? H - 11 : H - 9.5;
    const points: Point[] = [[c[0] + (suv ? 7 : 11), by, 3], [a + 4, top, 3 + 13 * k], [(a + b) / 2, suv ? top : H - 5.5, 100], [b - 2, top - 1, 4 + 28 * k]];
    if (q > b + 24) points.push([(b + q) / 2, yAt((b + q) / 2) - 8, 30]);
    const lift = (height: number) => Math.min(ry + height, Math.max(ry, (q > b ? yAt(q) : H) - 6));
    if (s.window === 'kink') points.push([q + 3, lift(13), 4], [q - 7, ry, 3]);
    else if (s.window === 'round') points.push([q, lift(8), 10], [q - 16, ry, 8]);
    else points.push([q, ry, 3]);
    svg += path('glass', round(points, true)) + path('reflect', round(points, true));
    const roofAt = (x: number) => (x > b ? Math.min(H - 5, yAt(x) - 3) : H - 5);
    if (body === 'targa') {
      const x = s.p[0] ?? b;
      svg += path('band', `M${xy([x - 4, by])}L${xy([x - 1, H - 4])}L${xy([x + 17, roofAt(x + 17)])}L${xy([x + 14, ry])}Z`);
    } else if (!s.nopillar) {
      for (const x of s.p) svg += path('pillar', `M${xy([x, by - 1])}L${xy([x - 1, roofAt(x)])}`);
    }
  }

  // Doors, creases and handles
  const [p0 = q - 70] = s.p;
  const doorStart = Math.max(c[0] + 11, xf + arch + 4);
  const sill = gc + 9;
  svg += path('line', `M${xy([doorStart - 3, c[1] - 1])}Q${xy([doorStart - 2, sill + 20])} ${xy([doorStart + 4, sill])}L${xy([Math.min(p0, xr - arch - 2), sill])}L${xy([p0, by - 2])}`);
  if (!['coupe', 'convertible', 'targa'].includes(body)) {
    const end = Math.min(p0 + 92, xr - arch - 3);
    svg += path('line', `M${xy([Math.min(p0, xr - arch - 2), sill])}L${xy([end, sill])}Q${xy([end + 2, r * 2 + 6])} ${xy([Math.min(end + 22, q - 4), by])}`);
    svg += box('handle', Math.min(p0 + 62, q - 24), c[1] - 12, Math.min(p0 + 75, q - 11), c[1] - 9);
  }
  svg += box('handle', p0 - 20, c[1] - 11, p0 - 7, c[1] - 8);
  const crease = s.crease ?? (c[1] + gc) / 2 + 13;
  svg += path('line', `M${xy([8, crease - 4])}L${xy([xf - arch - 3, crease - 1])}M${xy([xf + arch + 3, crease])}Q${xy([mid, crease + 3])} ${xy([xr - arch - 3, crease + 2])}M${xy([xr + arch + 3, crease + 2])}L${xy([L - 8, crease + 1])}`);
  svg += path('line', `M${xy([xf + half + 3, sill - 2])}L${xy([xr - half - 3, sill - 2])}M${xy([3, gc + 17])}L${xy([xf - arch - 3, gc + 17])}M${xy([xr + arch + 3, gc + 19])}L${xy([L - 2, gc + 19])}`);

  // Details
  const between = [xf + arch + 1, xr - arch - 1];
  if (has('cladding')) svg += box('shade', between[0], gc + 1, between[1], 46) + box('shade', 2, gc + 6, xf - arch - 1, 46) + box('shade', xr + arch + 1, gc + 6, L - 2, 46);
  if (has('ribs')) for (const y of [gc + 8, gc + 14, gc + 20]) svg += path('line', `M${xy([between[0], y])}L${xy([between[1], y])}`);
  if (has('bumpers')) svg += box('trim', -2, gc + 24, xf - arch - 1, gc + 33, 3) + box('trim', xr + arch + 1, gc + 26, L + 2, gc + 35, 3);
  if (has('flares')) for (const x of [xf, xr]) svg += path('flare', `M${xy([x + arch + 5, gc + 2])}Q${xy([x + arch + 6, r + arch + 7])} ${xy([x, r + arch + 6])}Q${xy([x - arch - 6, r + arch + 7])} ${xy([x - arch - 5, gc + 2])}`);
  if (has('vent')) for (let i = 0; i < 3; i++) svg += path('line bold', `M${xy([xf + arch + 8 + i * 5, crease - 9])}L${xy([xf + arch + 11 + i * 5, crease + 7])}`);
  if (has('intake')) svg += path('trim', round([[xr - arch - 27, crease + 6, 3], [xr - arch - 8, crease + 13, 5], [xr - arch - 5, crease - 8, 3], [xr - arch - 19, crease - 6, 6]], true));
  if (has('blade')) svg += path('blade', round([[xr - arch - 36, c[1] - 1, 3], [xr - arch - 8, c[1] + 3, 6], [xr - arch - 3, crease, 10], [xr - arch - 20, sill, 3], [xr - arch - 44, sill, 3]], true));
  if (has('board')) svg += box('trim', between[0] - 2, gc - 6, between[1] + 2, gc + 2, 3);

  // Mirror and lights
  svg += oval('paint', c[0] + 15, c[1] + 4, 8.5, 5.5, 8);
  if (s.lamp === 'round') svg += suv ? oval('lampf', 4.5, n - 13, 3.5, 7) : oval('lampf', 16, n - 1, 9, 6, 28);
  else if (s.lamp === 'oval') svg += oval('lampf', 23, n + 2, 13, 4.5, 22);
  else if (s.lamp === 'box') svg += box('lampf', 2, n - 15, 11, n - 4);
  else if (s.lamp === 'wide') svg += path('lampf', `M2 ${n - 3}Q16 ${n + 2} 31 ${n - 1}L24 ${n - 10}L3 ${n - 11}Z`);
  else if (s.lamp === 'slim') svg += path('lampf', `M2 ${n - 3}L37 ${n + 2}L29 ${n - 6}L4 ${n - 9}Z`);
  else if (s.lamp === 'popup') svg += path('line bold', `M18 ${n}L28 ${n + 7}L47 ${n + 10}`) + box('lampf', 3, n - 17, 11, n - 11);
  if (suv) svg += box('lampr', L - 6, 76, L - 1, 100);
  else if (s.tail === 'box') svg += box('lampr', L - 9, t - 21, L - 1, t - 6);
  else if (s.tail === 'bar') svg += box('lampr', L - 38, t - 10, L - 1, t - 5.5);
  else svg += path('lampr', `M${L - 2} ${t - 4}L${L - 30} ${t - 3}L${L - 21} ${t - 13}L${L - 1} ${t - 15}Z`);

  // Spoilers
  if (s.spoiler === 'lip') svg += path('paint', `M${xy([L - 28, yAt(L - 28) - 1])}Q${xy([L - 12, t + 2])} ${xy([L + 1, t + 6])}L${xy([L - 3, t - 2])}Z`);
  if (s.spoiler === 'duck') svg += path('paint', `M${xy([L - 52, yAt(L - 52) - 1])}Q${xy([L - 22, t + 4])} ${xy([L + 2, t + 15])}L${xy([L - 3, t - 3])}Z`);
  if (s.spoiler === 'whale') svg += path('paint', `M${xy([L - 86, yAt(L - 86) - 1])}L${xy([L, t + 15])}L${xy([L + 3, t + 8])}L${xy([L - 10, t - 3])}Z`) + path('edge', `M${xy([L - 34, t + 14])}L${xy([L + 1, t + 15])}L${xy([L + 3, t + 8])}`);
  if (s.spoiler === 'wing') svg += path('strut', `M${xy([L - 34, yAt(L - 34) - 2])}L${xy([L - 25, t + 20])}`) + path('paint', `M${xy([L - 50, t + 20])}L${xy([L + 2, t + 27])}L${xy([L + 3, t + 21])}L${xy([L - 48, t + 15])}Z`);

  for (const x of [xf, xr]) svg += path('well', `M${xy([x + half, gc])}A${arch} ${arch} 0 1 1 ${xy([x - half, gc])}Z`);
  const rim = s.spokes > 12 ? 'slots' : s.spokes ? 'spokes' : 'cap';
  svg += wheel(xf, r, rim, s.spokes) + wheel(xr, r, rim, s.spokes);
  return `<g transform="translate(${n1((540 - L) / 2 - (has('spare') ? 8 : 0))} 208) scale(1 -1)">${svg}</g>`;
}
