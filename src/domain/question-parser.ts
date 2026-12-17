// Pergunta em português → filtros estruturados.
// Motor de regras determinístico e auditável: cada termo reconhecido vira um
// filtro visível, sem modelo generativo e sem "alucinação".
import { dataset } from "./dataset";
import type { RecognizedTerms } from "./filter-chips";
import { emptyFilters, type OverlapFilter, type PropertyFilters } from "./filters";
import { normalizeText } from "./format";
import {
  BIOMES,
  type ClusterKey,
  type SizeClass,
  type Stage,
  type StateCode,
  type StatusCode,
} from "./reference-data";

export interface ParsedQuestion {
  filters: PropertyFilters;
  /** Trecho da pergunta que gerou cada filtro. */
  recognized: RecognizedTerms;
}

/** Nomes de estado por extenso (sem acento). "mato grosso do sul" vem antes de "mato grosso". */
const STATE_NAMES: readonly [StateCode, string][] = [
  ["MS", "mato grosso do sul"],
  ["RS", "rio grande do sul"],
  ["MT", "mato grosso"],
  ["PR", "parana"],
  ["MG", "minas gerais"],
  ["BA", "bahia"],
  ["GO", "goias"],
  ["RO", "rondonia"],
  ["MA", "maranhao"],
  ["SP", "sao paulo"],
  ["CE", "ceara"],
];

/** "Pará" exige cuidado: "para" também é preposição ("para crédito"). */
const PARA_WITH_ACCENT = /pará(?![a-zà-ú])/i;
const PARA_AS_STATE = / (no|do|em|estado do) para (?!o |a |os |as |credito|fins)/;
const STATE_ABBREVIATION = /\b(PA|MT|PR|MG|BA|GO|RS|MS|RO|MA|SP|CE)\b/;

const LAST_30_DAYS = / (ultimos? 30 dias|ultimo mes|mes passado|ultimas? (4|quatro) semanas) /;
const RESTORATION =
  / (area a recompor|areas a recompor|recomposicao|recompor|passivo ambiental|passivo) /;
const RESTORATION_MINIMUM =
  / (acima|mais|maior|superior) (de|a|que) (\d+(?:[.,]\d+)?) ?(hectares|hectare|ha) /;
/** Faixa de tamanho, na ordem de prioridade (a primeira que casar vale). */
const SIZE_RULES: readonly Rule<SizeClass>[] = [
  [
    / (pequenas? propriedades?|ate (4|quatro) modulos fiscais|ate (4|quatro) modulos|ate (4|quatro) mf|<= ?4 ?mf) /,
    "P",
  ],
  [/ (medias? propriedades?) /, "M"],
  [/ (grandes? propriedades?) /, "G"],
];

/** Etapas, na ordem de prioridade (a primeira que casar vale). */
const STAGE_RULES: readonly Rule<Stage>[] = [
  [/ (retificacao|retificar|notificados?) /, "NOTIFICADO_RETIFICACAO"],
  [/ (pra|regularizacao ambiental) /, "ADESAO_PRA"],
  [/ (validacao estadual|em validacao|validacao) /, "VALIDACAO_ESTADUAL"],
  [/ (consolidados?|analise concluida) /, "CONSOLIDADO"],
  [/ (analise automatizada) /, "ANALISE_AUTOMATIZADA"],
  [/ (aguardando analise|inscritos?) /, "INSCRITO"],
];

const STATUS_RULES: readonly Rule<StatusCode>[] = [
  [/ (ativos?) /, "AT"],
  [/ (suspensos?) /, "SU"],
  [/ (cancelados?) /, "CA"],
  [/ (pendentes?) /, "PE"],
];

const OVERLAP_RULES: readonly Rule<OverlapFilter>[] = [
  [/ (sem sobreposicao|sem alerta de sobreposicao) /, "N"],
  [/ (sobreposicao|terra indigena|unidade de conservacao|ti|uc) /, "S"],
];

