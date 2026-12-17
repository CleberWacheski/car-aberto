// Conteúdo da tela Conhecimento: dicionário de dados, guias por perfil,
// perguntas frequentes e arcabouço legal. Textos em linguagem simples.
import { PUBLIC_BASE_URL } from "@/config/site";

export interface DictionaryField {
  /** Nome técnico do campo. */
  name: string;
  category: string;
  type: string;
  values: string;
  description: string;
  unit: string;
  legalBasis: string;
  /** Sinônimos e termos de busca (sem acento). */
  keywords: string;
}

export const DATA_DICTIONARY: readonly DictionaryField[] = [
  {
    name: "cod_imovel",
    category: "Identificação",
    type: "Texto (43 caracteres)",
    values: "UF-IBGE-HASH32",
    description:
      "Código único do imóvel no CAR: sigla do estado, código IBGE do município e um identificador de 32 caracteres.",
    unit: "—",
    legalBasis: "Decreto nº 7.830/2012 (SICAR)",
    keywords: "codigo car recibo numero",
  },
  {
    name: "uf",
    category: "Localização",
    type: "Texto (2)",
    values: "27 siglas (MVP: 12)",
    description: "Estado onde o imóvel está localizado.",
    unit: "—",
    legalBasis: "IBGE",
    keywords: "estado",
  },
  {
    name: "municipio",
    category: "Localização",
    type: "Texto",
    values: "Nome oficial",
    description: "Município onde o imóvel está localizado.",
    unit: "—",
    legalBasis: "IBGE",
    keywords: "cidade",
  },
  {
    name: "codigo_ibge",
    category: "Localização",
    type: "Inteiro (7 dígitos)",
    values: "ex.: 1506807",
    description:
      "Código oficial do município no IBGE; evita ambiguidade entre municípios de mesmo nome.",
    unit: "—",
    legalBasis: "IBGE — Divisão Territorial Brasileira",
    keywords: "ibge",
  },
  {
    name: "bioma",
    category: "Localização",
    type: "Texto (enum)",
    values: "Amazônia, Cerrado, Mata Atlântica, Caatinga, Pampa, Pantanal",
    description:
      "Bioma predominante onde o imóvel está. Define, por exemplo, o percentual de Reserva Legal exigido.",
    unit: "—",
    legalBasis: "IBGE — Mapa de Biomas; Lei nº 12.651/2012, art. 12",
    keywords: "bioma",
  },
  {
    name: "bacia_hidrografica",
    category: "Localização",
    type: "Texto (enum)",
    values: "12 regiões hidrográficas",
    description: "Grande bacia em que o imóvel drena. Útil para recortes de recursos hídricos.",
    unit: "—",
    legalBasis: "Resolução CNRH nº 32/2003",
    keywords: "bacia rio agua",
  },
  {
    name: "tipo_imovel",
    category: "Fundiário",
    type: "Texto (enum)",
    values: "IRU, AST, PCT",
    description:
      "IRU = imóvel rural; AST = assentamento da reforma agrária; PCT = território de povos e comunidades tradicionais.",
    unit: "—",
    legalBasis: "Decreto nº 7.830/2012",
    keywords: "tipo assentamento",
  },
  {
    name: "area_total_ha",
    category: "Fundiário",
    type: "Decimal",
    values: "≥ 0",
    description: "Área total declarada do imóvel.",
    unit: "hectares (ha)",
    legalBasis: "Lei nº 12.651/2012, art. 29",
    keywords: "area tamanho",
  },
  {
    name: "modulos_fiscais",
    category: "Fundiário",
    type: "Decimal",
    values: "≥ 0 · ≤ 4 = pequena propriedade",
    description:
      "Tamanho do imóvel em módulos fiscais (unidade em hectares que varia por município). Até 4 MF é pequena propriedade.",
    unit: "módulos fiscais (MF)",
    legalBasis: "Lei nº 12.651/2012, art. 3º, V; Lei nº 8.629/1993, art. 4º",
    keywords: "mod_fiscal mf modulo fiscal pequena propriedade",
  },
  {
    name: "status_cadastro",
    category: "Situação cadastral",
    type: "Texto (enum)",
    values: "AT, PE, SU, CA",
    description:
      "Situação jurídica do cadastro: Ativo, Pendente (com pendência a resolver), Suspenso ou Cancelado.",
    unit: "—",
    legalBasis: "Decreto nº 7.830/2012",
    keywords: "status situacao ativo pendente suspenso cancelado",
  },
  {
    name: "etapa_ciclo_vida",
    category: "Situação cadastral",
    type: "Texto (enum)",
    values:
      "INSCRITO, ANALISE_AUTOMATIZADA, NOTIFICADO_RETIFICACAO, VALIDACAO_ESTADUAL, CONSOLIDADO, ADESAO_PRA",
    description:
      "Em que ponto do fluxo de análise o cadastro está hoje, da inscrição até a adesão ao PRA.",
    unit: "—",
    legalBasis: "Decreto nº 7.830/2012; Lei nº 12.651/2012, art. 59",
    keywords: "etapa fase analise retificacao pra",
  },
  {
    name: "dias_na_etapa",
    category: "Situação cadastral",
    type: "Inteiro",
    values: "≥ 0",
    description:
      "Há quantos dias o cadastro está parado na etapa atual. Base do alerta de gargalo.",
    unit: "dias",
    legalBasis: "Indicador gerencial AXIS (regra aberta)",
    keywords: "tempo dias gargalo",
  },
  {
    name: "data_inscricao",
    category: "Situação cadastral",
    type: "Data ISO 8601",
    values: "AAAA-MM-DD",
    description: "Data em que o imóvel foi inscrito no CAR.",
    unit: "—",
    legalBasis: "Decreto nº 7.830/2012",
    keywords: "data inscricao",
  },
  {
    name: "data_ultima_analise",
    category: "Situação cadastral",
    type: "Data ISO 8601 ou nulo",
    values: "AAAA-MM-DD",
    description:
      "Data da última análise. Permite o filtro “analisados nos últimos 30 dias”. Nulo = ainda não analisado.",
    unit: "—",
    legalBasis: "Decreto nº 7.830/2012",
    keywords: "data analise 30 dias recente",
  },
  {
    name: "area_vegetacao_nativa_ha",
    category: "Ambiental",
    type: "Decimal",
    values: "≥ 0",
    description: "Área coberta por vegetação nativa preservada.",
    unit: "hectares (ha)",
    legalBasis: "Lei nº 12.651/2012",
    keywords: "vegetacao nativa floresta",
  },
  {
    name: "area_app_ha",
    category: "Ambiental",
    type: "Decimal",
    values: "≥ 0",
    description:
      "Área de Preservação Permanente: margens de rios, nascentes, encostas e topos de morro que devem ficar protegidos.",
    unit: "hectares (ha)",
    legalBasis: "Lei nº 12.651/2012, art. 3º, II e art. 4º",
    keywords: "app preservacao permanente",
  },
  {
    name: "area_reserva_legal_ha",
    category: "Ambiental",
    type: "Decimal",
    values: "≥ 0",
    description:
      "Reserva Legal declarada/validada: parte do imóvel com vegetação nativa obrigatória (80%, 35% ou 20% conforme região e bioma).",
    unit: "hectares (ha)",
    legalBasis: "Lei nº 12.651/2012, art. 3º, III e art. 12",
    keywords: "rl reserva legal",
  },
  {
    name: "area_recomposicao_ha",
    category: "Ambiental",
    type: "Decimal",
    values: "≥ 0 · > 0 = passivo",
    description:
      "Passivo ambiental: hectares de APP ou Reserva Legal que precisam ser recompostos. Permite o filtro “com área a recompor”.",
    unit: "hectares (ha)",
    legalBasis: "Lei nº 12.651/2012, arts. 59 a 66 (PRA)",
    keywords: "recomposicao recompor passivo pra",
  },
  {
    name: "sobreposicao_ti_uc",
    category: "Ambiental",
    type: "Booleano",
    values: "true, false",
    description:
      "Indica se o polígono do imóvel se sobrepõe a Terra Indígena ou Unidade de Conservação — sinal de alerta fiscal.",
    unit: "—",
    legalBasis: "Lei nº 9.985/2000 (SNUC); Constituição Federal, art. 231",
    keywords: "sobreposicao terra indigena unidade conservacao ti uc",
  },
  {
    name: "cluster_perfil",
    category: "Inteligência",
    type: "Texto (enum)",
    values:
      "CREDITO_VERDE_PRONTO, PASSIVO_RECOMPOSICAO_PRIORITARIO, PEQUENA_PROPRIEDADE_PENDENTE, ALERTA_SOBREPOSICAO_FISCAL",
    description:
      "Perfil automático calculado por regra determinística e pública (ver módulo Clusters).",
    unit: "—",
    legalBasis: "Regra aberta AXIS CAR Aberto",
    keywords: "cluster perfil credito verde",
  },
  {
    name: "geojson_poligono",
    category: "Geometria",
    type: "GeoJSON Polygon",
    values: "RFC 7946",
    description: "Contorno simplificado do imóvel, pronto para QGIS, Python e R.",
    unit: "graus decimais — WGS 84 (EPSG:4326)",
    legalBasis: "e-PING; RFC 7946",
    keywords: "geometria poligono mapa geojson",
  },
];

