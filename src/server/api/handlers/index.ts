import { dataset } from "@/domain/dataset";
import { BASE_INFO, CACHE_CONTROL, jsonResponse } from "../http";

/** GET /api/v1: apresentação da API, rotas e imóveis de exemplo. */
export function handleIndex(): Response {
  return jsonResponse(
    {
      nome: "AXIS CAR Aberto: API pública (protótipo)",
      ...BASE_INFO,
      endpoints: [
        "GET  /api/v1/imoveis?uf=PA&analisado_30d=true&limit=50",
        "GET  /api/v1/imoveis/{codigo}",
        "GET  /api/v1/esg/{codigo}",
        "GET  /api/v1/estatisticas/ciclo-vida?uf=PA&mes=2026-12",
        "GET  /api/v1/export?uf=PA&recomposicao=true&format=csv",
        'POST /api/v1/nlp/query  {"pergunta": "..."}',
      ],
      exemplos: {
        imovel_credito_verde: dataset.examples.eligible.cod_imovel,
        imovel_com_sobreposicao: dataset.examples.overlap.cod_imovel,
      },
    },
    200,
    { "Cache-Control": CACHE_CONTROL },
  );
}
