import { z } from "zod";
import { estimateBandwidth } from "@/domain/bandwidth";
import { toCsv, toFeature } from "@/domain/export-formats";
import {
  BASE_INFO,
  CACHE_CONTROL,
  CORS_HEADERS,
  errorResponse,
  isNotModified,
  weakEtag,
} from "../http";
import { parsePropertyQuery, runPropertyQuery } from "../query-params";

const formatSchema = z.enum(["csv", "geojson"]);

/**
 * GET /api/v1/export: o recorte em CSV ou GeoJSON. O cabeçalho X-Bytes-Saved
 * mostra quantos bytes o download integral da base teria custado a mais.
 */
export function handleExport(request: Request, params: URLSearchParams): Response {
  const format = formatSchema.safeParse((params.get("format") || "csv").toLowerCase());
  if (!format.success) {
    return errorResponse(400, "parametro_invalido", "format deve ser csv ou geojson.");
  }
  const query = parsePropertyQuery(params);
  if (query.invalid.length) {
    return errorResponse(
      400,
      "parametro_invalido",
      `Parâmetros inválidos: ${query.invalid.join(", ")}`,
    );
  }
  const results = runPropertyQuery(query);
  const bandwidth = estimateBandwidth(results, query.filters.uf);
  const etag = weakEtag(`${format.data}|${results.map((property) => property.cod_imovel).join()}`);
  const headers = {
    ETag: etag,
    "Cache-Control": CACHE_CONTROL,
    ...CORS_HEADERS,
    "X-Total-Count": String(results.length),
    "X-Bytes-Saved": String(
      Math.max(0, Math.round(bandwidth.avoidedBytes - bandwidth.geojsonBytes)),
    ),
    "X-Base": BASE_INFO.base,
    "Content-Disposition": `attachment; filename="car-aberto_${query.filters.uf || "BR"}.${format.data}"`,
  };
  if (isNotModified(request, etag)) return new Response(null, { status: 304, headers });
  if (format.data === "csv") {
    return new Response(`${toCsv(results)}\n`, {
      headers: { ...headers, "Content-Type": "text/csv; charset=utf-8" },
    });
  }
  return new Response(
    JSON.stringify({
      type: "FeatureCollection",
      metadata: BASE_INFO,
      features: results.map(toFeature),
    }),
    { headers: { ...headers, "Content-Type": "application/geo+json; charset=utf-8" } },
  );
}
