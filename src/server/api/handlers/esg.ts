import { findProperty } from "@/domain/dataset";
import { buildEsgReport, stableEsgReport } from "@/domain/esg";
import { cachedJsonResponse, errorResponse } from "../http";

/** GET /api/v1/esg/{codigo}: verificação para crédito verde, com os motivos. */
export function handleEsgCheck(request: Request, code: string): Response {
  const property = findProperty(code.toUpperCase());
  if (!property) {
    return errorResponse(
      404,
      "imovel_nao_encontrado",
      "Código CAR não localizado na base demonstrativa. Formato: UF-IBGE-HASH32.",
      { codigo_car: code },
    );
  }
  const report = buildEsgReport(property);
  // O horário da verificação muda a cada chamada; o ETag usa só o conteúdo estável.
  return cachedJsonResponse(request, report, JSON.stringify(stableEsgReport(report)));
}
