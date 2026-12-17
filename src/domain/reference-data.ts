// Tabelas de referência da base demonstrativa: estados, municípios, biomas,
// bacias, situação cadastral, etapas do ciclo de vida e clusters de perfil.
// Os códigos (AT, INSCRITO, CREDITO_VERDE_PRONTO...) seguem o padrão dos
// dados públicos do SICAR e fazem parte do contrato da API.

export const STATE_CODES = [
  "PA",
  "MT",
  "PR",
  "MG",
  "BA",
  "GO",
  "RS",
  "MS",
  "RO",
  "MA",
  "SP",
  "CE",
] as const;
export type StateCode = (typeof STATE_CODES)[number];

export interface StateInfo {
  code: StateCode;
  name: string;
  /** Tamanho médio do módulo fiscal na UF, em hectares. */
  fiscalModuleHa: number;
  /** Total aproximado de imóveis no SICAR da UF (usado no medidor de banda). */
  sicarTotal: number;
  /** Quantos imóveis sintéticos a base gera para a UF. */
  sampleSize: number;
  /** Posição do rótulo da UF no mapa (longitude, latitude). */
  labelLng: number;
  labelLat: number;
}

export const STATES: readonly StateInfo[] = (
  [
    ["PA", "Pará", 70, 310000, 190, -52.6, -4.6],
    ["MT", "Mato Grosso", 90, 195000, 180, -55.9, -12.9],
    ["PR", "Paraná", 18, 485000, 170, -51.6, -24.7],
    ["MG", "Minas Gerais", 30, 1050000, 190, -44.7, -18.4],
    ["BA", "Bahia", 50, 1080000, 220, -41.7, -12.5],
    ["GO", "Goiás", 40, 205000, 150, -49.6, -15.9],
    ["RS", "Rio Grande do Sul", 20, 575000, 160, -53.3, -29.7],
    ["MS", "Mato Grosso do Sul", 80, 78000, 140, -54.8, -20.6],
    ["RO", "Rondônia", 60, 145000, 150, -62.8, -10.9],
    ["MA", "Maranhão", 70, 310000, 150, -45.3, -5.3],
    ["SP", "São Paulo", 20, 390000, 160, -48.6, -22.3],
    ["CE", "Ceará", 50, 410000, 140, -39.5, -5.2],
  ] as const
).map(([code, name, fiscalModuleHa, sicarTotal, sampleSize, labelLng, labelLat]) => ({
  code,
  name,
  fiscalModuleHa,
  sicarTotal,
  sampleSize,
  labelLng,
  labelLat,
}));

export const STATES_BY_CODE = Object.fromEntries(
  STATES.map((state) => [state.code, state]),
) as Record<StateCode, StateInfo>;

export function isStateCode(value: string): value is StateCode {
  return (STATE_CODES as readonly string[]).includes(value);
}

export const BIOMES = [
  "Amazônia",
  "Cerrado",
  "Mata Atlântica",
  "Caatinga",
  "Pampa",
  "Pantanal",
] as const;
export type Biome = (typeof BIOMES)[number];

/** Encontra o bioma ignorando maiúsculas/minúsculas ("cerrado" → "Cerrado"). */
export function findBiome(value: string): Biome | undefined {
  const wanted = value.toLowerCase();
  return BIOMES.find((biome) => biome.toLowerCase() === wanted);
}

export const BASINS = [
  "Amazônica",
  "Tocantins-Araguaia",
  "Atlântico Nordeste Ocidental",
  "Parnaíba",
  "Atlântico Nordeste Oriental",
  "São Francisco",
  "Atlântico Leste",
  "Atlântico Sudeste",
  "Paraná",
  "Paraguai",
  "Uruguai",
  "Atlântico Sul",
] as const;
export type Basin = (typeof BASINS)[number];

export interface MunicipalityInfo {
  uf: StateCode;
  name: string;
  ibgeCode: string;
  lat: number;
  lng: number;
  biome: Biome;
  basin: Basin;
}

