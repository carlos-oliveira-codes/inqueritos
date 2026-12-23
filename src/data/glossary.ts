export interface GlossaryEntry {
  id: string;
  term: string;
  category: 'Procedimento' | 'Perícia' | 'Sigla Federal' | 'Direito Penal';
  definition: string;
  /** Variantes de correspondência (singular, plural e sem acento). */
  variants: string[];
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'cadeia-de-custodia',
    term: 'Cadeia de custódia',
    category: 'Perícia',
    definition:
      'Registro cronológico de quem coletou, lacrou, transportou e analisou uma evidência, garantindo que ela não foi adulterada.',
    variants: ['cadeia de custódia', 'cadeia de custodia'],
  },
  {
    id: 'laudo-pericial',
    term: 'Laudo pericial',
    category: 'Perícia',
    definition:
      'Documento técnico assinado por peritos criminais descrevendo exames químicos, físicos ou balísticos e suas conclusões objetivas.',
    variants: ['laudo pericial', 'laudos periciais'],
  },
  {
    id: 'capsula-termica',
    term: 'Cápsula térmica',
    category: 'Perícia',
    definition:
      'Dispositivo oculto em maços de cédulas bancárias que detona por calor após sair da agência, liberando fumaça corante a ~200 °C.',
    variants: [
      'cápsula térmica',
      'cápsulas térmicas',
      'capsula termica',
      'capsulas termicas',
    ],
  },
  {
    id: 'espectrometria',
    term: 'Espectrometria',
    category: 'Perícia',
    definition:
      'Técnica laboratorial que identifica a assinatura química exata de substâncias, corantes ou resíduos para provar origem comum.',
    variants: ['espectrometria'],
  },
  {
    id: 'inquerito',
    term: 'Inquérito',
    category: 'Procedimento',
    definition:
      'Conjunto formal de investigações, depoimentos e provas reunidos pela polícia para apurar um crime e identificar seus autores.',
    variants: ['inquérito', 'inquéritos', 'inquerito', 'inqueritos'],
  },
  {
    id: 'dossie',
    term: 'Dossiê',
    category: 'Procedimento',
    definition:
      'Pasta ou compilado organizado contendo relatórios, fichas, anexos e evidências referentes a um caso ou suspeito.',
    variants: ['dossiê', 'dossiês', 'dossie', 'dossies'],
  },
  {
    id: 'diligencia',
    term: 'Diligência',
    category: 'Procedimento',
    definition:
      'Ação investigativa realizada fora da delegacia — como visitar um endereço, ouvir testemunhas ou consultar um órgão oficial.',
    variants: ['diligência', 'diligências', 'diligencia', 'diligencias'],
  },
  {
    id: 'oitiva',
    term: 'Oitiva',
    category: 'Procedimento',
    definition:
      'Ato oficial em que testemunhas, vítimas ou suspeitos são ouvidos por agentes e têm suas declarações reduzidas a termo.',
    variants: ['oitiva', 'oitivas'],
  },
  {
    id: 'alibi',
    term: 'Álibi',
    category: 'Direito Penal',
    definition:
      'Comprovação de que um suspeito estava em outro lugar no momento exato do crime, tornando sua participação fisicamente impossível.',
    variants: ['álibi', 'álibis', 'alibi', 'alibis'],
  },
  {
    id: 'autoria',
    term: 'Autoria',
    category: 'Direito Penal',
    definition:
      'Identificação comprovada de quem praticou ou comandou o delito com base no cruzamento das evidências dos autos.',
    variants: ['autoria'],
  },
  {
    id: 'fdic',
    term: 'FDIC',
    category: 'Sigla Federal',
    definition:
      'Federal Deposit Insurance Corporation — agência federal americana que garante depósitos bancários; assaltar bancos segurados por ela é crime federal investigado pelo FBI.',
    variants: ['FDIC'],
  },
  {
    id: 'fd-302',
    term: 'FD-302',
    category: 'Sigla Federal',
    definition:
      'Formulário oficial do FBI usado por agentes especiais para registrar o resumo formal de entrevistas, oitivas e interrogatórios.',
    variants: ['FD-302'],
  },
  {
    id: 'ncic',
    term: 'NCIC',
    category: 'Sigla Federal',
    definition:
      'National Crime Information Center — banco de dados nacional do FBI com fichas criminais, mandados, características biométricas e veículos.',
    variants: ['NCIC'],
  },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeLookup(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const VARIANT_TO_ENTRY = new Map<string, GlossaryEntry>();
const ALL_VARIANTS: string[] = [];

for (const entry of GLOSSARY_ENTRIES) {
  for (const variant of entry.variants) {
    VARIANT_TO_ENTRY.set(normalizeLookup(variant), entry);
    ALL_VARIANTS.push(variant);
  }
}

// Sort longest first so multi-word phrases ("laudo pericial", "cadeia de custódia") match first
ALL_VARIANTS.sort((a, b) => b.length - a.length);

const GLOSSARY_PATTERN = new RegExp(
  `(?<![\\p{L}\\p{N}])(${ALL_VARIANTS.map(escapeRegex).join('|')})(?![\\p{L}\\p{N}])`,
  'giu'
);

export interface TextSegment {
  text: string;
  entry?: GlossaryEntry;
}

/**
 * Splits a plain text string into segments, tagging ONLY the first occurrence
 * of each glossary term tracked by `seenIds`.
 */
export function segmentGlossaryText(
  text: string,
  seenIds: Set<string>
): TextSegment[] {
  // Unifica acentos decompostos (NFD) com as variantes acentuadas (NFC).
  text = text.normalize('NFC');
  const segments: TextSegment[] = [];
  GLOSSARY_PATTERN.lastIndex = 0;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = GLOSSARY_PATTERN.exec(text)) !== null) {
    const matchedText = match[0];
    const entry = VARIANT_TO_ENTRY.get(normalizeLookup(matchedText));
    if (!entry || seenIds.has(entry.id)) {
      continue;
    }

    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index) });
    }

    seenIds.add(entry.id);
    segments.push({ text: matchedText, entry });
    lastIndex = match.index + matchedText.length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ text }];
}
