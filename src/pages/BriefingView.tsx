import React from 'react';
import {
  ArrowRight,
  MapPin,
  NotebookPen,
  Play,
  RotateCcw,
  Star,
} from 'lucide-react';
import type { CasePackage } from '../types/case';
import type { CaseSession } from '../types/session';
import { DIFFICULTY_LABELS, LOCATION_TYPE_LABELS } from '../utils/text';
import { FormField, Paper, Stamp } from '../components/paper';
import { GlossaryText } from '../components/GlossaryText';

interface BriefingViewProps {
  caseData: CasePackage;
  session: CaseSession;
  leadsUsed: number;
  onStartOrContinue: () => void;
  onRequestVisitLocation: (locationId: string) => void;
  onUpdateGeneralNotes: (notes: string) => void;
  onOpenReset: () => void;
}

export const BriefingView: React.FC<BriefingViewProps> = ({
  caseData,
  session,
  leadsUsed,
  onStartOrContinue,
  onRequestVisitLocation,
  onUpdateGeneralNotes,
  onOpenReset,
}) => {
  const { meta, locations } = caseData;
  const startingLoc =
    meta.startingLocationId && locations[meta.startingLocationId]
      ? locations[meta.startingLocationId]
      : null;
  const startingVisited = startingLoc
    ? session.visitedLocationIds.includes(startingLoc.id)
    : false;
  const isCompleted = session.reportStage === 'completed';

  return (
    <div className="space-y-7">
      {/* ============ Capa da Pasta de Inquérito (Kraft) + Folha de Abertura (Sulfite) ============ */}
      <section aria-label="Pasta do inquérito">
        {/* Aba da pasta kraft */}
        <div className="inline-flex items-center gap-2 border border-b-0 border-paper-kraft-dark bg-paper-kraft px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink">
          <span>Inquérito nº {meta.caseNumber}</span>
          <span className="text-ink-soft">·</span>
          <span className="text-ink-soft">{meta.city}</span>
        </div>

        {/* Capa da Pasta Kraft */}
        <Paper variant="kraft" className="px-5 pb-6 pt-6 sm:px-8 sm:pt-7">
          {/* Furo físico de pasta */}
          <span className="absolute right-4 top-4 h-3.5 w-3.5 rounded-full bg-asphalt-950 ring-2 ring-paper-kraft-dark" />

          <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-4 pr-8">
            <div>
              <p className="form-label">
                {meta.author} · {meta.city}
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold uppercase leading-tight tracking-[0.04em] text-ink sm:text-4xl">
                {meta.title}
              </h2>
              {meta.subtitle && (
                <p className="mt-1.5 font-serif text-base italic text-ink-soft sm:text-lg">
                  {meta.subtitle}
                </p>
              )}
            </div>

            <div className="pt-1">
              {isCompleted ? (
                <Stamp tone="steel" rotate={-5}>
                  Encerrado
                </Stamp>
              ) : (
                <Stamp tone="red" rotate={-4}>
                  Em aberto
                </Stamp>
              )}
            </div>
          </header>

          {/* Quadro técnico da pasta */}
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <FormField label="Protocolo" value={meta.caseNumber} mono />
            <FormField label="Data dos autos" value={meta.displayDate} />
            <FormField
              label="Dificuldade / Tempo"
              value={`${DIFFICULTY_LABELS[meta.difficulty]} · ~${meta.estimatedMinutes} min`}
            />
            <FormField
              label="Referência"
              value={`${meta.masterDetective.name} (${meta.masterDetective.parLeads} dilig.)`}
            />
          </div>

          {/* Folha de Abertura em Sulfite grampeada/clipada dentro da pasta */}
          <div className="mt-6">
            <Paper variant="sulfite" clip className="px-5 pb-7 pt-9 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink pb-2.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink">
                  Folha de Abertura · Relato Inicial
                </p>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
                  PROT. {meta.caseNumber}/00 · FL. 01
                </span>
              </div>

              <div className="mt-5">
                <GlossaryText text={meta.briefing} tone="ink" className="text-[1.04rem] leading-[1.82] text-ink" />
              </div>

              {/* Ações principais sobre a folha */}
              <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-paper-rule pt-5">
                <button
                  type="button"
                  onClick={onStartOrContinue}
                  className="inline-flex cursor-pointer items-center gap-2 bg-ink px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-paper-sulfite transition hover:bg-asphalt-800"
                >
                  {session.started ? (
                    <>
                      Continuar Investigação
                      <ArrowRight className="h-4 w-4 text-brass-400" />
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-brass-400 text-brass-400" />
                      Iniciar Investigação
                    </>
                  )}
                </button>

                {startingLoc && (
                  <button
                    type="button"
                    onClick={() => onRequestVisitLocation(startingLoc.id)}
                    className="inline-flex cursor-pointer items-center gap-2 border-2 border-ink bg-paper-kraft/50 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-ink transition hover:bg-paper-kraft"
                  >
                    <MapPin className="h-4 w-4 text-stamp" />
                    {startingVisited ? 'Rever Local Inicial' : 'Abrir Local Inicial'} (
                    {startingLoc.addressCode})
                  </button>
                )}
              </div>
            </Paper>
          </div>
        </Paper>
      </section>

      {/* ============ Área Inferior: Registro de Diligências + Bloco Pautado ============ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Linha do Tempo de Visitas (folha de controle de diligências) */}
        <Paper variant="sulfite" className="flex min-w-0 flex-col px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b-2 border-ink pb-3">
            <div className="min-w-0">
              <p className="form-label">Registro de Campo</p>
              <h3 className="mt-0.5 font-display text-xl font-bold uppercase tracking-wide text-ink">
                Linha do Tempo de Visitas
              </h3>
            </div>
            <span className="shrink-0 border border-ink bg-paper-kraft px-2 py-1 font-mono text-[11px] font-semibold uppercase text-ink">
              {leadsUsed} {leadsUsed === 1 ? 'diligência' : 'diligências'}
            </span>
          </div>

          {session.visitedLocationIds.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <p className="font-display text-base uppercase tracking-wide text-ink">
                Nenhuma diligência registrada
              </p>
              <p className="mt-1 max-w-xs font-mono text-xs leading-relaxed text-ink-soft">
                Abra o local inicial acima, consulte o Jornal do Dia ou pesquise registros no
                Diretório.
              </p>
            </div>
          ) : (
            <ol className="mt-3 divide-y divide-paper-rule">
              {session.visitedLocationIds.map((locId, index) => {
                const loc = locations[locId];
                if (!loc) return null;
                const isStarred = session.starredLocationIds.includes(locId);
                const hasNote = Boolean(session.notesByLocation[locId]?.trim());

                return (
                  <li key={locId} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onRequestVisitLocation(locId)}
                      className="group flex w-full min-w-0 cursor-pointer items-start gap-3 py-3 text-left transition hover:bg-paper-kraft/40"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border border-ink bg-paper-kraft font-mono text-[11px] font-bold text-ink">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                          <span className="shrink-0 bg-ink px-1.5 py-0.5 font-semibold text-paper-sulfite">
                            {loc.addressCode}
                          </span>
                          <span className="break-words text-ink-soft">
                            {LOCATION_TYPE_LABELS[loc.type]}
                          </span>
                          {!loc.countsAsLead && (
                            <span className="shrink-0 border border-steel px-1.5 py-0.2 text-[10px] font-semibold uppercase text-steel">
                              Inicial
                            </span>
                          )}
                        </div>

                        <p className="mt-1 break-words text-sm font-semibold text-ink group-hover:underline">
                          {loc.name}
                        </p>

                        {hasNote && (
                          <p className="mt-1 line-clamp-1 break-words font-mono text-[11px] italic text-ink-soft">
                            Nota: {session.notesByLocation[locId]}
                          </p>
                        )}
                      </div>

                      {isStarred && (
                        <Star className="mt-1 h-4 w-4 shrink-0 fill-stamp text-stamp" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </Paper>

        {/* Caderno do Investigador (bloco pautado de anotações de campo) */}
        <Paper variant="sulfite" className="flex min-w-0 flex-col overflow-hidden">
          {/* Lombada / cabeçalho kraft do bloco */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-paper-kraft px-5 py-3.5 sm:px-6">
            <div className="min-w-0">
              <p className="form-label">Anotações de Campo</p>
              <h3 className="mt-0.5 flex items-center gap-2 font-display text-xl font-bold uppercase tracking-wide text-ink">
                <NotebookPen className="h-4.5 w-4.5 shrink-0 text-ink" />
                <span className="break-words">Caderno do Investigador</span>
              </h3>
            </div>
            <span className="shrink-0 border border-steel/60 bg-paper-sulfite/70 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-steel">
              Salvo auto
            </span>
          </div>

          <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
            <textarea
              value={session.generalNotes}
              onChange={(e) => onUpdateGeneralNotes(e.target.value)}
              rows={9}
              aria-label="Caderno do Investigador"
              placeholder="Anote suspeitos, álibis, contradições entre depoimentos, horários e vínculos forenses..."
              className="paper-ruled w-full flex-1 resize-y border border-paper-rule bg-transparent px-3.5 py-1.5 font-mono text-[0.9rem] leading-[1.85rem] text-ink placeholder:text-ink-soft/75 focus:border-ink focus:outline-none"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-paper-rule pt-3 font-mono text-[11px] text-ink-soft">
              <span className="break-words">Armazenado localmente neste dispositivo.</span>
              <button
                type="button"
                onClick={onOpenReset}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-semibold uppercase tracking-wider text-stamp transition hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar caso
              </button>
            </div>
          </div>
        </Paper>
      </div>
    </div>
  );
};
