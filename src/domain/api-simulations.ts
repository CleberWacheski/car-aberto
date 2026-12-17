// Simulações da tela "API & Crédito Verde": a verificação ESG e a consulta
// granular rodam no navegador sobre a mesma base da API, medindo a latência.
import { estimateBandwidth } from "./bandwidth";
import { dataset } from "./dataset";
import { buildEsgReport, stableEsgReport } from "./esg";
import { toPublicRecord } from "./export-formats";
import { buildApiUrl, emptyFilters, queryProperties } from "./filters";
import { fnv1a, formatBytes, formatNumber } from "./format";
import type { StateCode, StatusCode } from "./reference-data";

/** Relógio em milissegundos (performance.now no navegador). */
export type Clock = () => number;

export interface EsgSimulation {
  /** Código consultado, já em maiúsculas e sem espaços nas pontas. */
  code: string;
  found: boolean;
  elapsedMs: number;
  json: string;
  bytes: number;
  etag: string;
  /** A mesma consulta já tinha sido feita (o cache de borda responderia). */
  cacheHit: boolean;
  eligible: boolean;
  reasons: string[];
}

export function simulateEsgCheck(
  rawCode: string,
  previousCodes: ReadonlySet<string>,
  clock: Clock,
  now: Date = new Date(),
): EsgSimulation {
  const code = String(rawCode || "")
    .trim()
    .toUpperCase();
  const start = clock();
  const property = dataset.byCode.get(code);
  const report = property ? buildEsgReport(property, now) : null;
  const body = report ?? {
    erro: "imovel_nao_encontrado",
    mensagem: "Código CAR não localizado na base demonstrativa.",
    codigo_car: code,
  };
  const json = JSON.stringify(body, null, 2);
  const elapsedMs = clock() - start;
  const stable = report ? stableEsgReport(report) : body;
  return {
    code,
    found: !!report,
    elapsedMs,
    json,
    bytes: json.length,
    etag: `W/"${fnv1a(JSON.stringify(stable))}"`,
    cacheHit: previousCodes.has(code),
    eligible: report ? report.elegivel_credito_verde : false,
    reasons: report ? report.motivos : ["Verifique o código: formato UF-IBGE-HASH32"],
  };
}

/** Campos do testador de consulta granular (valores como digitados). */
export interface GranularParams {
  uf: StateCode | "";
  status: StatusCode | "";
  maxFiscalModules: string;
  restorationMin: string;
  limit: string;
  analyzedLast30Days: boolean;
}

export interface GranularSimulation {
  request: string;
  json: string;
  bytes: string;
  bytesSaved: string;
  total: string;
  elapsedMs: string;
}

export function simulateGranularQuery(params: GranularParams, clock: Clock): GranularSimulation {
  const start = clock();
  const filters = {
    ...emptyFilters(),
    uf: params.uf,
    status: params.status,
    analyzedLast30Days: params.analyzedLast30Days,
    maxFiscalModules: Number.parseFloat(params.maxFiscalModules) || 0,
    restorationMin: Number.parseFloat(params.restorationMin) || 0,
  };
  const limit = Number.parseInt(params.limit, 10) || 5;
  const results = queryProperties(filters);
  const bandwidth = estimateBandwidth(results, params.uf);
  const json = JSON.stringify(
    {
      meta: {
        total: results.length,
        limit,
        next_cursor: results.length > limit ? btoa(`{"offset":${limit}}`) : null,
      },
      data: results.slice(0, limit).map((property) => ({
        ...toPublicRecord(property),
        geometria_url: `/api/v1/imoveis/${property.cod_imovel}`,
      })),
    },
    null,
    2,
  );
  const elapsedMs = clock() - start;
  const url = buildApiUrl(filters);
  return {
    request: `GET ${url}${url.includes("?") ? "&" : "?"}limit=${limit}`,
    json,
    bytes: formatBytes(json.length),
    bytesSaved: formatBytes(bandwidth.avoidedBytes - json.length),
    total: formatNumber(results.length),
    elapsedMs: formatNumber(elapsedMs, 2),
  };
}
