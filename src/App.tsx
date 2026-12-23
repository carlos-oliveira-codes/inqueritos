import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { CasePackage } from './types/case';
import type { CaseCatalog, CaseProgress, CatalogCase } from './types/catalog';
import type {
  BoardState,
  CaseSession,
  EvidenceDraft,
  NavTab,
  ReportStage,
} from './types/session';
import { ContentLoadError, loadCase, loadCatalog } from './services/contentLoader';
import { computeScore } from './services/scoring';
import {
  cleanupLegacyStorage,
  countLeadsUsed,
  localSessionRepository,
  readCaseProgress,
} from './services/sessionRepository';
import { AppShell } from './components/AppShell';
import { ConfirmVisitModal } from './components/ConfirmVisitModal';
import { LocationReaderModal } from './components/LocationReaderModal';
import { ConfirmResetModal } from './components/ConfirmResetModal';
import { GlossaryProvider } from './components/GlossaryText';
import { OperationsScreen } from './pages/OperationsScreen';
import { StartScreen } from './pages/StartScreen';
import { MultiplayerLobbyScreen } from './pages/MultiplayerLobbyScreen';
import {
  DEFAULT_MAX_PLAYERS,
  type TeamSize,
  findRole,
  getLocationOwnerIfRestricted,
  getNewspaperOwnerIfRestricted,
  restrictionLabel,
} from './data/roles';

type AppScreen = 'start' | 'operations' | 'lobby';

/** Caso usado pelo "Simular Função (Teste Local)" do lobby. */
const SIMULATION_CASE_ID = 'abq-90-01-fumaca-vermelha';
import { BriefingView } from './pages/BriefingView';
import { MapView } from './pages/MapView';
import { DirectoryView } from './pages/DirectoryView';
import { NewspaperView } from './pages/NewspaperView';
import { ReportView } from './pages/ReportView';
import { BoardView } from './pages/BoardView';
import { EvidencePinContext } from './components/board/BoardContexts';
import {
  authorFromRole,
  createEvidenceNode,
  nextAutoPosition,
  pinnedSourceKeys,
} from './services/boardModel';

function buildProgressMap(catalog: CaseCatalog | null): Record<string, CaseProgress> {
  const map: Record<string, CaseProgress> = {};
  if (!catalog) return map;
  for (const office of catalog.offices) {
    for (const c of office.cases) {
      map[c.id] = readCaseProgress(c.id);
    }
  }
  return map;
}

