import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  MapPin,
  Star,
  Terminal,
  X,
} from 'lucide-react';
import type { CasePackage, DirectoryCategory } from '../types/case';
import type { CaseSession } from '../types/session';
import { RestrictedSeal } from '../components/RestrictedSeal';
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
  /** Rótulo de restrição (ACESSO RESTRITO — …) do local para a função ativa, ou null. */
  getRestriction?: (locationId: string) => string | null;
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
  getRestriction,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);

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

  const exampleCode = caseData.directory[0]?.addressCode ?? '01 SW';

  return (
    <div className="space-y-4">
      {/* Terminal Heading */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-steel-400">
            Banco de Dados · {caseData.meta.city} ({caseData.meta.caseNumber})
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold uppercase tracking-[0.05em] text-parchment-50 sm:text-3xl">
            Terminal de Diretório
          </h2>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-parchment-400">
          Nível de acesso: investigador
        </p>
      </div>

      {/* Utilitarian Police Terminal Window */}
      <section
        aria-label="Terminal do diretório policial"
        className="border border-asphalt-600 bg-asphalt-900 font-mono"
      >
        {/* Terminal Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-asphalt-700 bg-asphalt-850 px-3.5 py-2 text-[10px] uppercase tracking-[0.16em]">
          <span className="inline-flex items-center gap-2 text-steel-400">
            <Terminal className="h-3.5 w-3.5 text-brass-400" />
            SYS.DIR // REGISTROS CIVIS E DILIGÊNCIAS
          </span>
          <span className="text-parchment-300">
            EXIBINDO{' '}
            <strong className="text-brass-300">
              {String(filteredEntries.length).padStart(2, '0')}
            </strong>{' '}
            / {String(caseData.directory.length).padStart(2, '0')}
          </span>
        </div>

        {/* Query Prompt Search Bar */}
        <div className="border-b border-asphalt-700 bg-asphalt-950/80 px-3.5 py-3">
          <div className="flex items-center gap-2 border border-asphalt-600 bg-asphalt-900 px-3 py-2 focus-within:border-brass-400">
            <span className="shrink-0 select-none text-xs font-semibold uppercase tracking-[0.12em] text-brass-400">
              CONSULTA &gt;
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`nome, descrição, apelido ou código (ex.: ${exampleCode})`}
              aria-label="Consultar registros no diretório"
              className="w-full bg-transparent text-xs text-parchment-50 placeholder:text-parchment-400/70 focus:outline-none sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-asphalt-600 bg-asphalt-850 px-2 py-0.5 text-[10px] uppercase tracking-wider text-parchment-300 hover:text-parchment-50"
                aria-label="Limpar consulta"
              >
                <X className="h-3 w-3" />
                Limpar
              </button>
            )}
          </div>

          {/* Category Filter Strip */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] uppercase tracking-[0.16em] text-parchment-400">
              FILTRO:
            </span>
            {CATEGORIES.map((cat) => {
              const count = categoryCounts[cat];
              if (cat !== 'all' && count === 0) return null;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer border px-2.5 py-1 text-[11px] uppercase tracking-[0.1em] transition ${
                    active
                      ? 'border-brass-500 bg-brass-500/15 font-semibold text-brass-300'
                      : 'border-asphalt-700 bg-asphalt-900 text-parchment-300 hover:border-asphalt-600 hover:text-parchment-50'
                  }`}
                >
                  {cat === 'all' ? 'Todos' : CATEGORY_LABELS[cat]}{' '}
                  <span className={active ? 'text-brass-200' : 'text-parchment-400'}>
                    [{count}]
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct Address Code Match */}
        {directLocationMatch && (
          <div className="flex flex-col gap-3 border-b border-brass-500/60 bg-brass-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brass-300">
                Correspondência Direta por Código de Endereço
              </p>
              <p className="mt-0.5 text-sm font-semibold text-parchment-50">
                [{directLocationMatch.addressCode}] {directLocationMatch.name}
              </p>
              <p className="text-[11px] text-parchment-300">
                DIST. {directLocationMatch.district} ·{' '}
                {LOCATION_TYPE_LABELS[directLocationMatch.type].toUpperCase()}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onViewOnMap(directLocationMatch.id)}
                className="inline-flex cursor-pointer items-center gap-1 border border-asphalt-600 bg-asphalt-900 px-3 py-1.5 text-[11px] uppercase tracking-wider text-parchment-200 hover:border-brass-400 hover:text-brass-300"
              >
                <MapPin className="h-3.5 w-3.5" />
                Mapa
              </button>
              <button
                type="button"
                disabled={Boolean(getRestriction?.(directLocationMatch.id))}
                onClick={() => onRequestVisitLocation(directLocationMatch.id)}
                className="inline-flex cursor-pointer items-center gap-1 bg-brass-500 disabled:cursor-not-allowed disabled:opacity-40 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink hover:bg-brass-400"
              >
                <Compass className="h-3.5 w-3.5" />
                {session.visitedLocationIds.includes(directLocationMatch.id)
                  ? 'Rever'
                  : 'Visitar'}
              </button>
            </div>
          </div>
        )}

        {/* Tabular Directory Output */}
        {filteredEntries.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <p className="text-sm uppercase tracking-[0.14em] text-parchment-200">
              0 registros retornados pela consulta.
            </p>
            <p className="mt-1.5 text-xs text-parchment-400">
              Verifique a grafia ou tente outro sobrenome, apelido, distrito ou código.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-asphalt-600 bg-asphalt-850/70 text-[10px] uppercase tracking-[0.16em] text-parchment-400">
                  <th className="whitespace-nowrap px-3.5 py-2.5 font-semibold">Cód</th>
                  <th className="px-3.5 py-2.5 font-semibold">Nome / Registro</th>
                  <th className="hidden whitespace-nowrap px-3.5 py-2.5 font-semibold md:table-cell">
                    Categoria
                  </th>
                  <th className="hidden whitespace-nowrap px-3.5 py-2.5 font-semibold sm:table-cell">
                    Distrito
                  </th>
                  <th className="whitespace-nowrap px-3.5 py-2.5 text-right font-semibold">
                    Ação
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-asphalt-700/80 text-xs">
                {filteredEntries.map((entry) => {
                  const loc = caseData.locations[entry.locationId];
                  const isVisited = session.visitedLocationIds.includes(entry.locationId);
                  const isStarred = session.starredLocationIds.includes(entry.locationId);
                  const isStarting = caseData.meta.startingLocationId === entry.locationId;
                  const isSelected = selectedRowId === entry.id;
                  const restriction = getRestriction?.(entry.locationId) ?? null;

                  return (
                    <tr
                      key={entry.id}
                      onClick={() => setSelectedRowId(entry.id)}
                      className={`group transition-colors ${
                        isSelected
                          ? 'bg-asphalt-850 text-parchment-50'
                          : 'hover:bg-asphalt-850/60'
                      }`}
                    >
                      {/* CÓD (with yellow tape left highlight on selected/hover) */}
                      <td className="relative whitespace-nowrap px-3.5 py-3.5 align-top">
                        <span
                          className={`absolute inset-y-0 left-0 w-1 transition-colors ${
                            isSelected
                              ? 'bg-brass-500'
                              : 'bg-transparent group-hover:bg-brass-500/70'
                          }`}
                        />
                        <span
                          className={`inline-block border px-1.5 py-0.5 text-[11px] font-semibold ${
                            isVisited
                              ? 'border-steel-400/60 bg-steel/20 text-steel-400'
                              : 'border-brass-500/60 bg-brass-500/12 text-brass-300'
                          }`}
                        >
                          {entry.addressCode}
                        </span>
                        {/* Mobile-only district label below code */}
                        <span className="mt-1 block text-[10px] text-parchment-400 sm:hidden">
                          DIST. {entry.district}
                        </span>
                      </td>

                      {/* NOME / REGISTRO */}
                      <td className="px-3.5 py-3.5 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-sans text-[0.95rem] font-semibold text-parchment-50">
                            {entry.name}
                          </span>
                          {isStarred && (
                            <Star className="h-3.5 w-3.5 shrink-0 fill-brass-400 text-brass-400" />
                          )}
                          {isVisited ? (
                            <span className="inline-flex items-center gap-1 border border-steel-400/50 bg-steel/15 px-1.5 py-0.2 text-[10px] uppercase text-steel-400">
                              <CheckCircle2 className="h-3 w-3" />
                              Visitado
                            </span>
                          ) : isStarting ? (
                            <span className="border border-brass-500/60 bg-brass-500/15 px-1.5 py-0.2 text-[10px] uppercase text-brass-300">
                              Inicial
                            </span>
                          ) : loc && !loc.countsAsLead ? (
                            <span className="border border-asphalt-600 px-1.5 py-0.2 text-[10px] uppercase text-parchment-300">
                              Sem custo
                            </span>
                          ) : null}
                        </div>
                        {restriction && (
                          <div className="mt-1.5">
                            <RestrictedSeal label={restriction} />
                          </div>
                        )}

                        <p className="mt-1 font-sans text-xs leading-relaxed text-parchment-300">
                          {entry.description}
                        </p>

                        {entry.aliases && entry.aliases.length > 0 && (
                          <p className="mt-1.5 text-[10px] text-parchment-400">
                            REF:{' '}
                            {entry.aliases.join(' · ')}
                          </p>
                        )}

                        {/* Mobile-only category */}
                        <span className="mt-1.5 inline-block border border-asphalt-700 bg-asphalt-950/80 px-1.5 py-0.5 text-[10px] uppercase text-parchment-400 md:hidden">
                          {CATEGORY_SINGULAR_LABELS[entry.category]}
                        </span>
                      </td>

                      {/* CATEGORIA */}
                      <td className="hidden whitespace-nowrap px-3.5 py-3.5 align-top md:table-cell">
                        <span className="border border-asphalt-700 bg-asphalt-950/70 px-2 py-0.5 text-[10px] uppercase tracking-wider text-parchment-300">
                          {CATEGORY_SINGULAR_LABELS[entry.category]}
                        </span>
                      </td>

                      {/* DISTRITO */}
                      <td className="hidden whitespace-nowrap px-3.5 py-3.5 align-top text-parchment-300 sm:table-cell">
                        {entry.district}
                      </td>

                      {/* AÇÃO */}
                      <td className="whitespace-nowrap px-3.5 py-3.5 text-right align-top">
                        <div className="flex flex-col items-end justify-end gap-1.5 sm:flex-row sm:items-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRowId(entry.id);
                              onViewOnMap(entry.locationId);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 border border-asphalt-600 bg-asphalt-950 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-parchment-300 transition hover:border-brass-400 hover:text-brass-300"
                            title="Localizar na carta tática"
                          >
                            <MapPin className="h-3 w-3 text-brass-400" />
                            Mapa
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRowId(entry.id);
                              onRequestVisitLocation(entry.locationId);
                            }}
                            disabled={Boolean(restriction)}
                            className={`inline-flex cursor-pointer items-center gap-1 disabled:cursor-not-allowed disabled:opacity-40 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] transition ${
                              isVisited
                                ? 'border border-steel-400/60 bg-steel/20 text-steel-400 hover:bg-steel/35 hover:text-parchment-50'
                                : 'bg-brass-500 text-ink hover:bg-brass-400'
                            }`}
                          >
                            <Compass className="h-3 w-3" />
                            {restriction ? 'Restrito' : isVisited ? 'Rever' : 'Visitar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Terminal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-asphalt-700 bg-asphalt-850 px-3.5 py-2 text-[10px] uppercase tracking-[0.14em] text-parchment-400">
          <span className="cursor-block">Pronto para consulta</span>
          <span>Confirmação exigida antes de abrir novos autos</span>
        </div>
      </section>
    </div>
  );
};
