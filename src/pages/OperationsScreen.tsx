import React, { useMemo, useState } from 'react';
import { AlertCircle, ArrowLeft, Radio, RefreshCw } from 'lucide-react';
import type { CaseCatalog, CaseProgress, CatalogCase, FieldOffice } from '../types/catalog';
import { SvgDefs } from '../components/paper';
import {
  type OfficeMarkerState,
  UsMapBoard,
} from '../components/operations/UsMapBoard';
import { OfficeDossierDrawer } from '../components/operations/OfficeDossierDrawer';

interface OperationsScreenProps {
  catalog: CaseCatalog | null;
  catalogLoading: boolean;
  catalogError: { message: string; details: string[] } | null;
  progressByCaseId: Record<string, CaseProgress>;
  loadingCaseId: string | null;
  caseLoadError: { caseId: string; message: string; details: string[] } | null;
  onRetryCatalog: () => void;
  onOpenCase: (entry: CatalogCase) => void;
  onBackToStart: () => void;
}

function getOfficeMarkerState(
  office: FieldOffice,
  progressByCaseId: Record<string, CaseProgress>
): OfficeMarkerState {
  const availableCases = office.cases.filter((c) => c.status === 'available');
  if (availableCases.length === 0) return 'sealed';

  const statuses = availableCases.map(
    (c) => progressByCaseId[c.id]?.status ?? 'not_started'
  );
  if (statuses.every((s) => s === 'completed')) return 'done';
  if (statuses.some((s) => s === 'in_progress' || s === 'completed')) {
    return 'in_progress';
  }
  return 'new';
}

