// Proportions behind each illustration, linked from cars.json through "drawing".
// Approximate centimetres, y up, car facing left. These are simplified illustrations, not technical drawings.
//
//   L length, H height, wb wheelbase, fo front overhang, r wheel radius, gc ground clearance
//   n  height of the nose          hood  extra points on the bonnet (e.g. 911 wings)
//   c  base of the windscreen      a     top of the windscreen        b  top of the rear window
//   d  base of the rear window     t     height of the tail           q  rear end of the side windows
//   p  door pillar positions       k     0 = boxy … 1.5 = very round

export interface Shape {
  L: number; H: number; wb: number; fo: number; r: number; gc?: number;
  n: number; hood?: [number, number][]; c: [number, number]; a: number; b: number; d: [number, number]; t: number; q: number;
  p: number[]; k: number; crease?: number; shark?: boolean; nopillar?: boolean;
  window?: 'kink' | 'round' | 'plain';
  lamp: 'round' | 'oval' | 'box' | 'wide' | 'slim' | 'popup';
  tail: 'box' | 'wrap' | 'bar';
  spoiler?: 'lip' | 'duck' | 'wing' | 'whale';
  extras?: string[]; spokes: number;
}
export interface Drawing extends Shape {
  base: 'saloon' | 'coupe' | 'convertible' | 'touring' | 'suv';
  bodies?: Record<string, Partial<Shape>>;
  /** Keyed by the start of an engine/variant name. */
  variants?: Record<string, Partial<Shape>>;
}

type Size = [L: number, H: number, wb: number, fo: number, r: number];
type Cabin = [n: number, cx: number, cy: number, a: number, b: number, dx: number, dy: number, t: number, q: number];

function car(base: Drawing['base'], [L, H, wb, fo, r]: Size, [n, cx, cy, a, b, dx, dy, t, q]: Cabin, p: number[], rest: Partial<Drawing> = {}): Drawing {
  return { base, L, H, wb, fo, r, n, c: [cx, cy], a, b, d: [dx, dy], t, q, p, k: 0.8, lamp: 'wide', tail: 'wrap', spokes: 5, ...rest };
}
const like = (from: Drawing, rest: Partial<Drawing>): Drawing => ({ ...from, ...rest, extras: [...(from.extras ?? []), ...(rest.extras ?? [])] });

// ---------- Porsche ----------
const turboClassic: Partial<Shape> = { spoiler: 'whale', extras: ['flares'] };
const turboModern: Partial<Shape> = { spoiler: 'duck', extras: ['intake'] };
const gt: Partial<Shape> = { spoiler: 'wing', spokes: 10 };

const g911 = car('coupe', [429, 132, 227, 90, 31], [60, 138, 87, 180, 244, 376, 80, 68, 308], [252], {
  hood: [[15, 65], [64, 79]], k: 1, window: 'round', lamp: 'round', tail: 'bar', extras: ['bumpers'],
  variants: { '911 Turbo': turboClassic },
});
const p964 = like(g911, { n: 56, c: [141, 88], a: 188, b: 248, d: [377, 83], t: 71, q: 310, extras: [], variants: { Turbo: turboClassic, 'Carrera RS': { spokes: 5 } } });
p964.extras = [];
const p993 = like(p964, { n: 52, hood: [[18, 63], [68, 79]], a: 196, b: 250, lamp: 'oval', variants: { Turbo: { spoiler: 'duck', extras: ['flares'] }, 'Carrera RS': { spoiler: 'wing' } } });
const p996 = car('coupe', [443, 131, 235, 92, 32], [52, 139, 89, 197, 257, 391, 87, 77, 324], [256], {
  hood: [[22, 64], [78, 80]], k: 1.2, window: 'round', lamp: 'oval', spokes: 10, variants: { GT: gt, Turbo: turboModern },
});
const p997 = like(p996, { n: 54, hood: [[22, 67], [76, 82]], c: [141, 90], spokes: 5, variants: { GT: gt, Turbo: turboModern } });
const p991 = car('coupe', [449, 130, 245, 91, 34], [57, 143, 90, 198, 261, 397, 90, 82, 327], [258], {
  hood: [[24, 69], [80, 82]], k: 1.1, window: 'round', lamp: 'oval', tail: 'bar', spokes: 10, variants: { GT: gt, Turbo: turboModern },
});
const p992 = like(p991, { L: 452, r: 35, n: 59, c: [145, 91], a: 200, b: 264, d: [399, 93], t: 87, q: 330, variants: { GT: gt, 'S/T': { spoiler: 'duck' }, Turbo: turboModern } });

