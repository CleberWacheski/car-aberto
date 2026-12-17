// Etiquetas legíveis dos filtros aplicados ("UF = PA (Pará)"), exibidas no
// Assistente e no Explorador, e a remoção de um filtro pela etiqueta.
import { emptyFilters, type FilterKey, type PropertyFilters } from "./filters";
import { formatNumber } from "./format";
import {
  CLUSTERS,
  STAGE_LONG_LABELS,
  STAGES,
  STATES_BY_CODE,
  STATUS_LABELS,
} from "./reference-data";

export interface FilterChip {
  /** Filtro que a etiqueta remove ao ser clicada. */
  key: FilterKey;
  label: string;
  /** Trecho da pergunta que originou o filtro ('de “bahia”'), ou vazio. */
  source: string;
}

export type RecognizedTerms = Partial<Record<FilterKey, string>>;

const SIZE_CLASS_LABELS = {
  P: "Módulos fiscais ≤ 4",
  M: "Módulos fiscais 4–15",
  G: "Módulos fiscais > 15",
} as const;

export function describeFilters(
  filters: PropertyFilters,
  recognized?: RecognizedTerms,
): FilterChip[] {
  const chips: FilterChip[] = [];
  const add = (key: FilterKey, label: string) => {
    const term = recognized?.[key];
    chips.push({ key, label, source: term ? `de “${term}”` : "" });
  };
  if (filters.query) add("query", `Busca = ${filters.query}`);
  if (filters.uf) add("uf", `UF = ${filters.uf} (${STATES_BY_CODE[filters.uf].name})`);
  if (filters.municipality) add("municipality", `Município = ${filters.municipality}`);
  if (filters.biome) add("biome", `Bioma = ${filters.biome}`);
  if (filters.basin) add("basin", `Bacia = ${filters.basin}`);
  if (filters.status) {
    add("status", `Status = ${filters.status} (${STATUS_LABELS[filters.status]})`);
  }
  if (filters.sizeClass) add("sizeClass", SIZE_CLASS_LABELS[filters.sizeClass]);
  if (filters.maxFiscalModules) {
    add("maxFiscalModules", `Módulos fiscais ≤ ${filters.maxFiscalModules}`);
  }
  if (filters.stage) {
    add("stage", `Etapa = ${STAGE_LONG_LABELS[STAGES.indexOf(filters.stage)]}`);
  }
  if (filters.analyzedLast30Days) add("analyzedLast30Days", "Analisados nos últimos 30 dias");
  if (filters.restorationMin) {
    add("withRestoration", `Área a recompor > ${formatNumber(filters.restorationMin)} ha`);
  } else if (filters.withRestoration) {
    add("withRestoration", "Área a recompor > 0 ha");
  }
  if (filters.overlap) {
    add("overlap", `Sobreposição TI/UC = ${filters.overlap === "S" ? "sim" : "não"}`);
  }
  if (filters.cluster) add("cluster", `Cluster = ${CLUSTERS[filters.cluster].name}`);
  return chips;
}

/**
 * Remove um filtro. "withRestoration" também zera a área mínima; "uf" também
 * limpa o município (que pertence à UF).
 */
export function removeFilter(filters: PropertyFilters, key: FilterKey): PropertyFilters {
  const next: PropertyFilters = { ...filters };
  if (key === "withRestoration") {
    next.withRestoration = false;
    next.restorationMin = 0;
  } else {
    Object.assign(next, { [key]: emptyFilters()[key] });
  }
  if (key === "uf") next.municipality = "";
  return next;
}