export const GUIDE_KEYS = ["pesq", "fisc", "banco"] as const;
export type GuideKey = (typeof GUIDE_KEYS)[number];

export interface ProfileGuide {
  title: string;
  steps: readonly string[];
  code: string;
}

export const PROFILE_GUIDES: Record<GuideKey, ProfileGuide> = {
  pesq: {
    title: "Pesquisador / Academia",
    steps: [
      "No Explorador, recorte por bioma e bacia (ex.: Cerrado + São Francisco) e confira no medidor o tamanho real antes de baixar.",
      "Baixe o GeoJSON do recorte — kilobytes, não gigabytes — ou chame /api/v1/export.",
      "Carregue direto em Python (geopandas), R (sf) ou QGIS.",
      "Registre a URL da API usada: ela documenta exatamente o recorte e torna a análise reprodutível.",
    ],
    code: `import geopandas as gpd

url = ("${PUBLIC_BASE_URL}/api/v1/export"
       "?bioma=Cerrado&bacia=S%C3%A3o%20Francisco&format=geojson")
gdf = gpd.read_file(url)

# Passivo por perfil
print(gdf.groupby("cluster_perfil")["area_recomposicao_ha"].sum())`,
  },
  fisc: {
    title: "Fiscal / Monitoramento",
    steps: [
      "No Explorador ou em Clusters, filtre “Alerta de Sobreposição / Revisão Fiscal” para ver sobreposições TI/UC e cadastros suspensos ou cancelados.",
      "Combine com “Apenas com área a recompor” para priorizar passivos.",
      "No Painel Gerencial, isole a UF e veja há quantos dias os cadastros estão parados em cada etapa.",
      "Exporte o recorte em GeoJSON para QGIS ou para o aplicativo de campo.",
    ],
    code: `# Sobreposições TI/UC no Mato Grosso
curl -s "${PUBLIC_BASE_URL}/api/v1/imoveis?uf=MT&sobreposicao=true&limit=100"

# Suspensos com passivo, para fiscalização
curl -s "${PUBLIC_BASE_URL}/api/v1/export?status=SU&recomposicao=true&format=geojson" \\
  -o suspensos_passivo.geojson`,
  },
  banco: {
    title: "Crédito Rural / ESG",
    steps: [
      "No momento da proposta, consulte GET /api/v1/esg/{codigo} com o código CAR informado pelo tomador.",
      "Use elegivel_credito_verde e a lista de motivos como evidência auditável no dossiê de crédito.",
      "Respeite ETag e Cache-Control: revalide com If-None-Match e receba 304 sem custo.",
      "LGPD: a API não devolve dados pessoais; o vínculo entre CPF do tomador e imóvel fica no sistema do banco, com base legal própria.",
    ],
    code: `import requests

def checar_credito_verde(codigo_car: str) -> dict:
    r = requests.get(
        "${PUBLIC_BASE_URL}/api/v1/esg/" + codigo_car,
        timeout=2,
    )
    r.raise_for_status()
    d = r.json()
    return {
        "aprovar_linha_verde": d["elegivel_credito_verde"],
        "evidencias": d["motivos"],
        "verificado_em": d["verificado_em"],
    }`,
  },
};