const CLUSTER_RULES: readonly Rule<ClusterKey>[] = [
  [/ (credito verde|elegiveis?) /, "CREDITO_VERDE_PRONTO"],
  [/ (passivo prioritario|recomposicao prioritaria) /, "PASSIVO_RECOMPOSICAO_PRIORITARIO"],
];

/** Uma regra: o padrão (com o termo no 1º grupo) e o valor do filtro. */
type Rule<V> = readonly [RegExp, V];

/** A primeira regra que casa com o texto, com o termo reconhecido. */
function firstMatch<V>(
  text: string,
  rules: readonly Rule<V>[],
  accept: (value: V) => boolean = () => true,
): { value: V; term: string } | undefined {
  for (const [pattern, value] of rules) {
    const found = text.match(pattern);
    if (found && accept(value)) return { value, term: found[1] ?? "" };
  }
  return undefined;
}

export function parseQuestion(question: string): ParsedQuestion {
  const raw = String(question || "");
  // Texto normalizado, só com letras, dígitos e . , < =, cercado por espaços.
  const text = ` ${normalizeText(raw).replace(/[^a-z0-9.,<=]+/g, " ")} `;
  const filters = emptyFilters();
  const recognized: RecognizedTerms = {};

  // Estado: por extenso, depois "Pará", depois a sigla.
  for (const [uf, name] of STATE_NAMES) {
    const pattern = new RegExp(` ${name} ${uf === "MT" ? "(?!do sul)" : ""}`);
    if (pattern.test(text)) {
      filters.uf = uf;
      recognized.uf = name;
      break;
    }
  }
  if (!filters.uf && (PARA_WITH_ACCENT.test(raw) || PARA_AS_STATE.test(text))) {
    filters.uf = "PA";
    recognized.uf = "pará";
  }
  if (!filters.uf) {
    const abbreviation = raw.match(STATE_ABBREVIATION)?.[1] as StateCode | undefined;
    if (abbreviation) {
      filters.uf = abbreviation;
      recognized.uf = abbreviation;
    }
  }

  // Município (define também a UF).
  for (const municipality of dataset.municipalities) {
    if (text.includes(` ${municipality.searchKey} `)) {
      filters.uf = municipality.uf;
      filters.municipality = municipality.name;
      recognized.municipality = municipality.name;
      break;
    }
  }

  for (const biome of BIOMES) {
    const key = normalizeText(biome);
    if (text.includes(` ${key} `)) {
      filters.biome = biome;
      recognized.biome = key;
      break;
    }
  }

  const recent = text.match(LAST_30_DAYS);
  if (recent) {
    filters.analyzedLast30Days = true;
    recognized.analyzedLast30Days = recent[1];
  }

  const restoration = text.match(RESTORATION);
  if (restoration) {
    filters.withRestoration = true;
    recognized.withRestoration = restoration[1];
    const minimum = text.match(RESTORATION_MINIMUM);
    if (minimum) {
      const [, comparison, , amount = "", unit] = minimum;
      filters.restorationMin = Number.parseFloat(amount.replace(",", "."));
      recognized.withRestoration = `${restoration[1]} ${comparison} de ${amount} ${unit}`;
    }
  }

  const size = firstMatch(text, SIZE_RULES);
  if (size) {
    filters.sizeClass = size.value;
    recognized.sizeClass = size.term;
  }

  const stage = firstMatch(text, STAGE_RULES);
  if (stage) {
    filters.stage = stage.value;
    recognized.stage = stage.term;
  }

  // "pendentes de retificação" descreve a etapa, não o status cadastral.
  const status = firstMatch(
    text,
    STATUS_RULES,
    (value) => !(value === "PE" && filters.stage === "NOTIFICADO_RETIFICACAO"),
  );
  if (status) {
    filters.status = status.value;
    recognized.status = status.term;
  }

  const overlap = firstMatch(text, OVERLAP_RULES);
  if (overlap) {
    filters.overlap = overlap.value;
    recognized.overlap = overlap.term;
  }

  const cluster = firstMatch(text, CLUSTER_RULES);
  if (cluster) {
    filters.cluster = cluster.value;
    recognized.cluster = cluster.term;
  }

  return { filters, recognized };
}
