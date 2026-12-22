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

interface MapViewProps {
  caseData: CasePackage;
  session: CaseSession;
  highlightedLocationId: string | null;
  onRequestVisitLocation: (locationId: string) => void;
}

export const MapView: React.FC<MapViewProps> = ({
  caseData,
  session,
  highlightedLocationId,
  onRequestVisitLocation,
}) => {
  const { meta, locations, directory } = caseData;
  const { width, height } = meta.map;

  const [showDirectoryPins, setShowDirectoryPins] = useState(false);
  const [showTrail, setShowTrail] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(
    highlightedLocationId ??
      meta.startingLocationId ??
      session.visitedLocationIds[0] ??
      null
  );

  // Sync selection if highlightedLocationId changes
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

  // Visible pins following anti-spoiler rules:
  // Always show visited locations, startingLocationId, and highlightedLocationId.
  // Optionally show directory locations without revealing content or masterPath.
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
  const selectedVisitIndex = selectedLocation
    ? session.visitedLocationIds.indexOf(selectedLocation.id)
    : -1;

  // Coordinates helper: normalized-100 -> SVG viewBox coordinates
  const toSvgCoords = ([nx, ny]: [number, number]) => ({
    cx: (nx / 100) * width,
    cy: (ny / 100) * height,
  });

  // Visited path polyline points
  const trailPoints = useMemo(() => {
    return session.visitedLocationIds
      .map((id) => locations[id])
      .filter((loc): loc is CaseLocation => Boolean(loc))
      .map((loc) => {
        const { cx, cy } = toSvgCoords(loc.coordinates);
        return `${cx},${cy}`;
      })
      .join(' ');
  }, [session.visitedLocationIds, locations, width, height]);

  // Subtle decorative river path scaled to width x height
  const riverPath = `M 0 ${height * 0.74} C ${width * 0.24} ${height * 0.78}, ${
    width * 0.38
  } ${height * 0.56}, ${width * 0.56} ${height * 0.62} S ${width * 0.84} ${
    height * 0.69
  }, ${width} ${height * 0.54}`;

  const gridTicks = [10, 20, 30, 40, 50, 60, 70, 80, 90];

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brass-400">
            Cartografia • {meta.city}
          </p>
          <h2 className="font-editorial text-2xl font-bold text-parchment-50 sm:text-3xl">
            Mapa da Investigação
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDirectoryPins((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
              showDirectoryPins
                ? 'border-brass-500/45 bg-brass-500/15 text-brass-300'
                : 'border-parchment-200/15 bg-noir-900 text-parchment-300 hover:bg-noir-850'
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
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                showTrail
                  ? 'border-brass-500/45 bg-brass-500/15 text-brass-300'
                  : 'border-parchment-200/15 bg-noir-900 text-parchment-300 hover:bg-noir-850'
              }`}
            >
              <Route className="h-3.5 w-3.5" />
              Trajeto
            </button>
          )}
        </div>
      </div>

      {/* Stylized SVG Map Canvas */}
      <div className="dossier-card overflow-hidden rounded-2xl p-2.5 sm:p-4">
        <div
          className="relative w-full overflow-hidden rounded-xl border border-parchment-200/12 bg-[#0c0e14]"
          style={{ aspectRatio: `${width} / ${height}` }}
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-full w-full select-none"
            role="img"
            aria-label={`Mapa tático de ${meta.city}`}
          >
            <defs>
              <radialGradient id="noirMapVignette" cx="50%" cy="50%" r="65%">
                <stop offset="0%" stopColor="#171b26" />
                <stop offset="100%" stopColor="#090b10" />
              </radialGradient>
              <filter id="pinGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Background */}
            <rect width={width} height={height} fill="url(#noirMapVignette)" />

            {/* Stylized coordinate grid (normalized-100) */}
            <g stroke="#d8d0bf" strokeOpacity="0.06" strokeWidth="1">
              {gridTicks.map((t) => (
                <React.Fragment key={t}>
                  <line
                    x1={(t / 100) * width}
                    y1={0}
                    x2={(t / 100) * width}
                    y2={height}
                  />
                  <line
                    x1={0}
                    y1={(t / 100) * height}
                    x2={width}
                    y2={(t / 100) * height}
                  />
                </React.Fragment>
              ))}
            </g>

            {/* Subtle Victorian district arterial roads */}
            <g stroke="#d8d0bf" strokeOpacity="0.08" strokeWidth="1.2" fill="none">
              <path
                d={`M ${width * 0.08} ${height * 0.25} Q ${width * 0.45} ${height * 0.35}, ${
                  width * 0.92
                } ${height * 0.2}`}
              />
              <path
                d={`M ${width * 0.15} ${height * 0.48} Q ${width * 0.5} ${height * 0.44}, ${
                  width * 0.88
                } ${height * 0.42}`}
              />
              <path
                d={`M ${width * 0.34} ${height * 0.06} L ${width * 0.42} ${height * 0.92}`}
              />
              <path
                d={`M ${width * 0.64} ${height * 0.08} L ${width * 0.58} ${height * 0.9}`}
              />
            </g>

            {/* Stylized River Silhouette */}
            <path
              d={riverPath}
              fill="none"
              stroke="#1b2638"
              strokeWidth={height * 0.075}
              strokeLinecap="round"
            />
            <path
              d={riverPath}
              fill="none"
              stroke="#3b5375"
              strokeOpacity="0.28"
              strokeWidth={height * 0.045}
              strokeLinecap="round"
            />

            {/* Cartographic Frame & Coordinate Labels */}
            <rect
              x="14"
              y="14"
              width={width - 28}
              height={height - 28}
              fill="none"
              stroke="#cc9d4c"
              strokeOpacity="0.22"
              strokeWidth="1.2"
            />
            <g
              fill="#8a8275"
              fontSize="11"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              opacity="0.6"
            >
              {[20, 40, 60, 80].map((tick) => (
                <React.Fragment key={`lbl-${tick}`}>
                  <text x={(tick / 100) * width} y="30" textAnchor="middle">
                    {tick}
                  </text>
                  <text x="24" y={(tick / 100) * height + 4}>
                    {tick}
                  </text>
                </React.Fragment>
              ))}
            </g>

            {/* Compass Rose */}
            <g transform={`translate(${width - 62}, 62)`} opacity="0.55">
              <circle r="24" fill="none" stroke="#cc9d4c" strokeOpacity="0.4" strokeWidth="1" />
              <path d="M 0 -20 L 4 -4 L 0 -8 L -4 -4 Z" fill="#dfb76d" />
              <path d="M 0 20 L 3 5 L 0 8 L -3 5 Z" fill="#8a8275" />
              <line x1="-16" y1="0" x2="16" y2="0" stroke="#cc9d4c" strokeOpacity="0.35" />
              <text
                x="0"
                y="-28"
                textAnchor="middle"
                fill="#dfb76d"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
                fontWeight="bold"
              >
                N
              </text>
            </g>

            {/* City Watermark */}
            <text
              x="32"
              y={height - 28}
              fill="#b2a896"
              opacity="0.45"
              fontSize="12"
              fontFamily="ui-monospace, monospace"
              letterSpacing="3"
            >
              {meta.city.toUpperCase()} • {width}×{height} (NORMALIZED-100)
            </text>

            {/* Visited Trail */}
            {showTrail && session.visitedLocationIds.length >= 2 && (
              <polyline
                points={trailPoints}
                fill="none"
                stroke="#dfb76d"
                strokeOpacity="0.55"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Location Pins */}
            {visibleLocations.map((loc) => {
              const { cx, cy } = toSvgCoords(loc.coordinates);
              const visitIdx = session.visitedLocationIds.indexOf(loc.id);
              const isVisited = visitIdx !== -1;
              const isSelected = selectedId === loc.id;
              const isStarting = meta.startingLocationId === loc.id;
              const isCrimeScene = loc.type === 'crime_scene';
              const isStarred = session.starredLocationIds.includes(loc.id);

              const fillColor = isCrimeScene
                ? isVisited
                  ? '#c44949'
                  : '#7a2c2c'
                : isVisited
                ? '#cc9d4c'
                : '#1b1f2b';
              const strokeColor = isSelected
                ? '#f9f6ef'
                : isCrimeScene
                ? '#e06c6c'
                : isVisited || isStarting
                ? '#ebd09b'
                : '#8a8275';

              return (
                <g
                  key={loc.id}
                  transform={`translate(${cx}, ${cy})`}
                  onClick={() => setSelectedId(loc.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${loc.addressCode} — ${loc.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(loc.id);
                    }
                  }}
                >
                  {/* Selection / Starting pulse halo */}
                  {(isSelected || (isStarting && !isVisited)) && (
                    <circle
                      r={isSelected ? 24 : 20}
                      fill={isCrimeScene ? '#c44949' : '#cc9d4c'}
                      fillOpacity={isSelected ? 0.22 : 0.14}
                      stroke={strokeColor}
                      strokeOpacity="0.5"
                      strokeWidth="1.2"
                      strokeDasharray={isVisited ? undefined : '4 3'}
                    />
                  )}

                  {/* Main pin circle */}
                  <circle
                    r={isSelected ? 15 : 13}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 2.5 : 2}
                    filter={isSelected ? 'url(#pinGlow)' : undefined}
                  />

                  {/* Pin inner symbol/number */}
                  <text
                    y="4"
                    textAnchor="middle"
                    fill={isVisited ? '#090a0e' : '#ede8dc'}
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {isVisited ? visitIdx + 1 : isStarting ? '★' : '?'}
                  </text>

                  {/* Star dot for starred visited clues */}
                  {isStarred && (
                    <circle
                      cx="11"
                      cy="-11"
                      r="4.5"
                      fill="#ebd09b"
                      stroke="#090a0e"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Address Code Pill below pin */}
                  <g transform="translate(0, 27)">
                    <rect
                      x="-32"
                      y="-10"
                      width="64"
                      height="18"
                      rx="4"
                      fill="#090a0e"
                      fillOpacity="0.9"
                      stroke={isSelected ? '#dfb76d' : '#d8d0bf'}
                      strokeOpacity={isSelected ? 0.8 : 0.25}
                      strokeWidth="1"
                    />
                    <text
                      y="3"
                      textAnchor="middle"
                      fill={isSelected ? '#ebd09b' : '#ede8dc'}
                      fontSize="10.5"
                      fontWeight="600"
                      fontFamily="ui-monospace, SFMono-Regular, monospace"
                    >
                      {loc.addressCode}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-parchment-400">
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-crimson-500 ring-1 ring-crimson-400" />
              Cena do Crime
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-brass-500 ring-1 ring-brass-300" />
              Visitado (nº da ordem)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-parchment-300/70 bg-noir-800" />
              Não visitado
            </span>
          </div>
          <span className="font-mono text-[10px] text-parchment-400/80">
            Zoom avançado e mapa ilustrado na Fase 3
          </span>
        </div>
      </div>

      {/* Selected Pin Action Card */}
      {selectedLocation ? (
        <section className="dossier-card rounded-2xl p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded border border-brass-500/40 bg-brass-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-brass-300">
                  {selectedLocation.addressCode}
                </span>
                <span className="rounded border border-parchment-200/12 bg-noir-850 px-2 py-0.5 text-xs text-parchment-300">
                  Distrito {selectedLocation.district}
                </span>
                <span className="rounded border border-parchment-200/12 bg-noir-850 px-2 py-0.5 text-xs text-parchment-300">
                  {LOCATION_TYPE_LABELS[selectedLocation.type]}
                </span>
                {selectedIsVisited ? (
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                    Visitado (#{selectedVisitIndex + 1})
                  </span>
                ) : (
                  <span className="rounded bg-noir-800 px-2 py-0.5 font-mono text-[11px] text-parchment-400">
                    Ainda não visitado
                  </span>
                )}
                {session.starredLocationIds.includes(selectedLocation.id) && (
                  <Star className="h-3.5 w-3.5 fill-brass-400 text-brass-400" />
                )}
              </div>

              <h3 className="font-editorial text-xl font-semibold text-parchment-50">
                {selectedLocation.name}
              </h3>
              <p className="font-mono text-[11px] text-parchment-400">
                Coordenadas: [{selectedLocation.coordinates[0]}, {selectedLocation.coordinates[1]}]
                {!selectedIsVisited &&
                  (selectedLocation.countsAsLead
                    ? ' • Visitar conta como +1 pista'
                    : ' • Visita sem custo de pista')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRequestVisitLocation(selectedLocation.id)}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                selectedIsVisited
                  ? 'border border-brass-500/40 bg-brass-500/15 text-brass-300 hover:bg-brass-500/25'
                  : 'bg-brass-500 text-noir-950 hover:bg-brass-400'
              }`}
            >
              {selectedIsVisited ? (
                <>
                  <MapPin className="h-4 w-4" />
                  Ler Pista Novamente
                </>
              ) : (
                <>
                  <Compass className="h-4 w-4" />
                  Visitar Local
                </>
              )}
            </button>
          </div>
        </section>
      ) : (
        <div className="dossier-card rounded-2xl p-6 text-center text-sm text-parchment-400">
          Clique em um pino no mapa para inspecionar o endereço ou visitar o local.
        </div>
      )}
    </div>
  );
};