export const MUNICIPALITIES: readonly MunicipalityInfo[] = (
  [
    ["PA", "Santarém", "1506807", -2.44, -54.71, "Amazônia", "Amazônica"],
    ["PA", "Marabá", "1504208", -5.37, -49.12, "Amazônia", "Tocantins-Araguaia"],
    ["PA", "Altamira", "1500602", -3.2, -52.21, "Amazônia", "Amazônica"],
    ["PA", "Paragominas", "1505502", -2.99, -47.35, "Amazônia", "Atlântico Nordeste Ocidental"],
    ["PA", "São Félix do Xingu", "1507300", -6.64, -51.99, "Amazônia", "Amazônica"],
    ["MT", "Sorriso", "5107925", -12.54, -55.71, "Cerrado", "Amazônica"],
    ["MT", "Sinop", "5107909", -11.86, -55.5, "Amazônia", "Amazônica"],
    ["MT", "Cáceres", "5102504", -16.07, -57.4, "Pantanal", "Paraguai"],
    ["MT", "Nova Mutum", "5106224", -13.83, -56.08, "Cerrado", "Amazônica"],
    ["MT", "Barra do Garças", "5101803", -15.89, -52.26, "Cerrado", "Tocantins-Araguaia"],
    ["PR", "Cascavel", "4104808", -24.96, -53.46, "Mata Atlântica", "Paraná"],
    ["PR", "Guarapuava", "4109401", -25.39, -51.46, "Mata Atlântica", "Paraná"],
    ["PR", "Ponta Grossa", "4119905", -25.09, -50.16, "Mata Atlântica", "Paraná"],
    ["PR", "Toledo", "4127700", -24.72, -53.74, "Mata Atlântica", "Paraná"],
    ["PR", "Umuarama", "4128104", -23.77, -53.32, "Mata Atlântica", "Paraná"],
    ["MG", "Unaí", "3170404", -16.36, -46.9, "Cerrado", "São Francisco"],
    ["MG", "Uberaba", "3170107", -19.75, -47.93, "Cerrado", "Paraná"],
    ["MG", "Montes Claros", "3143302", -16.73, -43.86, "Cerrado", "São Francisco"],
    ["MG", "Paracatu", "3147006", -17.22, -46.87, "Cerrado", "São Francisco"],
    ["MG", "Teófilo Otoni", "3168606", -17.86, -41.51, "Mata Atlântica", "Atlântico Leste"],
    ["BA", "Barreiras", "2903201", -12.15, -45.0, "Cerrado", "São Francisco"],
    ["BA", "Luís Eduardo Magalhães", "2919553", -12.09, -45.79, "Cerrado", "São Francisco"],
    ["BA", "Vitória da Conquista", "2933307", -14.86, -40.84, "Caatinga", "Atlântico Leste"],
    ["BA", "Juazeiro", "2918407", -9.41, -40.5, "Caatinga", "São Francisco"],
    ["BA", "Formosa do Rio Preto", "2911105", -11.05, -45.19, "Cerrado", "São Francisco"],
    ["GO", "Rio Verde", "5218805", -17.79, -50.92, "Cerrado", "Paraná"],
    ["GO", "Jataí", "5211909", -17.88, -51.72, "Cerrado", "Paraná"],
    ["GO", "Cristalina", "5206206", -16.77, -47.61, "Cerrado", "Paraná"],
    ["GO", "Mineiros", "5213103", -17.57, -52.55, "Cerrado", "Paraná"],
    ["RS", "Santana do Livramento", "4317103", -30.6, -55.3, "Pampa", "Uruguai"],
    ["RS", "Alegrete", "4300406", -29.78, -55.79, "Pampa", "Uruguai"],
    ["RS", "Bagé", "4301602", -31.33, -54.11, "Pampa", "Atlântico Sul"],
    ["RS", "Passo Fundo", "4314100", -28.26, -52.41, "Mata Atlântica", "Uruguai"],
    ["MS", "Corumbá", "5003207", -19.01, -57.0, "Pantanal", "Paraguai"],
    ["MS", "Aquidauana", "5001102", -20.47, -55.79, "Pantanal", "Paraguai"],
    ["MS", "Dourados", "5003702", -22.22, -54.81, "Cerrado", "Paraná"],
    ["MS", "Ponta Porã", "5006606", -22.2, -55.3, "Mata Atlântica", "Paraná"],
    ["RO", "Porto Velho", "1100205", -8.76, -63.9, "Amazônia", "Amazônica"],
    ["RO", "Ji-Paraná", "1100122", -10.88, -61.95, "Amazônia", "Amazônica"],
    ["RO", "Vilhena", "1100304", -12.74, -60.15, "Amazônia", "Amazônica"],
    ["RO", "Ariquemes", "1100023", -9.91, -63.04, "Amazônia", "Amazônica"],
    ["MA", "Balsas", "2101400", -7.53, -46.04, "Cerrado", "Parnaíba"],
    ["MA", "Imperatriz", "2105302", -5.53, -47.49, "Amazônia", "Tocantins-Araguaia"],
    ["MA", "Açailândia", "2100055", -4.95, -47.5, "Amazônia", "Tocantins-Araguaia"],
    ["MA", "Caxias", "2103000", -4.86, -43.36, "Cerrado", "Parnaíba"],
    ["SP", "Ribeirão Preto", "3543402", -21.18, -47.81, "Cerrado", "Paraná"],
    ["SP", "Presidente Prudente", "3541406", -22.12, -51.39, "Mata Atlântica", "Paraná"],
    ["SP", "Registro", "3542602", -24.49, -47.84, "Mata Atlântica", "Atlântico Sudeste"],
    ["SP", "Araçatuba", "3502804", -21.21, -50.43, "Mata Atlântica", "Paraná"],
    ["CE", "Quixadá", "2311306", -4.97, -39.02, "Caatinga", "Atlântico Nordeste Oriental"],
    ["CE", "Crateús", "2304103", -5.18, -40.67, "Caatinga", "Parnaíba"],
    ["CE", "Iguatu", "2305506", -6.36, -39.3, "Caatinga", "Atlântico Nordeste Oriental"],
    ["CE", "Sobral", "2312908", -3.9, -40.35, "Caatinga", "Atlântico Nordeste Oriental"],
  ] as const
).map(([uf, name, ibgeCode, lat, lng, biome, basin]) => ({
  uf,
  name,
  ibgeCode,
  lat,
  lng,
  biome,
  basin,
}));

