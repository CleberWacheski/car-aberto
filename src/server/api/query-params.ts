// Leitura e validação (Zod) dos filtros da query string de /api/v1/imoveis e
// /api/v1/export. Os nomes dos parâmetros são os mesmos do Explorador.
import { z } from "zod";
import { emptyFilters, queryProperties, type PropertyFilters } from "@/domain/filters";
import type { Property } from "@/domain/property";
import {
  BIOMES,
  CLUSTER_KEYS,
  findBiome,
  STAGES,
  STATE_CODES,
  STATUS_CODES,
} from "@/domain/reference-data";

/** [lngMín, latMín, lngMáx, latMáx] em graus decimais. */
export type BoundingBox = [number, number, number, number];

const toUpperCase = (value: string) => value.toUpperCase();
/** parseFloat aceita prefixo numérico ("5ha" → 5), como o protótipo original. */
const nonNegative = (parse: (value: string) => number) =>
  z
    .string()
    .transform(parse)
    .refine((value) => value >= 0);

/**
 * Parâmetros validados, na ordem em que aparecem na mensagem de erro
 * ("Parâmetros inválidos: uf, bioma").
 */
const VALIDATED_PARAMS = {
  uf: z.string().transform(toUpperCase).pipe(z.enum(STATE_CODES)),
  bioma: z
    .string()
    .transform((value) => findBiome(value) ?? "")
    .pipe(z.enum(BIOMES)),
  status: z.string().transform(toUpperCase).pipe(z.enum(STATUS_CODES)),
  etapa: z.string().transform(toUpperCase).pipe(z.enum(STAGES)),
  recomposicao_min: nonNegative((value) => Number.parseFloat(value.replace(",", "."))),
  cluster: z.string().transform(toUpperCase).pipe(z.enum(CLUSTER_KEYS)),
  mf_min: nonNegative(Number.parseFloat),
  mf_max: nonNegative(Number.parseFloat),
  bbox: z
    .string()
    .transform((value) => value.split(",").map(Number))
    .refine((box): box is BoundingBox => box.length === 4 && box.every(Number.isFinite)),
};

type ValidatedParam = keyof typeof VALIDATED_PARAMS;
type ParsedParams = { [K in ValidatedParam]?: z.output<(typeof VALIDATED_PARAMS)[K]> };

export interface PropertyQuery {
  filters: PropertyFilters;
  /** Módulos fiscais acima de X (exclusivo). */
  minFiscalModules?: number;
  /** Módulos fiscais até X (inclusivo; 0 é um limite válido). */
  maxFiscalModules?: number;
  bbox?: BoundingBox;
  /** Nomes dos parâmetros com valor inválido. */
  invalid: string[];
}

/** Valor do parâmetro sem espaços nas pontas; vazio quando ausente. */
const readParam = (params: URLSearchParams, name: string): string =>
  (params.get(name) ?? "").trim();

export function parsePropertyQuery(params: URLSearchParams): PropertyQuery {
  const parsed: ParsedParams = {};
  const invalid: string[] = [];
  for (const name of Object.keys(VALIDATED_PARAMS) as ValidatedParam[]) {
    const raw = readParam(params, name);
    if (!raw) continue;
    const result = VALIDATED_PARAMS[name].safeParse(raw);
    if (result.success) Object.assign(parsed, { [name]: result.data });
    else invalid.push(name);
  }

  const filters = emptyFilters();
  filters.query = readParam(params, "q");
  if (parsed.uf) filters.uf = parsed.uf;
  filters.municipality = readParam(params, "municipio");
  if (parsed.bioma) filters.biome = parsed.bioma;
  filters.basin = readParam(params, "bacia");
  if (parsed.status) filters.status = parsed.status;
  if (parsed.etapa) filters.stage = parsed.etapa;
  if (readParam(params, "analisado_30d") === "true") filters.analyzedLast30Days = true;
  if (readParam(params, "recomposicao") === "true") filters.withRestoration = true;
  if (parsed.recomposicao_min !== undefined) {
    filters.withRestoration = true;
    filters.restorationMin = parsed.recomposicao_min;
  }
  const overlap = readParam(params, "sobreposicao");
  if (overlap) filters.overlap = overlap === "true" ? "S" : "N";
  if (parsed.cluster) filters.cluster = parsed.cluster;

  return {
    filters,
    minFiscalModules: parsed.mf_min,
    maxFiscalModules: parsed.mf_max,
    bbox: parsed.bbox,
    invalid,
  };
}

/** Aplica os filtros e os limites exclusivos da API (faixa de MF e bbox). */
export function runPropertyQuery(query: PropertyQuery): Property[] {
  const { minFiscalModules: min, maxFiscalModules: max, bbox } = query;
  return queryProperties(query.filters).filter(
    (property) =>
      (min === undefined || property.modulos_fiscais > min) &&
      (max === undefined || property.modulos_fiscais <= max) &&
      (!bbox ||
        (property.lng >= bbox[0] &&
          property.lat >= bbox[1] &&
          property.lng <= bbox[2] &&
          property.lat <= bbox[3])),
  );
}
