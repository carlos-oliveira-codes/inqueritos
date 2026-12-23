import type { CasePackage } from '../types/case';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  caseData?: CasePackage;
}

const VALID_DIFFICULTIES = new Set(['iniciante', 'intermediario', 'avancado']);
const VALID_LOCATION_TYPES = new Set([
  'crime_scene',
  'residence',
  'business',
  'institution',
  'informant',
]);
const VALID_DIRECTORY_CATEGORIES = new Set([
  'person',
  'business',
  'institution',
  'informant',
]);
const VALID_QUESTION_TIERS = new Set(['primary', 'bonus']);
const VALID_QUESTION_TYPES = new Set(['single_choice', 'self_evaluated']);
const VALID_DOC_TYPES = new Set([
  'depoimento',
  'laudo_pericial',
  'relatorio_campo',
  'registro_digital',
  'boletim',
]);
const VALID_ATTACHMENT_KINDS = new Set(['foto', 'objeto', 'documento', 'croqui']);
const SLUG_REGEX = /^[a-z0-9-]+$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function validateCasePackage(raw: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!isPlainObject(raw)) {
    return {
      valid: false,
      errors: ['O arquivo JSON precisa conter um objeto raiz válido com meta, locations, directory, newspaper e solution.'],
      warnings,
    };
  }

  // 1. Validate meta
  const meta = raw.meta;
  if (!isPlainObject(meta)) {
    errors.push('meta: bloco obrigatório ausente ou inválido.');
  } else {
    if (meta.schemaVersion !== '1.0') {
      errors.push(
        `meta.schemaVersion: deve ser "1.0" (recebido: ${JSON.stringify(meta.schemaVersion)}).`
      );
    }

    if (!isNonEmptyString(meta.id)) {
      errors.push('meta.id: campo obrigatório (string em formato slug).');
    } else if (!SLUG_REGEX.test(meta.id)) {
      errors.push(
        `meta.id: "${meta.id}" inválido. Use apenas letras minúsculas, números e hífens (^[a-z0-9-]+$).`
      );
    }

    const requiredMetaStrings: Array<keyof typeof meta> = [
      'title',
      'caseNumber',
      'date',
      'displayDate',
      'city',
      'language',
      'author',
      'briefing',
    ];
    for (const field of requiredMetaStrings) {
      if (!isNonEmptyString(meta[field])) {
        errors.push(`meta.${String(field)}: campo obrigatório de texto ausente ou vazio.`);
      }
    }

    if (meta.subtitle !== undefined && typeof meta.subtitle !== 'string') {
      errors.push('meta.subtitle: deve ser uma string quando informado.');
    }

    if (typeof meta.difficulty !== 'string' || !VALID_DIFFICULTIES.has(meta.difficulty)) {
      errors.push(
        'meta.difficulty: deve ser "iniciante", "intermediario" ou "avancado".'
      );
    }

    if (!isFiniteNumber(meta.estimatedMinutes) || !Number.isInteger(meta.estimatedMinutes) || meta.estimatedMinutes <= 0) {
      errors.push('meta.estimatedMinutes: deve ser um número inteiro maior que 0.');
    }

    if (
      meta.startingLocationId !== undefined &&
      meta.startingLocationId !== null &&
      typeof meta.startingLocationId !== 'string'
    ) {
      errors.push('meta.startingLocationId: deve ser uma string ou null.');
    }

    if (
      meta.maxPlayers !== undefined &&
      (typeof meta.maxPlayers !== 'number' ||
        !Number.isInteger(meta.maxPlayers) ||
        meta.maxPlayers < 2 ||
        meta.maxPlayers > 4)
    ) {
      errors.push('meta.maxPlayers: deve ser um número inteiro entre 2 e 4 quando informado (padrão 3).');
    }

    // meta.map
    const map = meta.map;
    if (!isPlainObject(map)) {
      errors.push('meta.map: bloco obrigatório ausente ou inválido.');
    } else {
      if (map.imageUrl !== undefined && typeof map.imageUrl !== 'string') {
        errors.push('meta.map.imageUrl: deve ser uma string quando informado.');
      }
      if (map.coordinateSystem !== 'normalized-100') {
        errors.push('meta.map.coordinateSystem: deve ser "normalized-100".');
      }
      if (!isFiniteNumber(map.width) || map.width <= 0) {
        errors.push('meta.map.width: deve ser um número maior que 0.');
      }
      if (!isFiniteNumber(map.height) || map.height <= 0) {
        errors.push('meta.map.height: deve ser um número maior que 0.');
      }
    }

    // meta.masterDetective
    const md = meta.masterDetective;
    if (!isPlainObject(md)) {
      errors.push('meta.masterDetective: bloco obrigatório ausente ou inválido.');
    } else {
      if (!isNonEmptyString(md.name)) {
        errors.push('meta.masterDetective.name: campo obrigatório ausente ou vazio.');
      }
      if (!isFiniteNumber(md.parLeads) || !Number.isInteger(md.parLeads) || md.parLeads < 0) {
        errors.push('meta.masterDetective.parLeads: deve ser um número inteiro maior ou igual a 0.');
      }
      if (!isFiniteNumber(md.targetScore) || md.targetScore <= 0) {
        errors.push('meta.masterDetective.targetScore: deve ser um número maior que 0.');
      }
      if (!isFiniteNumber(md.extraLeadPenalty) || md.extraLeadPenalty < 0) {
        errors.push('meta.masterDetective.extraLeadPenalty: deve ser um número maior ou igual a 0.');
      }
    }
  }

  // 2. Validate locations
  const locations = raw.locations;
  const validLocationKeys = new Set<string>();
  const locationAddressCodes = new Map<string, string>();

  if (!isPlainObject(locations)) {
    errors.push('locations: bloco obrigatório deve ser um objeto indexado pelo id do local.');
  } else {
    const keys = Object.keys(locations);
    if (keys.length === 0) {
      errors.push('locations: deve conter ao menos um local cadastrado.');
    }

    for (const key of keys) {
      const loc = locations[key];
      const prefix = `locations["${key}"]`;
      if (!isPlainObject(loc)) {
        errors.push(`${prefix}: deve ser um objeto.`);
        continue;
      }

      validLocationKeys.add(key);

      if (loc.id !== key) {
        errors.push(
          `${prefix}.id: deve ser idêntico à chave "${key}" (recebido: ${JSON.stringify(loc.id)}).`
        );
      }

      for (const field of ['addressCode', 'name', 'district', 'content'] as const) {
        if (!isNonEmptyString(loc[field])) {
          errors.push(`${prefix}.${field}: campo obrigatório ausente ou vazio.`);
        }
      }

      if (typeof loc.addressCode === 'string') {
        locationAddressCodes.set(key, loc.addressCode);
      }

      if (typeof loc.type !== 'string' || !VALID_LOCATION_TYPES.has(loc.type)) {
        errors.push(
          `${prefix}.type: deve ser "crime_scene", "residence", "business", "institution" ou "informant".`
        );
      }

      if (
        !Array.isArray(loc.coordinates) ||
        loc.coordinates.length !== 2 ||
        !isFiniteNumber(loc.coordinates[0]) ||
        !isFiniteNumber(loc.coordinates[1]) ||
        loc.coordinates[0] < 0 ||
        loc.coordinates[0] > 100 ||
        loc.coordinates[1] < 0 ||
        loc.coordinates[1] > 100
      ) {
        errors.push(
          `${prefix}.coordinates: deve ser um par [x, y] com dois números entre 0 e 100.`
        );
      }

      if (typeof loc.countsAsLead !== 'boolean') {
        errors.push(`${prefix}.countsAsLead: deve ser um booleano (true ou false).`);
      }

      if (
        loc.docType !== undefined &&
        (typeof loc.docType !== 'string' || !VALID_DOC_TYPES.has(loc.docType))
      ) {
        errors.push(
          `${prefix}.docType: deve ser "depoimento", "laudo_pericial", "relatorio_campo", "registro_digital" ou "boletim" (recebido: ${JSON.stringify(loc.docType)}).`
        );
      }

      if (loc.attachments !== undefined) {
        if (!Array.isArray(loc.attachments)) {
          errors.push(`${prefix}.attachments: deve ser um array quando informado.`);
        } else {
          const attachmentIds = new Set<string>();
          loc.attachments.forEach((att, attIdx) => {
            const attPrefix = `${prefix}.attachments[${attIdx}]`;
            if (!isPlainObject(att)) {
              errors.push(`${attPrefix}: deve ser um objeto.`);
              return;
            }
            if (!isNonEmptyString(att.id)) {
              errors.push(`${attPrefix}.id: campo obrigatório ausente ou vazio.`);
            } else if (attachmentIds.has(att.id)) {
              errors.push(`${attPrefix}.id: "${att.id}" duplicado neste local.`);
            } else {
              attachmentIds.add(att.id);
            }
            if (typeof att.kind !== 'string' || !VALID_ATTACHMENT_KINDS.has(att.kind)) {
              errors.push(
                `${attPrefix}.kind: deve ser "foto", "objeto", "documento" ou "croqui".`
              );
            }
            if (!isNonEmptyString(att.label)) {
              errors.push(`${attPrefix}.label: campo obrigatório ausente ou vazio.`);
            }
            if (att.caption !== undefined && typeof att.caption !== 'string') {
              errors.push(`${attPrefix}.caption: deve ser string quando informado.`);
            }
            if (att.imageUrl !== undefined && typeof att.imageUrl !== 'string') {
              errors.push(`${attPrefix}.imageUrl: deve ser string quando informado.`);
            }
          });
        }
      }
    }
  }

  // Rule 5: startingLocationId must exist in locations if informed
  if (
    isPlainObject(meta) &&
    typeof meta.startingLocationId === 'string' &&
    meta.startingLocationId.trim().length > 0 &&
    !validLocationKeys.has(meta.startingLocationId)
  ) {
    errors.push(
      `meta.startingLocationId: "${meta.startingLocationId}" não existe em locations.`
    );
  }

  // 3. Validate directory
  const directory = raw.directory;
  if (!Array.isArray(directory)) {
    errors.push('directory: campo obrigatório deve ser um array.');
  } else {
    directory.forEach((entry, idx) => {
      const prefix = `directory[${idx}]`;
      if (!isPlainObject(entry)) {
        errors.push(`${prefix}: deve ser um objeto.`);
        return;
      }

      for (const field of ['id', 'name', 'description', 'district', 'addressCode', 'locationId'] as const) {
        if (!isNonEmptyString(entry[field])) {
          errors.push(`${prefix}.${field}: campo obrigatório ausente ou vazio.`);
        }
      }

      if (
        typeof entry.category !== 'string' ||
        !VALID_DIRECTORY_CATEGORIES.has(entry.category)
      ) {
        errors.push(
          `${prefix}.category: deve ser "person", "business", "institution" ou "informant".`
        );
      }

      if (entry.aliases !== undefined) {
        if (
          !Array.isArray(entry.aliases) ||
          !entry.aliases.every((a) => typeof a === 'string')
        ) {
          errors.push(`${prefix}.aliases: deve ser um array de strings quando informado.`);
        }
      }

      if (isNonEmptyString(entry.locationId)) {
        if (!validLocationKeys.has(entry.locationId)) {
          errors.push(
            `${prefix}.locationId: "${entry.locationId}" não corresponde a nenhuma chave em locations.`
          );
        } else if (
          isNonEmptyString(entry.addressCode) &&
          locationAddressCodes.get(entry.locationId) &&
          locationAddressCodes.get(entry.locationId) !== entry.addressCode
        ) {
          warnings.push(
            `${prefix}.addressCode ("${entry.addressCode}") difere de locations["${entry.locationId}"].addressCode ("${locationAddressCodes.get(entry.locationId)}").`
          );
        }
      }
    });
  }

  // 4. Validate newspaper
  const newspaper = raw.newspaper;
  if (!isPlainObject(newspaper)) {
    errors.push('newspaper: bloco obrigatório ausente ou inválido.');
  } else {
    for (const field of ['publicationName', 'date', 'edition'] as const) {
      if (!isNonEmptyString(newspaper[field])) {
        errors.push(`newspaper.${field}: campo obrigatório ausente ou vazio.`);
      }
    }

    if (!Array.isArray(newspaper.articles) || newspaper.articles.length < 1) {
      errors.push('newspaper.articles: deve ser um array com pelo menos 1 artigo.');
    } else {
      newspaper.articles.forEach((article, idx) => {
        const prefix = `newspaper.articles[${idx}]`;
        if (!isPlainObject(article)) {
          errors.push(`${prefix}: deve ser um objeto.`);
          return;
        }
        for (const field of ['id', 'section', 'headline', 'body'] as const) {
          if (!isNonEmptyString(article[field])) {
            errors.push(`${prefix}.${field}: campo obrigatório ausente ou vazio.`);
          }
        }
        if (article.subheadline !== undefined && typeof article.subheadline !== 'string') {
          errors.push(`${prefix}.subheadline: deve ser string quando informado.`);
        }
        if (article.byline !== undefined && typeof article.byline !== 'string') {
          errors.push(`${prefix}.byline: deve ser string quando informado.`);
        }
        if (article.imageUrl !== undefined && typeof article.imageUrl !== 'string') {
          errors.push(`${prefix}.imageUrl: deve ser string quando informado.`);
        }
        if (article.imageCaption !== undefined && typeof article.imageCaption !== 'string') {
          errors.push(`${prefix}.imageCaption: deve ser string quando informado.`);
        }
      });
    }
  }

  // 5. Validate solution
  const solution = raw.solution;
  if (!isPlainObject(solution)) {
    errors.push('solution: bloco obrigatório ausente ou inválido.');
  } else {
    if (!isNonEmptyString(solution.summary)) {
      errors.push('solution.summary: campo obrigatório ausente ou vazio.');
    }

    if (!Array.isArray(solution.masterPath)) {
      errors.push('solution.masterPath: campo obrigatório deve ser um array.');
    } else {
      solution.masterPath.forEach((step, idx) => {
        const prefix = `solution.masterPath[${idx}]`;
        if (!isPlainObject(step)) {
          errors.push(`${prefix}: deve ser um objeto.`);
          return;
        }
        if (!isNonEmptyString(step.locationId)) {
          errors.push(`${prefix}.locationId: campo obrigatório ausente ou vazio.`);
        } else if (!validLocationKeys.has(step.locationId)) {
          errors.push(
            `${prefix}.locationId: "${step.locationId}" não existe em locations.`
          );
        }
        if (!isNonEmptyString(step.reason)) {
          errors.push(`${prefix}.reason: campo obrigatório ausente ou vazio.`);
        }
      });
    }

    if (!Array.isArray(solution.questions) || solution.questions.length < 1) {
      errors.push('solution.questions: deve ser um array com pelo menos 1 pergunta.');
    } else {
      let primaryWeightSum = 0;

      solution.questions.forEach((q, idx) => {
        const prefix = `solution.questions[${idx}]`;
        if (!isPlainObject(q)) {
          errors.push(`${prefix}: deve ser um objeto.`);
          return;
        }

        for (const field of ['id', 'prompt', 'expectedAnswer', 'explanation'] as const) {
          if (!isNonEmptyString(q[field])) {
            errors.push(`${prefix}.${field}: campo obrigatório ausente ou vazio.`);
          }
        }

        if (typeof q.tier !== 'string' || !VALID_QUESTION_TIERS.has(q.tier)) {
          errors.push(`${prefix}.tier: deve ser "primary" ou "bonus".`);
        }

        if (!isFiniteNumber(q.weight) || !Number.isInteger(q.weight) || q.weight <= 0) {
          errors.push(`${prefix}.weight: deve ser um número inteiro maior que 0.`);
        } else if (q.tier === 'primary') {
          primaryWeightSum += q.weight;
        }

        if (typeof q.type !== 'string' || !VALID_QUESTION_TYPES.has(q.type)) {
          errors.push(`${prefix}.type: deve ser "single_choice" ou "self_evaluated".`);
        } else if (q.type === 'single_choice') {
          if (!Array.isArray(q.options) || q.options.length < 2) {
            errors.push(
              `${prefix}.options: perguntas "single_choice" exigem ao menos 2 opções.`
            );
          } else {
            const optionIds = new Set<string>();
            q.options.forEach((opt, optIdx) => {
              if (!isPlainObject(opt) || !isNonEmptyString(opt.id) || !isNonEmptyString(opt.label)) {
                errors.push(
                  `${prefix}.options[${optIdx}]: cada opção deve possuir "id" e "label" não vazios.`
                );
              } else {
                optionIds.add(opt.id);
              }
            });

            if (!isNonEmptyString(q.correctOptionId)) {
              errors.push(
                `${prefix}.correctOptionId: obrigatório para perguntas "single_choice".`
              );
            } else if (!optionIds.has(q.correctOptionId)) {
              errors.push(
                `${prefix}.correctOptionId: "${q.correctOptionId}" não corresponde a nenhum id em options.`
              );
            }
          }
        }
      });

      // Rule 8: Recommended primary weight sum check
      if (
        isPlainObject(meta) &&
        isPlainObject(meta.masterDetective) &&
        isFiniteNumber(meta.masterDetective.targetScore) &&
        primaryWeightSum !== meta.masterDetective.targetScore
      ) {
        warnings.push(
          `Recomendação: a soma dos pesos das perguntas "primary" (${primaryWeightSum}) difere de meta.masterDetective.targetScore (${meta.masterDetective.targetScore}).`
        );
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, warnings };
  }

  return {
    valid: true,
    errors: [],
    warnings,
    caseData: raw as unknown as CasePackage,
  };
}

export function parseAndValidateCaseJson(jsonText: string): ValidationResult {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    return validateCasePackage(parsed);
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'erro de sintaxe desconhecido';
    return {
      valid: false,
      errors: [`JSON inválido: não foi possível analisar o arquivo (${detail}).`],
      warnings: [],
    };
  }
}
