import type { CasePackage } from '../types/case';
import type { CaseProgress } from '../types/catalog';
import type { BoardState, CaseSession } from '../types/session';

const SESSION_PREFIX = 'sherlock_digital_session_v1:';

/** Chaves da Fase 2 (importador removido): limpas uma vez para não deixar lixo no navegador. */
const LEGACY_KEYS = ['sherlock_digital_imported_case_v1', 'sherlock_digital_active_source_v1'];

export interface SessionRepository {
  loadSession(caseId: string): CaseSession;
  saveSession(session: CaseSession): void;
  resetSession(caseId: string): CaseSession;
}

function sanitizeBoard(raw: unknown): BoardState {
  const empty: BoardState = { nodes: [], edges: [] };
  if (!raw || typeof raw !== 'object') return empty;
  const b = raw as Partial<BoardState>;
  const nodes = Array.isArray(b.nodes)
    ? b.nodes.filter(
        (n) =>
          n &&
          typeof n.id === 'string' &&
          (n.type === 'note' || n.type === 'evidence') &&
          n.position &&
          typeof n.position.x === 'number' &&
          typeof n.position.y === 'number' &&
          n.data &&
          typeof n.data === 'object'
      )
    : [];
  const ids = new Set(nodes.map((n) => n.id));
  const edges = Array.isArray(b.edges)
    ? b.edges.filter(
        (e) =>
          e &&
          typeof e.id === 'string' &&
          ids.has(e.source) &&
          ids.has(e.target)
      )
    : [];
  return { nodes, edges };
}

export function createEmptySession(caseId: string): CaseSession {
  return {
    caseId,
    started: false,
    visitedLocationIds: [],
    starredLocationIds: [],
    notesByLocation: {},
    generalNotes: '',
    board: { nodes: [], edges: [] },
    readArticleIds: [],
    starredArticleIds: [],
    reportStage: 'locked',
    answers: {},
    selfEvaluations: {},
    finalScore: null,
    completedAt: null,
    updatedAt: new Date().toISOString(),
  };
}

export const localSessionRepository: SessionRepository = {
  loadSession(caseId: string): CaseSession {
    try {
      const raw = localStorage.getItem(`${SESSION_PREFIX}${caseId}`);
      if (!raw) return createEmptySession(caseId);
      const parsed = JSON.parse(raw) as Partial<CaseSession>;
      const empty = createEmptySession(caseId);
      return {
        ...empty,
        ...parsed,
        caseId,
        visitedLocationIds: Array.isArray(parsed.visitedLocationIds)
          ? parsed.visitedLocationIds
          : [],
        starredLocationIds: Array.isArray(parsed.starredLocationIds)
          ? parsed.starredLocationIds
          : [],
        notesByLocation:
          parsed.notesByLocation && typeof parsed.notesByLocation === 'object'
            ? parsed.notesByLocation
            : {},
        readArticleIds: Array.isArray(parsed.readArticleIds) ? parsed.readArticleIds : [],
        starredArticleIds: Array.isArray(parsed.starredArticleIds)
          ? parsed.starredArticleIds
          : [],
        board: sanitizeBoard(parsed.board),
        answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
        selfEvaluations:
          parsed.selfEvaluations && typeof parsed.selfEvaluations === 'object'
            ? parsed.selfEvaluations
            : {},
        finalScore: typeof parsed.finalScore === 'number' ? parsed.finalScore : null,
      };
    } catch {
      return createEmptySession(caseId);
    }
  },

  saveSession(session: CaseSession): void {
    try {
      const toSave: CaseSession = { ...session, updatedAt: new Date().toISOString() };
      localStorage.setItem(`${SESSION_PREFIX}${session.caseId}`, JSON.stringify(toSave));
    } catch {
      // Ignora erros de cota de armazenamento
    }
  },

  resetSession(caseId: string): CaseSession {
    try {
      localStorage.removeItem(`${SESSION_PREFIX}${caseId}`);
    } catch {
      // Ignora
    }
    return createEmptySession(caseId);
  },
};

export function cleanupLegacyStorage(): void {
  try {
    for (const key of LEGACY_KEYS) localStorage.removeItem(key);
  } catch {
    // Ignora
  }
}

/** Resumo de progresso para a Central de Operações (não depende do conteúdo do caso). */
export function readCaseProgress(caseId: string): CaseProgress {
  const s = localSessionRepository.loadSession(caseId);
  if (s.reportStage === 'completed') {
    return {
      status: 'completed',
      visitedCount: s.visitedLocationIds.length,
      finalScore: s.finalScore,
      completedAt: s.completedAt,
    };
  }
  const started = s.started || s.visitedLocationIds.length > 0;
  return {
    status: started ? 'in_progress' : 'not_started',
    visitedCount: s.visitedLocationIds.length,
    finalScore: null,
    completedAt: null,
  };
}

export function countLeadsUsed(caseData: CasePackage, visitedLocationIds: string[]): number {
  return visitedLocationIds.reduce((acc, locId) => {
    const loc = caseData.locations[locId];
    return loc && loc.countsAsLead ? acc + 1 : acc;
  }, 0);
}