export const App: React.FC = () => {
  const [catalog, setCatalog] = useState<CaseCatalog | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<{
    message: string;
    details: string[];
  } | null>(null);

  const [progressRevision, setProgressRevision] = useState(0);
  const [loadingCaseId, setLoadingCaseId] = useState<string | null>(null);
  const [caseLoadError, setCaseLoadError] = useState<{
    caseId: string;
    message: string;
    details: string[];
  } | null>(null);

  // Active investigation state (null = Operations Screen / US Map)
  const [activeCase, setActiveCase] = useState<CasePackage | null>(null);
  const [session, setSession] = useState<CaseSession | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('briefing');
  const [highlightedLocationId, setHighlightedLocationId] = useState<string | null>(null);
  const [pendingVisitId, setPendingVisitId] = useState<string | null>(null);
  const [readingLocationId, setReadingLocationId] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [screen, setScreen] = useState<AppScreen>('start');
  // Função ativa (Força-Tarefa). null = modo Solo, tudo liberado.
  const [activeRoleId, setActiveRoleId] = useState<string | null>(null);
  const [teamSize, setTeamSize] = useState<TeamSize>(3);
  const [lobbyError, setLobbyError] = useState<string | null>(null);

  const fetchCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const loaded = await loadCatalog();
      setCatalog(loaded);
    } catch (err) {
      if (err instanceof ContentLoadError) {
        setCatalogError({ message: err.message, details: err.details });
      } else {
        setCatalogError({
          message: 'Erro inesperado ao carregar o catálogo de operações.',
          details: [err instanceof Error ? err.message : String(err)],
        });
      }
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    cleanupLegacyStorage();
    void fetchCatalog();
  }, [fetchCatalog]);

  // Persist active case session automatically
  useEffect(() => {
    if (session) {
      localSessionRepository.saveSession(session);
    }
  }, [session]);

  // Auto-dismiss toast notifications
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const progressByCaseId = useMemo(
    () => buildProgressMap(catalog),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalog, progressRevision]
  );

  const handleOpenCase = async (
    entry: CatalogCase,
    role: { id: string; teamSize: TeamSize } | null = null
  ) => {
    setLoadingCaseId(entry.id);
    setCaseLoadError(null);
    try {
      const loadedCase = await loadCase(entry);
      const loadedSession = localSessionRepository.loadSession(loadedCase.meta.id);
      setActiveCase(loadedCase);
      setActiveRoleId(role?.id ?? null);
      if (role) setTeamSize(role.teamSize);
      setSession(loadedSession);
      setHighlightedLocationId(loadedCase.meta.startingLocationId ?? null);
      setPendingVisitId(null);
      setReadingLocationId(null);
      setResetOpen(false);
      setActiveTab('briefing');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } catch (err) {
      if (err instanceof ContentLoadError) {
        setCaseLoadError({
          caseId: entry.id,
          message: err.message,
          details: err.details,
        });
      } else {
        setCaseLoadError({
          caseId: entry.id,
          message: 'Não foi possível abrir o inquérito.',
          details: [err instanceof Error ? err.message : String(err)],
        });
      }
    } finally {
      setLoadingCaseId(null);
    }
  };

  const handleSimulateRole = async (size: TeamSize, roleId: string) => {
    setLobbyError(null);
    const entry = catalog?.offices
      .flatMap((o) => o.cases)
      .find((c) => c.id === SIMULATION_CASE_ID && c.status === 'available');
    if (!entry) {
      setLobbyError('Caso de Albuquerque indisponível no catálogo.');
      return;
    }
    await handleOpenCase(entry, { id: roleId, teamSize: size });
  };

  const handleExitToOperations = () => {
    const returnToLobby = activeRoleId !== null;
    setActiveRoleId(null);
    setScreen(returnToLobby ? 'lobby' : 'operations');
    if (session) {
      localSessionRepository.saveSession(session);
    }
    setActiveCase(null);
    setSession(null);
    setPendingVisitId(null);
    setReadingLocationId(null);
    setResetOpen(false);
    setToastMessage(null);
    setProgressRevision((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Level 0/1: Tela Inicial, Lobby da Força-Tarefa ou Central de Operações (Mapa dos EUA)
  if (!activeCase || !session) {
    return (
      <GlossaryProvider>
        {screen === 'start' && (
          <StartScreen
            onSolo={() => setScreen('operations')}
            onTaskForce={() => {
              setLobbyError(null);
              setScreen('lobby');
            }}
          />
        )}
        {screen === 'lobby' && (
          <MultiplayerLobbyScreen
            maxPlayers={DEFAULT_MAX_PLAYERS}
            loading={loadingCaseId !== null}
            error={lobbyError ?? caseLoadError?.message ?? null}
            onBack={() => setScreen('start')}
            onSimulate={(size, roleId) => void handleSimulateRole(size, roleId)}
          />
        )}
        {screen === 'operations' && (
          <OperationsScreen
            catalog={catalog}
            catalogLoading={catalogLoading}
            catalogError={catalogError}
            progressByCaseId={progressByCaseId}
            loadingCaseId={loadingCaseId}
            caseLoadError={caseLoadError}
            onRetryCatalog={() => void fetchCatalog()}
            onOpenCase={(entry) => void handleOpenCase(entry)}
            onBackToStart={() => setScreen('start')}
          />
        )}
      </GlossaryProvider>
    );
  }

  // Level 2: Active Case Investigation
  const leadsUsed = countLeadsUsed(activeCase, session.visitedLocationIds);

  const handleConfirmReset = () => {
    const fresh = localSessionRepository.resetSession(activeCase.meta.id);
    setSession(fresh);
    setPendingVisitId(null);
    setReadingLocationId(null);
    setHighlightedLocationId(activeCase.meta.startingLocationId ?? null);
    setResetOpen(false);
    setActiveTab('briefing');
    setToastMessage('Progresso da investigação reiniciado.');
  };

  const activeRole = findRole(activeRoleId, teamSize);
  const getRestriction = (locationId: string): string | null => {
    const loc = activeCase.locations[locationId];
    if (!loc) return null;
    const owner = getLocationOwnerIfRestricted(activeRole, teamSize, loc, activeCase.meta);
    return owner ? restrictionLabel(owner) : null;
  };
  const newspaperOwner = getNewspaperOwnerIfRestricted(activeRole, teamSize);
  const newspaperRestriction = newspaperOwner ? restrictionLabel(newspaperOwner) : null;

  const handleRequestVisitLocation = (locationId: string) => {
    const loc = activeCase.locations[locationId];
    if (!loc) return;
    const restriction = getRestriction(locationId);
    if (restriction) {
      setToastMessage(`${restriction}. Arquivo bloqueado para a sua função.`);
      return;
    }

    if (
      session.visitedLocationIds.includes(locationId) ||
      session.reportStage === 'completed'
    ) {
      setReadingLocationId(locationId);
      return;
    }

    setPendingVisitId(locationId);
  };

  const handleChangeBoard = (board: BoardState) => {
    setSession((prev) => (prev ? { ...prev, board } : prev));
  };

  const pinnedKeys = pinnedSourceKeys(session.board);
  const handlePinEvidence = (draft: EvidenceDraft) => {
    if (pinnedKeys.includes(draft.sourceKey)) {
      setToastMessage('Esta evidência já está no Quadro de Pistas.');
      return;
    }
    setSession((prev) => {
      if (!prev) return prev;
      if (pinnedSourceKeys(prev.board).includes(draft.sourceKey)) return prev;
      const node = createEvidenceNode(
        draft,
        nextAutoPosition(prev.board),
        authorFromRole(activeRole)
      );
      return { ...prev, board: { ...prev.board, nodes: [...prev.board.nodes, node] } };
    });
    setToastMessage(`Evidência ${draft.origin} fixada no Quadro de Pistas (módulo 05).`);
  };

  const handleStartOrContinue = () => {
    const startId = activeCase.meta.startingLocationId;
    if (!session.started) {
      setSession((prev) => (prev ? { ...prev, started: true } : prev));
      if (startId && activeCase.locations[startId]) {
        handleRequestVisitLocation(startId);
        return;
      }
    }
    setActiveTab('directory');
  };

  const handleConfirmVisit = (locationId: string) => {
    setPendingVisitId(null);
    setSession((prev) => {
      if (!prev) return prev;
      if (prev.visitedLocationIds.includes(locationId)) return prev;
      return {
        ...prev,
        started: true,
        visitedLocationIds: [...prev.visitedLocationIds, locationId],
      };
    });
    setReadingLocationId(locationId);
  };

  const handleOpenLocationReadOnly = (locationId: string) => {
    if (getRestriction(locationId)) {
      setToastMessage(`${getRestriction(locationId)}. Arquivo bloqueado para a sua função.`);
      return;
    }
    if (activeCase.locations[locationId]) {
      setReadingLocationId(locationId);
    }
  };

  const handleViewOnMap = (locationId: string) => {
    setHighlightedLocationId(locationId);
    setActiveTab('map');
  };

  const handleToggleStarLocation = (locationId: string) => {
    setSession((prev) => {
      if (!prev) return prev;
      const exists = prev.starredLocationIds.includes(locationId);
      return {
        ...prev,
        starredLocationIds: exists
          ? prev.starredLocationIds.filter((id) => id !== locationId)
          : [...prev.starredLocationIds, locationId],
      };
    });
  };

  const handleChangeLocationNote = (locationId: string, note: string) => {
    setSession((prev) =>
      prev
        ? {
            ...prev,
            notesByLocation: {
              ...prev.notesByLocation,
              [locationId]: note,
            },
          }
        : prev
    );
  };

  const handleToggleReadArticle = (articleId: string) => {
    setSession((prev) => {
      if (!prev) return prev;
      const exists = prev.readArticleIds.includes(articleId);
      return {
        ...prev,
        readArticleIds: exists
          ? prev.readArticleIds.filter((id) => id !== articleId)
          : [...prev.readArticleIds, articleId],
      };
    });
  };

  const handleToggleStarArticle = (articleId: string) => {
    setSession((prev) => {
      if (!prev) return prev;
      const exists = prev.starredArticleIds.includes(articleId);
      return {
        ...prev,
        starredArticleIds: exists
          ? prev.starredArticleIds.filter((id) => id !== articleId)
          : [...prev.starredArticleIds, articleId],
      };
    });
  };

  const handleChangeReportStage = (reportStage: ReportStage) => {
    setSession((prev) => (prev ? { ...prev, reportStage } : prev));
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setSession((prev) =>
      prev
        ? {
            ...prev,
            answers: { ...prev.answers, [questionId]: answer },
          }
        : prev
    );
  };

  const handleSelfEvaluationChange = (questionId: string, isCorrect: boolean) => {
    setSession((prev) =>
      prev
        ? {
            ...prev,
            selfEvaluations: { ...prev.selfEvaluations, [questionId]: isCorrect },
          }
        : prev
    );
  };

  const handleCompleteReport = () => {
    setSession((prev) => {
      if (!prev) return prev;
      const { finalScore } = computeScore(activeCase, prev);
      return {
        ...prev,
        reportStage: 'completed',
        finalScore,
        completedAt: new Date().toISOString(),
      };
    });
  };

  const pendingLocation = pendingVisitId ? activeCase.locations[pendingVisitId] ?? null : null;
  const readingLocation = readingLocationId
    ? activeCase.locations[readingLocationId] ?? null
    : null;
  const readingVisitNumber = readingLocation
    ? (() => {
        const idx = session.visitedLocationIds.indexOf(readingLocation.id);
        return idx === -1 ? null : idx + 1;
      })()
    : null;

  return (
    <GlossaryProvider>
      <EvidencePinContext.Provider
        value={{ pin: handlePinEvidence, isPinned: (key) => pinnedKeys.includes(key) }}
      >
      <AppShell
        caseData={activeCase}
        activeTab={activeTab}
        leadsUsed={leadsUsed}
        visitedCount={session.visitedLocationIds.length}
        reportCompleted={session.reportStage === 'completed'}
        onSelectTab={setActiveTab}
        onExitToOperations={handleExitToOperations}
        onOpenReset={() => setResetOpen(true)}
        activeRoleLabel={activeRole?.label ?? null}
      >
        {toastMessage && (
          <div className={`${activeTab === 'board' ? 'fixed left-1/2 top-3 z-50 w-[min(92vw,30rem)] -translate-x-1/2 bg-asphalt-950' : 'mb-5'} flex items-center justify-between gap-3 border border-emerald-500/40 bg-emerald-500/12 px-4 py-3 text-sm text-emerald-200`}>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              {toastMessage}
            </span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="p-1 text-emerald-300/80 hover:bg-emerald-500/20 hover:text-emerald-100"
              aria-label="Fechar aviso"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {activeTab === 'briefing' && (
          <BriefingView
            caseData={activeCase}
            session={session}
            leadsUsed={leadsUsed}
            onStartOrContinue={handleStartOrContinue}
            onRequestVisitLocation={handleRequestVisitLocation}
            onOpenBoard={() => setActiveTab('board')}
            onOpenReset={() => setResetOpen(true)}
          />
        )}

        {activeTab === 'map' && (
          <MapView
            caseData={activeCase}
            session={session}
            highlightedLocationId={highlightedLocationId}
            onRequestVisitLocation={handleRequestVisitLocation}
            getRestriction={getRestriction}
          />
        )}

        {activeTab === 'directory' && (
          <DirectoryView
            caseData={activeCase}
            session={session}
            onRequestVisitLocation={handleRequestVisitLocation}
            onViewOnMap={handleViewOnMap}
            getRestriction={getRestriction}
          />
        )}

        {activeTab === 'newspaper' && (
          <NewspaperView
            newspaper={activeCase.newspaper}
            session={session}
            onToggleReadArticle={handleToggleReadArticle}
            onToggleStarArticle={handleToggleStarArticle}
            restriction={newspaperRestriction}
          />
        )}

        {activeTab === 'board' && (
          <div className="relative min-h-[72dvh] flex-1">
            <BoardView
              key={activeCase.meta.id}
              caseData={activeCase}
              session={session}
              activeRole={activeRole}
              getRestriction={getRestriction}
              newspaperRestriction={newspaperRestriction}
              onChangeBoard={handleChangeBoard}
              onNotify={setToastMessage}
            />
          </div>
        )}

        {activeTab === 'report' && (
          <ReportView
            caseData={activeCase}
            session={session}
            leadsUsed={leadsUsed}
            onChangeReportStage={handleChangeReportStage}
            onAnswerChange={handleAnswerChange}
            onSelfEvaluationChange={handleSelfEvaluationChange}
            onCompleteReport={handleCompleteReport}
            onOpenLocationReadOnly={handleOpenLocationReadOnly}
            onOpenReset={() => setResetOpen(true)}
            onExitToOperations={handleExitToOperations}
          />
        )}
      </AppShell>

      <ConfirmVisitModal
        location={pendingLocation}
        currentLeadsCount={leadsUsed}
        parLeads={activeCase.meta.masterDetective.parLeads}
        masterName={activeCase.meta.masterDetective.name}
        onConfirm={handleConfirmVisit}
        onCancel={() => setPendingVisitId(null)}
      />

      <LocationReaderModal
        location={readingLocation}
        meta={activeCase.meta}
        visitNumber={readingVisitNumber}
        isStarred={
          readingLocation ? session.starredLocationIds.includes(readingLocation.id) : false
        }
        note={readingLocation ? session.notesByLocation[readingLocation.id] ?? '' : ''}
        onToggleStar={handleToggleStarLocation}
        onChangeNote={handleChangeLocationNote}
        onViewOnMap={handleViewOnMap}
        onClose={() => setReadingLocationId(null)}
      />

      <ConfirmResetModal
        open={resetOpen}
        caseTitle={activeCase.meta.title}
        onConfirm={handleConfirmReset}
        onCancel={() => setResetOpen(false)}
      />
      </EvidencePinContext.Provider>
    </GlossaryProvider>
  );
};

export default App;
