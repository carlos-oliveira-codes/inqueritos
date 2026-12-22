import type { CasePackage, SolutionQuestion } from '../types/case';
import type { CaseSession } from '../types/session';
import { countLeadsUsed } from './sessionRepository';

export interface ScoreBreakdown {
  leadsUsed: number;
  extraLeads: number;
  leadPenalty: number;
  primaryPoints: number;
  bonusPoints: number;
  questionPoints: number;
  finalScore: number;
}

export function isQuestionCorrect(q: SolutionQuestion, session: CaseSession): boolean {
  if (q.type === 'single_choice') {
    return Boolean(q.correctOptionId && session.answers[q.id] === q.correctOptionId);
  }
  return session.selfEvaluations[q.id] === true;
}

/** SPEC §5.6: pontos das perguntas − max(0, pistas − parLeads) × extraLeadPenalty. */
export function computeScore(caseData: CasePackage, session: CaseSession): ScoreBreakdown {
  const { parLeads, extraLeadPenalty } = caseData.meta.masterDetective;
  const leadsUsed = countLeadsUsed(caseData, session.visitedLocationIds);
  const extraLeads = Math.max(0, leadsUsed - parLeads);
  const leadPenalty = extraLeads * extraLeadPenalty;

  let primaryPoints = 0;
  let bonusPoints = 0;
  for (const q of caseData.solution.questions) {
    if (isQuestionCorrect(q, session)) {
      if (q.tier === 'primary') primaryPoints += q.weight;
      else bonusPoints += q.weight;
    }
  }
  const questionPoints = primaryPoints + bonusPoints;
  return {
    leadsUsed,
    extraLeads,
    leadPenalty,
    primaryPoints,
    bonusPoints,
    questionPoints,
    finalScore: questionPoints - leadPenalty,
  };
}