const b986 = car('convertible', [432, 129, 242, 93, 32], [55, 129, 85, 184, 236, 330, 94, 87, 288], [262], {
  hood: [[26, 66], [72, 76]], k: 1.2, window: 'round', lamp: 'oval', extras: ['intake'],
});
const cayman: Partial<Shape> = { b: 238, d: [380, 96], t: 89, q: 330, p: [262] };
const b987 = like(b986, {
  L: 434, n: 54, hood: [[22, 67], [74, 78]], bodies: { coupe: cayman },
  variants: { 'Cayman R': { spoiler: 'lip', spokes: 10 }, 'Boxster Spyder': { spokes: 10 } },
});
const b981 = like(b986, {
  L: 438, H: 128, wb: 248, fo: 89, r: 34, n: 53, c: [132, 86], q: 296, p: [268], k: 1, bodies: { coupe: { ...cayman, b: 244, d: [390, 97], t: 93, q: 338, p: [268] } },
  variants: { 'Cayman GT4': gt },
});
const b718 = like(b981, { n: 55, tail: 'bar', spokes: 10, variants: { '718 Cayman GT4': gt } });

const p944 = car('coupe', [420, 128, 240, 92, 31], [62, 150, 88, 207, 258, 368, 94, 90, 332], [262], {
  k: 0.7, lamp: 'popup', tail: 'box', spoiler: 'lip', extras: ['flares', 'bumpers'],
});
const p968 = car('coupe', [432, 128, 240, 96, 31.5], [57, 150, 88, 207, 258, 378, 94, 88, 336], [263], {
  hood: [[22, 69], [72, 79]], k: 1.2, lamp: 'oval', spoiler: 'lip', extras: ['flares'],
});
const p928 = car('coupe', [452, 128, 250, 102, 33], [55, 162, 87, 220, 274, 410, 94, 86, 350], [282], {
  hood: [[34, 70]], k: 1.5, window: 'round', lamp: 'popup', spoiler: 'lip',
});

// ---------- BMW ----------
const e30 = car('saloon', [432, 138, 257, 76, 29.5], [73, 128, 91, 172, 281, 319, 100, 97, 303], [218], {
  k: 0.28, shark: true, window: 'kink', lamp: 'box', tail: 'box', spokes: 15, extras: ['bumpers'],
  bodies: { coupe: { p: [240] } },
});
const m3e30 = like(e30, {
  base: 'coupe', H: 137, a: 178, b: 272, d: [322, 105], t: 104, p: [242], spoiler: 'lip', extras: ['flares'],
  variants: { 'M3 Sport Evolution': { spoiler: 'wing' } }, bodies: {},
});
const e36 = car('saloon', [443, 139, 270, 77, 30.5], [67, 134, 92, 191, 286, 347, 102, 100, 322], [232], {
  k: 0.65, window: 'kink', bodies: { coupe: { H: 136, a: 198, b: 278, d: [352, 101], p: [254] } },
});
const m3e36 = like(e36, { base: 'coupe', H: 135, a: 198, b: 278, d: [352, 101], p: [254], spoiler: 'lip', spokes: 10, bodies: {}, variants: { 'M3 GT': { spoiler: 'wing' } } });
const e46 = car('saloon', [447, 141, 272, 76, 31.5], [69, 136, 95, 192, 290, 355, 105, 103, 326], [235], {
  k: 0.85, window: 'kink', spokes: 10, bodies: { coupe: { H: 137, a: 200, b: 280, d: [362, 103], p: [258], q: 332 } },
});
const m3e46 = like(e46, { base: 'coupe', H: 137, a: 200, b: 280, d: [362, 103], p: [258], q: 332, spoiler: 'lip', extras: ['vent', 'flares'], bodies: {}, variants: { 'M3 CSL': { spoiler: 'duck' } } });
const e90Coupe: Partial<Shape> = { L: 458, H: 138, a: 200, b: 281, d: [370, 105], t: 105, p: [264], q: 340 };
const e90 = car('saloon', [452, 142, 276, 77, 32], [72, 136, 97, 193, 293, 360, 110, 109, 329], [239], {
  k: 0.9, window: 'kink', lamp: 'slim', bodies: { coupe: e90Coupe, convertible: e90Coupe },
});
const m3e90 = like(e90, { spoiler: 'lip', spokes: 10, extras: ['vent', 'flares'], variants: { 'M3 GTS': { spoiler: 'wing' } } });
const f30 = car('saloon', [462, 143, 281, 80, 33], [70, 147, 98, 206, 305, 380, 109, 108, 346], [250], { window: 'kink', lamp: 'slim' });
const f80 = like(f30, { L: 467, H: 142, fo: 85, spoiler: 'lip', spokes: 10, extras: ['vent', 'flares'] });
const g20 = car('saloon', [471, 144, 285, 84, 33.5], [72, 150, 99, 212, 307, 393, 111, 110, 352], [255], { window: 'kink', lamp: 'slim', spokes: 10, crease: 78 });
const g80 = like(g20, { L: 479, fo: 86, r: 35, spoiler: 'lip', extras: ['vent', 'flares'] });

