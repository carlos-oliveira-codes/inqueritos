import React, { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { US_MAP_HEIGHT, US_MAP_WIDTH, US_STATES } from '../../data/usStates';
import type { FieldOffice } from '../../types/catalog';
import { DIFFICULTY_STYLE, DifficultySeal } from './difficulty';

export type OfficeMarkerState = 'new' | 'in_progress' | 'done' | 'sealed';

interface UsMapBoardProps {
  offices: FieldOffice[];
  selectedId: string | null;
  markerStates: Record<string, OfficeMarkerState>;
  onSelect: (officeId: string) => void;
}

const GRID = [10, 20, 30, 40, 50, 60, 70, 80, 90];

function getLabelPositionClass([x, y]: [number, number]): string {
  // Costa Leste norte (ex.: Boston): acima e alinhado à direita para não colidir com Nova York
  if (x > 80 && y < 31) {
    return 'bottom-full right-0 mb-0.5';
  }
  // Costa Leste centro (ex.: Nova York): abaixo e alinhado à direita
  if (x > 80) {
    return 'top-full right-0 mt-0.5';
  }
  // Costa Oeste extrema (ex.: Los Angeles): abaixo e alinhado à esquerda para não cortar na borda
  if (x < 16) {
    return 'top-full left-0 mt-0.5';
  }
  // Interior (ex.: Albuquerque, Chicago): centralizado abaixo
  return 'left-1/2 top-full mt-0.5 -translate-x-1/2';
}

export const UsMapBoard: React.FC<UsMapBoardProps> = ({
  offices,
  selectedId,
  markerStates,
  onSelect,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const officeByState = useMemo(() => {
    const map = new Map<string, FieldOffice>();
    for (const office of offices) {
      if (!map.has(office.state)) {
        map.set(office.state, office);
      }
    }
    return map;
  }, [offices]);

  const selected = offices.find((o) => o.id === selectedId) ?? null;
  const selectedState = selected ? US_STATES.find((s) => s.code === selected.state) : null;

  return (
    <div className="border border-asphalt-600 bg-asphalt-900 p-1.5 sm:p-3">
      {/* Container 100% fluido (sem min-w fixo nem rolagem horizontal) preservando 975x610 */}
      <div
        className="relative w-full overflow-hidden border border-asphalt-700 bg-[#0e1013]"
        style={{ aspectRatio: `${US_MAP_WIDTH} / ${US_MAP_HEIGHT}` }}
      >
        <svg
          viewBox={`0 0 ${US_MAP_WIDTH} ${US_MAP_HEIGHT}`}
          className="absolute inset-0 z-0 h-full w-full select-none"
          role="img"
          aria-label="Mapa tático dos Estados Unidos com os escritórios de campo"
        >
          <defs>
            <filter id="outline-glow" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
          </defs>

          {/* Grade tática (normalized-100) — nunca bloqueia cliques */}
          <g className="pointer-events-none" stroke="#CFC9BA" strokeOpacity="0.07" strokeWidth="1">
            {GRID.map((t) => (
              <React.Fragment key={t}>
                <line
                  x1={(t / 100) * US_MAP_WIDTH}
                  y1="0"
                  x2={(t / 100) * US_MAP_WIDTH}
                  y2={US_MAP_HEIGHT}
                />
                <line
                  x1="0"
                  y1={(t / 100) * US_MAP_HEIGHT}
                  x2={US_MAP_WIDTH}
                  y2={(t / 100) * US_MAP_HEIGHT}
                />
              </React.Fragment>
            ))}
          </g>

          {/* Estados — polígonos com escritório vinculado são clicáveis e focáveis */}
          <g strokeLinejoin="round">
            {US_STATES.map((st) => {
              const office = officeByState.get(st.code);
              if (!office) {
                return (
                  <path
                    key={st.code}
                    d={st.d}
                    fill="#1B1D22"
                    stroke="#7C9BB8"
                    strokeOpacity="0.32"
                    strokeWidth="0.8"
                    className="pointer-events-none"
                  />
                );
              }

              const style = DIFFICULTY_STYLE[office.difficulty];
              const isSelected = office.id === selectedId;
              const isHovered = office.id === hoveredId;

              return (
                <path
                  key={st.code}
                  d={st.d}
                  fill={isSelected ? '#B3261E' : style.hex}
                  fillOpacity={isSelected ? 0.34 : isHovered ? 0.36 : 0.18}
                  stroke={isSelected ? '#F3EFE4' : isHovered ? '#F0CC5E' : style.hex}
                  strokeOpacity={isSelected ? 0.9 : isHovered ? 0.95 : 0.72}
                  strokeWidth={isSelected || isHovered ? 1.6 : 1.2}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`Selecionar região ${office.city}, ${st.name} (${style.label})`}
                  className="cursor-pointer transition-[fill-opacity,stroke,stroke-opacity] duration-150 focus:outline-none"
                  onClick={() => onSelect(office.id)}
                  onMouseEnter={() => setHoveredId(office.id)}
                  onMouseLeave={() =>
                    setHoveredId((prev) => (prev === office.id ? null : prev))
                  }
                  onFocus={() => setHoveredId(office.id)}
                  onBlur={() =>
                    setHoveredId((prev) => (prev === office.id ? null : prev))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(office.id);
                    }
                  }}
                />
              );
            })}
          </g>

          {/* Contorno luminoso do estado selecionado (apenas decorativo) */}
          {selectedState && (
            <g className="pointer-events-none" strokeLinejoin="round">
              <path
                d={selectedState.d}
                fill="none"
                stroke="#E5645B"
                strokeWidth="4"
                strokeOpacity="0.75"
                filter="url(#outline-glow)"
              />
              <path
                d={selectedState.d}
                fill="none"
                stroke="#F3EFE4"
                strokeOpacity="0.9"
                strokeWidth="1.4"
              />
            </g>
          )}

          {/* Moldura e escala (apenas decorativo) */}
          <g className="pointer-events-none">
            <rect
              x="6"
              y="6"
              width={US_MAP_WIDTH - 12}
              height={US_MAP_HEIGHT - 12}
              fill="none"
              stroke="#D9A404"
              strokeOpacity="0.25"
            />
            <g
              fill="#8B877B"
              fontSize="10"
              fontFamily="'IBM Plex Mono', ui-monospace, monospace"
              opacity="0.75"
            >
              {[20, 40, 60, 80].map((t) => (
                <React.Fragment key={t}>
                  <text x={(t / 100) * US_MAP_WIDTH} y="20" textAnchor="middle">
                    {t}
                  </text>
                  <text x="14" y={(t / 100) * US_MAP_HEIGHT + 3}>
                    {t}
                  </text>
                </React.Fragment>
              ))}
              <text
                x={US_MAP_WIDTH - 14}
                y={US_MAP_HEIGHT - 14}
                textAnchor="end"
                letterSpacing="2"
              >
                ALBERS USA · NORMALIZED-100
              </text>
            </g>
          </g>
        </svg>

        {/* Marcadores responsivos (alvo de toque confortável no mobile, visual proporcional sem sobreposição) */}
        {offices.map((office) => {
          const [x, y] = office.coordinates;
          const state = markerStates[office.id] ?? 'new';
          const sealed = state === 'sealed';
          const isSelected = office.id === selectedId;
          const isHovered = office.id === hoveredId;
          const style = DIFFICULTY_STYLE[office.difficulty];
          const labelPos = getLabelPositionClass(office.coordinates);

          return (
            <button
              key={office.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(office.id);
              }}
              onMouseEnter={() => setHoveredId(office.id)}
              onMouseLeave={() =>
                setHoveredId((prev) => (prev === office.id ? null : prev))
              }
              onFocus={() => setHoveredId(office.id)}
              onBlur={() =>
                setHoveredId((prev) => (prev === office.id ? null : prev))
              }
              aria-pressed={isSelected}
              aria-label={`${office.city}, ${office.state} — dificuldade ${style.label}${
                sealed ? ' — arquivos em preparação' : ''
              }`}
              className={`group absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center focus:outline-none sm:h-9 sm:w-9 ${
                isSelected || isHovered ? 'z-30' : 'z-20'
              }`}
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              {isSelected && (
                <span
                  className="pointer-events-none absolute inset-1 border-2 border-brass-400 sm:inset-0"
                  style={{ transform: 'rotate(45deg) scale(0.84)' }}
                />
              )}
              {state === 'new' && !isSelected && (
                <span
                  className="pointer-events-none absolute inset-1.5 border border-current opacity-60 motion-safe:animate-ping sm:inset-1"
                  style={{ color: style.hex, transform: 'rotate(45deg) scale(0.7)' }}
                />
              )}
              <DifficultySeal
                difficulty={office.difficulty}
                muted={sealed && !isHovered && !isSelected}
                className={`relative transition-transform ${
                  isSelected
                    ? 'h-[20px] w-[20px] sm:h-[30px] sm:w-[30px]'
                    : 'h-[17px] w-[17px] sm:h-[26px] sm:w-[26px]'
                } ${isHovered ? 'scale-115' : 'group-hover:scale-110'}`}
              />
              {sealed && (
                <Lock className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 bg-asphalt-950 p-px text-parchment-300 sm:-bottom-0.5 sm:-right-0.5 sm:h-3.5 sm:w-3.5" />
              )}
              {state === 'done' && (
                <span className="pointer-events-none absolute -right-0.5 -top-0.5 bg-steel-400 px-0.5 font-mono text-[7px] font-bold text-ink sm:-right-1 sm:-top-1 sm:px-1 sm:text-[9px]">
                  OK
                </span>
              )}
              {state === 'in_progress' && (
                <span className="pointer-events-none absolute -right-0.5 -top-0.5 bg-brass-500 px-0.5 font-mono text-[7px] font-bold text-ink sm:-right-1 sm:-top-1 sm:px-1 sm:text-[9px]">
                  ···
                </span>
              )}

              {/* Rótulo clicável da cidade — compacto no mobile para não sobrepor */}
              <span
                className={`absolute whitespace-nowrap border px-1 py-px font-mono text-[8px] font-medium uppercase leading-tight tracking-[0.06em] transition-colors sm:px-1.5 sm:py-0.5 sm:text-[10px] sm:tracking-[0.12em] ${
                  isSelected
                    ? 'border-brass-400/80 bg-asphalt-950 text-brass-300'
                    : isHovered
                    ? 'border-parchment-200/70 bg-asphalt-950 text-parchment-50'
                    : 'border-asphalt-700 bg-asphalt-950/90 text-parchment-200'
                } ${labelPos}`}
              >
                {office.city}
              </span>
            </button>
          );
        })}
      </div>

      {/* Legenda */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 font-mono text-[10px] uppercase tracking-[0.1em] text-parchment-300 sm:mt-3 sm:gap-x-5 sm:text-[11px]">
        <span className="text-parchment-400">Dificuldade:</span>
        {(Object.keys(DIFFICULTY_STYLE) as Array<keyof typeof DIFFICULTY_STYLE>).map((d) => (
          <span key={d} className="inline-flex items-center gap-1.5">
            <DifficultySeal difficulty={d} size={16} />
            <span className={DIFFICULTY_STYLE[d].textClass}>{DIFFICULTY_STYLE[d].label}</span>
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <Lock className="h-3 w-3 text-parchment-400 sm:h-3.5 sm:w-3.5" />
          Arquivo em preparação / selado
        </span>
      </div>
    </div>
  );
};
