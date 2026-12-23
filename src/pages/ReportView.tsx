import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Lock,
  RotateCcw,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import type { CasePackage, SolutionQuestion } from '../types/case';
import type { CaseSession, ReportStage } from '../types/session';
import { FormField, Paper, Stamp } from '../components/paper';
import { RichText } from '../components/RichText';
import { computeScore, isQuestionCorrect } from '../services/scoring';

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
  onExitToOperations: () => void;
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
  onExitToOperations,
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

  const isCorrect = (q: SolutionQuestion): boolean => isQuestionCorrect(q, session);
  const scoreBreakdown = useMemo(
    () => computeScore(caseData, session),
    [caseData, session]
  );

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

  const approved = scoreBreakdown.finalScore >= targetScore * 0.7;
  const matchedOrBeatMaster = scoreBreakdown.finalScore >= targetScore;

  return (
    <div className="space-y-6">
      {/* Official Inquiry Closure Form (Sulfite Paper on the Dark Desk) */}
      <Paper variant="sulfite" clip className="px-5 pb-9 pt-9 sm:px-9">
        {/* Form Masthead */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-4">
          <div>
            <p className="form-label">
              {meta.author} · {meta.city}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-[0.05em] text-ink sm:text-3xl">
              Relatório Final de Encerramento
            </h2>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
              PROT. {meta.caseNumber}/ENC · {meta.title}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {session.reportStage === 'completed' ? (
              <>
                <Stamp tone="steel" rotate={-4}>
                  Encerrado
                </Stamp>
                <Stamp tone={approved ? 'steel' : 'red'} rotate={4}>
                  {approved ? 'Aprovado' : 'Revisão Necessária'}
                </Stamp>
              </>
            ) : (
              <Stamp tone="red" rotate={-4}>
                Em instrução
              </Stamp>
            )}
          </div>
        </header>

        {/* Technical Form Header Fields (Diligências, Meta, Penalidade, Alvo) */}
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <FormField
            label="Diligências usadas"
            value={
              <span className={extraLeads > 0 ? 'font-bold text-stamp' : 'font-bold text-ink'}>
                {leadsUsed} {leadsUsed === 1 ? 'diligência' : 'diligências'}
              </span>
            }
            mono
          />
          <FormField
            label={`Meta (${masterName})`}
            value={`${parLeads} ${parLeads === 1 ? 'diligência' : 'diligências'}`}
            mono
          />
          <FormField
            label={`Penalidade (-${extraLeadPenalty} pts/extra)`}
            value={
              <span className={leadPenalty > 0 ? 'font-bold text-stamp' : 'font-bold text-steel'}>
                {leadPenalty > 0 ? `-${leadPenalty} pts (${extraLeads} extra)` : '0 pts (na meta)'}
              </span>
            }
            mono
          />
          <FormField label="Pontuação de referência" value={`${targetScore} pts`} mono />
        </div>

        {/* ============ STAGE 1: LOCKED (Anti-spoiler gate) ============ */}
        {session.reportStage === 'locked' && (
          <div className="mt-8 border border-ink bg-paper-kraft/30 p-5 sm:p-7">
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center border-2 border-ink bg-paper-sulfite text-ink">
                <Lock className="h-5 w-5" />
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold uppercase tracking-wide text-ink">
                Encerramento do Inquérito
              </h3>
              <p className="mt-2.5 text-[0.98rem] leading-relaxed text-ink">
                Ao prosseguir, você responderá a{' '}
                <strong>
                  {primaryQuestions.length}{' '}
                  {primaryQuestions.length === 1 ? 'questão principal' : 'questões principais'}
                </strong>
                {bonusQuestions.length > 0 && (
                  <>
                    {' '}
                    e{' '}
                    <strong>
                      {bonusQuestions.length}{' '}
                      {bonusQuestions.length === 1 ? 'questão bônus' : 'questões bônus'}
                    </strong>
                  </>
                )}
                . Cada diligência acima da meta de{' '}
                <strong className="font-mono">{parLeads}</strong> desconta{' '}
                <strong className="font-mono text-stamp">-{extraLeadPenalty} pts</strong>.
              </p>

              {extraLeads > 0 && (
                <div className="mt-4 inline-flex items-center gap-2 border border-stamp bg-stamp/10 px-3.5 py-2 font-mono text-xs text-stamp">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    Você ultrapassou a meta em {extraLeads}{' '}
                    {extraLeads === 1 ? 'diligência' : 'diligências'} (-{leadPenalty} pts).
                  </span>
                </div>
              )}

              {!confirmingStart ? (
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setConfirmingStart(true)}
                    className="inline-flex cursor-pointer items-center gap-2 bg-ink px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-paper-sulfite transition hover:bg-asphalt-800"
                  >
                    <ClipboardCheck className="h-4 w-4 text-brass-400" />
                    Encerrar e Responder Relatório
                  </button>
                </div>
              ) : (
                <div className="mt-6 border-2 border-ink bg-paper-sulfite p-4 text-left">
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-stamp" />
                    <div className="space-y-1">
                      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                        Confirmar abertura do questionário final
                      </p>
                      <p className="text-xs leading-relaxed text-ink-soft">
                        Conclua todas as visitas desejadas antes de enviar o relatório e revelar
                        a resolução oficial de {masterName}.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmingStart(false)}
                      className="cursor-pointer border border-ink px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-ink hover:bg-paper-kraft/50"
                    >
                      Continuar Investigando
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmingStart(false);
                        onChangeReportStage('answering');
                      }}
                      className="cursor-pointer bg-stamp px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-paper-sulfite hover:bg-crimson-600"
                    >
                      Sim, Responder Agora
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============ STAGE 2: ANSWERING ============ */}
        {session.reportStage === 'answering' && (
          <div className="mt-7 space-y-8">
            <QuestionGroup
              sectionNumber="I"
              title="Questões Principais"
              subtitle="Compõem a pontuação central de fechamento do inquérito"
              questions={primaryQuestions}
              answers={session.answers}
              onAnswerChange={onAnswerChange}
            />

            {bonusQuestions.length > 0 && (
              <QuestionGroup
                sectionNumber="II"
                title="Questões Bônus"
                subtitle="Pontuação adicional por deduções complementares"
                questions={bonusQuestions}
                answers={session.answers}
                onAnswerChange={onAnswerChange}
                isBonus
              />
            )}

            <div className="flex flex-col gap-3 border-t-2 border-ink pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => onChangeReportStage('locked')}
                className="cursor-pointer border border-ink bg-transparent px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-ink transition hover:bg-paper-kraft/50"
              >
                Voltar à Investigação
              </button>

              <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                {!allPrimaryAnswered && (
                  <span className="text-center font-mono text-[11px] text-stamp sm:text-right">
                    Responda todas as questões principais para prosseguir.
                  </span>
                )}
                <button
                  type="button"
                  disabled={!allPrimaryAnswered}
                  onClick={handleProceedFromAnswering}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 bg-ink px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-paper-sulfite transition hover:bg-asphalt-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ClipboardCheck className="h-4 w-4 text-brass-400" />
                  {selfEvalQuestions.length > 0
                    ? 'Avançar para Conferência'
                    : 'Protocolar e Ver Resolução'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============ STAGE 3: SELF EVALUATING ============ */}
        {session.reportStage === 'self_evaluating' && (
          <div className="mt-7 space-y-6">
            <div className="border-l-4 border-tape bg-tape/15 px-4 py-3.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
                Etapa de Autoavaliação Assistida
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                Compare sua resposta dissertativa com o gabarito oficial abaixo e indique se a
                sua fundamentação cobriu o ponto central.
              </p>
            </div>

            {selfEvalQuestions.map((q) => {
              const playerAnswer = session.answers[q.id]?.trim();
              const currentEval = session.selfEvaluations[q.id];

              return (
                <div key={q.id} className="space-y-4 border border-ink bg-paper-sulfite/50 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-rule pb-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                      {q.tier === 'bonus' ? 'Questão Bônus' : 'Questão Principal'}
                    </span>
                    <span className="bg-ink px-2 py-0.5 font-mono text-[11px] font-semibold text-paper-sulfite">
                      +{q.weight} PTS
                    </span>
                  </div>

                  <h4 className="font-display text-lg font-semibold uppercase tracking-wide text-ink">
                    {q.prompt}
                  </h4>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="border border-paper-rule bg-paper-sulfite p-3.5">
                      <p className="form-label">Sua Resposta</p>
                      <p className="mt-1.5 font-mono text-sm leading-relaxed text-ink">
                        {playerAnswer || (
                          <span className="italic text-ink-soft">(Sem resposta informada)</span>
                        )}
                      </p>
                    </div>

                    <div className="border border-steel bg-steel/10 p-3.5">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-steel">
                        Gabarito Oficial
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink">
                        {q.expectedAnswer}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelfEvaluationChange(q.id, true)}
                      className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 border-2 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider transition ${
                        currentEval === true
                          ? 'border-steel bg-steel text-paper-sulfite'
                          : 'border-ink/40 bg-transparent text-ink hover:border-steel'
                      }`}
                    >
                      <Check className="h-4 w-4" />
                      Acertei (+{q.weight} pts)
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelfEvaluationChange(q.id, false)}
                      className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 border-2 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider transition ${
                        currentEval === false
                          ? 'border-stamp bg-stamp text-paper-sulfite'
                          : 'border-ink/40 bg-transparent text-ink hover:border-stamp'
                      }`}
                    >
                      <X className="h-4 w-4" />
                      Não acertei (0 pts)
                    </button>
                  </div>
                </div>
              );
            })}

            <div className="flex justify-end border-t-2 border-ink pt-4">
              <button
                type="button"
                disabled={!allSelfEvaluated}
                onClick={onCompleteReport}
                className="inline-flex cursor-pointer items-center gap-2 bg-ink px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-paper-sulfite transition hover:bg-asphalt-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Award className="h-4 w-4 text-brass-400" />
                Finalizar e Calcular Pontuação
              </button>
            </div>
          </div>
        )}

        {/* ============ STAGE 4: COMPLETED ============ */}
        {session.reportStage === 'completed' && (
          <div className="mt-7 space-y-8">
            {/* Official Score Summary Table */}
            <section className="border-2 border-ink bg-paper-kraft/40 p-5 sm:p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-steel">
                    {matchedOrBeatMaster
                      ? scoreBreakdown.finalScore > targetScore
                        ? `Desempenho superior a ${masterName}`
                        : `Desempenho equivalente a ${masterName}`
                      : approved
                      ? 'Parecer: Inquérito Aprovado'
                      : 'Parecer: Revisão Recomendada'}
                  </p>
                  <h3 className="font-display text-3xl font-bold uppercase tracking-wide text-ink sm:text-4xl">
                    Pontuação Final:{' '}
                    <span className="font-mono text-stamp">
                      {scoreBreakdown.finalScore} pts
                    </span>
                  </h3>
                  <p className="text-sm text-ink-soft">
                    Referência de <strong className="text-ink">{masterName}</strong>:{' '}
                    <span className="font-mono font-semibold text-ink">{targetScore} pts</span>{' '}
                    em <span className="font-mono font-semibold text-ink">{parLeads}</span>{' '}
                    {parLeads === 1 ? 'diligência' : 'diligências'}. Você utilizou{' '}
                    <span className="font-mono font-semibold text-ink">{leadsUsed}</span>.
                  </p>
                </div>

                <dl className="min-w-64 border border-ink bg-paper-sulfite font-mono text-xs">
                  <div className="flex justify-between gap-4 border-b border-paper-rule px-3.5 py-2">
                    <dt className="text-ink-soft">Questões Principais</dt>
                    <dd className="font-semibold text-ink">+{scoreBreakdown.primaryPoints}</dd>
                  </div>
                  {bonusQuestions.length > 0 && (
                    <div className="flex justify-between gap-4 border-b border-paper-rule px-3.5 py-2">
                      <dt className="text-ink-soft">Questões Bônus</dt>
                      <dd className="font-semibold text-steel">+{scoreBreakdown.bonusPoints}</dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 border-b border-ink px-3.5 py-2">
                    <dt className="text-ink-soft">
                      Extras ({extraLeads} × {extraLeadPenalty})
                    </dt>
                    <dd className={leadPenalty > 0 ? 'font-semibold text-stamp' : 'text-steel'}>
                      {leadPenalty > 0 ? `-${leadPenalty}` : '0'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 bg-ink px-3.5 py-2 text-sm font-bold text-paper-sulfite">
                    <dt>TOTAL FINAL</dt>
                    <dd className="text-brass-300">{scoreBreakdown.finalScore} PTS</dd>
                  </div>
                </dl>
              </div>
            </section>

            {/* Official Resolution Summary */}
            <section>
              <h3 className="border-b-2 border-ink pb-2 font-display text-xl font-bold uppercase tracking-wide text-ink">
                1. Resolução Oficial — {masterName}
              </h3>
              <div className="mt-4">
                <RichText text={solution.summary} tone="ink" className="text-[1.03rem] leading-[1.8] text-ink" />
              </div>
            </section>

            {/* Commented Answer Key */}
            <section className="space-y-3.5">
              <h3 className="border-b-2 border-ink pb-2 font-display text-xl font-bold uppercase tracking-wide text-ink">
                2. Conferência do Questionário
              </h3>

              <div className="space-y-3">
                {solution.questions.map((q) => {
                  const correct = isCorrect(q);
                  const selectedOptLabel =
                    q.type === 'single_choice'
                      ? q.options?.find((o) => o.id === session.answers[q.id])?.label
                      : session.answers[q.id];

                  return (
                    <div
                      key={q.id}
                      className={`border-l-4 border border-paper-rule p-4 ${
                        correct
                          ? 'border-l-steel bg-steel/8'
                          : 'border-l-stamp bg-stamp/8'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          {correct ? (
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-steel" />
                          ) : (
                            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-stamp" />
                          )}
                          <div>
                            <p className="font-display text-base font-semibold uppercase tracking-wide text-ink">
                              {q.prompt}
                            </p>
                            <p className="mt-1.5 font-mono text-xs text-ink-soft">
                              Sua resposta:{' '}
                              <strong className="text-ink">
                                {selectedOptLabel || '(Não respondida)'}
                              </strong>
                            </p>
                            <p className="mt-1 text-xs text-ink">
                              <strong className="font-mono uppercase text-steel">
                                Esperado:
                              </strong>{' '}
                              {q.expectedAnswer}
                            </p>
                            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                              {q.explanation}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 px-2 py-0.5 font-mono text-xs font-bold ${
                            correct
                              ? 'bg-steel text-paper-sulfite'
                              : 'bg-stamp text-paper-sulfite'
                          }`}
                        >
                          {correct ? `+${q.weight}` : '0'} PTS
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Side-by-side Trajectory Comparison: Master Path vs Player Path */}
            <section className="space-y-4">
              <h3 className="border-b-2 border-ink pb-2 font-display text-xl font-bold uppercase tracking-wide text-ink">
                3. Comparativo de Trajetória
              </h3>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Master Path */}
                <div className="min-w-0 border border-ink bg-paper-sulfite/60 p-3 sm:p-4">
                  <p className="form-label">Trajetória de Referência</p>
                  <h4 className="mt-0.5 break-words font-display text-lg font-bold uppercase tracking-wide text-ink">
                    Caminho de {masterName} ({solution.masterPath.length} diligências)
                  </h4>

                  <ol className="mt-3 space-y-2.5">
                    {solution.masterPath.map((step, idx) => {
                      const loc = locations[step.locationId];
                      const playerVisited = session.visitedLocationIds.includes(
                        step.locationId
                      );

                      return (
                        <li
                          key={`${step.locationId}-${idx}`}
                          className="min-w-0 border border-paper-rule bg-paper-kraft/30 p-3"
                        >
                          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center bg-ink font-mono text-[10px] font-bold text-paper-sulfite">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span className="shrink-0 font-mono text-xs font-bold text-ink">
                                {loc?.addressCode ?? step.locationId}
                              </span>
                              <span className="min-w-0 break-words text-sm font-semibold text-ink">
                                {loc?.name ?? step.locationId}
                              </span>
                            </div>
                            {playerVisited && (
                              <span className="shrink-0 border border-steel px-1.5 py-0.2 font-mono text-[10px] font-semibold uppercase text-steel">
                                Visitado
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 break-words text-xs leading-relaxed text-ink-soft">
                            {step.reason}
                          </p>
                          {loc && (
                            <button
                              type="button"
                              onClick={() => onOpenLocationReadOnly(loc.id)}
                              className="mt-2 inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-steel hover:underline"
                            >
                              <Compass className="h-3.5 w-3.5 shrink-0" />
                              Abrir autos deste local
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Player Path */}
                <div className="min-w-0 border border-ink bg-paper-sulfite/60 p-3 sm:p-4">
                  <p className="form-label">Diligências Executadas</p>
                  <h4 className="mt-0.5 break-words font-display text-lg font-bold uppercase tracking-wide text-ink">
                    Sua Trajetória ({leadsUsed}{' '}
                    {leadsUsed === 1 ? 'diligência' : 'diligências'})
                  </h4>

                  {session.visitedLocationIds.length === 0 ? (
                    <p className="mt-3 font-mono text-xs text-ink-soft">
                      Inquérito concluído sem diligências registradas.
                    </p>
                  ) : (
                    <ol className="mt-3 divide-y divide-paper-rule border border-paper-rule bg-paper-sulfite">
                      {session.visitedLocationIds.map((locId, idx) => {
                        const loc = locations[locId];
                        if (!loc) return null;
                        const inMasterPath = solution.masterPath.some(
                          (s) => s.locationId === locId
                        );

                        return (
                          <li
                            key={locId}
                            className="flex min-w-0 flex-wrap items-start justify-between gap-2 px-3 py-2.5"
                          >
                            <div className="flex min-w-[min(100%,11rem)] flex-1 items-start gap-2">
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-ink font-mono text-[10px] font-bold text-ink">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-sm font-semibold leading-snug text-ink">
                                  <span className="shrink-0 font-mono text-xs text-ink-soft">
                                    {loc.addressCode}
                                  </span>
                                  <span className="min-w-0 break-words">
                                    {loc.name}
                                  </span>
                                </p>
                                <p className="mt-0.5 font-mono text-[10px] uppercase text-ink-soft">
                                  {loc.countsAsLead ? 'Contou como diligência' : 'Sem custo'}
                                </p>
                              </div>
                            </div>
                            {inMasterPath && (
                              <span className="shrink-0 self-start bg-tape/45 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink">
                                Rota Ideal
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>
              </div>
            </section>

            {/* Official Signatures & Footer Actions */}
            <footer className="border-t-2 border-ink pt-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <div className="h-7 border-b border-ink" />
                  <p className="form-label mt-1">Investigador Responsável</p>
                </div>
                <div>
                  <div className="h-7 border-b border-ink" />
                  <p className="form-label mt-1">Supervisor · {masterName}</p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={onExitToOperations}
                  className="inline-flex cursor-pointer items-center gap-2 bg-ink px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-paper-sulfite transition hover:bg-asphalt-800"
                >
                  <ArrowLeft className="h-4 w-4 text-brass-400" />
                  Voltar ao Mapa dos EUA
                </button>
                <button
                  type="button"
                  onClick={onOpenReset}
                  className="inline-flex cursor-pointer items-center gap-2 border-2 border-ink bg-transparent px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink transition hover:bg-paper-kraft/50"
                >
                  <RotateCcw className="h-4 w-4 text-stamp" />
                  Reiniciar Caso
                </button>
              </div>
            </footer>
          </div>
        )}
      </Paper>
    </div>
  );
};

interface QuestionGroupProps {
  sectionNumber: string;
  title: string;
  subtitle: string;
  questions: SolutionQuestion[];
  answers: Record<string, string>;
  onAnswerChange: (questionId: string, answer: string) => void;
  isBonus?: boolean;
}

const QuestionGroup: React.FC<QuestionGroupProps> = ({
  sectionNumber,
  title,
  subtitle,
  questions,
  answers,
  onAnswerChange,
  isBonus = false,
}) => {
  return (
    <section className="space-y-4">
      <div className="border-b-2 border-ink pb-2">
        <h3 className="font-display text-xl font-bold uppercase tracking-wide text-ink">
          {sectionNumber}. {title}
        </h3>
        <p className="font-mono text-[11px] text-ink-soft">{subtitle}</p>
      </div>

      <div className="space-y-4">
        {questions.map((q, index) => (
          <div key={q.id} className="space-y-3 border border-paper-rule bg-paper-sulfite/60 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                Quesito {String(index + 1).padStart(2, '0')} ·{' '}
                {q.type === 'single_choice'
                  ? 'Escolha única'
                  : 'Resposta dissertativa (autoavaliada)'}
              </span>
              <span
                className={`px-2 py-0.5 font-mono text-[11px] font-bold ${
                  isBonus
                    ? 'bg-tape/60 text-ink'
                    : 'bg-ink text-paper-sulfite'
                }`}
              >
                +{q.weight} PTS
              </span>
            </div>

            <p className="font-display text-lg font-semibold leading-snug tracking-wide text-ink">
              {q.prompt}
            </p>

            {q.type === 'single_choice' && q.options ? (
              <div className="space-y-2">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-start gap-3 border px-3.5 py-2.5 text-sm transition ${
                        selected
                          ? 'border-2 border-ink bg-paper-kraft/70 font-semibold text-ink'
                          : 'border-paper-rule bg-paper-sulfite text-ink hover:border-ink/60 hover:bg-paper-kraft/30'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${q.id}`}
                        value={opt.id}
                        checked={selected}
                        onChange={() => onAnswerChange(q.id, opt.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-[#1A1B1E]"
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
                  placeholder="Redija sua fundamentação técnica e dedutiva..."
                  className="paper-ruled w-full border border-paper-rule bg-paper-sulfite px-3.5 py-1.5 font-mono text-sm leading-[1.85rem] text-ink placeholder:text-ink-soft/75 focus:border-ink focus:outline-none"
                />
                <p className="mt-1.5 font-mono text-[11px] text-ink-soft">
                  Na etapa seguinte você conferirá sua resposta contra o gabarito oficial.
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