const e28 = car('saloon', [462, 141, 262, 86, 31], [75, 146, 93, 189, 301, 343, 101, 99, 329], [239], {
  k: 0.25, shark: true, window: 'kink', lamp: 'box', tail: 'box', spokes: 15, extras: ['bumpers'],
});
const e34 = car('saloon', [472, 141, 276, 84, 31.5], [69, 142, 94, 197, 308, 364, 105, 103, 343], [247], { k: 0.55, window: 'kink', spokes: 15 });
const e39 = car('saloon', [478, 144, 283, 83, 32.5], [70, 143, 96, 201, 309, 377, 108, 105, 349], [251], { k: 0.9, window: 'kink', spokes: 10 });
const e60 = car('saloon', [484, 147, 289, 85, 33.5], [70, 149, 99, 212, 309, 387, 116, 113, 353], [259], { k: 0.95, window: 'kink', lamp: 'slim' });
const f10 = car('saloon', [490, 146, 297, 84, 34], [73, 151, 99, 215, 315, 399, 113, 109, 362], [263], { window: 'kink', lamp: 'slim', spokes: 10 });
const g30 = car('saloon', [494, 148, 297, 87, 34.5], [75, 151, 100, 215, 315, 406, 113, 111, 367], [263], { window: 'kink', lamp: 'slim', spokes: 10, crease: 80 });
const m5 = (from: Drawing, rest: Partial<Drawing> = {}) => like(from, { spoiler: 'lip', ...rest });

const e24 = car('coupe', [476, 136, 263, 96, 31.5], [73, 171, 91, 221, 293, 368, 99, 95, 342], [288], {
  k: 0.35, shark: true, window: 'kink', lamp: 'box', tail: 'box', spokes: 15, extras: ['bumpers'],
});
const e63 = car('coupe', [482, 137, 278, 89, 34], [65, 162, 93, 224, 289, 381, 107, 109, 346], [287], { k: 1, window: 'kink', lamp: 'slim', spokes: 10 });
const e32 = car('saloon', [491, 141, 283, 91, 32.5], [69, 156, 94, 206, 322, 380, 104, 101, 361], [263], { k: 0.5, window: 'kink', spokes: 15 });
const e38 = car('saloon', [498, 143, 293, 89, 33], [68, 158, 95, 214, 325, 392, 106, 103, 367], [270], { k: 0.75, window: 'kink', spokes: 15 });
const e31 = car('coupe', [478, 134, 268, 98, 33], [55, 161, 88, 226, 291, 377, 97, 96, 352], [300], { k: 0.7, window: 'kink', lamp: 'popup', nopillar: true, spokes: 5 });
const z3 = car('convertible', [402, 129, 245, 80, 31.5], [61, 169, 88, 209, 250, 332, 91, 80, 286], [279], {
  hood: [[38, 75]], k: 1.1, extras: ['vent'], bodies: { coupe: { b: 305, d: [390, 101], t: 85, q: 356, p: [284] } },
  variants: { 'Z3 M': { spokes: 5, extras: ['flares'] } },
});
const z4 = car('convertible', [409, 130, 249, 82, 33], [59, 171, 86, 213, 252, 337, 93, 86, 288], [280], {
  hood: [[40, 74]], lamp: 'slim', extras: ['vent'], spokes: 10, bodies: { coupe: { b: 284, d: [389, 99], t: 91, q: 342, p: [282] } },
});

