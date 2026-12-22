// Gera src/data/usStates.ts a partir de us-atlas (Census, domínio público).
// Projeção Albers USA já aplicada pelo pacote (viewBox 975 x 610).
// Uso: npm run gen:us-map
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const topology = JSON.parse(fs.readFileSync(require.resolve('us-atlas/states-albers-10m.json'), 'utf8'));

const USPS = {
  Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA', Colorado: 'CO',
  Connecticut: 'CT', Delaware: 'DE', 'District of Columbia': 'DC', Florida: 'FL', Georgia: 'GA',
  Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA', Kansas: 'KS', Kentucky: 'KY',
  Louisiana: 'LA', Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN',
  Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV', 'New Hampshire': 'NH',
  'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND',
  Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI',
  'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT', Vermont: 'VT',
  Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY',
};

const r = (n) => Math.round(n * 10) / 10;

function ringToPath(ring) {
  const pts = [];
  let last = '';
  for (const [x, y] of ring) {
    const key = `${r(x)},${r(y)}`;
    if (key !== last) pts.push([r(x), r(y)]);
    last = key;
  }
  if (pts.length < 3) return '';
  return `M${pts.map(([x, y]) => `${x} ${y}`).join('L')}Z`;
}

const fc = feature(topology, topology.objects.states);
const states = [];
for (const f of fc.features) {
  const code = USPS[f.properties.name];
  if (!code) continue; // ignora territórios (ex.: Porto Rico)
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const d = polys.flatMap((poly) => poly.map(ringToPath)).filter(Boolean).join('');
  states.push({ code, name: f.properties.name, d });
}
states.sort((a, b) => a.code.localeCompare(b.code));

const out = `/* GERADO por scripts/build-us-map.mjs — não editar à mão. Fonte: us-atlas (US Census, domínio público). */
export const US_MAP_WIDTH = 975;
export const US_MAP_HEIGHT = 610;

export interface UsState {
  code: string;
  name: string;
  d: string;
}

export const US_STATES: UsState[] = ${JSON.stringify(states)};
`;
fs.writeFileSync('src/data/usStates.ts', out);
console.log(`${states.length} estados, ${(out.length / 1024).toFixed(1)} KB`);
