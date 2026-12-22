import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  MapPin,
  Search,
  Star,
  X,
} from 'lucide-react';
import type { CasePackage, DirectoryCategory } from '../types/case';
import type { CaseSession } from '../types/session';
import {
  CATEGORY_LABELS,
  CATEGORY_SINGULAR_LABELS,
  LOCATION_TYPE_LABELS,
  normalizeForSearch,
} from '../utils/text';

interface DirectoryViewProps {
  caseData: CasePackage;
  session: CaseSession;
  onRequestVisitLocation: (locationId: string) => void;
  onViewOnMap: (locationId: string) => void;
}

type CategoryFilter = 'all' | DirectoryCategory;

const CATEGORIES: CategoryFilter[] = [
  'all',
  'person',
  'business',
  'institution',
  'informant',
];

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  caseData,
  session,
  onRequestVisitLocation,
  onViewOnMap,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');

  const normalizedQuery = normalizeForSearch(query);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: caseData.directory.length,
      person: 0,
      business: 0,
      institution: 0,
      informant: 0,
    };
    for (const entry of caseData.directory) {
      counts[entry.category] += 1;
    }
    return counts;
  }, [caseData.directory]);

  const filteredEntries = useMemo(() => {
    return caseData.directory.filter((entry) => {
      if (category !== 'all' && entry.category !== category) {
        return false;
      }
      if (!normalizedQuery) return true;

      const haystack = [
        entry.name,
        entry.description,
        entry.addressCode,
        entry.district,
        ...(entry.aliases ?? []),
      ]
        .map(normalizeForSearch)
        .join(' ');

      return haystack.includes(normalizedQuery);
    });
  }, [caseData.directory, category, normalizedQuery]);

  // Direct address code lookup (even if an address exists in locations but not listed in directory)
  const directLocationMatch = useMemo(() => {
    if (!normalizedQuery || normalizedQuery.length < 2) return null;
    const compactQuery = normalizedQuery.replace(/[\s-]+/g, '');
    const matched = Object.values(caseData.locations).find((loc) => {
      const compactCode = normalizeForSearch(loc.addressCode).replace(/[\s-]+/g, '');
      const compactId = normalizeForSearch(loc.id).replace(/[\s-]+/g, '');
      return compactCode === compactQuery || compactId === compactQuery;
    });
    if (!matched) return null;
    const alreadyInFiltered = filteredEntries.some((e) => e.locationId === matched.id);
    return alreadyInFiltered ? null : matched;
  }, [normalizedQuery, caseData.locations, filteredEntries]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brass-400">
          Índice Oficial • {caseData.meta.city}
        </p>
        <h2 className="font-editorial text-2xl font-bold text-parchment-50 sm:text-3xl">
          Diretório de Endereços
        </h2>
        <p className="mt-1 text-sm text-parchment-400">
          Pesquise por nome, profissão, código (ex.:{' '}
          <span className="font-mono text-parchment-200">
            {caseData.directory[0]?.addressCode ?? '12 WC'}
          </span>
          ) ou apelidos. Você sempre confirmará antes de gastar uma pista.
        </p>
      </div>

      {/* Search & Filter Panel */}
      <div className="dossier-card rounded-2xl p-4 space-y-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-parchment-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar nome, descrição, código de endereço ou apelido..."
            aria-label="Buscar no diretório"
            className="w-full rounded-xl border border-parchment-200/15 bg-noir-950/90 py-3 pl-10 pr-10 text-sm text-parchment-100 placeholder:text-parchment-400/70 focus:border-brass-400/60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-parchment-400 hover:bg-noir-800 hover:text-parchment-100"
              aria-label="Limpar busca"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const count = categoryCounts[cat];
            if (cat !== 'all' && count === 0) return null;
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-brass-500/50 bg-brass-500/15 text-brass-300'
                    : 'border-parchment-200/12 bg-noir-950/60 text-parchment-300 hover:bg-noir-850 hover:text-parchment-100'
                }`}
              >
                <span>{cat === 'all' ? 'Todos' : CATEGORY_LABELS[cat]}</span>
                <span
                  className={`font-mono text-[10px] ${
                    active ? 'text-brass-200' : 'text-parchment-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Direct Address Code Match */}
      {directLocationMatch && (
        <div className="rounded-2xl border border-brass-500/40 bg-brass-500/10 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-brass-300">
                Consulta Direta por Código de Endereço
              </p>
              <h3 className="mt-1 font-editorial text-lg font-semibold text-parchment-50">
                {directLocationMatch.addressCode} — {directLocationMatch.name}
              </h3>
              <p className="text-xs text-parchment-300">
                Distrito {directLocationMatch.district} •{' '}
                {LOCATION_TYPE_LABELS[directLocationMatch.type]}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onViewOnMap(directLocationMatch.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-parchment-200/15 bg-noir-900 px-3 py-2 text-xs font-medium text-parchment-200 hover:bg-noir-850"
              >
                <MapPin className="h-3.5 w-3.5 text-brass-400" />
                Mapa
              </button>
              <button
                type="button"
                onClick={() => onRequestVisitLocation(directLocationMatch.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brass-500 px-3.5 py-2 text-xs font-semibold text-noir-950 hover:bg-brass-400"
              >
                <Compass className="h-3.5 w-3.5" />
                {session.visitedLocationIds.includes(directLocationMatch.id)
                  ? 'Rever Pista'
                  : 'Visitar Endereço'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results List */}
      {filteredEntries.length === 0 ? (
        <div className="dossier-card rounded-2xl p-10 text-center">
          <p className="font-editorial text-lg text-parchment-200">
            Nenhum registro encontrado no diretório.
          </p>
          <p className="mt-1 text-xs text-parchment-400">
            Tente outro termo, sobrenome, distrito ou código de endereço.
          </p>
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {filteredEntries.map((entry) => {
            const loc = caseData.locations[entry.locationId];
            const isVisited = session.visitedLocationIds.includes(entry.locationId);
            const isStarred = session.starredLocationIds.includes(entry.locationId);
            const isStarting = caseData.meta.startingLocationId === entry.locationId;

            return (
              <article
                key={entry.id}
                className={`dossier-card flex flex-col justify-between rounded-2xl p-4 sm:p-5 transition hover:border-brass-500/35 ${
                  isVisited ? 'border-emerald-500/20' : ''
                }`}
              >
                <div>
                  {/* Top badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded border border-brass-500/40 bg-brass-500/12 px-2 py-0.5 font-mono text-xs font-semibold text-brass-300">
                        {entry.addressCode}
                      </span>
                      <span className="rounded border border-parchment-200/10 bg-noir-950/70 px-2 py-0.5 text-[11px] text-parchment-400">
                        {CATEGORY_SINGULAR_LABELS[entry.category]}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isStarred && (
                        <Star className="h-3.5 w-3.5 fill-brass-400 text-brass-400" />
                      )}
                      {isVisited ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Visitado
                        </span>
                      ) : isStarting ? (
                        <span className="rounded bg-brass-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-brass-300">
                          Local Inicial
                        </span>
                      ) : loc && !loc.countsAsLead ? (
                        <span className="rounded bg-noir-800 px-2 py-0.5 font-mono text-[10px] text-parchment-300">
                          Sem custo
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Name & Description */}
                  <h3 className="mt-3 font-editorial text-lg font-semibold leading-snug text-parchment-50">
                    {entry.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-parchment-300">
                    {entry.description}
                  </p>

                  {entry.aliases && entry.aliases.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {entry.aliases.map((alias) => (
                        <span
                          key={alias}
                          className="rounded bg-noir-950/80 px-2 py-0.5 text-[11px] text-parchment-400"
                        >
                          {alias}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-4 flex items-center gap-2 border-t border-parchment-200/10 pt-3.5">
                  <button
                    type="button"
                    onClick={() => onViewOnMap(entry.locationId)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-parchment-200/15 bg-noir-850 px-3 py-2 text-xs font-medium text-parchment-200 transition hover:bg-noir-800"
                  >
                    <MapPin className="h-3.5 w-3.5 text-brass-400" />
                    Ver no Mapa
                  </button>

                  <button
                    type="button"
                    onClick={() => onRequestVisitLocation(entry.locationId)}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      isVisited
                        ? 'border border-emerald-500/30 bg-emerald-500/12 text-emerald-300 hover:bg-emerald-500/20'
                        : 'bg-brass-500 text-noir-950 hover:bg-brass-400'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    {isVisited ? 'Rever Pista' : 'Visitar Endereço'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
