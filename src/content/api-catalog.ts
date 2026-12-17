// Catálogo da API exibido na tela "API & Crédito Verde": os 6 endpoints, um
// exemplo ao vivo de cada um (gerado agora pela base) e os snippets de integração.

import { PUBLIC_BASE_URL } from "@/config/site";
import { SUGGESTED_QUESTIONS } from "@/content/assistant";
import { estimateBandwidth } from "@/domain/bandwidth";
import { dataset } from "@/domain/dataset";
import { buildEsgReport } from "@/domain/esg";
import { CSV_HEADER, toCsvRow, toFeature, toPublicRecord } from "@/domain/export-formats";
import { buildApiUrl, emptyFilters, queryProperties, toWireNames } from "@/domain/filters";
import { fnv1a } from "@/domain/format";
import { findBottleneck, type StageIndicators } from "@/domain/lifecycle-stats";
import { parseQuestion } from "@/domain/question-parser";
import { STAGES } from "@/domain/reference-data";

export interface Endpoint {
  method: "GET" | "POST";
  path: string;
  description: string;
  /** [parâmetro, descrição]. */
  params: readonly (readonly [string, string])[];
}

export const ENDPOINTS: readonly Endpoint[] = [
  {
    method: "GET",
    path: "/api/v1/imoveis",
    description: "Consulta granular com filtros combinados e paginação por cursor.",
    params: [
      ["uf", "Sigla da UF (ex.: PA)"],
      ["municipio", "Nome do município"],
      ["bioma", "Um dos 6 biomas"],
      ["bacia", "Região hidrográfica"],
      ["status", "AT, PE, SU ou CA"],
      ["mf_max · mf_min", "Faixa de módulos fiscais"],
      ["etapa", "Etapa do ciclo de vida"],
      ["analisado_30d", "true = analisados nos últimos 30 dias"],
      ["recomposicao_min", "Área a recompor acima de X ha"],
      ["cluster", "Cluster de perfil"],
      ["bbox", "minLng,minLat,maxLng,maxLat"],
      ["limit · cursor", "Paginação (máx. 500 por página)"],
    ],
  },
  {
    method: "GET",
    path: "/api/v1/imoveis/{codigo}",
    description: "Dossiê ambiental completo e geometria GeoJSON de um único imóvel.",
    params: [["codigo", "Código CAR (UF-IBGE-HASH32)"]],
  },
  {
    method: "GET",
    path: "/api/v1/esg/{codigo}",
    description: "Verificação rápida de integridade socioambiental para crédito rural sustentável.",
    params: [["codigo", "Código CAR (UF-IBGE-HASH32)"]],
  },
  {
    method: "GET",
    path: "/api/v1/estatisticas/ciclo-vida",
    description:
      "Indicadores agregados do funil e do gargalo por UF e bioma (tabela eventos_ciclo_vida).",
    params: [
      ["uf", "Sigla da UF (vazio = nacional)"],
      ["bioma", "Bioma"],
      ["mes", "AAAA-MM (padrão: mês corrente)"],
    ],
  },
  {
    method: "GET",
    path: "/api/v1/export",
    description: "Download granular real em CSV ou GeoJSON, com cabeçalho X-Bytes-Saved.",
    params: [
      ["format", "csv | geojson"],
      ["(filtros)", "Os mesmos de /api/v1/imoveis"],
    ],
  },
  {
    method: "POST",
    path: "/api/v1/nlp/query",
    description:
      "Recebe uma pergunta em português e devolve os filtros interpretados, a URL equivalente e os resultados.",
    params: [["pergunta", "Texto em linguagem natural (corpo JSON)"]],
  },
];

const toJson = (value: unknown) => JSON.stringify(value, null, 2);

