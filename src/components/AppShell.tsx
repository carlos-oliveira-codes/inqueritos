import React from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  FolderSearch,
  Map as MapIcon,
  Newspaper,
  Pin,
  RotateCcw,
} from 'lucide-react';
import type { CasePackage } from '../types/case';
import type { NavTab } from '../types/session';
import { SvgDefs } from './paper';
import { useGlossary } from './GlossaryText';

interface AppShellProps {
  caseData: CasePackage;
  activeTab: NavTab;
  leadsUsed: number;
  visitedCount: number;
  reportCompleted: boolean;
  onSelectTab: (tab: NavTab) => void;
  onExitToOperations: () => void;
  onOpenReset: () => void;
  /** Função ativa (Força-Tarefa). `null`/ausente = modo Solo. */
  activeRoleLabel?: string | null;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  index: string;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'briefing', index: '01', label: 'Briefing', mobileLabel: 'Caso', icon: FolderSearch },
  { id: 'map', index: '02', label: 'Mapa', mobileLabel: 'Mapa', icon: MapIcon },
  { id: 'directory', index: '03', label: 'Diretório', mobileLabel: 'Diretório', icon: BookOpen },
  { id: 'newspaper', index: '04', label: 'Jornal', mobileLabel: 'Jornal', icon: Newspaper },
  { id: 'board', index: '05', label: 'Quadro', mobileLabel: 'Quadro', icon: Pin },
  { id: 'report', index: '06', label: 'Relatório Final', mobileLabel: 'Relatório', icon: ClipboardCheck },
];

