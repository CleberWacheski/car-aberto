import { z } from "zod";
import { computeLifecycleStats } from "@/domain/lifecycle-stats";
import { BIOMES, findBiome, STATE_CODES } from "@/domain/reference-data";
import { BASE_INFO, cachedJsonResponse, errorResponse } from "../http";

const DEFAULT_MONTH = "2026-12";
const monthSchema = z.string().regex(/^2026-(0[1-9]|1[0-2])$/);
const stateSchema = z.enum(STATE_CODES);

/** GET /api/v1/estatisticas/ciclo-vida: estoque, tempo médio e gargalo por etapa. */
export function handleLifecycleStats(request: Request, params: URLSearchParams): Response {
  const ufParam = (params.get("uf") || "").toUpperCase();
  const uf = ufParam ? stateSchema.safeParse(ufParam) : null;
  if (uf && !uf.success) {
    return errorResponse(
      400,
      "parametro_invalido",
      `UF fora da base demonstrativa. Use: ${STATE_CODES.join(", ")}`,
    );
  }

  const biomeParam = params.get("bioma");
  const biome = biomeParam ? findBiome(biomeParam) : "";
  if (biomeParam && !biome) {
    return errorResponse(400, "parametro_invalido", `Bioma inválido. Use: ${BIOMES.join(", ")}`);
  }

  const month = params.get("mes") || DEFAULT_MONTH;
  if (!monthSchema.safeParse(month).success) {
    return errorResponse(
      400,
      "parametro_invalido",
      "mes deve estar entre 2026-01 e 2026-12 na base demonstrativa.",
    );
  }

  const state = uf?.data ?? "";
  const { stages, bottleneck } = computeLifecycleStats({
    uf: state,
    biome: biome ?? "",
    monthIndex: Number.parseInt(month.slice(5), 10) - 1,
  });
  return cachedJsonResponse(
    request,
    {
      uf: state || "BR",
      bioma: biome || null,
      mes: month,
      etapas: stages,
      gargalo: bottleneck,
      ...BASE_INFO,
    },
    JSON.stringify([state, biome ?? "", month]),
  );
}
