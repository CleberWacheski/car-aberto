// Painel gerencial do ciclo de vida (tela Gestão SICAR): onde os cadastros
// ficam represados, por quanto tempo e em quais estados.
import { type Dataset, dataset } from "./dataset";
import { matchesSizeClass } from "./filters";
import { sumBy } from "./format";
import type { Property } from "./property";
import {
  type Biome,
  DAY_MS,
  REFERENCE_DATE,
  type SizeClass,
  STAGES,
  STATE_CODES,
  type StateCode,
} from "./reference-data";

export interface ManagementScope {
  uf: StateCode | "";
  biome: Biome | "";
  sizeClass: SizeClass | "";
}

export interface MonthlyFlow {
  label: string;
  /** Analisados no mês. */
  analyzed: number;
  /** Consolidados no mês. */
  consolidated: number;
  /** Estoque represado (etapas 1 a 4) ao fim do mês. */
  backlog: number;
}

export interface StateRanking {
  uf: StateCode;
  /** Tempo médio parado nas etapas 1 a 4, em dias. */
  averageDays: number;
  /** Média da taxa mensal de avanço (dez/2026) nas etapas 1 a 4. */
  resolutionRate: number;
  /** Imóveis represados nas etapas 1 a 4. */
  backlog: number;
}

export interface ManagementPanel {
  properties: Property[];
  /** Imóveis por etapa (0 a 5). */
  counts: number[];
  /** Dias médios na etapa (0 a 5). */
  averageDays: number[];
  /** Taxa de avanço de dezembro por etapa (média das UFs do recorte). */
  resolutionRates: number[];
  /** Etapa gargalo (0 a 3): maior estoque × tempo médio. */
  bottleneckIndex: number;
  months: MonthlyFlow[];
  ranking: StateRanking[];
}

const MONTH_LABELS = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
] as const;
const DECEMBER = 11;
/** Etapas 1 a 4 (índices 0 a 3): ainda não consolidadas. */
const PENDING_STAGES = [0, 1, 2, 3] as const;
const CONSOLIDATED_STAGE = 4;

function inScope(property: Property, scope: ManagementScope): boolean {
  return (
    (!scope.uf || property.uf === scope.uf) &&
    (!scope.biome || property.bioma === scope.biome) &&
    matchesSizeClass(property, scope.sizeClass)
  );
}

export function computeManagementPanel(
  scope: ManagementScope,
  data: Dataset = dataset,
): ManagementPanel {
  const properties = data.properties.filter((property) => inScope(property, scope));
  const counts = STAGES.map(() => 0);
  const daySums = STAGES.map(() => 0);
  for (const property of properties) {
    counts[property.stageIndex] = (counts[property.stageIndex] ?? 0) + 1;
    daySums[property.stageIndex] = (daySums[property.stageIndex] ?? 0) + property.dias_na_etapa;
  }
  const averageDays = counts.map((count, index) => (count ? (daySums[index] ?? 0) / count : 0));

  const states: readonly StateCode[] = scope.uf ? [scope.uf] : STATE_CODES;
  const decemberRate = (state: StateCode, stageIndex: number) =>
    data.lifecycleEvents[state][stageIndex]?.[DECEMBER]?.taxa_resolucao_pct ?? 0;
  const resolutionRates = STAGES.map(
    (_, stageIndex) =>
      states.reduce((total, state) => total + decemberRate(state, stageIndex), 0) / states.length,
  );

  let bottleneckIndex = 0;
  let worstScore = -1;
  for (const stageIndex of PENDING_STAGES) {
    const score = (counts[stageIndex] ?? 0) * (averageDays[stageIndex] ?? 0);
    if (score > worstScore) {
      worstScore = score;
      bottleneckIndex = stageIndex;
    }
  }

  const months = MONTH_LABELS.map((label, month): MonthlyFlow => {
    const start = Date.UTC(2026, month, 1);
    const end = month === DECEMBER ? REFERENCE_DATE + DAY_MS : Date.UTC(2026, month + 1, 1);
    let analyzed = 0;
    let consolidated = 0;
    let backlog = 0;
    for (const property of properties) {
      const last = property.lastAnalysisAt;
      if (last && last >= start && last < end) {
        analyzed++;
        if (property.stageIndex >= CONSOLIDATED_STAGE) consolidated++;
      }
      const consolidatedBefore = property.stageIndex >= CONSOLIDATED_STAGE && last && last < end;
      if (property.registeredAt < end && !consolidatedBefore) backlog++;
    }
    return { label, analyzed, consolidated, backlog };
  });

  const ranking = STATE_CODES.map((uf): StateRanking => {
    const pending = data.properties.filter(
      (property) =>
        property.uf === uf &&
        property.stageIndex <= 3 &&
        (!scope.biome || property.bioma === scope.biome) &&
        matchesSizeClass(property, scope.sizeClass),
    );
    return {
      uf,
      averageDays: pending.length ? sumBy(pending, (p) => p.dias_na_etapa) / pending.length : 0,
      resolutionRate:
        PENDING_STAGES.reduce<number>(
          (total, stageIndex) => total + decemberRate(uf, stageIndex),
          0,
        ) / 4,
      backlog: pending.length,
    };
  }).sort((a, b) => b.averageDays - a.averageDays);

  return {
    properties,
    counts,
    averageDays,
    resolutionRates,
    bottleneckIndex,
    months,
    ranking,
  };
}