// ---------- Mercedes-Benz ----------
const w201 = car('saloon', [443, 138, 266, 80, 30.5], [70, 134, 92, 183, 282, 334, 105, 103, 313], [229], {
  k: 0.4, lamp: 'box', tail: 'box', spokes: 15, extras: ['cladding'],
  variants: { '190 E 2.3-16': { spoiler: 'lip', extras: ['flares'] }, '190 E 2.5-16 Evolution': { spoiler: 'wing', extras: ['flares'] }, '190 E 2.5-16': { spoiler: 'lip', extras: ['flares'] } },
});
const w202 = car('saloon', [449, 142, 269, 77, 31], [69, 135, 94, 189, 290, 350, 106, 103, 326], [235], { k: 0.75, spokes: 10, extras: ['cladding'] });
const w203 = car('saloon', [452, 142, 271, 77, 31.5], [67, 134, 96, 196, 294, 364, 108, 105, 336], [241], { k: 1.1, lamp: 'oval', spokes: 10 });
const w204Coupe: Partial<Shape> = { H: 140, a: 203, b: 282, d: [374, 107], t: 106, p: [270], q: 346 };
const w204 = car('saloon', [458, 144, 276, 79, 32.5], [72, 139, 98, 197, 298, 370, 111, 108, 339], [243], { k: 0.85, lamp: 'slim', bodies: { coupe: w204Coupe } });
const w205Coupe: Partial<Shape> = { H: 140, a: 213, b: 279, d: [398, 104], t: 100, p: [276], q: 354 };
const w205 = car('saloon', [469, 144, 284, 79, 33.5], [68, 147, 97, 209, 298, 390, 108, 103, 350], [255], { k: 1.1, window: 'round', lamp: 'slim', spokes: 10, bodies: { coupe: w205Coupe, convertible: w205Coupe } });
const amg = (from: Drawing, rest: Partial<Drawing> = {}) => like(from, { spoiler: 'lip', spokes: 10, extras: ['vent', 'flares'], ...rest });

const w123 = car('saloon', [472, 143, 279, 86, 31.5], [77, 143, 94, 182, 306, 343, 101, 97, 332], [241], {
  k: 0.35, lamp: 'box', tail: 'box', spokes: 0, extras: ['bumpers'], bodies: { coupe: { H: 139, a: 198, b: 289, p: [264] } },
});
const w124Coupe: Partial<Shape> = { H: 139, a: 197, b: 286, d: [354, 105], p: [268], nopillar: true };
const w124 = car('saloon', [474, 143, 280, 83, 31.5], [72, 141, 94, 191, 302, 354, 107, 104, 336], [243], {
  k: 0.45, lamp: 'box', tail: 'box', spokes: 15, extras: ['cladding'], bodies: { coupe: w124Coupe, convertible: w124Coupe },
});
const w210 = car('saloon', [480, 144, 283, 85, 32.5], [64, 141, 95, 202, 304, 380, 108, 102, 350], [251], { k: 1.15, lamp: 'oval', spokes: 10 });
const w211 = car('saloon', [482, 145, 285, 84, 33], [65, 146, 97, 210, 299, 393, 109, 104, 357], [255], { k: 1.35, window: 'round', lamp: 'oval' });
const w212 = car('saloon', [487, 147, 287, 84, 33.5], [75, 149, 99, 207, 311, 394, 112, 108, 357], [259], { k: 0.75, lamp: 'slim', spokes: 10, crease: 76 });
const w213 = car('saloon', [492, 146, 294, 84, 34.5], [69, 155, 98, 215, 308, 410, 109, 104, 367], [265], { k: 1.2, window: 'round', lamp: 'slim', spokes: 10 });

