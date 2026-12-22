import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import demoCaseRaw from '../casos-demo/mini-caso.json';
import type { CasePackage } from './types/case';
import type { CaseSession, NavTab, ReportStage } from './types/session';
import { validateCasePackage } from './services/caseValidator';
import {
  countLeadsUsed,
  loadStoredImportedCase,
  localSessionRepository,
  saveImportedCase,
  setActiveSourceDemo,
} from './services/sessionRepository';
import { AppShell } from './components/AppShell';
import { ConfirmVisitModal } from './components/ConfirmVisitModal';
import { LocationReaderModal } from './components/LocationReaderModal';
import { ImportCaseModal } from './components/ImportCaseModal';
import { ConfirmResetModal } from './components/ConfirmResetModal';
import { BriefingView } from './pages/BriefingView';
import { MapView } from './pages/MapView';
import { DirectoryView } from './pages/DirectoryView';
import { NewspaperView } from './pages/NewspaperView';
import { ReportView } from './pages/ReportView';

const DEMO_CASE: CasePackage = (() => {
  const result = validateCasePackage(demoCaseRaw);
  if (!result.valid || !result.caseData) {
    throw new Error(`Caso demo inválido: ${result.errors.join('; ')}`);
  }
  return result.caseData;
})();

export const App: React.FC = () => {
  // Load stored imported case if user previously imported one; otherwise default to demo case
  const [caseState, setCaseState] = useState<{
    source: 'demo' | 'imported';
    caseData: CasePackage;
  }>(() => {
    const stored = loadStoredImportedCase();
    if (stored) {
      const check = validateCasePackage(stored.caseData);
      if (check.valid && check.caseData) {
        return { source: 'imported', caseData: check.caseData };
      }
    }
    return { source: 'demo', caseData: DEMO_CASE };
  });

  const { caseData, source: caseSource } = caseState;

  const [session, setSession] = useState<CaseSession>(() =>
    localSessionRepository.loadSession(caseData.meta.id)
  );
  const [activeTab, setActiveTab] = useState<NavTab>('briefing');
  const [highlightedLocationId, setHighlightedLocationId] = useState<string | null>(
    caseData.meta.startingLocationId ?? null
  );
  const [pendingVisitId, setPendingVisitId] = useState<string | null>(null);
  const [readingLocationId, setReadingLocationId] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persist session changes to localStorage
  useEffect(() => {
    localSessionRepository.saveSession(session);
  }, [session]);

  // Auto-dismiss toast notifications
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const leadsUsed = useMemo(
    () => countLeadsUsed(caseData, session.visitedLocationIds),
    [caseData, session.visitedLocationIds]
  );

  const switchCase = (nextCase: CasePackage, nextSource: 'demo' | 'imported') => {
    setCaseState({ source: nextSource, caseData: nextCase });
    setSession(localSessionRepository.loadSession(nextCase.meta.id));
    setHighlightedLocationId(nextCase.meta.startingLocationId ?? null);
    setPendingVisitId(null);
    setReadingLocationId(null);
    setActiveTab('briefing');
  };

  const handleImportSuccess = (importedCase: CasePackage) => {
    saveImportedCase(importedCase);
    switchCase(importedCase, 'imported');
    setImportOpen(false);
    setToastMessage(`Caso "${importedCase.meta.title}" importado com sucesso.`);
  };

  const handleRestoreDemo = () => {
    setActiveSourceDemo();
    switchCase(DEMO_CASE, 'demo');
    setToastMessage(`Caso demo "${DEMO_CASE.meta.title}" carregado.`);
  };

  const handleConfirmReset = () => {
    const fresh = localSessionRepository.resetSession(caseData.meta.id);
    setSession(fresh);
    setPendingVisitId(null);
    setReadingLocationId(null);
    setHighlightedLocationId(caseData.meta.startingLocationId ?? null);
    setResetOpen(false);
    setActiveTab('briefing');
    setToastMessage('Progresso da investigação reiniciado.');
  };

  const handleStartOrContinue = () => {
    const startId = caseData.meta.startingLocationId;
    if (!session.started) {
      setSession((prev) => ({ ...prev, started: true }));
      if (startId && caseData.locations[startId]) {
        handleRequestVisitLocation(startId);
        return;
      }
    }
    setActiveTab('directory');
  };

  const handleRequestVisitLocation = (locationId: string) => {
    const loc = caseData.locations[locationId];
    if (!loc) return;

    // If already visited or report already completed, open directly without confirmation
    if (
      session.visitedLocationIds.includes(locationId) ||
      session.reportStage === 'completed'
    ) {
      setReadingLocationId(locationId);
      return;
    }

    // Otherwise open confirmation modal to prevent accidental clicks & spoilers
    setPendingVisitId(locationId);
  };

  const handleConfirmVisit = (locationId: string) => {
    setPendingVisitId(null);
    setSession((prev) => {
      if (prev.visitedLocationIds.includes(locationId)) {
        return prev;
      }
      return {
        ...prev,
        started: true,
        visitedLocationIds: [...prev.visitedLocationIds, locationId],
      };
    });
    setReadingLocationId(locationId);
  };

  const handleOpenLocationReadOnly = (locationId: string) => {
    if (caseData.locations[locationId]) {
      setReadingLocationId(locationId);
    }
  };

  const handleViewOnMap = (locationId: string) => {
    setHighlightedLocationId(locationId);
    setActiveTab('map');
  };

  const handleToggleStarLocation = (locationId: string) => {
    setSession((prev) => {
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
    setSession((prev) => ({
      ...prev,
      notesByLocation: {
        ...prev.notesByLocation,
        [locationId]: note,
      },
    }));
  };

  const handleUpdateGeneralNotes = (generalNotes: string) => {
    setSession((prev) => ({ ...prev, generalNotes }));
  };

  const handleToggleReadArticle = (articleId: string) => {
    setSession((prev) => {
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
    setSession((prev) => ({ ...prev, reportStage }));
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setSession((prev) => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: answer },
    }));
  };

  const handleSelfEvaluationChange = (questionId: string, isCorrect: boolean) => {
    setSession((prev) => ({
      ...prev,
      selfEvaluations: { ...prev.selfEvaluations, [questionId]: isCorrect },
    }));
  };

  const handleCompleteReport = () => {
    setSession((prev) => ({
      ...prev,
      reportStage: 'completed',
      completedAt: new Date().toISOString(),
    }));
  };

  const pendingLocation = pendingVisitId ? caseData.locations[pendingVisitId] ?? null : null;
  const readingLocation = readingLocationId
    ? caseData.locations[readingLocationId] ?? null
    : null;
  const readingVisitNumber = readingLocation
    ? (() => {
        const idx = session.visitedLocationIds.indexOf(readingLocation.id);
        return idx === -1 ? null : idx + 1;
      })()
    : null;

  return (
    <>
      <AppShell
        caseData={caseData}
        caseSource={caseSource}
        activeTab={activeTab}
        leadsUsed={leadsUsed}
        visitedCount={session.visitedLocationIds.length}
        reportCompleted={session.reportStage === 'completed'}
        onSelectTab={setActiveTab}
        onOpenImport={() => setImportOpen(true)}
        onOpenReset={() => setResetOpen(true)}
        onRestoreDemo={handleRestoreDemo}
      >
        {/* Toast feedback banner */}
        {toastMessage && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-3 text-sm text-emerald-200">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              {toastMessage}
            </span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="rounded p-1 text-emerald-300/80 hover:bg-emerald-500/20 hover:text-emerald-100"
              aria-label="Fechar aviso"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {activeTab === 'briefing' && (
          <BriefingView
            caseData={caseData}
            caseSource={caseSource}
            session={session}
            leadsUsed={leadsUsed}
            onStartOrContinue={handleStartOrContinue}
            onRequestVisitLocation={handleRequestVisitLocation}
            onUpdateGeneralNotes={handleUpdateGeneralNotes}
            onOpenImport={() => setImportOpen(true)}
            onRestoreDemo={handleRestoreDemo}
            onOpenReset={() => setResetOpen(true)}
          />
        )}

        {activeTab === 'map' && (
          <MapView
            caseData={caseData}
            session={session}
            highlightedLocationId={highlightedLocationId}
            onRequestVisitLocation={handleRequestVisitLocation}
          />
        )}

        {activeTab === 'directory' && (
          <DirectoryView
            caseData={caseData}
            session={session}
            onRequestVisitLocation={handleRequestVisitLocation}
            onViewOnMap={handleViewOnMap}
          />
        )}

        {activeTab === 'newspaper' && (
          <NewspaperView
            newspaper={caseData.newspaper}
            session={session}
            onToggleReadArticle={handleToggleReadArticle}
            onToggleStarArticle={handleToggleStarArticle}
          />
        )}

        {activeTab === 'report' && (
          <ReportView
            caseData={caseData}
            session={session}
            leadsUsed={leadsUsed}
            onChangeReportStage={handleChangeReportStage}
            onAnswerChange={handleAnswerChange}
            onSelfEvaluationChange={handleSelfEvaluationChange}
            onCompleteReport={handleCompleteReport}
            onOpenLocationReadOnly={handleOpenLocationReadOnly}
            onOpenReset={() => setResetOpen(true)}
          />
        )}
      </AppShell>

      {/* Modals */}
      <ConfirmVisitModal
        location={pendingLocation}
        currentLeadsCount={leadsUsed}
        parLeads={caseData.meta.masterDetective.parLeads}
        onConfirm={handleConfirmVisit}
        onCancel={() => setPendingVisitId(null)}
      />

      <LocationReaderModal
        location={readingLocation}
        meta={caseData.meta}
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

      <ImportCaseModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImportSuccess={(imported) => handleImportSuccess(imported)}
      />

      <ConfirmResetModal
        open={resetOpen}
        caseTitle={caseData.meta.title}
        onConfirm={handleConfirmReset}
        onCancel={() => setResetOpen(false)}
      />
    </>
  );
};

export default App;
