import type {
  Basin,
  Biome,
  ClusterKey,
  PublicColumn,
  Stage,
  StateCode,
  StatusCode,
} from "./reference-data";

export type PropertyType = "IRU" | "AST" | "PCT";

/** [longitude, latitude] em graus decimais (WGS 84). */
export type Position = [number, number];

/**
 * Atributos públicos de um imóvel, no formato dos dados abertos do SICAR.
 * Os nomes em snake_case são o contrato da API, do CSV e do GeoJSON.
 * Não há nenhum dado pessoal (LGPD).
 */
export interface PublicProperty {
  cod_imovel: string;
  uf: StateCode;
  municipio: string;
  codigo_ibge: string;
  bioma: Biome;
  bacia_hidrografica: Basin;
  tipo_imovel: PropertyType;
  area_total_ha: number;
  modulos_fiscais: number;
  status_cadastro: StatusCode;
  etapa_ciclo_vida: Stage;
  dias_na_etapa: number;
  data_inscricao: string;
  data_ultima_analise: string | null;
  area_vegetacao_nativa_ha: number;
  area_app_ha: number;
  area_reserva_legal_ha: number;
  area_recomposicao_ha: number;
  sobreposicao_ti_uc: boolean;
  cluster_perfil: ClusterKey;
  lat: number;
  lng: number;
}

/** Imóvel com os campos derivados que a tela e a API usam internamente. */
export interface Property extends PublicProperty {
  /** Posição da etapa em STAGES (0 a 5). */
  stageIndex: number;
  /** Data de inscrição em milissegundos (UTC). */
  registeredAt: number;
  /** Data da última análise em milissegundos (UTC), ou null. */
  lastAnalysisAt: number | null;
  analyzedLast30Days: boolean;
  /** Posição e largura no mapa (unidades do viewBox do contorno do Brasil). */
  mapX: number;
  mapY: number;
  mapWidth: number;
  /** Polígono do marcador no mapa, em CSS clip-path (percentuais). */
  clipPath: string;
  /** Contorno simplificado do imóvel (anel fechado de 8 posições). */
  ring: Position[];
  /** Município e código normalizados, para a busca por texto. */
  municipalitySearchKey: string;
  codeSearchKey: string;
  /** Tamanho, em caracteres, da feição GeoJSON e da linha CSV do imóvel. */
  geojsonLength: number;
  csvLength: number;
}

/** Valor de uma coluna pública. */
export type PublicValue = PublicProperty[PublicColumn];
