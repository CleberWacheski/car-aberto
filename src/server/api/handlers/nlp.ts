import { z } from "zod";
import { buildApiUrl, type FilterKey, queryProperties, toWireNames } from "@/domain/filters";
import { parseQuestion } from "@/domain/question-parser";
import { BASE_INFO, errorResponse, jsonResponse } from "../http";

const MAX_QUESTION_LENGTH = 500;

/** Corpo do POST: {"pergunta": "..."}; qualquer outro formato vale como pergunta vazia. */
const bodySchema = z.object({ pergunta: z.unknown() }).catch({ pergunta: undefined });

/** Lê a pergunta do corpo (POST) ou de ?pergunta= (GET); null se o JSON for inválido. */
async function readQuestion(request: Request, params: URLSearchParams): Promise<string | null> {
  if (request.method !== "POST") return params.get("pergunta") || "";
  try {
    const { pergunta } = bodySchema.parse(await request.json());
    return String(pergunta || "");
  } catch {
    return null;
  }
}

/**
 * POST (ou GET) /api/v1/nlp/query: pergunta em português convertida em
 * filtros por regras fixas, sem modelo generativo.
 */
export async function handleQuestion(request: Request, params: URLSearchParams): Promise<Response> {
  const received = await readQuestion(request, params);
  if (received === null) {
    return errorResponse(400, "json_invalido", 'Envie {"pergunta": "..."} no corpo.');
  }
  const question = received.slice(0, MAX_QUESTION_LENGTH);
  if (!question.trim()) {
    return errorResponse(
      400,
      "pergunta_vazia",
      'Envie {"pergunta": "..."} no corpo (POST) ou ?pergunta= (GET).',
    );
  }
  const { filters, recognized } = parseQuestion(question);
  const results = queryProperties(filters);
  // Só os filtros efetivamente aplicados (sem os vazios e sem área mínima 0).
  const applied = Object.fromEntries(
    Object.entries(filters).filter(
      ([key, value]) => value && !(key === "restorationMin" && value === 0),
    ),
  ) as Partial<Record<FilterKey, unknown>>;
  return jsonResponse(
    {
      pergunta: question,
      filtros: toWireNames(applied),
      termos_reconhecidos: toWireNames(recognized),
      url_equivalente: buildApiUrl(filters),
      total: results.length,
      amostra: results.slice(0, 5).map((property) => property.cod_imovel),
      motor: "regras-deterministicas-v1 (sem modelo generativo)",
      ...BASE_INFO,
    },
    200,
    { "Cache-Control": "no-store" },
  );
}