export const STATUS_CODES = ["AT", "PE", "SU", "CA"] as const;
export type StatusCode = (typeof STATUS_CODES)[number];

export const STATUS_LABELS: Record<StatusCode, string> = {
  AT: "Ativo",
  PE: "Pendente",
  SU: "Suspenso",
  CA: "Cancelado",
};

/** Etapas do ciclo de vida do cadastro, da inscrição à adesão ao PRA. */
export const STAGES = [
  "INSCRITO",
  "ANALISE_AUTOMATIZADA",
  "NOTIFICADO_RETIFICACAO",
  "VALIDACAO_ESTADUAL",
  "CONSOLIDADO",
  "ADESAO_PRA",
] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS = [
  "Inscrito",
  "Análise Automatizada",
  "Notificado / Retificação",
  "Validação Estadual",
  "Consolidado",
  "Adesão ao PRA",
] as const;

export const STAGE_LONG_LABELS = [
  "Inscrito / Aguardando Análise",
  "Em Análise Automatizada",
  "Notificado / Aguardando Retificação",
  "Em Validação pelo Órgão Estadual (OEMA)",
  "Consolidado / Analisado",
  "Adesão ao PRA",
] as const;

export const CLUSTER_KEYS = [
  "CREDITO_VERDE_PRONTO",
  "PASSIVO_RECOMPOSICAO_PRIORITARIO",
  "PEQUENA_PROPRIEDADE_PENDENTE",
  "ALERTA_SOBREPOSICAO_FISCAL",
] as const;
export type ClusterKey = (typeof CLUSTER_KEYS)[number];

export interface ClusterDefinition {
  name: string;
  /** Cor do cluster (variável CSS: muda no modo de alto contraste). */
  color: string;
  /** A regra aberta, exibida como está na tela de Clusters. */
  rule: string;
  /** Base legal ou justificativa do perfil. */
  basis: string;
}

export const CLUSTERS: Record<ClusterKey, ClusterDefinition> = {
  CREDITO_VERDE_PRONTO: {
    name: "Crédito Verde Pronto",
    color: "var(--c1)",
    rule: "status_cadastro = 'AT'\nE sobreposicao_ti_uc = false\nE area_recomposicao_ha = 0",
    basis:
      "Cadastro ativo, sem conflito territorial e sem passivo: apto à verificação de crédito rural sustentável.",
  },
  PASSIVO_RECOMPOSICAO_PRIORITARIO: {
    name: "Passivo de Recomposição Prioritário",
    color: "var(--c2)",
    rule: "area_recomposicao_ha > 0\nE não enquadrado nas regras anteriores",
    basis:
      "Passivo de APP/RL elegível a acompanhamento e adesão ao PRA (Lei nº 12.651/2012, arts. 59–66).",
  },
  PEQUENA_PROPRIEDADE_PENDENTE: {
    name: "Pequena Propriedade Pendente ≤ 4 MF",
    color: "var(--c3)",
    rule: "modulos_fiscais ≤ 4\nE (etapa = 'NOTIFICADO_RETIFICACAO'\n   OU status_cadastro = 'PE')\nE sem sobreposição/suspensão",
    basis:
      "Pequena propriedade (Lei nº 12.651/2012, art. 3º, V) com pendência: prioridade para apoio à retificação.",
  },
  ALERTA_SOBREPOSICAO_FISCAL: {
    name: "Alerta de Sobreposição / Revisão Fiscal",
    color: "var(--c4)",
    rule: "sobreposicao_ti_uc = true\nOU status_cadastro ∈ {'SU', 'CA'}",
    basis:
      "Sobreposição com Terra Indígena / Unidade de Conservação (Lei nº 9.985/2000) ou cadastro suspenso/cancelado.",
  },
};

/** Faixas de tamanho por módulos fiscais (MF). */
export const SIZE_CLASSES = ["P", "M", "G"] as const;
export type SizeClass = (typeof SIZE_CLASSES)[number];

/** Colunas públicas de cada imóvel, na ordem do CSV e da API. */
export const PUBLIC_COLUMNS = [
  "cod_imovel",
  "uf",
  "municipio",
  "codigo_ibge",
  "bioma",
  "bacia_hidrografica",
  "tipo_imovel",
  "area_total_ha",
  "modulos_fiscais",
  "status_cadastro",
  "etapa_ciclo_vida",
  "dias_na_etapa",
  "data_inscricao",
  "data_ultima_analise",
  "area_vegetacao_nativa_ha",
  "area_app_ha",
  "area_reserva_legal_ha",
  "area_recomposicao_ha",
  "sobreposicao_ti_uc",
  "cluster_perfil",
  "lat",
  "lng",
] as const;
export type PublicColumn = (typeof PUBLIC_COLUMNS)[number];

/** Data de referência da base demonstrativa ("hoje" para os cálculos). */
export const REFERENCE_DATE = Date.UTC(2026, 11, 9);
export const DAY_MS = 86_400_000;
