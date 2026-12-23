import React from 'react';
import { ChevronRight, Fingerprint, ShieldAlert, Users } from 'lucide-react';
import { SvgDefs } from '../components/paper';

interface StartScreenProps {
  onSolo: () => void;
  onTaskForce: () => void;
}

interface ModeCardProps {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  cta: string;
  icon: React.ReactNode;
  accent: 'brass' | 'steel';
  onClick: () => void;
}

const ModeCard: React.FC<ModeCardProps> = ({
  index,
  title,
  subtitle,
  description,
  cta,
  icon,
  accent,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="paper paper-kraft group relative flex w-full cursor-pointer flex-col px-5 pb-4 pt-5 text-left transition hover:-translate-y-0.5 hover:shadow-[0_14px_26px_-10px_rgba(0,0,0,0.9)]"
  >
    <span className="absolute right-3 top-3 h-3 w-3 rounded-full bg-asphalt-900 ring-2 ring-paper-kraft-dark" />
    <p className="form-label">
      Modalidade nº <span className="font-semibold text-ink">{index}</span>
    </p>
    <div className="mt-2 flex items-center gap-3">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink ${
          accent === 'brass' ? 'bg-brass-500' : 'bg-steel-400'
        } text-ink`}
      >
        {icon}
      </span>
      <div>
        <h2 className="font-display text-xl font-bold uppercase leading-tight tracking-wide text-ink sm:text-2xl">
          {title}
        </h2>
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-soft">
          {subtitle}
        </p>
      </div>
    </div>
    <p className="mt-3 text-sm leading-relaxed text-ink">{description}</p>
    <span className="mt-4 inline-flex items-center gap-1 self-start bg-ink px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-paper-sulfite transition group-hover:bg-asphalt-800">
      {cta}
      <ChevronRight className="h-3.5 w-3.5 text-brass-400" />
    </span>
  </button>
);

export const StartScreen: React.FC<StartScreenProps> = ({ onSolo, onTaskForce }) => (
  <div className="flex min-h-dvh flex-col text-parchment-100">
    <SvgDefs />
    <div className="tape-stripe" />

    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-10 sm:px-6">
      <div className="text-center">
        <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-steel-400">
          <ShieldAlert className="h-3.5 w-3.5 text-brass-400" />
          Divisão de Investigação · Acesso Autorizado
        </p>
        <h1 className="mt-3 font-display text-5xl font-bold uppercase tracking-[0.1em] text-parchment-50 sm:text-7xl">
          INQUÉRITOS
        </h1>
        <div className="mx-auto mt-4 h-px w-40 bg-brass-500/60" />
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-parchment-300 sm:text-sm">
          Sistema de Casos Arquivados · Central de Investigação Criminal
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        <ModeCard
          index="01"
          title="Investigação Solo"
          subtitle="Acesso completo aos autos"
          description="Entre na Central de Operações, escolha um escritório de campo no mapa dos EUA e conduza o inquérito sozinho, com todos os documentos liberados."
          cta="Entrar na Central"
          icon={<Fingerprint className="h-5 w-5" />}
          accent="brass"
          onClick={onSolo}
        />
        <ModeCard
          index="02"
          title="Força-Tarefa"
          subtitle="Multiplayer · funções assimétricas"
          description="Divida o caso com sua equipe: cada função enxerga apenas parte dos autos. Abra o lobby para formar a sala ou testar uma função localmente."
          cta="Abrir Lobby"
          icon={<Users className="h-5 w-5" />}
          accent="steel"
          onClick={onTaskForce}
        />
      </div>
    </main>

    <footer className="border-t border-asphalt-700 bg-asphalt-900 px-4 py-2.5 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-parchment-400">
      <span className="cursor-block">Terminal pronto</span>
    </footer>
  </div>
);