export const AppShell: React.FC<AppShellProps> = ({
  caseData,
  activeTab,
  leadsUsed,
  visitedCount,
  reportCompleted,
  onSelectTab,
  onExitToOperations,
  onOpenReset,
  activeRoleLabel = null,
  children,
}) => {
  const { openSheet: openGlossary } = useGlossary();
  const { meta } = caseData;
  const parLeads = meta.masterDetective.parLeads;
  const overPar = leadsUsed > parLeads;

  return (
    <div className="flex min-h-dvh flex-col text-parchment-100 md:flex-row">
      <SvgDefs />

      {/* ============ Desktop: coluna lateral (terminal) ============ */}
      <aside className="hidden border-r border-asphalt-700 bg-asphalt-900 md:flex md:w-72 md:shrink-0 md:flex-col lg:w-80">
        <div className="sticky top-0 flex h-dvh flex-col">
          <div className="tape-stripe" />

          <div className="border-b border-asphalt-700 px-5 py-4">
            <button
              type="button"
              onClick={onExitToOperations}
              className="mb-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-parchment-400 transition hover:text-brass-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar ao Mapa dos EUA
            </button>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-steel-400">
              Sistema de Investigação
            </p>
            <h1 className="mt-0.5 font-display text-2xl font-bold uppercase tracking-[0.06em] text-parchment-50">
              INQUÉRITOS
            </h1>
          </div>

          {/* Etiqueta de pasta kraft */}
          <div className="px-4 pt-4">
            <div className="paper paper-kraft relative px-4 pb-3.5 pt-4">
              <span className="absolute right-3 top-3 h-3 w-3 rounded-full bg-asphalt-900 ring-2 ring-paper-kraft-dark" />
              <p className="form-label">
                Pasta nº <span className="font-semibold text-ink">{meta.caseNumber}</span>
              </p>
              <p className="mt-1.5 font-display text-lg font-semibold uppercase leading-tight tracking-wide text-ink">
                {meta.title}
              </p>
              <p className="mt-1 font-mono text-[11px] text-ink-soft">
                {meta.city} · {meta.displayDate}
              </p>
            </div>

            {activeRoleLabel && (
              <div className="mt-3 flex items-center gap-2.5 border-2 border-brass-500/70 bg-asphalt-950 px-3 py-2">
                <BadgeCheck className="h-5 w-5 shrink-0 text-brass-400" />
                <div className="min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-parchment-400">
                    Crachá · Função ativa
                  </p>
                  <p className="font-display text-sm font-semibold uppercase leading-tight tracking-wide text-brass-300">
                    {activeRoleLabel}
                  </p>
                </div>
              </div>
            )}

            {/* Contadores de terminal */}
            <dl className="mt-3 grid grid-cols-2 border border-asphalt-700 font-mono">
              <div className="border-r border-asphalt-700 px-3 py-2">
                <dt className="text-[10px] uppercase tracking-[0.14em] text-parchment-400">
                  Pistas seguidas
                </dt>
                <dd
                  className={`mt-0.5 text-lg font-semibold ${
                    overPar ? 'text-crimson-400' : 'text-brass-300'
                  }`}
                >
                  {leadsUsed}
                  <span className="text-xs font-normal text-parchment-400"> /{parLeads}</span>
                </dd>
              </div>
              <div className="px-3 py-2">
                <dt className="text-[10px] uppercase tracking-[0.14em] text-parchment-400">
                  Visitados
                </dt>
                <dd className="mt-0.5 text-lg font-semibold text-parchment-100">{visitedCount}</dd>
              </div>
            </dl>
          </div>

          {/* Navegação: índice de terminal */}
          <nav className="mt-4 flex-1 overflow-y-auto" aria-label="Navegação principal">
            <p className="px-5 pb-2 font-mono text-[10px] uppercase tracking-[0.24em] text-parchment-400">
              Módulos
            </p>
            <ul className="border-y border-asphalt-700">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id} className="border-b border-asphalt-700 last:border-b-0">
                    <button
                      type="button"
                      onClick={() => onSelectTab(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group relative flex w-full items-center gap-3 px-5 py-3 text-left transition ${
                        isActive
                          ? 'bg-asphalt-850 text-parchment-50'
                          : 'text-parchment-300 hover:bg-asphalt-850/70 hover:text-parchment-50'
                      }`}
                    >
                      {isActive && (
                        <span className="absolute inset-y-0 left-0 w-1 bg-brass-500" />
                      )}
                      <span
                        className={`font-mono text-xs ${
                          isActive ? 'text-brass-400' : 'text-parchment-400'
                        }`}
                      >
                        {item.index}
                      </span>
                      <Icon
                        className={`h-4 w-4 ${isActive ? 'text-brass-400' : 'text-parchment-400'}`}
                      />
                      <span className="flex-1 font-display text-[0.95rem] font-medium uppercase tracking-[0.08em]">
                        {item.label}
                      </span>
                      {item.id === 'report' && reportCompleted && (
                        <span className="border border-emerald-400/60 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                          OK
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Ações */}
          <div className="space-y-2 border-t border-asphalt-700 p-4">
            <button
              type="button"
              onClick={onExitToOperations}
              className="flex w-full items-center justify-center gap-2 border border-asphalt-600 bg-asphalt-850 px-3 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-parchment-200 transition hover:border-brass-500/60 hover:text-brass-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar ao Mapa dos EUA
            </button>

            <button
              type="button"
              onClick={openGlossary}
              className="flex w-full items-center justify-center gap-1.5 border border-asphalt-700 bg-asphalt-900 px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-parchment-300 transition hover:border-brass-500/60 hover:text-brass-300"
            >
              <BookMarked className="h-3.5 w-3.5" />
              Glossário
            </button>

            <button
              type="button"
              onClick={onOpenReset}
              className="flex w-full items-center justify-center gap-1.5 border border-asphalt-700 bg-asphalt-900 px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-parchment-400 transition hover:border-crimson-500 hover:text-crimson-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar caso
            </button>
          </div>
        </div>
      </aside>

      {/* ============ Mobile: cabeçalho ============ */}
      <header className="sticky top-0 z-30 border-b border-asphalt-700 bg-asphalt-900 md:hidden">
        <div className="tape-stripe" style={{ height: 4 }} />
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onExitToOperations}
              className="shrink-0 border border-asphalt-600 bg-asphalt-850 p-1.5 text-parchment-200 transition hover:border-brass-500/60 hover:text-brass-300"
              title="Voltar ao Mapa dos EUA"
              aria-label="Voltar ao Mapa dos EUA"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em]">
                <span className="font-semibold text-steel-400">INQUÉRITOS</span>
                <span className="text-asphalt-600">·</span>
                <span className="font-semibold text-brass-400">{meta.caseNumber}</span>
                <span className="text-asphalt-600">|</span>
                <span className={overPar ? 'text-crimson-400' : 'text-parchment-200'}>
                  Pistas {leadsUsed}/{parLeads}
                </span>
              </p>
              <p className="truncate font-display text-base font-semibold uppercase tracking-wide text-parchment-50">
                {meta.title}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={openGlossary}
            className="shrink-0 border border-asphalt-600 bg-asphalt-850 p-1.5 text-parchment-300 hover:text-brass-300"
            title="Glossário"
            aria-label="Glossário"
          >
            <BookMarked className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenReset}
            className="shrink-0 border border-asphalt-600 bg-asphalt-850 p-1.5 text-parchment-300 hover:text-crimson-400"
            title="Reiniciar Caso"
            aria-label="Reiniciar Caso"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          </div>
        </div>
        {activeRoleLabel && (
          <p className="flex items-center gap-1.5 border-t border-brass-500/40 bg-asphalt-950 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-brass-300">
            <BadgeCheck className="h-3.5 w-3.5" />
            Crachá: {activeRoleLabel}
          </p>
        )}
      </header>

      {/* ============ Conteúdo (mesa) ============ */}
      {activeTab === 'board' ? (
        <main className="flex min-w-0 flex-1 flex-col pb-[4.25rem] md:pb-0">
          <div className="flex w-full flex-1 flex-col">{children}</div>
        </main>
      ) : (
        <main className="flex-1 pb-24 md:pb-10">
          <div className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 md:px-8 md:py-8">
            {children}
          </div>
        </main>
      )}

      {/* ============ Mobile: barra inferior ============ */}
      <nav
        className="safe-pb fixed inset-x-0 bottom-0 z-30 border-t border-asphalt-600 bg-asphalt-900 md:hidden"
        aria-label="Navegação inferior"
      >
        <div className="grid grid-cols-6">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] transition ${
                  isActive ? 'bg-asphalt-850 text-brass-300' : 'text-parchment-400 hover:text-parchment-200'
                }`}
              >
                {isActive && <span className="absolute inset-x-2 top-0 h-[3px] bg-brass-500" />}
                <Icon className="h-[18px] w-[18px]" />
                <span className="truncate">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
