import React, { useState } from 'react';
import { ArrowLeft, BadgeCheck, KeyRound, PlusSquare, Wifi } from 'lucide-react';
import { SvgDefs } from '../components/paper';
import {
  type TeamSize,
  getAvailableTeamSizes,
  getRoleSet,
} from '../data/roles';

interface MultiplayerLobbyScreenProps {
  /** Máximo de jogadores do caso de teste (Albuquerque). */
  maxPlayers: number;
  loading: boolean;
  error: string | null;
  onBack: () => void;
  onSimulate: (teamSize: TeamSize, roleId: string) => void;
}

const SyncTag: React.FC = () => (
  <span className="inline-flex items-center gap-1 border border-brass-500/60 bg-brass-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-brass-300">
    <Wifi className="h-3 w-3" />
    Sincronização Online — Próxima Etapa
  </span>
);

export const MultiplayerLobbyScreen: React.FC<MultiplayerLobbyScreenProps> = ({
  maxPlayers,
  loading,
  error,
  onBack,
  onSimulate,
}) => {
  const sizes = getAvailableTeamSizes(maxPlayers).filter((n) => n <= 3 || maxPlayers >= n);
  const [teamSize, setTeamSize] = useState<TeamSize>(sizes.includes(3) ? 3 : sizes[0]);
  const roles = getRoleSet(teamSize);
  const [roleId, setRoleId] = useState<string>(roles[0].id);

  const effectiveRoleId = roles.some((r) => r.id === roleId) ? roleId : roles[0].id;

  const handleSize = (n: TeamSize) => {
    setTeamSize(n);
    setRoleId(getRoleSet(n)[0].id);
  };

  return (
    <div className="flex min-h-dvh flex-col text-parchment-100">
      <SvgDefs />
      <div className="tape-stripe" />
      <header className="border-b border-asphalt-700 bg-asphalt-900">
        <div className="mx-auto w-full max-w-4xl px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="mb-1.5 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-parchment-400 transition hover:text-brass-300"
          >
            <ArrowLeft className="h-3 w-3" />
            Tela Inicial
          </button>
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-steel-400">
            Força-Tarefa · Multiplayer
          </p>
          <h1 className="font-display text-2xl font-bold uppercase tracking-[0.08em] text-parchment-50 sm:text-3xl">
            Lobby da Força-Tarefa
          </h1>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="border border-asphalt-700 bg-asphalt-900 p-4 opacity-90">
            <PlusSquare className="h-5 w-5 text-steel-400" />
            <h2 className="mt-2 font-display text-lg font-semibold uppercase tracking-wide">
              Criar Sala
            </h2>
            <p className="mt-1 text-sm text-parchment-300">
              Abra uma sala e convide sua equipe com um código.
            </p>
            <div className="mt-3">
              <SyncTag />
            </div>
            <button
              type="button"
              disabled
              className="mt-3 w-full cursor-not-allowed border border-asphalt-600 bg-asphalt-850 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-parchment-400"
            >
              Indisponível
            </button>
          </section>

          <section className="border border-asphalt-700 bg-asphalt-900 p-4 opacity-90">
            <KeyRound className="h-5 w-5 text-steel-400" />
            <h2 className="mt-2 font-display text-lg font-semibold uppercase tracking-wide">
              Entrar com Código
            </h2>
            <input
              disabled
              placeholder="CÓDIGO DA SALA"
              className="mt-2 w-full cursor-not-allowed border border-asphalt-600 bg-asphalt-950 px-3 py-2 font-mono text-xs uppercase tracking-[0.2em] text-parchment-400 placeholder:text-parchment-400/60"
            />
            <div className="mt-3">
              <SyncTag />
            </div>
          </section>
        </div>

        <section className="paper paper-kraft relative px-5 pb-5 pt-5">
          <span className="absolute right-3 top-3 h-3 w-3 rounded-full bg-asphalt-900 ring-2 ring-paper-kraft-dark" />
          <p className="form-label">Ferramenta de desenvolvimento</p>
          <h2 className="mt-1 font-display text-xl font-bold uppercase tracking-wide text-ink">
            Simular Função (Teste Local)
          </h2>
          <p className="mt-1 text-sm text-ink">
            Abre o caso de Albuquerque já com as restrições reais da função escolhida. O progresso
            é compartilhado com o modo Solo neste aparelho.
          </p>

          <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
            1 · Número de jogadores
          </p>
          <div className="mt-1.5 flex gap-2">
            {sizes.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleSize(n)}
                className={`cursor-pointer border-2 border-ink px-4 py-2 font-mono text-sm font-bold ${
                  teamSize === n ? 'bg-ink text-paper-sulfite' : 'bg-paper-sulfite/70 text-ink'
                }`}
              >
                {n} jogadores
              </button>
            ))}
          </div>

          <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
            2 · Função
          </p>
          <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRoleId(r.id)}
                className={`cursor-pointer border-2 px-3 py-2.5 text-left ${
                  effectiveRoleId === r.id
                    ? 'border-stamp bg-paper-sulfite text-ink'
                    : 'border-ink/40 bg-paper-sulfite/50 text-ink hover:border-ink'
                }`}
              >
                <span className="flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wide">
                  <BadgeCheck className="h-4 w-4 text-stamp" />
                  {r.label}
                </span>
                <span className="mt-0.5 block text-xs text-ink-soft">{r.description}</span>
                <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft">
                  Acesso: {r.docTypes.join(', ')}
                  {r.newspaper ? ' + jornal' : ''}
                </span>
              </button>
            ))}
          </div>

          {error && (
            <p className="mt-3 border border-stamp px-3 py-2 text-sm text-stamp">{error}</p>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => onSimulate(teamSize, effectiveRoleId)}
            className="mt-5 w-full bg-ink px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-paper-sulfite transition hover:bg-asphalt-800 disabled:opacity-60 sm:w-auto"
          >
            {loading ? 'Abrindo autos…' : 'Abrir Caso de Albuquerque com esta Função'}
          </button>
        </section>
      </main>
    </div>
  );
};
