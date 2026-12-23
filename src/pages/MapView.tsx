import React, { useMemo, useState } from 'react';
import {
  Compass,
  Eye,
  EyeOff,
  MapPin,
  Route,
  Star,
} from 'lucide-react';
import type { CaseLocation, CasePackage } from '../types/case';
import type { CaseSession } from '../types/session';
import { LOCATION_TYPE_LABELS } from '../utils/text';
import { resolvePublicUrl } from '../utils/assets';
import { Paper, Stamp } from '../components/paper';
import { RestrictedSeal } from '../components/RestrictedSeal';

interface MapViewProps {
  caseData: CasePackage;
  session: CaseSession;
  highlightedLocationId: string | null;
  onRequestVisitLocation: (locationId: string) => void;
  getRestriction?: (locationId: string) => string | null;
}

const SECTOR_COLS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const SECTOR_ROWS = ['1', '2', '3', '4', '5', '6'] as const;

function getSectorCode([x, y]: [number, number]): string {
  const colIdx = Math.min(SECTOR_COLS.length - 1, Math.max(0, Math.floor((x / 100) * SECTOR_COLS.length)));
  const rowIdx = Math.min(SECTOR_ROWS.length - 1, Math.max(0, Math.floor((y / 100) * SECTOR_ROWS.length)));
  return `${SECTOR_COLS[colIdx]}${SECTOR_ROWS[rowIdx]}`;
}