/** [pergunta, resposta]. */
export const FAQ: readonly (readonly [string, string])[] = [
  [
    "Qual a diferença entre status “Ativo” e etapa “Consolidado”?",
    "O status (AT, PE, SU, CA) é a situação jurídica do cadastro. A etapa mostra onde ele está no fluxo de análise. Um cadastro pode estar Ativo e ainda aguardar validação pelo órgão estadual; “Consolidado” indica que a análise foi concluída.",
  ],
  [
    "O que significa “≤ 4 módulos fiscais”?",
    "O módulo fiscal é uma medida em hectares definida para cada município (de 5 a 110 ha). Imóveis de até 4 módulos fiscais são pequenas propriedades e têm regras diferenciadas no Código Florestal — por exemplo, a Reserva Legal consolidada do art. 67.",
  ],
  [
    "Como funciona a adesão ao PRA?",
    "Imóveis com passivo de APP ou Reserva Legal podem aderir ao Programa de Regularização Ambiental, assinando termo de compromisso para recompor, regenerar ou compensar a área, conforme os arts. 59 a 66 da Lei nº 12.651/2012.",
  ],
  [
    "Como a LGPD protege os dados na consulta pública?",
    "A plataforma publica apenas atributos ambientais e territoriais. CPF/CNPJ, nomes, e-mails e telefones de declarantes não são indexados nem retornados por nenhuma tela ou endpoint. Quem precisa vincular o imóvel a uma pessoa (um banco, por exemplo) faz isso no próprio sistema, com base legal própria.",
  ],
  [
    "Por que a extração granular alivia o SICAR?",
    "Recortes são servidos a partir de um índice espacial e de cache HTTP na borda. O servidor central não precisa gerar nem transmitir a base estadual inteira para entregar poucos imóveis — e respostas repetidas saem do cache com o mesmo ETag.",
  ],
];

