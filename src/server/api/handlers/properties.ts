import { findProperty } from "@/domain/dataset";
import { toFeature, toPublicRecord } from "@/domain/export-formats";
import { decodeCursor, encodeCursor } from "../cursor";
import { BASE_INFO, cachedJsonResponse, errorResponse } from "../http";
import { parsePropertyQuery, runPropertyQuery } from "../query-params";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 500;

/** Tamanho da página: 1 a 500; padrão 50 (também para valores inválidos ou zero). */
function readLimit(value: string | null): number {
  const limit = Number.parseInt(value || String(DEFAULT_LIMIT), 10) || DEFAULT_LIMIT;
  return Math.min(MAX_LIMIT, Math.max(1, limit));
}

/** GET /api/v1/imoveis: consulta com filtros e paginação por cursor. */
export function handleListProperties(request: Request, params: URLSearchParams): Response {
  const query = parsePropertyQuery(params);
  if (query.invalid.length) {
    return errorResponse(
      400,
      "parametro_invalido",
      `Parâmetros inválidos: ${query.invalid.join(", ")}`,
    );
  }
  const limit = readLimit(params.get("limit"));
  const offset = decodeCursor(params.get("cursor"));
  if (offset === null) {
    return errorResponse(
      400,
      "cursor_invalido",
      "Use o next_cursor devolvido pela página anterior.",
    );
  }
  const results = runPropertyQuery(query);
  const page = results.slice(offset, offset + limit);
  const nextCursor = offset + limit < results.length ? encodeCursor(offset + limit) : null;
  return cachedJsonResponse(
    request,
    {
      meta: { total: results.length, limit, next_cursor: nextCursor, ...BASE_INFO },
      data: page.map(toPublicRecord),
    },
    `${page.map((property) => property.cod_imovel).join()}|${results.length}|${offset}`,
    { "X-Total-Count": String(results.length) },
  );
}

/** GET /api/v1/imoveis/{codigo}: ficha e geometria GeoJSON de um imóvel. */
export function handleGetProperty(request: Request, code: string): Response {
  const property = findProperty(code.toUpperCase());
  if (!property) {
    return errorResponse(
      404,
      "imovel_nao_encontrado",
      "Código CAR não localizado na base demonstrativa.",
      { codigo_car: code },
    );
  }
  return cachedJsonResponse(request, toFeature(property), `imovel|${property.cod_imovel}`);
}