export const MapView: React.FC<MapViewProps> = ({
  caseData,
  session,
  highlightedLocationId,
  onRequestVisitLocation,
  getRestriction,
}) => {
  const { meta, locations, directory } = caseData;
  const { width, height, imageUrl } = meta.map;
  const resolvedMapImageUrl = imageUrl ? resolvePublicUrl(imageUrl) : '';
  const hasCustomImage = resolvedMapImageUrl.length > 0;

  const [showDirectoryPins, setShowDirectoryPins] = useState(false);
  const [showTrail, setShowTrail] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(
    highlightedLocationId ??
      meta.startingLocationId ??
      session.visitedLocationIds[0] ??
      null
  );

  React.useEffect(() => {
    if (highlightedLocationId && locations[highlightedLocationId]) {
      setSelectedId(highlightedLocationId);
    }
  }, [highlightedLocationId, locations]);

  const directoryLocationIds = useMemo(() => {
    const ids = new Set<string>();
    for (const entry of directory) {
      if (locations[entry.locationId]) {
        ids.add(entry.locationId);
      }
    }
    return ids;
  }, [directory, locations]);

  // Anti-spoiler pin visibility: visited, starting, highlighted, and optionally directory addresses
  const visibleLocations = useMemo<CaseLocation[]>(() => {
    const ids = new Set<string>();
    for (const id of session.visitedLocationIds) {
      if (locations[id]) ids.add(id);
    }
    if (meta.startingLocationId && locations[meta.startingLocationId]) {
      ids.add(meta.startingLocationId);
    }
    if (highlightedLocationId && locations[highlightedLocationId]) {
      ids.add(highlightedLocationId);
    }
    if (showDirectoryPins) {
      for (const id of directoryLocationIds) {
        ids.add(id);
      }
    }
    return Array.from(ids).map((id) => locations[id]);
  }, [
    session.visitedLocationIds,
    meta.startingLocationId,
    highlightedLocationId,
    showDirectoryPins,
    directoryLocationIds,
    locations,
  ]);

  const selectedLocation =
    selectedId && locations[selectedId] ? locations[selectedId] : null;
  const selectedIsVisited = selectedLocation
    ? session.visitedLocationIds.includes(selectedLocation.id)
    : false;
  const selectedRestriction = selectedLocation
    ? getRestriction?.(selectedLocation.id) ?? null
    : null;
  const selectedVisitIndex = selectedLocation
    ? session.visitedLocationIds.indexOf(selectedLocation.id)
    : -1;

  // Inner chart margin for technical frame & sector labels (A-F / 1-6)
  // Coordinates normalized-100 map across the full width x height chart area so custom images align 1:1
  const toSvgCoords = ([nx, ny]: [number, number]) => ({
    cx: (nx / 100) * width,
    cy: (ny / 100) * height,
  });

  const visitedTrailSegments = useMemo(() => {
    const locs = session.visitedLocationIds
      .map((id) => locations[id])
      .filter((loc): loc is CaseLocation => Boolean(loc));
    return locs.map((loc) => toSvgCoords(loc.coordinates));
  }, [session.visitedLocationIds, locations, width, height]);

  const trailPoints = visitedTrailSegments.map((p) => `${p.cx},${p.cy}`).join(' ');

  const colWidth = width / SECTOR_COLS.length;
  const rowHeight = height / SECTOR_ROWS.length;

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-steel-400">
            Mesa de Operações · Carta de Setores A1–F6
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold uppercase tracking-[0.05em] text-parchment-50 sm:text-3xl">
            Carta Tática — {meta.city}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDirectoryPins((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] transition ${
              showDirectoryPins
                ? 'border-brass-500/70 bg-brass-500/15 text-brass-300'
                : 'border-asphalt-600 bg-asphalt-900 text-parchment-300 hover:bg-asphalt-850 hover:text-parchment-100'
            }`}
          >
            {showDirectoryPins ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
            Endereços do Diretório
          </button>

          {session.visitedLocationIds.length >= 2 && (
            <button
              type="button"
              onClick={() => setShowTrail((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] transition ${
                showTrail
                  ? 'border-crimson-500/70 bg-crimson-500/15 text-crimson-400'
                  : 'border-asphalt-600 bg-asphalt-900 text-parchment-300 hover:bg-asphalt-850 hover:text-parchment-100'
              }`}
            >
              <Route className="h-3.5 w-3.5" />
              Barbante ({session.visitedLocationIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Tactical Operations Board */}
      <div className="border border-asphalt-600 bg-asphalt-900 p-2 sm:p-3">
        {/* Technical Top Strip */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-asphalt-700 pb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-parchment-400">
          <span className="text-parchment-200">
            REF. {meta.caseNumber} · {meta.city} ({meta.displayDate})
          </span>
          <span>
            {hasCustomImage ? 'BASE CARTOGRÁFICA: IMAGEM DO CASO' : 'BASE: PLANTA DE SETORES'} ·{' '}
            {width}×{height}
          </span>
        </div>

        {/* Scrollable wrapper on very small screens so pins keep clean hit targets */}
        <div className="overflow-x-auto">
          <div
            className="relative min-w-[520px] overflow-hidden border border-asphalt-600 bg-[#15171c]"
            style={{ aspectRatio: `${width} / ${height}` }}
          >
            {/* Native high-DPI map image beneath the SVG A1–F6 grid and pins */}
            {hasCustomImage && (
              <img
                src={resolvedMapImageUrl}
                alt={`Mapa ilustrado de ${meta.city}`}
                decoding="async"
                className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
              />
            )}

            {/* SVG Tactical Chart Layer (pointer-events-none so HTML pins never get blocked) */}
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="pointer-events-none absolute inset-0 h-full w-full select-none"
              role="img"
              aria-label={`Carta tática policial de ${meta.city}`}
            >
              <defs>
                {/* Subtle cadastral street-block hatch pattern */}
                <pattern
                  id="cityCadastralBlocks"
                  width="50"
                  height="50"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 50 0 L 0 0 0 50"
                    fill="none"
                    stroke="#CFC9BA"
                    strokeOpacity="0.045"
                    strokeWidth="0.7"
                  />
                  <rect
                    x="6"
                    y="6"
                    width="15"
                    height="12"
                    fill="#CFC9BA"
                    fillOpacity="0.025"
                  />
                  <rect
                    x="27"
                    y="8"
                    width="17"
                    height="10"
                    fill="#CFC9BA"
                    fillOpacity="0.02"
                  />
                  <rect
                    x="8"
                    y="26"
                    width="18"
                    height="16"
                    fill="#CFC9BA"
                    fillOpacity="0.022"
                  />
                  <rect
                    x="31"
                    y="28"
                    width="13"
                    height="15"
                    fill="#CFC9BA"
                    fillOpacity="0.028"
                  />
                </pattern>
              </defs>

              {/* Base layer: subtle veil over custom image, or dark matte archival chart */}
              {hasCustomImage ? (
                <rect width={width} height={height} fill="#121316" fillOpacity="0.08" />
              ) : (
                <>
                  <rect width={width} height={height} fill="#16181e" />
                  <rect width={width} height={height} fill="url(#cityCadastralBlocks)" />

                  {/* Subtle monochrome archival arterial avenues & parcel divisions (NO blue river blobs) */}
                  <g
                    fill="none"
                    stroke="#CFC9BA"
                    strokeOpacity="0.1"
                    strokeLinecap="square"
                  >
                    <path
                      d={`M 0 ${height * 0.36} L ${width * 0.38} ${height * 0.34} L ${width} ${height * 0.28}`}
                      strokeWidth="2.4"
                    />
                    <path
                      d={`M 0 ${height * 0.64} L ${width * 0.48} ${height * 0.58} L ${width} ${height * 0.66}`}
                      strokeWidth="2"
                    />
                    <path
                      d={`M ${width * 0.28} 0 L ${width * 0.32} ${height * 0.54} L ${width * 0.26} ${height}`}
                      strokeWidth="2.2"
                    />
                    <path
                      d={`M ${width * 0.56} 0 L ${width * 0.52} ${height * 0.48} L ${width * 0.61} ${height}`}
                      strokeWidth="2.4"
                    />
                    <path
                      d={`M ${width * 0.8} 0 L ${width * 0.76} ${height}`}
                      strokeWidth="1.6"
                    />
                    {/* Secondary cross-streets */}
                    <path
                      d={`M ${width * 0.12} ${height * 0.14} L ${width * 0.88} ${height * 0.18}`}
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                    <path
                      d={`M ${width * 0.14} ${height * 0.82} L ${width * 0.9} ${height * 0.78}`}
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  </g>
                </>
              )}

              {/* Sector Grid Lines (A–F x 1–6) */}
              <g stroke="#E9E4D8" strokeOpacity={hasCustomImage ? 0.28 : 0.14} strokeWidth="1">
                {SECTOR_COLS.slice(1).map((col, idx) => {
                  const xPos = (idx + 1) * colWidth;
                  return <line key={`col-${col}`} x1={xPos} y1={0} x2={xPos} y2={height} />;
                })}
                {SECTOR_ROWS.slice(1).map((row, idx) => {
                  const yPos = (idx + 1) * rowHeight;
                  return <line key={`row-${row}`} x1={0} y1={yPos} x2={width} y2={yPos} />;
                })}
              </g>

              {/* Subtle Sector Watermarks (A1..F6) in top-left of each cell */}
              <g
                fill="#E9E4D8"
                fillOpacity={hasCustomImage ? 0.58 : 0.16}
                stroke={hasCustomImage ? '#121316' : 'none'}
                strokeWidth={hasCustomImage ? 2.5 : 0}
                strokeOpacity={0.7}
                paintOrder="stroke"
                fontSize="11"
                fontFamily="'IBM Plex Mono', ui-monospace, monospace"
                fontWeight="600"
              >
                {SECTOR_ROWS.map((row, rIdx) =>
                  SECTOR_COLS.map((col, cIdx) => (
                    <text
                      key={`${col}${row}`}
                      x={cIdx * colWidth + 10}
                      y={rIdx * rowHeight + 19}
                    >
                      {col}
                      {row}
                    </text>
                  ))
                )}
              </g>

              {/* Technical Outer Neatline Frame + Alternating Tick Segments */}
              <g>
                <rect
                  x="2"
                  y="2"
                  width={width - 4}
                  height={height - 4}
                  fill="none"
                  stroke="#CFC9BA"
                  strokeOpacity="0.35"
                  strokeWidth="1.5"
                />
                <rect
                  x="7"
                  y="7"
                  width={width - 14}
                  height={height - 14}
                  fill="none"
                  stroke="#D9A404"
                  strokeOpacity="0.32"
                  strokeWidth="0.9"
                />

                {/* Top & Bottom Column Labels (A–F) */}
                {SECTOR_COLS.map((col, idx) => {
                  const cx = idx * colWidth + colWidth / 2;
                  return (
                    <g key={`lbl-col-${col}`}>
                      <rect
                        x={cx - 10}
                        y={8}
                        width="20"
                        height="14"
                        fill="#121316"
                        fillOpacity="0.88"
                        stroke="#454A54"
                        strokeWidth="0.7"
                      />
                      <text
                        x={cx}
                        y={18.5}
                        textAnchor="middle"
                        fill="#E9E4D8"
                        fontSize="10"
                        fontWeight="600"
                        fontFamily="'IBM Plex Mono', ui-monospace, monospace"
                      >
                        {col}
                      </text>
                    </g>
                  );
                })}

                {/* Left Row Labels (1–6) */}
                {SECTOR_ROWS.map((row, idx) => {
                  const cy = idx * rowHeight + rowHeight / 2;
                  return (
                    <g key={`lbl-row-${row}`}>
                      <rect
                        x={8}
                        y={cy - 8}
                        width="18"
                        height="16"
                        fill="#121316"
                        fillOpacity="0.88"
                        stroke="#454A54"
                        strokeWidth="0.7"
                      />
                      <text
                        x={17}
                        y={cy + 3.5}
                        textAnchor="middle"
                        fill="#E9E4D8"
                        fontSize="10"
                        fontWeight="600"
                        fontFamily="'IBM Plex Mono', ui-monospace, monospace"
                      >
                        {row}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Sober Architectural Compass Rose (only on synthetic base chart so it doesn't cover illustrated map art) */}
              {!hasCustomImage && (
                <g transform={`translate(${width - 54}, 58)`}>
                  <rect
                    x="-30"
                    y="-30"
                    width="60"
                    height="60"
                    fill="#121316"
                    fillOpacity="0.84"
                    stroke="#454A54"
                    strokeWidth="0.9"
                  />
                  <circle r="17" fill="none" stroke="#CFC9BA" strokeOpacity="0.28" strokeWidth="0.9" />
                  <line x1="0" y1="-21" x2="0" y2="21" stroke="#CFC9BA" strokeOpacity="0.35" strokeWidth="0.9" />
                  <line x1="-21" y1="0" x2="21" y2="0" stroke="#CFC9BA" strokeOpacity="0.35" strokeWidth="0.9" />
                  {/* Sharp North needle in stamp red */}
                  <polygon points="0,-19 4,-2 0,-5 -4,-2" fill="#B3261E" stroke="#E5645B" strokeWidth="0.6" />
                  <polygon points="0,19 3,3 0,6 -3,3" fill="#8B877B" />
                  <text
                    x="0"
                    y="-21"
                    textAnchor="middle"
                    fill="#F3EFE4"
                    fontSize="8.5"
                    fontWeight="700"
                    fontFamily="'IBM Plex Mono', ui-monospace, monospace"
                  >
                    N
                  </text>
                </g>
              )}

              {/* Graphic Scale Bar & Cartouche (bottom-left) */}
              <g transform={`translate(26, ${height - 46})`}>
                <rect
                  x="0"
                  y="0"
                  width="176"
                  height="30"
                  fill="#121316"
                  fillOpacity="0.88"
                  stroke="#454A54"
                  strokeWidth="0.9"
                />
                <text
                  x="8"
                  y="11"
                  fill="#A8A394"
                  fontSize="8"
                  fontFamily="'IBM Plex Mono', ui-monospace, monospace"
                  letterSpacing="1.2"
                >
                  ESCALA TÁTICA · {meta.city.toUpperCase()}
                </text>
                {/* Alternating scale bar */}
                <g transform="translate(8, 16)">
                  <rect x="0" y="0" width="32" height="5" fill="#E9E4D8" />
                  <rect x="32" y="0" width="32" height="5" fill="#1B1D22" stroke="#E9E4D8" strokeWidth="0.8" />
                  <rect x="64" y="0" width="32" height="5" fill="#E9E4D8" />
                  <rect x="96" y="0" width="32" height="5" fill="#1B1D22" stroke="#E9E4D8" strokeWidth="0.8" />
                  <text
                    x="134"
                    y="5"
                    fill="#CFC9BA"
                    fontSize="8"
                    fontFamily="'IBM Plex Mono', ui-monospace, monospace"
                  >
                    1 KM
                  </text>
                </g>
              </g>

              {/* Red Evidence String ("barbante") connecting visited trajectory */}
              {showTrail && visitedTrailSegments.length >= 2 && (
                <g>
                  {/* Soft dark shadow beneath the string */}
                  <polyline
                    points={trailPoints}
                    fill="none"
                    stroke="#000000"
                    strokeOpacity="0.65"
                    strokeWidth="4"
                    transform="translate(1.5, 3)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Taut red evidence twine */}
                  <polyline
                    points={trailPoints}
                    fill="none"
                    stroke="#B3261E"
                    strokeOpacity="0.92"
                    strokeWidth="2.4"
                    strokeDasharray="8 4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Subtle highlight twist along the twine */}
                  <polyline
                    points={trailPoints}
                    fill="none"
                    stroke="#E5645B"
                    strokeOpacity="0.55"
                    strokeWidth="0.9"
                    strokeDasharray="3 9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              )}
            </svg>

            {/* Physical Pushpins Layer (accessible HTML buttons) */}
            {visibleLocations.map((loc) => {
              const [x, y] = loc.coordinates;
              const visitIdx = session.visitedLocationIds.indexOf(loc.id);
              const isVisited = visitIdx !== -1;
              const isSelected = selectedId === loc.id;
              const isStarting = meta.startingLocationId === loc.id;
              const isCrimeScene = loc.type === 'crime_scene';
              const isStarred = session.starredLocationIds.includes(loc.id);
              const labelLeft = x > 82;

              // Pin palette by investigation state
              const pinHeadStyle = isCrimeScene
                ? 'bg-stamp border-stamp-400 text-parchment-50'
                : isVisited
                ? 'bg-brass-500 border-brass-300 text-ink'
                : isStarting
                ? 'bg-asphalt-900 border-brass-400 text-brass-300'
                : 'bg-steel border-steel-400 text-parchment-50';

              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedId(loc.id)}
                  aria-pressed={isSelected}
                  aria-label={`${loc.addressCode} — ${loc.name} (Setor ${getSectorCode(
                    loc.coordinates
                  )})`}
                  className={`group absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center focus:outline-none ${
                    isSelected ? 'z-30' : 'z-20 hover:z-30'
                  }`}
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  {/* Selection reticle / starting indicator */}
                  {isSelected && (
                    <span className="pointer-events-none absolute -inset-1 border-2 border-parchment-50/90" />
                  )}
                  {isStarting && !isVisited && !isSelected && (
                    <span className="pointer-events-none absolute inset-0 border border-dashed border-brass-400/80 motion-safe:animate-pulse" />
                  )}

                  {/* Cast shadow of the physical pushpin on the chart */}
                  <span
                    className="pointer-events-none absolute h-5 w-5 rounded-full bg-black/60 blur-[1px]"
                    style={{ transform: 'translate(3px, 4px)' }}
                  />

                  {/* Pushpin Head */}
                  <span
                    className={`relative flex h-6 w-6 items-center justify-center rounded-full border-2 font-mono text-[11px] font-bold shadow-[inset_0_2px_2px_rgba(255,255,255,0.35)] transition-transform group-hover:scale-110 ${pinHeadStyle} ${
                      isSelected ? 'scale-115' : ''
                    }`}
                  >
                    {/* Tiny specular pin-head gleam */}
                    <span className="pointer-events-none absolute left-1 top-0.5 h-1.5 w-1.5 rounded-full bg-white/45" />
                    <span className="relative">
                      {isVisited ? visitIdx + 1 : isStarting ? '★' : '•'}
                    </span>
                  </span>

                  {/* Starred indicator pin */}
                  {isStarred && (
                    <span className="pointer-events-none absolute right-0.5 top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-ink bg-brass-300">
                      <Star className="h-2 w-2 fill-ink text-ink" />
                    </span>
                  )}

                  {/* Address Code Evidence Tag (clickable with button) */}
                  <span
                    className={`absolute whitespace-nowrap border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] shadow-[0_2px_0_rgba(0,0,0,0.65)] transition-colors ${
                      isSelected
                        ? 'border-brass-400 bg-paper-kraft text-ink'
                        : 'border-asphalt-600 bg-asphalt-950/95 text-parchment-100 group-hover:border-brass-400/70 group-hover:text-brass-300'
                    } ${
                      labelLeft
                        ? 'right-full top-1/2 mr-0.5 -translate-y-1/2'
                        : 'left-1/2 top-full mt-0.5 -translate-x-1/2'
                    }`}
                  >
                    {loc.addressCode}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tactical Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[10px] uppercase tracking-[0.12em] text-parchment-300">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-stamp-400 bg-stamp" />
              Cena do Crime
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-brass-300 bg-brass-500" />
              Visitado (ordem)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-steel-400 bg-steel" />
              Diretório (não visitado)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-stamp" />
              Trajetória
            </span>
          </div>
          <span className="text-parchment-400">
            Pinos visíveis: {visibleLocations.length}
          </span>
        </div>
      </div>

      {/* Selected Pin Index Card (physical kraft/sulfite field ficha) */}
      {selectedLocation ? (
        <Paper variant="kraft" className="px-5 py-4 sm:px-6">
          <span className="absolute right-3.5 top-3.5 h-3 w-3 rounded-full bg-asphalt-950 ring-2 ring-paper-kraft-dark" />

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5 pr-6">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em]">
                <span className="bg-ink px-2 py-0.5 font-semibold text-paper-sulfite">
                  {selectedLocation.addressCode}
                </span>
                <span className="border border-ink-soft/50 px-2 py-0.5 font-semibold text-ink">
                  Setor {getSectorCode(selectedLocation.coordinates)}
                </span>
                <span className="text-ink-soft">
                  Distrito {selectedLocation.district} ·{' '}
                  {LOCATION_TYPE_LABELS[selectedLocation.type]}
                </span>
                {session.starredLocationIds.includes(selectedLocation.id) && (
                  <Star className="h-3.5 w-3.5 fill-stamp text-stamp" />
                )}
              </div>

              {selectedRestriction && <RestrictedSeal label={selectedRestriction} tone="paper" />}
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-ink sm:text-2xl">
                {selectedLocation.name}
              </h3>

              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-ink-soft">
                <span>
                  Coord. [{selectedLocation.coordinates[0]}, {selectedLocation.coordinates[1]}]
                </span>
                <span>·</span>
                {selectedIsVisited ? (
                  <Stamp tone="steel" rotate={-2} className="!px-1.5 !py-0 !text-[10px]">
                    Visitado #{selectedVisitIndex + 1}
                  </Stamp>
                ) : (
                  <span className="font-semibold text-stamp">
                    {selectedLocation.countsAsLead
                      ? 'Não visitado (+1 pista ao abrir)'
                      : 'Não visitado (sem custo de pista)'}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onRequestVisitLocation(selectedLocation.id)}
              disabled={Boolean(selectedRestriction)}
              className={`inline-flex shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 items-center justify-center gap-2 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition ${
                selectedIsVisited
                  ? 'border-2 border-ink bg-paper-sulfite text-ink hover:bg-white'
                  : 'bg-ink text-paper-sulfite hover:bg-asphalt-800'
              }`}
            >
              {selectedRestriction ? (
                'Arquivo Bloqueado'
              ) : selectedIsVisited ? (
                <>
                  <MapPin className="h-4 w-4 text-steel" />
                  Ler Pista Novamente
                </>
              ) : (
                <>
                  <Compass className="h-4 w-4 text-brass-400" />
                  Visitar Local
                </>
              )}
            </button>
          </div>
        </Paper>
      ) : (
        <div className="border border-asphalt-700 bg-asphalt-900 p-6 text-center font-mono text-xs uppercase tracking-[0.14em] text-parchment-400">
          Clique em um alfinete na carta tática para inspecionar o endereço ou visitar o local.
        </div>
      )}
    </div>
  );
};