const w126 = car('saloon', [502, 143, 293, 91, 32.5], [76, 151, 94, 196, 322, 370, 103, 99, 353], [256], {
  k: 0.4, lamp: 'box', tail: 'box', spokes: 15, extras: ['cladding'], bodies: { coupe: { H: 140, a: 204, b: 303, d: [374, 103], p: [284], q: 356, nopillar: true } },
});
const w140 = car('saloon', [511, 149, 304, 91, 33.5], [78, 156, 99, 206, 333, 395, 111, 108, 374], [267], {
  k: 0.65, spokes: 15, extras: ['cladding'], bodies: { coupe: { H: 144, a: 217, b: 309, d: [398, 109], p: [292], q: 372, nopillar: true } },
});
const w220 = car('saloon', [504, 144, 296, 89, 33.5], [65, 156, 96, 219, 321, 408, 107, 100, 374], [269], { k: 1.3, window: 'round', lamp: 'oval', spokes: 10 });

const r107 = car('convertible', [439, 130, 246, 89, 31.5], [73, 159, 90, 191, 250, 322, 93, 87, 286], [279], {
  k: 0.35, lamp: 'box', tail: 'box', spokes: 15, extras: ['ribs', 'bumpers'],
});
const r129 = car('convertible', [447, 130, 251, 93, 32], [63, 161, 89, 206, 260, 337, 97, 96, 296], [286], { k: 0.55, extras: ['cladding', 'vent'] });
const r230 = car('convertible', [453, 130, 256, 96, 33], [60, 166, 89, 221, 265, 348, 101, 98, 297], [289], { k: 1.2, lamp: 'oval', extras: ['vent'] });
const r231 = car('convertible', [461, 131, 258, 99, 34], [69, 171, 91, 226, 270, 353, 101, 96, 302], [293], { k: 0.85, lamp: 'slim', extras: ['vent'], spokes: 10 });
const r232 = car('convertible', [470, 135, 270, 96, 35], [63, 173, 92, 229, 276, 370, 101, 96, 308], [299], { k: 1.15, lamp: 'slim', tail: 'bar', spokes: 10 });
const c208 = car('coupe', [457, 137, 269, 83, 32], [61, 143, 92, 206, 284, 370, 104, 100, 342], [271], { k: 1.1, window: 'round', lamp: 'oval', spokes: 10 });
const c209 = car('coupe', [464, 140, 271, 85, 33], [63, 146, 94, 210, 283, 377, 107, 101, 347], [274], { k: 1.35, window: 'round', lamp: 'oval', nopillar: true });
const r170 = car('convertible', [400, 128, 240, 77, 30.5], [63, 141, 90, 191, 235, 302, 99, 96, 263], [256], { k: 0.8 });
const r171 = car('convertible', [408, 129, 243, 83, 32], [58, 161, 88, 208, 248, 320, 101, 98, 279], [271], { hood: [[38, 71]], lamp: 'slim', extras: ['vent'] });

const g463 = car('suv', [440, 195, 285, 74, 39], [108, 118, 119, 133, 424, 434, 122, 116, 418], [216, 314], {
  gc: 29, k: 0.12, crease: 86, lamp: 'round', extras: ['flares', 'board', 'spare', 'bumpers'],
});
const g463a = like(g463, { L: 456, H: 197, wb: 289, fo: 78, r: 41, a: 138, b: 438, d: [449, 122], q: 432, p: [224, 324], k: 0.22, spokes: 10 });
g463a.extras = ['flares', 'board', 'spare'];

