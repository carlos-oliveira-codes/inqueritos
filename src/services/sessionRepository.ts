import type { CasePackage } from '../types/case';
import type { CaseSession, StoredCaseRecord } from '../types/session';

const SESSION_PREFIX = 'sherlock_digital_session_v1:';
const CUSTOM_CASE_KEY = 'sherlock_digital_imported_case_v1';
const ACTIVE_SOURCE_KEY = 'sherlock_digital_active_source_v1';

export interface SessionRepository {
  loadSession(caseId: string): CaseSession;
  saveSession(session: CaseSession): void;
  resetSession(caseId: string): CaseSession;
}

export function createEmptySession(caseId: string): CaseSession {
  return {
    caseId,
    started: false,
    visitedLocationIds: [],
    starredLocationIds: [],
    notesByLocation: {},
    generalNotes: '',
    readArticleIds: [],
    starredArticleIds: [],
    reportStage: 'locked',
    answers: {},
    selfEvaluations: {},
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
      return {
        ...createEmptySession(caseId),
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
        readArticleIds: Array.isArray(parsed.readArticleIds)
          ? parsed.readArticleIds
          : [],
        starredArticleIds: Array.isArray(parsed.starredArticleIds)
          ? parsed.starredArticleIds
          : [],
        answers:
          parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
        selfEvaluations:
          parsed.selfEvaluations && typeof parsed.selfEvaluations === 'object'
            ? parsed.selfEvaluations
            : {},
      };
    } catch {
      return createEmptySession(caseId);
    }
  },

  saveSession(session: CaseSession): void {
    try {
      const toSave: CaseSession = {
        ...session,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(`${SESSION_PREFIX}${session.caseId}`, JSON.stringify(toSave));
    } catch {
      // Ignore storage quota errors gracefully
    }
  },

  resetSession(caseId: string): CaseSession {
    const fresh = createEmptySession(caseId);
    try {
      localStorage.removeItem(`${SESSION_PREFIX}${caseId}`);
    } catch {
      // Ignore
    }
    return fresh;
  },
};

export function saveImportedCase(caseData: CasePackage): StoredCaseRecord {
  const record: StoredCaseRecord = {
    source: 'imported',
    importedAt: new Date().toISOString(),
    caseData,
  };
  try {
    localStorage.setItem(CUSTOM_CASE_KEY, JSON.stringify(record));
    localStorage.setItem(ACTIVE_SOURCE_KEY, 'imported');
  } catch {
    // Ignore storage errors
  }
  return record;
}

export function loadStoredImportedCase(): StoredCaseRecord | null {
  try {
    const activeSource = localStorage.getItem(ACTIVE_SOURCE_KEY);
    if (activeSource !== 'imported') return null;
    const raw = localStorage.getItem(CUSTOM_CASE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredCaseRecord;
    if (parsed && parsed.caseData && parsed.caseData.meta?.id) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function setActiveSourceDemo(): void {
  try {
    localStorage.setItem(ACTIVE_SOURCE_KEY, 'demo');
  } catch {
    // Ignore
  }
}

export function countLeadsUsed(caseData: CasePackage, visitedLocationIds: string[]): number {
  return visitedLocationIds.reduce((acc, locId) => {
    const loc = caseData.locations[locId];
    return loc && loc.countsAsLead ? acc + 1 : acc;
  }, 0);
}
