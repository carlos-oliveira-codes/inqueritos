import React from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  FileJson,
  MapPin,
  NotebookPen,
  Play,
  RotateCcw,
  Star,
  User,
} from 'lucide-react';
import type { CasePackage } from '../types/case';
import type { CaseSession } from '../types/session';
import { DIFFICULTY_LABELS, LOCATION_TYPE_LABELS } from '../utils/text';
import { RichText } from '../components/RichText';

interface BriefingViewProps {
  caseData: CasePackage;
  caseSource: 'demo' | 'imported';
  session: CaseSession;
  leadsUsed: number;
  onStartOrContinue: () => void;
  onRequestVisitLocation: (locationId: string) => void;
  onUpdateGeneralNotes: (notes: string) => void;
  onOpenImport: () => void;
  onRestoreDemo: () => void;
  onOpenReset: () => void;
}

export const BriefingView: React.FC<BriefingViewProps> = ({
  caseData,
  caseSource,
  session,
  leadsUsed,
  onStartOrContinue,
  onRequestVisitLocation,
  onUpdateGeneralNotes,
  onOpenImport,
  onRestoreDemo,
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

  return (
    <div className="space-y-6">
      {/* Case Cover Dossier */}
      <section className="dossier-card relative overflow-hidden rounded-2xl p-5 sm:p-8">

        <div className="relative space-y-5">
          {/* Metadata strip */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded border border-brass-500/45 bg-brass-500/15 px-2.5 py-0.5 font-mono font-semibold tracking-wider text-brass-300">
              {meta.caseNumber}
            </span>
            <span className="rounded border border-parchment-200/15 bg-noir-850 px-2.5 py-0.5 font-medium text-parchment-200">
              {DIFFICULTY_LABELS[meta.difficulty]}
            </span>
            <span className="inline-flex items-center gap-1 rounded border border-parchment-200/10 bg-noir-950/60 px-2.5 py-0.5 text-parchment-300">
              <Clock className="h-3.5 w-3.5 text-brass-400" />
              ~{meta.estimatedMinutes} min
            </span>
            <span className="inline-flex items-center gap-1 rounded border border-parchment-200/10 bg-noir-950/60 px-2.5 py-0.5 text-parchment-300">
              <Calendar className="h-3.5 w-3.5 text-brass-400" />
              {meta.displayDate}
            </span>
            <span className="inline-flex items-center gap-1 rounded border border-parchment-200/10 bg-noir-950/60 px-2.5 py-0.5 text-parchment-300">
              <MapPin className="h-3.5 w-3.5 text-brass-400" />
              {meta.city}
            </span>
          </div>

          {/* Title & Subtitle */}
          <div className="space-y-2 border-b border-parchment-200/10 pb-5">
            <h2 className="font-editorial text-2xl font-bold leading-tight text-parchment-50 sm:text-4xl">
              {meta.title}
            </h2>
            {meta.subtitle && (
              <p className="font-editorial text-base italic text-parchment-300 sm:text-lg">
                {meta.subtitle}
              </p>
            )}
            <p className="flex items-center gap-1.5 pt-1 text-xs text-parchment-400">
              <User className="h-3.5 w-3.5" />
              <span>Autor: {meta.author}</span>
              <span>•</span>
              <span>
                Referência: {meta.masterDetective.name} ({meta.masterDetective.parLeads}{' '}
                {meta.masterDetective.parLeads === 1 ? 'pista' : 'pistas'})
              </span>
            </p>
          </div>

          {/* Briefing text */}
          <div>
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-brass-400">
              Relato Inicial do Caso
            </p>
            <RichText text={meta.briefing} />
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onStartOrContinue}
              className="inline-flex items-center gap-2 rounded-xl bg-brass-500 px-5 py-3 text-sm font-semibold text-noir-950 shadow-lg shadow-brass-500/15 transition hover:bg-brass-400"
            >
              {session.started ? (
                <>
                  Continuar Investigação
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Iniciar Investigação
                </>
              )}
            </button>

            {startingLoc && (
              <button
                type="button"
                onClick={() => onRequestVisitLocation(startingLoc.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-brass-500/35 bg-brass-500/10 px-4 py-3 text-sm font-medium text-brass-300 transition hover:bg-brass-500/20"
              >
                <MapPin className="h-4 w-4" />
                {startingVisited ? 'Rever Local Inicial' : 'Abrir Local Inicial'} (
                <span className="font-mono">{startingLoc.addressCode}</span>)
              </button>
            )}

            <button
              type="button"
              onClick={onOpenImport}
              className="inline-flex items-center gap-2 rounded-xl border border-parchment-200/15 bg-noir-850 px-4 py-3 text-sm font-medium text-parchment-200 transition hover:bg-noir-800"
            >
              <FileJson className="h-4 w-4 text-brass-400" />
              Importar Caso (.json)
            </button>

            {caseSource === 'imported' && (
              <button
                type="button"
                onClick={onRestoreDemo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-parchment-200/12 px-3.5 py-3 text-xs font-medium text-parchment-300 transition hover:bg-noir-850 hover:text-parchment-100"
              >
                Voltar ao Caso Demo
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Two-column section: Timeline + Detective Notes */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Timeline of visited locations */}
        <section className="dossier-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-parchment-200/10 pb-3.5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass-400">
                Registro de Campo
              </p>
              <h3 className="font-editorial text-lg font-semibold text-parchment-50">
                Linha do Tempo de Visitas
              </h3>
            </div>
            <span className="rounded-lg border border-parchment-200/10 bg-noir-950/70 px-2.5 py-1 font-mono text-xs text-parchment-300">
              {leadsUsed} {leadsUsed === 1 ? 'pista' : 'pistas'}
            </span>
          </div>

          {session.visitedLocationIds.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-parchment-300">
                Nenhum endereço visitado ainda.
              </p>
              <p className="mt-1 text-xs text-parchment-400">
                Comece pelo local inicial, consulte o Jornal ou pesquise pistas no Diretório.
              </p>
            </div>
          ) : (
            <ol className="mt-4 space-y-2.5">
              {session.visitedLocationIds.map((locId, index) => {
                const loc = locations[locId];
                if (!loc) return null;
                const isStarred = session.starredLocationIds.includes(locId);
                const hasNote = Boolean(session.notesByLocation[locId]?.trim());

                return (
                  <li key={locId}>
                    <button
                      type="button"
                      onClick={() => onRequestVisitLocation(locId)}
                      className="group flex w-full items-start gap-3 rounded-xl border border-parchment-200/10 bg-noir-950/60 p-3.5 text-left transition hover:border-brass-500/40 hover:bg-noir-850/80"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-brass-500/35 bg-brass-500/10 font-mono text-[11px] font-semibold text-brass-300">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-semibold text-brass-300">
                            {loc.addressCode}
                          </span>
                          <span className="text-[11px] text-parchment-400">
                            • {LOCATION_TYPE_LABELS[loc.type]}
                          </span>
                          {!loc.countsAsLead && (
                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                              Inicial
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-sm font-medium text-parchment-100 group-hover:text-parchment-50">
                          {loc.name}
                        </p>
                        {hasNote && (
                          <p className="mt-1 line-clamp-1 text-xs italic text-parchment-400">
                            Nota: {session.notesByLocation[locId]}
                          </p>
                        )}
                      </div>
                      {isStarred && (
                        <Star className="h-4 w-4 shrink-0 fill-brass-400 text-brass-400" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Detective General Notebook */}
        <section className="dossier-card flex flex-col rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-parchment-200/10 pb-3.5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass-400">
                Anotações Locais
              </p>
              <h3 className="flex items-center gap-2 font-editorial text-lg font-semibold text-parchment-50">
                <NotebookPen className="h-4.5 w-4.5 text-brass-400" />
                Caderno do Investigador
              </h3>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400/90">
              Salvo auto
            </span>
          </div>

          <textarea
            value={session.generalNotes}
            onChange={(e) => onUpdateGeneralNotes(e.target.value)}
            rows={8}
            placeholder="Anote suspeitos, álibis, horários, conexões entre o jornal e os depoimentos..."
            className="mt-4 w-full flex-1 resize-y rounded-xl border border-parchment-200/12 bg-noir-950/75 p-4 font-editorial text-[0.98rem] leading-relaxed text-parchment-100 placeholder:font-sans placeholder:text-sm placeholder:text-parchment-400/70 focus:border-brass-400/60 focus:outline-none"
          />

          <div className="mt-3 flex items-center justify-between text-xs text-parchment-400">
            <span>Progresso armazenado no navegador (offline).</span>
            <button
              type="button"
              onClick={onOpenReset}
              className="inline-flex items-center gap-1 text-parchment-400 transition hover:text-crimson-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar caso
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
