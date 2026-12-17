// Filtros de consulta da base: usados pelo Explorador, pelo Assistente, pelos
// painéis e pela API. Também montam a URL REST equivalente a cada recorte.
import { dataset } from "./dataset";
import { normalizeText } from "./format";
import type { Property } from "./property";
import type { Biome, ClusterKey, SizeClass, Stage, StateCode, StatusCode } from "./reference-data";

/** "S" = só com sobreposição TI/UC; "N" = só sem sobreposição. */
export type OverlapFilter = "S" | "N";

export interface PropertyFilters {
  /** Texto livre: parte do código CAR ou do nome do município. */
  query: string;
  uf: StateCode | "";
  municipality: string;
  biome: Biome | "";
  basin: string;
  status: StatusCode | "";
  sizeClass: SizeClass | "";
  analyzedLast30Days: boolean;
  withRestoration: boolean;
  /** Área a recompor acima de X ha (0 = sem limite). */
  restorationMin: number;
  cluster: ClusterKey | "";
  stage: Stage | "";
  overlap: OverlapFilter | "";
  /** Módulos fiscais até X (0 = sem limite). */
  maxFiscalModules: number;
}

export type FilterKey = keyof PropertyFilters;

/** Filtros vazios (sem nenhum recorte). A ordem das chaves é a do contrato. */
export function emptyFilters(): PropertyFilters {
  return {
    query: "",
    uf: "",
    municipality: "",
    biome: "",
    basin: "",
    status: "",
    sizeClass: "",
    analyzedLast30Days: false,
    withRestoration: false,
    restorationMin: 0,
    cluster: "",
    stage: "",
    overlap: "",
    maxFiscalModules: 0,
  };
}

/**
 * Nomes curtos usados no corpo da resposta de POST /api/v1/nlp/query
 * (campos "filtros" e "termos_reconhecidos"), mantidos por compatibilidade.
 */
export const FILTER_WIRE_NAMES: Record<FilterKey, string> = {
  query: "q",
  uf: "uf",
  municipality: "mun",
  biome: "bioma",
  basin: "bacia",
  status: "status",
  sizeClass: "mf",
  analyzedLast30Days: "d30",
  withRestoration: "rec",
  restorationMin: "recMin",
  cluster: "cluster",
  stage: "etapa",
  overlap: "sob",
  maxFiscalModules: "mfMax",
};

/** Troca as chaves de um objeto de filtros pelos nomes curtos do contrato. */
export function toWireNames(values: Partial<Record<FilterKey, unknown>>): Record<string, unknown> {
  const wire: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(values)) {
    wire[FILTER_WIRE_NAMES[key as FilterKey]] = value;
  }
  return wire;
}

/** Faixa de tamanho: P = até 4 MF, M = mais de 4 até 15 MF, G = mais de 15 MF. */
export function matchesSizeClass(property: Property, sizeClass: SizeClass | ""): boolean {
  const modules = property.modulos_fiscais;
  if (sizeClass === "P") return modules <= 4;
  if (sizeClass === "M") return modules > 4 && modules <= 15;
  if (sizeClass === "G") return modules > 15;
  return true;
}

export function matchesFilters(property: Property, filters: PropertyFilters): boolean {
  if (filters.uf && property.uf !== filters.uf) return false;
  if (filters.municipality && property.municipio !== filters.municipality) return false;
  if (filters.biome && property.bioma !== filters.biome) return false;
  if (filters.basin && property.bacia_hidrografica !== filters.basin) return false;
  if (filters.status && property.status_cadastro !== filters.status) return false;
  if (filters.sizeClass && !matchesSizeClass(property, filters.sizeClass)) return false;
  if (filters.maxFiscalModules && property.modulos_fiscais > filters.maxFiscalModules) {
    return false;
  }
  if (filters.analyzedLast30Days && !property.analyzedLast30Days) return false;
  if (filters.withRestoration && !(property.area_recomposicao_ha > 0)) return false;
  if (filters.restorationMin && !(property.area_recomposicao_ha > filters.restorationMin)) {
    return false;
  }
  if (filters.cluster && property.cluster_perfil !== filters.cluster) return false;
  if (filters.stage && property.etapa_ciclo_vida !== filters.stage) return false;
  if (filters.overlap === "S" && !property.sobreposicao_ti_uc) return false;
  if (filters.overlap === "N" && property.sobreposicao_ti_uc) return false;
  if (filters.query) {
    const text = normalizeText(filters.query).trim();
    if (
      text &&
      !(property.codeSearchKey.includes(text) || property.municipalitySearchKey.includes(text))
    ) {
      return false;
    }
  }
  return true;
}

/** Imóveis da base que atendem aos filtros, na ordem da base. */
export function queryProperties(
  filters: PropertyFilters,
  properties: readonly Property[] = dataset.properties,
): Property[] {
  return properties.filter((property) => matchesFilters(property, filters));
}

/**
 * URL REST equivalente ao recorte (ex.: /api/v1/imoveis?uf=PA&analisado_30d=true).
 * Os valores são codificados com encodeURIComponent.
 */
export function buildApiUrl(filters: PropertyFilters, path = "/api/v1/imoveis"): string {
  const params: string[] = [];
  const add = (name: string, value: string | number) => {
    params.push(`${name}=${encodeURIComponent(value)}`);
  };
  if (filters.query) add("q", filters.query);
  if (filters.uf) add("uf", filters.uf);
  if (filters.municipality) add("municipio", filters.municipality);
  if (filters.biome) add("bioma", filters.biome);
  if (filters.basin) add("bacia", filters.basin);
  if (filters.status) add("status", filters.status);
  if (filters.sizeClass === "P") add("mf_max", 4);
  if (filters.sizeClass === "M") {
    add("mf_min", 4);
    add("mf_max", 15);
  }
  if (filters.sizeClass === "G") add("mf_min", 15);
  if (filters.maxFiscalModules) add("mf_max", filters.maxFiscalModules);
  if (filters.stage) add("etapa", filters.stage);
  if (filters.analyzedLast30Days) add("analisado_30d", "true");
  if (filters.restorationMin) add("recomposicao_min", filters.restorationMin);
  else if (filters.withRestoration) add("recomposicao", "true");
  if (filters.overlap) add("sobreposicao", filters.overlap === "S" ? "true" : "false");
  if (filters.cluster) add("cluster", filters.cluster);
  return path + (params.length ? `?${params.join("&")}` : "");
}