export const OperationsScreen: React.FC<OperationsScreenProps> = ({
  catalog,
  catalogLoading,
  catalogError,
  progressByCaseId,
  loadingCaseId,
  caseLoadError,
  onRetryCatalog,
  onOpenCase,
  onBackToStart,
}) => {
  // Default selection: first office with an available case, or first office
  const defaultOfficeId = useMemo(() => {
    if (!catalog || catalog.offices.length === 0) return null;
    const withAvailable = catalog.offices.find((o) =>
      o.cases.some((c) => c.status === 'available')
    );
    return (withAvailable ?? catalog.offices[0]).id;
  }, [catalog]);

  const [selectedOfficeId, setSelectedOfficeId] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const effectiveSelectedId = selectedOfficeId ?? defaultOfficeId;

  const selectedOffice = useMemo(() => {
    if (!catalog || !effectiveSelectedId) return null;
    return catalog.offices.find((o) => o.id === effectiveSelectedId) ?? null;
  }, [catalog, effectiveSelectedId]);

  const markerStates = useMemo<Record<string, OfficeMarkerState>>(() => {
    const map: Record<string, OfficeMarkerState> = {};
    if (!catalog) return map;
    for (const office of catalog.offices) {
      map[office.id] = getOfficeMarkerState(office, progressByCaseId);
    }
    return map;
  }, [catalog, progressByCaseId]);

  const stats = useMemo(() => {
    if (!catalog) return { offices: 0, available: 0, completed: 0 };
    let available = 0;
    let completed = 0;
    for (const office of catalog.offices) {
      for (const c of office.cases) {
        if (c.status === 'available') {
          available += 1;
          if (progressByCaseId[c.id]?.status === 'completed') completed += 1;
        }
      }
    }
    return { offices: catalog.offices.length, available, completed };
  }, [catalog, progressByCaseId]);

  const handleSelectOffice = (officeId: string) => {
    setSelectedOfficeId(officeId);
    setMobileDrawerOpen(true);
  };

  return (
    <div className="flex min-h-dvh flex-col text-parchment-100">
      <SvgDefs />

      {/* Top Caution Stripe + Operations Header */}
      <div className="tape-stripe" />
      <header className="border-b border-asphalt-700 bg-asphalt-900">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <button
              type="button"
              onClick={onBackToStart}
              className="mb-1.5 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-parchment-400 transition hover:text-brass-300"
            >
              <ArrowLeft className="h-3 w-3" />
              Tela Inicial
            </button>
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-steel-400">
              <Radio className="h-3.5 w-3.5 text-brass-400" />
              Central de Operações · Divisão de Investigação
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold uppercase tracking-[0.08em] text-parchment-50 sm:text-3xl">
              INQUÉRITOS
            </h1>
          </div>

          {catalog && (
            <dl className="flex items-center divide-x divide-asphalt-700 border border-asphalt-700 bg-asphalt-950/70 font-mono text-xs">
              <div className="px-3 py-1.5">
                <dt className="text-[9px] uppercase tracking-[0.16em] text-parchment-400">
                  Escritórios
                </dt>
                <dd className="font-semibold text-parchment-100">{stats.offices}</dd>
              </div>
              <div className="px-3 py-1.5">
                <dt className="text-[9px] uppercase tracking-[0.16em] text-parchment-400">
                  Casos Ativos
                </dt>
                <dd className="font-semibold text-brass-300">{stats.available}</dd>
              </div>
              <div className="px-3 py-1.5">
                <dt className="text-[9px] uppercase tracking-[0.16em] text-parchment-400">
                  Encerrados
                </dt>
                <dd className="font-semibold text-steel-400">
                  {stats.completed}/{stats.available}
                </dd>
              </div>
            </dl>
          )}
        </div>
      </header>

      {/* Main Operations Desk */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        {catalogLoading && (
          <div className="border border-asphalt-700 bg-asphalt-900 p-10 text-center font-mono text-xs uppercase tracking-[0.18em] text-parchment-300">
            Carregando mapa tático e catálogo de operações…
          </div>
        )}

        {!catalogLoading && catalogError && (
          <div className="mx-auto max-w-2xl border border-crimson-500/60 bg-asphalt-900 p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-crimson-400" />
              <div className="space-y-2">
                <h2 className="font-display text-xl uppercase tracking-wide text-parchment-50">
                  Falha ao carregar o catálogo de casos
                </h2>
                <p className="text-sm text-parchment-200">{catalogError.message}</p>
                {catalogError.details.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 font-mono text-xs text-crimson-400">
                    {catalogError.details.map((d, idx) => (
                      <li key={idx} className="break-words">
                        {d}
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={onRetryCatalog}
                  className="mt-3 inline-flex cursor-pointer items-center gap-2 border border-brass-500/60 bg-brass-500/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-brass-300 hover:bg-brass-500/20"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Tentar novamente
                </button>
              </div>
            </div>
          </div>
        )}

        {!catalogLoading && catalog && (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
            {/* Left column: US Tactical Map (navigation directly on the map) */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-brass-400">
                    Mapa Nacional · Estados Unidos
                  </p>
                  <h2 className="mt-0.5 font-display text-2xl font-semibold uppercase tracking-wide text-parchment-50">
                    Escritórios de Campo
                  </h2>
                </div>
                <p className="font-mono text-[11px] text-parchment-400">
                  Toque em uma cidade ou estado no mapa para abrir o dossiê
                </p>
              </div>

              <UsMapBoard
                offices={catalog.offices}
                selectedId={effectiveSelectedId}
                markerStates={markerStates}
                onSelect={handleSelectOffice}
              />
            </div>

            {/* Right column (Desktop): Sticky Dossier Drawer */}
            <div className="hidden lg:sticky lg:top-6 lg:block">
              <OfficeDossierDrawer
                office={selectedOffice}
                progressByCaseId={progressByCaseId}
                loadingCaseId={loadingCaseId}
                caseLoadError={caseLoadError}
                onOpenCase={onOpenCase}
              />
            </div>

            {/* Inline / Bottom Drawer (Mobile & Tablet) */}
            <div className="lg:hidden">
              {mobileDrawerOpen && selectedOffice ? (
                <div
                  className="fixed inset-0 z-40 flex items-end bg-black/75"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Dossiê de ${selectedOffice.city}`}
                  onClick={() => setMobileDrawerOpen(false)}
                >
                  <div
                    className="max-h-[85dvh] w-full overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <OfficeDossierDrawer
                      office={selectedOffice}
                      progressByCaseId={progressByCaseId}
                      loadingCaseId={loadingCaseId}
                      caseLoadError={caseLoadError}
                      onOpenCase={onOpenCase}
                      onCloseMobile={() => setMobileDrawerOpen(false)}
                    />
                  </div>
                </div>
              ) : (
                <OfficeDossierDrawer
                  office={selectedOffice}
                  progressByCaseId={progressByCaseId}
                  loadingCaseId={loadingCaseId}
                  caseLoadError={caseLoadError}
                  onOpenCase={onOpenCase}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
