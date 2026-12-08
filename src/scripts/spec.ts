// Pure Spec Builder logic, shared by the builder, the request form and scripts/check.mjs.
export const OTHER = '__other';

export type Engine = string | { name: string; bodies?: string[]; gearboxes?: string[] };
export interface Generation {
  name: string; years: string; verified: boolean; drawing?: string; bodies: string[]; engines: Engine[];
  gearboxes: string[]; colours: { name: string; hex: string }[]; packages: string[];
}

export const engineName = (e: Engine) => (typeof e === 'string' ? e : e.name);

export const enginesFor = (gen: Generation, body: string) =>
  gen.engines
    .filter((e) => typeof e === 'string' || !e.bodies || !body || body === OTHER || e.bodies.includes(body))
    .map(engineName);

export function gearboxesFor(gen: Generation, engine: string) {
  const found = gen.engines.find((e) => engineName(e) === engine);
  return (typeof found === 'object' && found.gearboxes) || gen.gearboxes;
}

export const specText = (rows: [string, string][]) =>
  rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`).join('\n');

// The spec travels from the builder to the form in sessionStorage: no cookies, gone when the tab closes.
const KEY = 'vv-spec';
export interface SavedSpec { text: string; budget: number | null }

export function saveSpec(spec: SavedSpec) {
  try { sessionStorage.setItem(KEY, JSON.stringify(spec)); } catch { /* storage blocked */ }
}
export function readSpec(): SavedSpec | null {
  try { return JSON.parse(sessionStorage.getItem(KEY) ?? 'null'); } catch { return null; }
}
export function clearSpec() {
  try { sessionStorage.removeItem(KEY); } catch { /* storage blocked */ }
}