/** [norma, o que ela define para a plataforma]. */
export const LEGAL_FRAMEWORK: readonly (readonly [string, string])[] = [
  [
    "Lei nº 12.651/2012 — Código Florestal",
    "Cria o CAR (art. 29), define APP (art. 3º, II e art. 4º), Reserva Legal (art. 3º, III e art. 12) e o Programa de Regularização Ambiental (arts. 59 a 66).",
  ],
  [
    "Decreto nº 7.830/2012",
    "Institui o SICAR, regulamenta a inscrição e a análise do CAR e estabelece normas gerais para os PRAs.",
  ],
  [
    "Lei nº 13.709/2018 — LGPD",
    "Dado pessoal não é publicado: a plataforma trabalha só com atributos ambientais e territoriais, com minimização e finalidade definidas.",
  ],
  [
    "e-PING e Dados Abertos (dados.gov.br)",
    "REST, JSON, GeoJSON, CSV e WGS 84 (EPSG:4326): formatos abertos, documentados e sem dependência de fornecedor.",
  ],
];

/** Texto de busca de cada campo do dicionário: todos os atributos, sem acento. */
export function dictionarySearchText(field: DictionaryField): string {
  return [
    field.name,
    field.category,
    field.type,
    field.values,
    field.description,
    field.unit,
    field.legalBasis,
    field.keywords,
  ].join(" ");
}