/** Exemplo ao vivo do endpoint: a requisição e a resposta, geradas pela base. */
export function endpointExample(index: number, now: Date = new Date()): [string, string] {
  const eligible = dataset.examples.eligible;
  switch (index) {
    case 0: {
      const filters = { ...emptyFilters(), uf: "PA" as const, analyzedLast30Days: true };
      const results = queryProperties(filters);
      return [
        `GET ${buildApiUrl(filters)}&limit=2`,
        toJson({
          meta: { total: results.length, limit: 2, next_cursor: btoa('{"offset":2}') },
          data: results.slice(0, 2).map(toPublicRecord),
        }),
      ];
    }
    case 1:
      return [`GET /api/v1/imoveis/${eligible.cod_imovel}`, toJson(toFeature(eligible))];
    case 2:
      return [`GET /api/v1/esg/${eligible.cod_imovel}`, toJson(buildEsgReport(eligible, now))];
    case 3: {
      const inPara = dataset.properties.filter((property) => property.uf === "PA");
      const stages = STAGES.map((stage, stageIndex): StageIndicators => {
        const december = dataset.lifecycleEvents.PA[stageIndex]?.[11];
        return {
          etapa: stage,
          estoque_atual: inPara.filter((property) => property.stageIndex === stageIndex).length,
          quantidade_imoveis_mes: december?.quantidade_imoveis ?? 0,
          tempo_medio_dias: december?.tempo_medio_dias ?? 0,
          taxa_resolucao_pct: december?.taxa_resolucao_pct ?? 0,
        };
      });
      return [
        "GET /api/v1/estatisticas/ciclo-vida?uf=PA&mes=2026-12",
        toJson({ uf: "PA", mes: "2026-12", etapas: stages, gargalo: findBottleneck(stages) }),
      ];
    }
    case 4: {
      const filters = {
        ...emptyFilters(),
        uf: "PA" as const,
        analyzedLast30Days: true,
        withRestoration: true,
      };
      const results = queryProperties(filters);
      const bandwidth = estimateBandwidth(results, "PA");
      const etag = fnv1a(results.map((property) => property.cod_imovel).join());
      return [
        `GET ${buildApiUrl(filters, "/api/v1/export")}&format=csv`,
        [
          "HTTP/1.1 200 OK",
          "Content-Type: text/csv; charset=utf-8",
          'Content-Disposition: attachment; filename="car-aberto_PA.csv"',
          "Cache-Control: public, max-age=300, stale-while-revalidate=60",
          `ETag: W/"${etag}"`,
          `X-Bytes-Saved: ${Math.round(bandwidth.avoidedBytes - bandwidth.geojsonBytes)}   (${bandwidth.avoidedSize} evitados)`,
          `X-Total-Count: ${results.length}`,
          "",
          CSV_HEADER,
          ...results.slice(0, 3).map(toCsvRow),
          "…",
        ].join("\n"),
      ];
    }
    default: {
      const question = SUGGESTED_QUESTIONS[1];
      const { filters, recognized } = parseQuestion(question);
      const results = queryProperties(filters);
      return [
        `POST /api/v1/nlp/query\n{ "pergunta": "${question}" }`,
        toJson({
          filtros: { uf: filters.uf, mf_max: 4, etapa: filters.stage },
          termos_reconhecidos: toWireNames(recognized),
          url_equivalente: buildApiUrl(filters),
          total: results.length,
          amostra: results.slice(0, 3).map((property) => property.cod_imovel),
          motor: "regras-deterministicas-v1",
        }),
      ];
    }
  }
}

export const SNIPPET_LANGUAGES = [
  ["curl", "curl"],
  ["python", "Python"],
  ["r", "R"],
  ["qgis", "QGIS"],
] as const;
export type SnippetLanguage = (typeof SNIPPET_LANGUAGES)[number][0];

/** Snippets de integração; usam o código digitado no simulador ESG, se existir na base. */
export function integrationSnippets(typedCode: string): Record<SnippetLanguage, string> {
  const candidate = String(typedCode || "")
    .trim()
    .toUpperCase();
  const code = dataset.byCode.has(candidate) ? candidate : dataset.examples.eligible.cod_imovel;
  const base = PUBLIC_BASE_URL;
  return {
    curl: `# Verificação ESG de um imóvel
curl -s "${base}/api/v1/esg/${code}" \\
  -H "Accept: application/json"

# Revalidação sem custo (304 Not Modified)
curl -s -o /dev/null -w "%{http_code}\\n" \\
  -H 'If-None-Match: W/"<etag-recebido>"' \\
  "${base}/api/v1/esg/${code}"

# Recorte granular em GeoJSON com economia de banda
curl -s -D - -o recorte_pa.geojson \\
  "${base}/api/v1/export?uf=PA&analisado_30d=true&format=geojson" | grep -i x-bytes-saved`,
    python: `import requests
import geopandas as gpd

BASE = "${base}/api/v1"

# 1) Checagem ESG no momento da concessão do crédito
r = requests.get(f"{BASE}/esg/${code}", timeout=5)
r.raise_for_status()
esg = r.json()
print(esg["elegivel_credito_verde"], esg["motivos"])

# 2) Recorte granular direto para GeoDataFrame
gdf = gpd.read_file(f"{BASE}/export?uf=PA&analisado_30d=true&format=geojson")
print(gdf.groupby("cluster_perfil")["area_recomposicao_ha"].sum())`,
    r: `library(httr2)
library(sf)

base <- "${base}/api/v1"

# Checagem ESG
esg <- request(paste0(base, "/esg/${code}")) |>
  req_perform() |> resp_body_json()
esg$elegivel_credito_verde

# Recorte granular como objeto sf
pa <- st_read(paste0(base, "/export?uf=PA&analisado_30d=true&format=geojson"))
aggregate(area_recomposicao_ha ~ cluster_perfil, data = pa, FUN = sum)`,
    qgis: `QGIS 3.x — carregar o recorte direto da API (sem baixar a base estadual)

1. Menu Camada › Adicionar camada › Adicionar camada vetorial
2. Tipo de fonte: Protocolo HTTP(S), nuvem etc.
3. Tipo: GeoJSON · URI:
   ${base}/api/v1/export?uf=PA&analisado_30d=true&format=geojson
4. Clique em Adicionar. SRC: EPSG:4326 (WGS 84).
5. Simbolize por "cluster_perfil" (Categorizado) para reproduzir o mapa do Explorador.

Imóvel único:
   ${base}/api/v1/imoveis/${code}?format=geojson`,
  };
}
