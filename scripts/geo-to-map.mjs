// Converte latitude/longitude em coordenadas normalized-100 do mapa dos EUA do jogo.
// Uso: npm run map:coords -- <lat> <lon>     ex.: npm run map:coords -- 35.0844 -106.6504
import { geoAlbersUsa } from 'd3-geo';

const [lat, lon] = process.argv.slice(2).map(Number);
if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
  console.error('Uso: npm run map:coords -- <lat> <lon>');
  process.exit(1);
}
const projection = geoAlbersUsa().scale(1300).translate([487.5, 305]);
const p = projection([lon, lat]);
if (!p) {
  console.error('Ponto fora da projeção Albers USA.');
  process.exit(1);
}
const x = Math.round((p[0] / 975) * 1000) / 10;
const y = Math.round((p[1] / 610) * 1000) / 10;
console.log(`"coordinates": [${x}, ${y}]`);
