// Requisições representativas da API pública, usadas para gravar e conferir
// as respostas "golden" (tests/fixtures/baseline/api).
// Cada item: nome do arquivo, método, caminho e, opcionalmente, corpo e o nome
// de outra requisição cujo ETag vai no cabeçalho If-None-Match.

export const EXAMPLE_OK = "PR-4128104-B48222FD4416BA2F780560EB813315C5";
export const EXAMPLE_OVERLAP = "MT-5107909-34B834301B774AA8D6524AA718C8AFA3";

const nlpQuestion =
  "Imóveis analisados nos últimos 30 dias no Pará com área a recompor acima de 10 hectares";

export const API_REQUESTS = [
  // Índice
  { name: "indice", method: "GET", path: "/api/v1" },
  { name: "indice-barra-final", method: "GET", path: "/api/v1/" },

  // Consulta granular
  { name: "imoveis-padrao", method: "GET", path: "/api/v1/imoveis" },
  {
    name: "imoveis-pa-30d",
    method: "GET",
    path: "/api/v1/imoveis?uf=PA&analisado_30d=true&limit=5",
  },
  {
    name: "imoveis-maiusculas-minusculas",
    method: "GET",
    path: "/api/v1/imoveis?uf=pa&bioma=amaz%C3%B4nia&status=pe&limit=3",
  },
  {
    name: "imoveis-faixa-mf",
    method: "GET",
    path: "/api/v1/imoveis?mf_min=4&mf_max=15&limit=3",
  },
  {
    name: "imoveis-municipio-recomposicao",
    method: "GET",
    path: "/api/v1/imoveis?municipio=Sorriso&recomposicao=true&limit=3",
  },
  {
    name: "imoveis-recomposicao-min-virgula",
    method: "GET",
    path: "/api/v1/imoveis?recomposicao_min=10,5&limit=3",
  },
  {
    name: "imoveis-sobreposicao-mt",
    method: "GET",
    path: "/api/v1/imoveis?uf=MT&sobreposicao=true&limit=3",
  },
  {
    name: "imoveis-sem-sobreposicao",
    method: "GET",
    path: "/api/v1/imoveis?sobreposicao=false&uf=SP&limit=2",
  },
  {
    name: "imoveis-cluster",
    method: "GET",
    path: "/api/v1/imoveis?cluster=credito_verde_pronto&limit=3",
  },
  {
    name: "imoveis-etapa",
    method: "GET",
    path: "/api/v1/imoveis?etapa=adesao_pra&limit=2",
  },
  {
    name: "imoveis-bbox",
    method: "GET",
    path: "/api/v1/imoveis?bbox=-55,-15,-50,-10&limit=3",
  },
  {
    name: "imoveis-busca-texto",
    method: "GET",
    path: "/api/v1/imoveis?q=%20sorriso%20&limit=2",
  },
  {
    name: "imoveis-busca-codigo",
    method: "GET",
    path: "/api/v1/imoveis?q=PA-1506807&limit=2",
  },
  {
    name: "imoveis-bacia",
    method: "GET",
    path: "/api/v1/imoveis?bacia=Paran%C3%A1&uf=GO&limit=2",
  },
  {
    name: "imoveis-pagina-1",
    method: "GET",
    path: "/api/v1/imoveis?uf=RS&limit=100",
  },
  {
    name: "imoveis-pagina-2-cursor",
    method: "GET",
    path: "/api/v1/imoveis?uf=RS&limit=100&cursor=eyJvZmZzZXQiOjEwMH0=",
  },
  {
    name: "imoveis-limit-zero",
    method: "GET",
    path: "/api/v1/imoveis?uf=CE&limit=0",
  },
  {
    name: "imoveis-limit-negativo",
    method: "GET",
    path: "/api/v1/imoveis?limit=-3",
  },
  {
    name: "imoveis-parametros-invalidos",
    method: "GET",
    path: "/api/v1/imoveis?uf=XX&bioma=foo&status=zz&etapa=q&recomposicao_min=-1&cluster=x&mf_min=-2&mf_max=abc&bbox=1,2",
  },
  {
    name: "imoveis-cursor-invalido",
    method: "GET",
    path: "/api/v1/imoveis?cursor=abc",
  },
  {
    name: "imoveis-304",
    method: "GET",
    path: "/api/v1/imoveis?uf=PA&analisado_30d=true&limit=5",
    ifNoneMatchFrom: "imoveis-pa-30d",
  },
  {
    name: "imoveis-metodo-post",
    method: "POST",
    path: "/api/v1/imoveis",
  },

  // Ficha do imóvel
  { name: "imovel", method: "GET", path: `/api/v1/imoveis/${EXAMPLE_OK}` },
  {
    name: "imovel-minusculas",
    method: "GET",
    path: `/api/v1/imoveis/${EXAMPLE_OK.toLowerCase()}`,
  },
  {
    name: "imovel-nao-encontrado",
    method: "GET",
    path: "/api/v1/imoveis/PR-0000000-NAOEXISTE",
  },

  // Verificação ESG
  { name: "esg-elegivel", method: "GET", path: `/api/v1/esg/${EXAMPLE_OK}` },
  {
    name: "esg-sobreposicao",
    method: "GET",
    path: `/api/v1/esg/${EXAMPLE_OVERLAP}`,
  },
  {
    name: "esg-nao-encontrado",
    method: "GET",
    path: "/api/v1/esg/XX-123",
  },
  {
    name: "esg-304",
    method: "GET",
    path: `/api/v1/esg/${EXAMPLE_OK}`,
    ifNoneMatchFrom: "esg-elegivel",
  },

  // Estatísticas do ciclo de vida
  {
    name: "ciclo-vida-nacional",
    method: "GET",
    path: "/api/v1/estatisticas/ciclo-vida",
  },
  {
    name: "ciclo-vida-pa-junho",
    method: "GET",
    path: "/api/v1/estatisticas/ciclo-vida?uf=pa&mes=2026-06",
  },
  {
    name: "ciclo-vida-bioma",
    method: "GET",
    path: "/api/v1/estatisticas/ciclo-vida?bioma=cerrado",
  },
  {
    name: "ciclo-vida-uf-invalida",
    method: "GET",
    path: "/api/v1/estatisticas/ciclo-vida?uf=XX",
  },
  {
    name: "ciclo-vida-bioma-invalido",
    method: "GET",
    path: "/api/v1/estatisticas/ciclo-vida?bioma=floresta",
  },
  {
    name: "ciclo-vida-mes-invalido",
    method: "GET",
    path: "/api/v1/estatisticas/ciclo-vida?mes=2025-01",
  },

  // Exportação
  {
    name: "export-csv",
    method: "GET",
    path: "/api/v1/export?uf=PA&analisado_30d=true&recomposicao=true&format=csv",
  },
  {
    name: "export-csv-padrao",
    method: "GET",
    path: "/api/v1/export?uf=CE&status=CA",
  },
  {
    name: "export-csv-alias",
    method: "GET",
    path: "/api/v1/export.csv?uf=RS&status=SU",
  },
  {
    name: "export-geojson-alias",
    method: "GET",
    path: "/api/v1/export.geojson?uf=CE&status=SU",
  },
  {
    name: "export-geojson",
    method: "GET",
    path: "/api/v1/export?uf=MS&status=CA&format=GEOJSON",
  },
  {
    name: "export-vazio",
    method: "GET",
    path: "/api/v1/export?q=zzzz",
  },
  {
    name: "export-formato-invalido",
    method: "GET",
    path: "/api/v1/export?format=xml",
  },
  {
    name: "export-uf-invalida",
    method: "GET",
    path: "/api/v1/export?uf=ZZ",
  },
  {
    name: "export-304",
    method: "GET",
    path: "/api/v1/export?uf=PA&analisado_30d=true&recomposicao=true&format=csv",
    ifNoneMatchFrom: "export-csv",
  },

  // Pergunta em português
  {
    name: "nlp-post",
    method: "POST",
    path: "/api/v1/nlp/query",
    body: JSON.stringify({ pergunta: nlpQuestion }),
  },
  {
    name: "nlp-get",
    method: "GET",
    path: `/api/v1/nlp/query?pergunta=${encodeURIComponent("pequenas propriedades pendentes de retificação na Bahia")}`,
  },
  {
    name: "nlp-post-recomposicao-min-pr",
    method: "POST",
    path: "/api/v1/nlp/query",
    body: JSON.stringify({
      pergunta:
        "imóveis ativos no Paraná sem sobreposição com passivo acima de 2,5 ha",
    }),
  },
  {
    name: "nlp-json-invalido",
    method: "POST",
    path: "/api/v1/nlp/query",
    body: "{pergunta:",
  },
  {
    name: "nlp-pergunta-vazia",
    method: "POST",
    path: "/api/v1/nlp/query",
    body: JSON.stringify({ pergunta: "   " }),
  },
  {
    name: "nlp-get-vazio",
    method: "GET",
    path: "/api/v1/nlp/query",
  },

  // CORS e rotas desconhecidas
  { name: "options", method: "OPTIONS", path: "/api/v1/imoveis" },
  { name: "rota-inexistente", method: "GET", path: "/api/v1/nao-existe" },
];

// Cabeçalhos que fazem parte do contrato da API.
export const CONTRACT_HEADERS = [
  "content-type",
  "etag",
  "cache-control",
  "x-total-count",
  "x-bytes-saved",
  "x-base",
  "content-disposition",
  "access-control-allow-origin",
  "access-control-allow-methods",
  "access-control-allow-headers",
  "access-control-expose-headers",
];

/** Troca o horário da verificação ESG (muda a cada chamada) por um marcador. */
export function normalizeBody(text) {
  return text.replace(
    /"verificado_em": "[^"]+"/g,
    '"verificado_em": "<verificado_em>"',
  );
}
