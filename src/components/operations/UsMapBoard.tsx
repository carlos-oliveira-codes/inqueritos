import React from 'react';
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

export const UsMapBoard: React.FC<UsMapBoardProps> = ({
  offices,
  selectedId,
  markerStates,
  onSelect,
}) => {
  const officeByState = new Map(offices.map((o) => [o.state, o]));
  const selected = offices.find((o) => o.id === selectedId) ?? null;
  const selectedState = selected ? US_STATES.find((s) => s.code === selected.state) : null;

  return (
    <div className="border border-asphalt-600 bg-asphalt-900 p-2 sm:p-3">
      {/* Rolagem horizontal no celular: o mapa mantém tamanho mínimo para os alvos de toque */}
      <div className="overflow-x-auto">
        <div
          className="relative min-w-[560px] border border-asphalt-700 bg-[#0e1013]"
          style={{ aspectRatio: `${US_MAP_WIDTH} / ${US_MAP_HEIGHT}` }}
        >
          <svg
            viewBox={`0 0 ${US_MAP_WIDTH} ${US_MAP_HEIGHT}`}
            className="absolute inset-0 h-full w-full select-none"
            role="img"
            aria-label="Mapa tático dos Estados Unidos com os escritórios de campo"
          >
            <defs>
              <filter id="outline-glow" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="3.5" />
              </filter>
            </defs>

            {/* Grade tática (normalized-100) */}
            <g stroke="#CFC9BA" strokeOpacity="0.07" strokeWidth="1">
              {GRID.map((t) => (
                <React.Fragment key={t}>
                  <line x1={(t / 100) * US_MAP_WIDTH} y1="0" x2={(t / 100) * US_MAP_WIDTH} y2={US_MAP_HEIGHT} />
                  <line x1="0" y1={(t / 100) * US_MAP_HEIGHT} x2={US_MAP_WIDTH} y2={(t / 100) * US_MAP_HEIGHT} />
                </React.Fragment>
              ))}
            </g>

            {/* Estados */}
            <g strokeLinejoin="round">
              {US_STATES.map((st) => {
                const office = officeByState.get(st.code);
                const tint = office ? DIFFICULTY_STYLE[office.difficulty].hex : null;
                return (
                  <path
                    key={st.code}
                    d={st.d}
                    fill={tint ?? '#1B1D22'}
                    fillOpacity={tint ? 0.16 : 1}
                    stroke="#7C9BB8"
                    strokeOpacity={tint ? 0.7 : 0.32}
                    strokeWidth={tint ? 1.2 : 0.8}
                  />
                );
              })}
            </g>

            {/* Estado selecionado: zona vermelha + contorno luminoso */}
            {selectedState && (
              <g strokeLinejoin="round">
                <path d={selectedState.d} fill="none" stroke="#E5645B" strokeWidth="4" strokeOpacity="0.8" filter="url(#outline-glow)" />
                <path d={selectedState.d} fill="#B3261E" fillOpacity="0.34" stroke="#F3EFE4" strokeOpacity="0.85" strokeWidth="1.4" />
              </g>
            )}

            {/* Moldura e escala */}
            <rect x="6" y="6" width={US_MAP_WIDTH - 12} height={US_MAP_HEIGHT - 12} fill="none" stroke="#D9A404" strokeOpacity="0.25" />
            <g fill="#8B877B" fontSize="10" fontFamily="'IBM Plex Mono', ui-monospace, monospace" opacity="0.75">
              {[20, 40, 60, 80].map((t) => (
                <React.Fragment key={t}>
                  <text x={(t / 100) * US_MAP_WIDTH} y="20" textAnchor="middle">{t}</text>
                  <text x="14" y={(t / 100) * US_MAP_HEIGHT + 3}>{t}</text>
                </React.Fragment>
              ))}
              <text x={US_MAP_WIDTH - 14} y={US_MAP_HEIGHT - 14} textAnchor="end" letterSpacing="2">
                ALBERS USA · NORMALIZED-100
              </text>
            </g>
          </svg>

          {/* Marcadores (botões HTML, alvo de toque 36px) */}
          {offices.map((office) => {
            const [x, y] = office.coordinates;
            const state = markerStates[office.id] ?? 'new';
            const sealed = state === 'sealed';
            const isSelected = office.id === selectedId;
            const labelLeft = x > 80;
            const style = DIFFICULTY_STYLE[office.difficulty];

            return (
              <button
                key={office.id}
                type="button"
                onClick={() => onSelect(office.id)}
                aria-pressed={isSelected}
                aria-label={`${office.city}, ${office.state} — dificuldade ${style.label}${
                  sealed ? ' — arquivos em preparação' : ''
                }`}
                className="group absolute z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                {isSelected && (
                  <span className="absolute inset-0 border-2 border-brass-400" style={{ transform: 'rotate(45deg) scale(0.82)' }} />
                )}
                {state === 'new' && !isSelected && (
                  <span
                    className="absolute inset-1 border border-current opacity-60 motion-safe:animate-ping"
                    style={{ color: style.hex, transform: 'rotate(45deg) scale(0.7)' }}
                  />
                )}
                <DifficultySeal
                  difficulty={office.difficulty}
                  size={isSelected ? 30 : 26}
                  muted={sealed}
                  className="relative transition-transform group-hover:scale-110"
                />
                {sealed && (
                  <Lock className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 bg-asphalt-950 p-px text-parchment-300" />
                )}
                {state === 'done' && (
                  <span className="absolute -right-1 -top-1 bg-steel-400 px-1 font-mono text-[9px] font-bold text-ink">
                    OK
                  </span>
                )}
                {state === 'in_progress' && (
                  <span className="absolute -right-1 -top-1 bg-brass-500 px-1 font-mono text-[9px] font-bold text-ink">
                    ···
                  </span>
                )}

                <span
                  className={`pointer-events-none absolute whitespace-nowrap bg-asphalt-950/90 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
                    isSelected ? 'text-parchment-50' : 'text-parchment-200'
                  } ${
                    labelLeft
                      ? 'right-full top-1/2 mr-0.5 -translate-y-1/2'
                      : 'left-1/2 top-full -translate-x-1/2'
                  }`}
                >
                  {office.city}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legenda */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 px-1 font-mono text-[11px] uppercase tracking-[0.1em] text-parchment-300">
        <span className="text-parchment-400">Dificuldade:</span>
        {(Object.keys(DIFFICULTY_STYLE) as Array<keyof typeof DIFFICULTY_STYLE>).map((d) => (
          <span key={d} className="inline-flex items-center gap-1.5">
            <DifficultySeal difficulty={d} size={18} />
            <span className={DIFFICULTY_STYLE[d].textClass}>{DIFFICULTY_STYLE[d].label}</span>
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5 text-parchment-400" />
          Arquivo em preparação / selado
        </span>
      </div>
    </div>
  );
};
