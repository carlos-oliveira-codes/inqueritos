import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Lock,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import type { CasePackage, SolutionQuestion } from '../types/case';
import type { CaseSession, ReportStage } from '../types/session';
import { RichText } from '../components/RichText';

interface ReportViewProps {
  caseData: CasePackage;
  session: CaseSession;
  leadsUsed: number;
  onChangeReportStage: (stage: ReportStage) => void;
  onAnswerChange: (questionId: string, answer: string) => void;
  onSelfEvaluationChange: (questionId: string, isCorrect: boolean) => void;
  onCompleteReport: () => void;
  onOpenLocationReadOnly: (locationId: string) => void;
  onOpenReset: () => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  caseData,
  session,
  leadsUsed,
  onChangeReportStage,
  onAnswerChange,
  onSelfEvaluationChange,
  onCompleteReport,
  onOpenLocationReadOnly,
  onOpenReset,
}) => {
  const [confirmingStart, setConfirmingStart] = useState(false);

  const { meta, solution, locations } = caseData;
  const { name: masterName, parLeads, targetScore, extraLeadPenalty } =
    meta.masterDetective;

  const primaryQuestions = useMemo(
    () => solution.questions.filter((q) => q.tier === 'primary'),
    [solution.questions]
  );
  const bonusQuestions = useMemo(
    () => solution.questions.filter((q) => q.tier === 'bonus'),
    [solution.questions]
  );
  const selfEvalQuestions = useMemo(
    () => solution.questions.filter((q) => q.type === 'self_evaluated'),
    [solution.questions]
  );

  const extraLeads = Math.max(0, leadsUsed - parLeads);
  const leadPenalty = extraLeads * extraLeadPenalty;

  const isQuestionCorrect = (q: SolutionQuestion): boolean => {
    if (q.type === 'single_choice') {
      return Boolean(q.correctOptionId && session.answers[q.id] === q.correctOptionId);
    }
    return session.selfEvaluations[q.id] === true;
  };

  const scoreBreakdown = useMemo(() => {
    let primaryPoints = 0;
    let bonusPoints = 0;
    for (const q of solution.questions) {
      if (isQuestionCorrect(q)) {
        if (q.tier === 'primary') primaryPoints += q.weight;
        else bonusPoints += q.weight;
      }
    }
    const questionPoints = primaryPoints + bonusPoints;
    const finalScore = questionPoints - leadPenalty;
    return {
      primaryPoints,
      bonusPoints,
      questionPoints,
      finalScore,
    };
  }, [solution.questions, session.answers, session.selfEvaluations, leadPenalty]);

  const allPrimaryAnswered = primaryQuestions.every(
    (q) => (session.answers[q.id] ?? '').trim().length > 0
  );

  const allSelfEvaluated = selfEvalQuestions.every(
    (q) => typeof session.selfEvaluations[q.id] === 'boolean'
  );

  const handleProceedFromAnswering = () => {
    if (selfEvalQuestions.length > 0) {
      onChangeReportStage('self_evaluating');
    } else {
      onCompleteReport();
    }
  };

  const getPerformanceVerdict = (score: number): { label: string; tone: string } => {
    if (score > targetScore) {
      return {
        label: `Você superou ${masterName}!`,
        tone: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/15',
      };
    }
    if (score === targetScore) {
      return {
        label: `No nível de ${masterName}!`,
        tone: 'text-brass-300 border-brass-500/45 bg-brass-500/15',
      };
    }
    if (score >= targetScore * 0.7) {
      return {
        label: 'Excelente dedução investigativa',
        tone: 'text-brass-300 border-brass-500/35 bg-brass-500/10',
      };
    }
    return {
      label: 'Caso encerrado — estude o trajeto do mestre',
      tone: 'text-parchment-200 border-parchment-200/20 bg-noir-850',
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brass-400">
          Conclusão do Dossiê
        </p>
        <h2 className="font-editorial text-2xl font-bold text-parchment-50 sm:text-3xl">
          Relatório Final
        </h2>
      </div>

      {/* Leads Telemetry Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="dossier-card rounded-xl p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-parchment-400">
            Pistas Usadas
          </p>
          <p
            className={`mt-1 font-mono text-2xl font-bold ${
              extraLeads > 0 ? 'text-crimson-400' : 'text-brass-300'
            }`}
          >
            {leadsUsed}
          </p>
        </div>

        <div className="dossier-card rounded-xl p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-parchment-400">
            Meta ({masterName})
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-parchment-100">
            {parLeads}
          </p>
        </div>

        <div className="dossier-card rounded-xl p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-parchment-400">
            Penalidade Atual
          </p>
          <p
            className={`mt-1 font-mono text-2xl font-bold ${
              leadPenalty > 0 ? 'text-crimson-400' : 'text-emerald-400'
            }`}
          >
            {leadPenalty > 0 ? `-${leadPenalty}` : '0'} pts
          </p>
        </div>

        <div className="dossier-card rounded-xl p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-parchment-400">
            Alvo do Mestre
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-brass-300">
            {targetScore} pts
          </p>
        </div>
      </section>

      {/* STAGE 1: LOCKED (Anti-spoiler gate) */}
      {session.reportStage === 'locked' && (
        <section className="dossier-card rounded-2xl p-6 sm:p-8">
          <div className="mx-auto max-w-xl text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-brass-500/40 bg-brass-500/12 text-brass-400">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-editorial text-2xl font-bold text-parchment-50">
              Pronto para apresentar suas conclusões?
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-parchment-300">
              Você responderá a{' '}
              <strong className="text-parchment-50">
                {primaryQuestions.length}{' '}
                {primaryQuestions.length === 1 ? 'pergunta principal' : 'perguntas principais'}
              </strong>
              {bonusQuestions.length > 0 && (
                <>
                  {' '}
                  e{' '}
                  <strong className="text-parchment-50">
                    {bonusQuestions.length}{' '}
                    {bonusQuestions.length === 1 ? 'pergunta bônus' : 'perguntas bônus'}
                  </strong>
                </>
              )}
              . Cada pista seguida acima da meta de{' '}
              <span className="font-mono text-parchment-100">{parLeads}</span> desconta{' '}
              <span className="font-mono text-crimson-400">-{extraLeadPenalty} pts</span>.
            </p>

            {extraLeads > 0 && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-crimson-500/35 bg-crimson-500/10 px-3.5 py-2 text-xs text-crimson-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Você seguiu {extraLeads}{' '}
                  {extraLeads === 1 ? 'pista extra' : 'pistas extras'} (-{leadPenalty} pts).
                </span>
              </div>
            )}

            {!confirmingStart ? (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setConfirmingStart(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-brass-500 px-6 py-3 text-sm font-semibold text-noir-950 transition hover:bg-brass-400"
                >
                  <ClipboardCheck className="h-4.5 w-4.5" />
                  Encerrar e Responder Relatório
                </button>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-brass-500/40 bg-noir-950/90 p-4 text-left">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-brass-400" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-parchment-50">
                      Tem certeza de que deseja iniciar o relatório?
                    </p>
                    <p className="text-xs leading-relaxed text-parchment-300">
                      Para evitar spoilers, conclua todas as visitas desejadas antes de
                      avançar para a correção e a resolução oficial de {masterName}.
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmingStart(false)}
                    className="rounded-lg border border-parchment-200/15 bg-noir-850 px-3.5 py-2 text-xs font-medium text-parchment-200 hover:bg-noir-800"
                  >
                    Continuar Investigando
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingStart(false);
                      onChangeReportStage('answering');
                    }}
                    className="rounded-lg bg-brass-500 px-4 py-2 text-xs font-semibold text-noir-950 hover:bg-brass-400"
                  >
                    Sim, Responder Agora
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* STAGE 2: ANSWERING */}
      {session.reportStage === 'answering' && (
        <div className="space-y-6">
          <QuestionGroup
            title="Perguntas Principais"
            subtitle="Compõem a pontuação central do relatório"
            questions={primaryQuestions}
            answers={session.answers}
            onAnswerChange={onAnswerChange}
          />

          {bonusQuestions.length > 0 && (
            <QuestionGroup
              title="Perguntas Bônus"
              subtitle="Concedem pontos extras por detalhes deduzidos"
              questions={bonusQuestions}
              answers={session.answers}
              onAnswerChange={onAnswerChange}
              isBonus
            />
          )}

          <div className="dossier-card flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => onChangeReportStage('locked')}
              className="rounded-xl border border-parchment-200/15 bg-noir-850 px-4 py-2.5 text-sm font-medium text-parchment-300 transition hover:bg-noir-800"
            >
              Voltar à Investigação
            </button>

            <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
              {!allPrimaryAnswered && (
                <span className="text-center text-xs text-parchment-400 sm:text-right">
                  Responda todas as perguntas principais para enviar.
                </span>
              )}
              <button
                type="button"
                disabled={!allPrimaryAnswered}
                onClick={handleProceedFromAnswering}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brass-500 px-5 py-3 text-sm font-semibold text-noir-950 transition hover:bg-brass-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ClipboardCheck className="h-4 w-4" />
                {selfEvalQuestions.length > 0
                  ? 'Avançar para Autoavaliação'
                  : 'Enviar e Ver Resolução'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 3: SELF EVALUATING (for self_evaluated questions) */}
      {session.reportStage === 'self_evaluating' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-brass-500/35 bg-brass-500/10 p-5">
            <h3 className="font-editorial text-xl font-bold text-parchment-50">
              Autoavaliação Assistida
            </h3>
            <p className="mt-1 text-sm text-parchment-200">
              Compare suas respostas dissertativas com o gabarito esperado abaixo e marque
              honestamente se a sua dedução cobriu o ponto principal.
            </p>
          </div>

          {selfEvalQuestions.map((q) => {
            const playerAnswer = session.answers[q.id]?.trim();
            const currentEval = session.selfEvaluations[q.id];

            return (
              <div key={q.id} className="dossier-card rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[11px] uppercase ${
                      q.tier === 'bonus'
                        ? 'bg-brass-500/15 text-brass-300'
                        : 'bg-noir-800 text-parchment-200'
                    }`}
                  >
                    {q.tier === 'bonus' ? 'Bônus' : 'Principal'} • +{q.weight} pts
                  </span>
                </div>

                <h4 className="font-editorial text-lg font-semibold text-parchment-50">
                  {q.prompt}
                </h4>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-parchment-200/12 bg-noir-950/75 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-parchment-400">
                      Sua Resposta
                    </p>
                    <p className="mt-2 font-editorial text-sm leading-relaxed text-parchment-100">
                      {playerAnswer || (
                        <span className="italic text-parchment-400">
                          (Sem resposta informada)
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl border border-brass-500/30 bg-brass-500/8 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-brass-400">
                      Resposta Esperada
                    </p>
                    <p className="mt-2 font-editorial text-sm leading-relaxed text-parchment-50">
                      {q.expectedAnswer}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelfEvaluationChange(q.id, true)}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      currentEval === true
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : 'border-parchment-200/15 bg-noir-850 text-parchment-200 hover:border-emerald-500/40'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                    Acertei (+{q.weight} pts)
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelfEvaluationChange(q.id, false)}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      currentEval === false
                        ? 'border-crimson-400 bg-crimson-500/20 text-crimson-200'
                        : 'border-parchment-200/15 bg-noir-850 text-parchment-200 hover:border-crimson-500/40'
                    }`}
                  >
                    <X className="h-4 w-4" />
                    Não acertei (0 pts)
                  </button>
                </div>
              </div>
            );
          })}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!allSelfEvaluated}
              onClick={onCompleteReport}
              className="inline-flex items-center gap-2 rounded-xl bg-brass-500 px-6 py-3 text-sm font-semibold text-noir-950 transition hover:bg-brass-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Award className="h-4.5 w-4.5" />
              Finalizar e Ver Pontuação
            </button>
          </div>
        </div>
      )}

      {/* STAGE 4: COMPLETED (Scoreboard + Master Detective Resolution) */}
      {session.reportStage === 'completed' && (
        <div className="space-y-6">
          {/* Final Scoreboard */}
          {(() => {
            const verdict = getPerformanceVerdict(scoreBreakdown.finalScore);
            return (
              <section className="dossier-card relative overflow-hidden rounded-2xl p-6 sm:p-8">
                <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${verdict.tone}`}
                    >
                      <Award className="h-3.5 w-3.5" />
                      {verdict.label}
                    </span>
                    <h3 className="font-editorial text-3xl font-bold text-parchment-50 sm:text-4xl">
                      Pontuação Final:{' '}
                      <span className="font-mono text-brass-300">
                        {scoreBreakdown.finalScore} pts
                      </span>
                    </h3>
                    <p className="text-sm text-parchment-300">
                      Referência de <strong className="text-parchment-100">{masterName}</strong>:{' '}
                      <span className="font-mono">{targetScore} pts</span> usando{' '}
                      <span className="font-mono">{parLeads}</span>{' '}
                      {parLeads === 1 ? 'pista' : 'pistas'}. Você usou{' '}
                      <span className="font-mono">{leadsUsed}</span>.
                    </p>
                  </div>

                  {/* Formula breakdown */}
                  <div className="min-w-64 rounded-xl border border-parchment-200/12 bg-noir-950/80 p-4 font-mono text-xs space-y-2">
                    <div className="flex justify-between gap-4 text-parchment-200">
                      <span>Perguntas Principais</span>
                      <span className="text-parchment-50">+{scoreBreakdown.primaryPoints}</span>
                    </div>
                    {bonusQuestions.length > 0 && (
                      <div className="flex justify-between gap-4 text-parchment-200">
                        <span>Perguntas Bônus</span>
                        <span className="text-brass-300">+{scoreBreakdown.bonusPoints}</span>
                      </div>
                    )}
                    <div className="flex justify-between gap-4 text-parchment-300">
                      <span>
                        Pistas extras ({extraLeads} × {extraLeadPenalty})
                      </span>
                      <span className={leadPenalty > 0 ? 'text-crimson-400' : 'text-emerald-400'}>
                        {leadPenalty > 0 ? `-${leadPenalty}` : '0'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-parchment-200/15 pt-2 text-sm font-bold text-brass-300">
                      <span>TOTAL</span>
                      <span>{scoreBreakdown.finalScore} pts</span>
                    </div>
                  </div>
                </div>
              </section>
            );
          })()}

          {/* Master Detective Narrative Resolution */}
          <section className="dossier-card rounded-2xl p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-2.5 border-b border-parchment-200/10 pb-3.5">
              <Sparkles className="h-5 w-5 text-brass-400" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-brass-400">
                  Solução Oficial
                </p>
                <h3 className="font-editorial text-xl font-bold text-parchment-50 sm:text-2xl">
                  A Resolução de {masterName}
                </h3>
              </div>
            </div>
            <RichText text={solution.summary} />
          </section>

          {/* Answer Key Breakdown */}
          <section className="dossier-card rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="font-editorial text-xl font-bold text-parchment-50">
              Gabarito das Perguntas
            </h3>

            <div className="space-y-3.5">
              {solution.questions.map((q) => {
                const correct = isQuestionCorrect(q);
                const selectedOptLabel =
                  q.type === 'single_choice'
                    ? q.options?.find((o) => o.id === session.answers[q.id])?.label
                    : session.answers[q.id];

                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-4 ${
                      correct
                        ? 'border-emerald-500/30 bg-emerald-500/8'
                        : 'border-crimson-500/30 bg-crimson-500/8'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        {correct ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                        ) : (
                          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-crimson-400" />
                        )}
                        <div>
                          <p className="font-editorial text-base font-semibold text-parchment-50">
                            {q.prompt}
                          </p>
                          <p className="mt-1.5 text-xs text-parchment-300">
                            <span className="text-parchment-400">Sua resposta:</span>{' '}
                            <strong className="text-parchment-100">
                              {selectedOptLabel || '(Não respondida)'}
                            </strong>
                          </p>
                          <p className="mt-1 text-xs text-parchment-200">
                            <span className="text-brass-400">Resposta esperada:</span>{' '}
                            {q.expectedAnswer}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-parchment-300">
                            {q.explanation}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                          correct
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-crimson-500/20 text-crimson-300'
                        }`}
                      >
                        {correct ? `+${q.weight}` : '0'} pts
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Trajectory Comparison: Master Path vs Player Timeline */}
          <section className="grid gap-6 lg:grid-cols-2">
            {/* Master Path */}
            <div className="dossier-card rounded-2xl p-5 sm:p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass-400">
                Trajetória Ideal
              </p>
              <h3 className="mt-0.5 font-editorial text-xl font-bold text-parchment-50">
                Caminho de {masterName}
              </h3>

              <ol className="mt-4 space-y-3">
                {solution.masterPath.map((step, idx) => {
                  const loc = locations[step.locationId];
                  const playerVisited = session.visitedLocationIds.includes(step.locationId);
                  return (
                    <li
                      key={`${step.locationId}-${idx}`}
                      className="rounded-xl border border-brass-500/25 bg-noir-950/75 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass-500/20 font-mono text-xs font-bold text-brass-300">
                            {idx + 1}
                          </span>
                          <span className="font-mono text-xs font-semibold text-brass-300">
                            {loc?.addressCode ?? step.locationId}
                          </span>
                          <span className="text-sm font-semibold text-parchment-50">
                            {loc?.name ?? step.locationId}
                          </span>
                        </div>
                        {playerVisited && (
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                            Visitado
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-parchment-300">
                        {step.reason}
                      </p>
                      {loc && (
                        <button
                          type="button"
                          onClick={() => onOpenLocationReadOnly(loc.id)}
                          className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-brass-400 hover:text-brass-300"
                        >
                          <Compass className="h-3.5 w-3.5" />
                          Ler pista deste local
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Player Path */}
            <div className="dossier-card rounded-2xl p-5 sm:p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-parchment-400">
                Sua Trajetória
              </p>
              <h3 className="mt-0.5 font-editorial text-xl font-bold text-parchment-50">
                Locais que Você Visitou ({leadsUsed} {leadsUsed === 1 ? 'pista' : 'pistas'})
              </h3>

              {session.visitedLocationIds.length === 0 ? (
                <p className="mt-4 text-sm text-parchment-400">
                  Você concluiu o caso sem visitar nenhum local.
                </p>
              ) : (
                <ol className="mt-4 space-y-2.5">
                  {session.visitedLocationIds.map((locId, idx) => {
                    const loc = locations[locId];
                    if (!loc) return null;
                    const inMasterPath = solution.masterPath.some(
                      (s) => s.locationId === locId
                    );
                    return (
                      <li
                        key={locId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-parchment-200/10 bg-noir-950/75 px-4 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-parchment-200/15 font-mono text-xs text-parchment-300">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-parchment-100">
                              <span className="mr-1.5 font-mono text-xs text-brass-300">
                                {loc.addressCode}
                              </span>
                              {loc.name}
                            </p>
                            <p className="text-[11px] text-parchment-400">
                              {loc.countsAsLead ? 'Contou como pista' : 'Sem custo de pista'}
                            </p>
                          </div>
                        </div>
                        {inMasterPath && (
                          <span className="shrink-0 rounded bg-brass-500/15 px-2 py-0.5 font-mono text-[10px] text-brass-300">
                            Trilha do Mestre
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </section>

          {/* Reset Action */}
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={onOpenReset}
              className="inline-flex items-center gap-2 rounded-xl border border-parchment-200/15 bg-noir-850 px-5 py-3 text-sm font-medium text-parchment-200 transition hover:border-brass-500/40 hover:text-brass-300"
            >
              <RotateCcw className="h-4 w-4" />
              Reiniciar Caso e Jogar Novamente
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface QuestionGroupProps {
  title: string;
  subtitle: string;
  questions: SolutionQuestion[];
  answers: Record<string, string>;
  onAnswerChange: (questionId: string, answer: string) => void;
  isBonus?: boolean;
}

const QuestionGroup: React.FC<QuestionGroupProps> = ({
  title,
  subtitle,
  questions,
  answers,
  onAnswerChange,
  isBonus = false,
}) => {
  return (
    <section className="space-y-4">
      <div>
        <h3 className="font-editorial text-xl font-bold text-parchment-50">{title}</h3>
        <p className="text-xs text-parchment-400">{subtitle}</p>
      </div>

      <div className="space-y-4">
        {questions.map((q, index) => (
          <div key={q.id} className="dossier-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-parchment-400">
                Questão {index + 1} •{' '}
                {q.type === 'single_choice' ? 'Escolha única' : 'Resposta aberta (autoavaliada)'}
              </span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                  isBonus
                    ? 'bg-brass-500/15 text-brass-300'
                    : 'bg-noir-800 text-parchment-100'
                }`}
              >
                +{q.weight} pts
              </span>
            </div>

            <p className="font-editorial text-lg font-semibold leading-snug text-parchment-50">
              {q.prompt}
            </p>

            {q.type === 'single_choice' && q.options ? (
              <div className="space-y-2">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                        selected
                          ? 'border-brass-400 bg-brass-500/14 text-parchment-50'
                          : 'border-parchment-200/12 bg-noir-950/65 text-parchment-200 hover:border-parchment-200/25 hover:bg-noir-850/70'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${q.id}`}
                        value={opt.id}
                        checked={selected}
                        onChange={() => onAnswerChange(q.id, opt.id)}
                        className="h-4 w-4 accent-[#cc9d4c]"
                      />
                      <span className="leading-snug">{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <div>
                <textarea
                  rows={4}
                  value={answers[q.id] ?? ''}
                  onChange={(e) => onAnswerChange(q.id, e.target.value)}
                  placeholder="Escreva sua explicação dedutiva aqui..."
                  className="w-full rounded-xl border border-parchment-200/15 bg-noir-950/85 p-3.5 font-editorial text-base leading-relaxed text-parchment-100 placeholder:font-sans placeholder:text-sm placeholder:text-parchment-400/70 focus:border-brass-400/60 focus:outline-none"
                />
                <p className="mt-1.5 text-xs text-parchment-400">
                  Na etapa seguinte você comparará sua resposta com o gabarito oficial.
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