// ---------- Audi ----------
const urq = car('coupe', [440, 135, 252, 100, 31], [70, 149, 91, 198, 267, 374, 99, 98, 332], [273], {
  k: 0.28, lamp: 'box', tail: 'box', spoiler: 'lip', extras: ['flares', 'bumpers'],
});
const tt8n = car('coupe', [404, 135, 242, 91, 32], [66, 133, 93, 190, 248, 368, 101, 91, 307], [267], {
  k: 1.6, window: 'round', lamp: 'wide', bodies: { convertible: { d: [318, 99], q: 276 } },
});
const tt8j = car('coupe', [418, 135, 247, 93, 33], [66, 139, 93, 196, 253, 380, 101, 94, 320], [272], {
  k: 1.25, window: 'round', lamp: 'slim', spokes: 10, bodies: { convertible: { d: [330, 99], q: 288 } }, variants: { 'TT RS': { spoiler: 'wing' } },
});
const r8 = car('coupe', [443, 125, 265, 99, 34], [58, 129, 86, 193, 244, 372, 100, 92, 288], [264], { k: 0.9, window: 'round', lamp: 'slim', extras: ['blade'] });
const r8b = like(r8, { H: 124, r: 35, n: 61, c: [127, 85], a: 191, d: [383, 99], t: 95, q: 297, k: 0.5, spokes: 10 });
const rs = (from: Drawing) => like(from, { extras: ['flares'] });
const rs4b5 = rs(car('touring', [452, 139, 261, 89, 32], [68, 141, 93, 193, 396, 434, 112, 103, 394], [233, 322], { k: 0.8 }));
const rs4b7 = rs(car('saloon', [459, 141, 265, 90, 33], [70, 143, 96, 199, 296, 370, 111, 108, 336], [243], { lamp: 'slim', spoiler: 'lip', bodies: { touring: { spoiler: undefined }, convertible: { spoiler: undefined } } }));
const rs4b8 = rs(car('touring', [472, 142, 281, 88, 34], [70, 149, 98, 206, 410, 455, 115, 105, 410], [251, 344], { lamp: 'slim', spokes: 10 }));
const rs6c5 = rs(car('saloon', [486, 143, 276, 103, 33.5], [69, 153, 96, 211, 304, 392, 111, 108, 353], [256], { k: 1.15, window: 'round' }));
const rs6c6 = rs(car('saloon', [493, 146, 285, 100, 34.5], [72, 153, 99, 213, 304, 397, 115, 112, 357], [261], { k: 1, lamp: 'slim', spokes: 10 }));
const rs6c7 = rs(car('touring', [498, 146, 291, 98, 35.5], [72, 157, 99, 217, 424, 481, 117, 106, 428], [263, 362], { k: 0.9, lamp: 'slim' }));

const generic = car('saloon', [460, 140, 270, 85, 32], [66, 142, 94, 201, 292, 372, 104, 101, 337], [246], { k: 1 });
generic.bodies = { suv: { H: 172, n: 90, c: [135, 110], a: 175, b: 400, d: [445, 118], t: 112, q: 410, p: [240, 335], gc: 26, r: 36 } };

export const DRAWINGS: Record<string, Drawing> = {
  generic,
  g911, 964: p964, 993: p993, 996: p996, 997: p997, 991: p991, 992: p992,
  b986, b987, b981, b718, p944, p968, p928,
  e30, e36, e46, e90, f30, g20,
  m3e30, m3e36, m3e46, m3e90, m3f80: f80, m3g80: g80,
  e28, e34, e39, e60, f10, g30,
  m5e28: m5(e28), m5e34: m5(e34), m5e39: m5(e39, { spokes: 5 }), m5e60: m5(e60, { extras: ['vent'] }), m5f10: m5(f10, { extras: ['vent'] }), m5f90: m5(g30, { extras: ['vent', 'flares'] }),
  e24, e63, e32, e38, e31, z3, z4,
  w201, w202, w203, w204, w205, w123, w124, w210, w211, w212, w213, w126, w140, w220,
  r107, r129, r230, r231, r232, c208, c209, r170, r171, g463, g463a,
  c63w204: amg(w204, { variants: { 'C 63 AMG Black Series': { spoiler: 'wing' } } }), c63w205: amg(w205), e63w212: amg(w212), e63w213: amg(w213),
  urq, tt8n, tt8j, r8, r8b, rs4b5, rs4b7, rs4b8, rs6c5, rs6c6, rs6c7,
};
