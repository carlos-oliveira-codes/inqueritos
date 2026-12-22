import React from 'react';
import {
  AlertCircle,
  Award,
  FolderOpen,
  Loader2,
  Lock,
  MapPin,
  X,
} from 'lucide-react';
import type { CaseProgress, CatalogCase, FieldOffice } from '../../types/catalog';
import { Paper, Stamp } from '../paper';
import { DIFFICULTY_STYLE, DifficultySeal } from './difficulty';

interface OfficeDossierDrawerProps {
  office: FieldOffice | null;
  progressByCaseId: Record<string, CaseProgress>;
  loadingCaseId: string | null;
  caseLoadError: { caseId: string; message: string; details: string[] } | null;
  onOpenCase: (entry: CatalogCase) => void;
  onCloseMobile?: () => void;
}

export const OfficeDossierDrawer: React.FC<OfficeDossierDrawerProps> = ({
  office,
  progressByCaseId,
  loadingCaseId,
  caseLoadError,
  onOpenCase,
  onCloseMobile,
}) => {
  if (!office) {
    return (
      <aside className="flex h-full flex-col justify-center border border-asphalt-700 bg-asphalt-900 p-6 text-center">
        <MapPin className="mx-auto h-6 w-6 text-parchment-400" />
        <p className="mt-3 font-display text-lg uppercase tracking-wide text-parchment-200">
          Selecione um Escritório
        </p>
        <p className="mt-1 font-mono text-xs leading-relaxed text-parchment-400">
          Clique em uma cidade no mapa dos EUA ou na tabela abaixo para inspecionar o dossiê regional.
        </p>
      </aside>
    );
  }

  const diff = DIFFICULTY_STYLE[office.difficulty];

  return (
    <aside
      className="flex flex-col border border-asphalt-600 bg-asphalt-900"
      aria-label={`Dossiê de ${office.city}, ${office.state}`}
    >
      {/* Top strip */}
      <div className="flex items-center justify-between border-b border-asphalt-700 bg-asphalt-850 px-4 py-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel-400">
          Gaveta de Dossiê · {office.state}
        </span>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="border border-asphalt-600 bg-asphalt-900 p-1 text-parchment-300 hover:text-parchment-50 lg:hidden"
            aria-label="Fechar gaveta"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        {/* Kraft Folder Header */}
        <div className="paper paper-kraft relative px-4 pb-4 pt-4">
          <span className="absolute right-3 top-3 h-3 w-3 rounded-full bg-asphalt-900 ring-2 ring-paper-kraft-dark" />

          <p className="form-label">{office.fieldOffice}</p>
          <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-wide text-ink">
            {office.city}, {office.state}
          </h2>

          <div className="mt-3 flex items-center gap-2.5 border-t border-paper-kraft-dark pt-2.5">
            <DifficultySeal difficulty={office.difficulty} size={24} />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft">
                Nível da Região
              </p>
              <p className="font-display text-sm font-semibold uppercase tracking-wider text-ink">
                {diff.label}
              </p>
            </div>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-ink-soft">{diff.blurb}</p>
        </div>

        {/* Cases List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-asphalt-700 pb-2">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-parchment-300">
              Inquéritos da Região ({office.cases.length})
            </h3>
            <span className="font-mono text-[10px] text-parchment-400">
              [{office.coordinates[0]}, {office.coordinates[1]}]
            </span>
          </div>

          {office.cases.length === 0 ? (
            <div className="border border-dashed border-asphalt-700 p-5 text-center font-mono text-xs text-parchment-400">
              Nenhum inquérito registrado neste escritório.
            </div>
          ) : (
            <div className="space-y-3.5">
              {office.cases.map((entry) => {
                const progress = progressByCaseId[entry.id];
                const isAvailable = entry.status === 'available';
                const isLoading = loadingCaseId === entry.id;
                const entryError =
                  caseLoadError && caseLoadError.caseId === entry.id ? caseLoadError : null;

                if (!isAvailable) {
                  const stampLabel =
                    entry.status === 'locked' ? 'Arquivo Selado' : 'Arquivo em Preparação';
                  return (
                    <Paper
                      key={entry.id}
                      variant="sulfite"
                      className="overflow-hidden px-4 py-4 opacity-90"
                    >
                      {/* Subtle caution stripe top */}
                      <div
                        className="mb-3 h-1.5 w-full opacity-75"
                        style={{
                          backgroundImage:
                            'repeating-linear-gradient(-45deg, #1A1B1E 0 6px, #D9A404 6px 12px)',
                        }}
                      />

                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                            {entry.caseNumber}
                          </p>
                          <h4 className="mt-0.5 font-display text-lg font-semibold uppercase tracking-wide text-ink/70">
                            {entry.title}
                          </h4>
                        </div>
                        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft" />
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-paper-rule pt-3">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                          Acesso indisponível
                        </span>
                        <Stamp rotate={-3} className="!px-2 !py-0.5 !text-[10px]">
                          {stampLabel}
                        </Stamp>
                      </div>
                    </Paper>
                  );
                }

                // Available case card
                const isCompleted = progress?.status === 'completed';
                const isInProgress = progress?.status === 'in_progress';

                return (
                  <Paper key={entry.id} clip className="px-4 pb-4 pt-6">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                          Inquérito {entry.caseNumber}
                        </p>
                        <h4 className="mt-0.5 font-display text-xl font-semibold uppercase leading-snug tracking-wide text-ink">
                          {entry.title}
                        </h4>
                      </div>
                      {isCompleted && (
                        <Stamp tone="steel" rotate={-5} className="shrink-0 !px-2 !py-0.5 !text-[10px]">
                          Encerrado
                        </Stamp>
                      )}
                    </div>

                    {/* Saved Progress Strip */}
                    <div className="mt-3 border-y border-paper-rule py-2 font-mono text-[11px]">
                      {isCompleted ? (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 font-semibold text-steel">
                            <Award className="h-3.5 w-3.5" />
                            Concluído
                          </span>
                          <span className="font-semibold text-ink">
                            Pontuação:{' '}
                            {progress.finalScore !== null ? `${progress.finalScore} pts` : '—'}
                          </span>
                        </div>
                      ) : isInProgress ? (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-stamp">Em andamento</span>
                          <span className="text-ink-soft">
                            {progress.visitedCount}{' '}
                            {progress.visitedCount === 1
                              ? 'local visitado'
                              : 'locais visitados'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-ink-soft">Status: Não iniciado</span>
                      )}
                    </div>

                    {entryError && (
                      <div className="mt-3 border border-stamp bg-stamp/10 p-2.5 text-xs text-ink">
                        <p className="flex items-center gap-1.5 font-semibold text-stamp">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          {entryError.message}
                        </p>
                        {entryError.details.length > 0 && (
                          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 font-mono text-[11px] text-ink">
                            {entryError.details.map((d, idx) => (
                              <li key={idx} className="break-words">
                                {d}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={Boolean(loadingCaseId)}
                      onClick={() => onOpenCase(entry)}
                      className="mt-3.5 flex w-full items-center justify-center gap-2 bg-ink px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-paper-sulfite transition hover:bg-asphalt-800 disabled:cursor-wait disabled:opacity-60"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Carregando autos…
                        </>
                      ) : (
                        <>
                          <FolderOpen className="h-4 w-4 text-brass-400" />
                          {isInProgress
                            ? 'Retomar Inquérito'
                            : isCompleted
                            ? 'Revisar Inquérito'
                            : 'Abrir Inquérito'}
                        </>
                      )}
                    </button>
                  </Paper>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
