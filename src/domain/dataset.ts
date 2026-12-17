// Base demonstrativa determinística: 2.000 imóveis sintéticos no padrão dos
// dados públicos do SICAR, sem nenhum dado pessoal.
//
// ATENÇÃO: a ordem das chamadas ao gerador pseudoaleatório e a ordem das
// operações aritméticas definem os dados. Mudar qualquer uma delas muda a
// base inteira (os testes em tests/unit/dataset.test.ts acusam).
import { toCsvRow, toFeature } from "./export-formats";
import { normalizeText, roundTo1, roundTo2, roundTo6, sumBy } from "./format";
import type { Position, Property, PropertyType } from "./property";
import { createRandom } from "./random";
import {
  type Biome,
  CLUSTER_KEYS,
  type ClusterKey,
  DAY_MS,
  MUNICIPALITIES,
  type MunicipalityInfo,
  REFERENCE_DATE,
  STAGES,
  STATES,
  type Stage,
  type StateCode,
  type StatusCode,
} from "./reference-data";

const SEED = 20261209;
const OLDEST_REGISTRATION = Date.UTC(2015, 4, 5);

/** Quanto a UF é mais lenta que a média para analisar cadastros. */
const SLOWNESS: Record<StateCode, number> = {
  PA: 1.3,
  MA: 1.35,
  BA: 1.25,
  MT: 1.1,
  RO: 1.15,
  CE: 1.2,
  MG: 1,
  GO: 0.95,
  MS: 1,
  RS: 0.9,
  PR: 0.8,
  SP: 0.75,
};

/** UFs da Amazônia Legal (regras de Reserva Legal e de sobreposição próprias). */
const LEGAL_AMAZON = new Set<StateCode>(["PA", "MT", "RO", "MA"]);

/** Cobertura de vegetação nativa por bioma: [mínimo, variação]. */
const NATIVE_VEGETATION: Record<Biome, [number, number]> = {
  Amazônia: [0.55, 0.35],
  Cerrado: [0.25, 0.35],
  "Mata Atlântica": [0.1, 0.25],
  Caatinga: [0.3, 0.4],
  Pampa: [0.15, 0.3],
  Pantanal: [0.5, 0.35],
};

/** Distribuição acumulada das etapas do ciclo de vida. */
const STAGE_CUMULATIVE = [0.14, 0.22, 0.52, 0.66, 0.88, 1.01];
/** Chance de a última análise ter sido nos últimos 30 dias, por etapa. */
const ANALYZED_LAST_30_DAYS = [0, 0, 0.16, 0.25, 0.22, 0.18];
/** Chance de a última análise ter sido em 2026 (antes dos 30 dias), por etapa. */
const ANALYZED_IN_2026 = [0, 0, 0.5, 0.55, 0.5, 0.5];
/** Taxa base de resolução mensal por etapa (%), na tabela eventos_ciclo_vida. */
const BASE_RESOLUTION_RATE = [24, 38, 7, 16, 10, 0];

/** Contorno simplificado do Brasil (longitude, latitude). */
const BRAZIL_OUTLINE: readonly Position[] = [
  [-73.9, -7.4],
  [-72.9, -5.2],
  [-70, -4.3],
  [-69.4, -1.1],
  [-69.9, 1],
  [-67.1, 2],
  [-64, 4],
  [-62.8, 3.8],
  [-60.2, 5.2],
  [-59.8, 4.2],
  [-59.6, 2.4],
  [-58.8, 1.3],
  [-56, 2],
  [-54, 2.2],
  [-51.6, 4.4],
  [-50.6, 2],
  [-49.9, 0.9],
  [-48.5, -1],
  [-46.8, -0.9],
  [-44.3, -2.5],
  [-41.5, -2.9],
  [-38.5, -3.7],
  [-36, -5],
  [-35.2, -5.5],
  [-34.8, -7.1],
  [-35, -9],
  [-37, -11],
  [-38.5, -13],
  [-39, -15.5],
  [-39.2, -18],
  [-40.3, -20.3],
  [-41, -22],
  [-43.2, -23],
  [-45.5, -23.8],
  [-48.5, -25.8],
  [-48.6, -28.5],
  [-50.2, -30.5],
  [-52.1, -32],
  [-53.4, -33.7],
  [-53.6, -32.5],
  [-55.5, -30.9],
  [-57.6, -30.2],
  [-55.7, -27.4],
  [-53.8, -27.1],
  [-54.6, -25.6],
  [-54.3, -24],
  [-55.6, -22.6],
  [-57.9, -22.1],
  [-57.7, -19],
  [-58.2, -16.3],
  [-60.2, -15.1],
  [-60, -13.5],
  [-62, -13],
  [-65.3, -10.8],
  [-66.6, -9.9],
  [-68.6, -11],
  [-70.5, -11],
  [-72.5, -10],
];

const HEX_DIGITS = "0123456789ABCDEF";

/** Converte longitude/latitude para o sistema de coordenadas do mapa. */
export const toMapX = (lng: number): number => (lng + 75) * 10;
export const toMapY = (lat: number): number => (6 - lat) * 10;

/** Linha da tabela eventos_ciclo_vida: uma UF, uma etapa, um mês de 2026. */
export interface LifecycleEvent {
  mes: string;
  uf: StateCode;
  etapa_ciclo_vida: Stage;
  quantidade_imoveis: number;
  tempo_medio_dias: number;
  taxa_resolucao_pct: number;
}

/** Eventos por UF → etapa (0 a 5) → mês (0 a 11). */
export type LifecycleEvents = Record<StateCode, LifecycleEvent[][]>;

export interface MunicipalityEntry extends MunicipalityInfo {
  searchKey: string;
}

export interface Dataset {
  properties: Property[];
  byCode: ReadonlyMap<string, Property>;
  municipalities: MunicipalityEntry[];
  lifecycleEvents: LifecycleEvents;
  /** Contorno do Brasil como caminho SVG (no viewBox do mapa). */
  brazilOutlinePath: string;
  examples: {
    /** Imóvel elegível ao crédito verde (de preferência no PR). */
    eligible: Property;
    /** Imóvel com sobreposição TI/UC (de preferência no MT). */
    overlap: Property;
  };
}

const isoDate = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/** Gera a base completa. Função pura: sempre devolve os mesmos dados. */
export function createDataset(): Dataset {
  const random = createRandom(SEED);
  const municipalities: MunicipalityEntry[] = MUNICIPALITIES.map((municipality) => ({
    ...municipality,
    searchKey: normalizeText(municipality.name),
  }));
  const properties: Property[] = [];

  for (const state of STATES) {
    const uf = state.code;
    const slowness = SLOWNESS[uf];
    const isLegalAmazon = LEGAL_AMAZON.has(uf);
    const candidates = municipalities.filter((municipality) => municipality.uf === uf);

    for (let index = 0; index < state.sampleSize; index++) {
      const municipality = candidates[
        Math.floor(random() * candidates.length)
      ] as MunicipalityEntry;

      // Tamanho: 80% pequenas (até 4 MF), 14% médias, 6% grandes.
      const sizeDraw = random();
      const fiscalModules = roundTo2(
        sizeDraw < 0.8
          ? 0.15 + random() * 3.85
          : sizeDraw < 0.94
            ? 4.01 + random() * 11
            : 15.01 + random() * 45,
      );
      const area = roundTo1(fiscalModules * state.fiscalModuleHa);

      const typeDraw = random();
      const propertyType: PropertyType = typeDraw < 0.9 ? "IRU" : typeDraw < 0.96 ? "AST" : "PCT";

      const stageDraw = random();
      let stageIndex = 0;
      while (stageDraw > (STAGE_CUMULATIVE[stageIndex] as number)) stageIndex++;

      // Datas: última análise, dias na etapa e inscrição.
      let lastAnalysisAt: number | null = null;
      let daysInStage: number;
      let registeredAt: number;
      if (stageIndex >= 2) {
        const recencyDraw = random();
        const last30 = (ANALYZED_LAST_30_DAYS[stageIndex] as number) / slowness;
        const in2026 = last30 + (ANALYZED_IN_2026[stageIndex] as number);
        lastAnalysisAt =
          recencyDraw < last30
            ? REFERENCE_DATE - (1 + Math.floor(random() * 29)) * DAY_MS
            : recencyDraw < in2026
              ? Date.UTC(2026, 0, 1) + Math.floor(random() * 311) * DAY_MS
              : Date.UTC(2025, 1, 1) + Math.floor(random() * 330) * DAY_MS;
        daysInStage = Math.round((REFERENCE_DATE - lastAnalysisAt) / DAY_MS);
        registeredAt = Math.max(
          OLDEST_REGISTRATION,
          lastAnalysisAt - Math.floor(30 + random() * 1800) * DAY_MS,
        );
      } else if (stageIndex === 1) {
        daysInStage = 3 + Math.floor(random() * 42);
        registeredAt = Math.max(
          OLDEST_REGISTRATION,
          REFERENCE_DATE - Math.floor(daysInStage + random() * 500) * DAY_MS,
        );
      } else {
        daysInStage = 20 + Math.floor(random() * 380 * slowness);
        registeredAt = REFERENCE_DATE - daysInStage * DAY_MS;
      }

      // Situação cadastral.
      let status: StatusCode =
        stageIndex >= 4 ? "AT" : stageIndex === 3 ? (random() < 0.5 ? "AT" : "PE") : "PE";
      const statusDraw = random();
      if (statusDraw < 0.045) status = "SU";
      else if (statusDraw < 0.065) status = "CA";

      const hasOverlap = random() < (isLegalAmazon ? 0.11 : 0.04);

      // Reserva Legal exigida e passivo ambiental.
      const legalReserveShare = isLegalAmazon
        ? municipality.biome === "Amazônia"
          ? 0.8
          : municipality.biome === "Cerrado"
            ? 0.35
            : 0.2
        : 0.2;
      let hasLiability = random() < (isLegalAmazon ? 0.46 : 0.34);
      if (status === "PE" && fiscalModules > 4) hasLiability = true;
      const restoration = hasLiability
        ? Math.max(0.5, roundTo1(area * legalReserveShare * (0.08 + random() * 0.4)))
        : 0;
      const legalReserve = roundTo1(
        Math.max(
          0,
          hasLiability
            ? area * legalReserveShare - restoration
            : area * legalReserveShare * (1 + random() * 0.1),
        ),
      );
      const permanentPreservation = roundTo1(area * (0.03 + random() * 0.09));
      const [vegetationMin, vegetationRange] = NATIVE_VEGETATION[municipality.biome];
      const nativeVegetation = roundTo1(
        Math.min(
          area,
          Math.max(
            legalReserve + permanentPreservation * 0.5,
            area * (vegetationMin + random() * vegetationRange),
          ),
        ),
      );

      const cluster = classifyCluster({
        hasOverlap,
        status,
        restoration,
        fiscalModules,
        stageIndex,
      });

      let hash = "";
      for (let digit = 0; digit < 32; digit++) hash += HEX_DIGITS[Math.floor(random() * 16)];

      const lat = roundTo6(municipality.lat + (random() - 0.5) * 0.9);
      const lng = roundTo6(municipality.lng + (random() - 0.5) * 0.9);

      // Polígono de 7 vértices em volta do ponto, com área proporcional.
      const radiusDegrees = Math.sqrt(area / 100 / Math.PI) / 111;
      const latCosine = Math.cos((lat * Math.PI) / 180);
      const ring: Position[] = [];
      const clipPoints: string[] = [];
      for (let vertex = 0; vertex < 7; vertex++) {
        const angle = (vertex * 2 * Math.PI) / 7 + (random() - 0.5) * 0.5;
        const radiusFactor = 0.75 + random() * 0.45;
        ring.push([
          roundTo6(lng + (radiusDegrees * radiusFactor * Math.cos(angle)) / latCosine),
          roundTo6(lat + radiusDegrees * radiusFactor * Math.sin(angle)),
        ]);
        clipPoints.push(
          `${(50 + 41 * radiusFactor * Math.cos(angle)).toFixed(1)}% ${(50 - 41 * radiusFactor * Math.sin(angle)).toFixed(1)}%`,
        );
      }
      ring.push(ring[0] as Position);

      const code = `${uf}-${municipality.ibgeCode}-${hash}`;
      properties.push({
        cod_imovel: code,
        uf,
        municipio: municipality.name,
        codigo_ibge: municipality.ibgeCode,
        bioma: municipality.biome,
        bacia_hidrografica: municipality.basin,
        lat,
        lng,
        tipo_imovel: propertyType,
        area_total_ha: area,
        modulos_fiscais: fiscalModules,
        status_cadastro: status,
        etapa_ciclo_vida: STAGES[stageIndex] as Stage,
        dias_na_etapa: daysInStage,
        data_inscricao: isoDate(registeredAt),
        data_ultima_analise: lastAnalysisAt ? isoDate(lastAnalysisAt) : null,
        area_vegetacao_nativa_ha: nativeVegetation,
        area_app_ha: permanentPreservation,
        area_reserva_legal_ha: legalReserve,
        area_recomposicao_ha: restoration,
        sobreposicao_ti_uc: hasOverlap,
        cluster_perfil: cluster,
        stageIndex,
        registeredAt,
        lastAnalysisAt,
        analyzedLast30Days: !!lastAnalysisAt && lastAnalysisAt >= REFERENCE_DATE - 30 * DAY_MS,
        mapX: toMapX(lng),
        mapY: toMapY(lat),
        mapWidth: (radiusDegrees * 2.4 * 10) / latCosine,
        clipPath: clipPoints.join(","),
        ring,
        municipalitySearchKey: municipality.searchKey,
        codeSearchKey: code.toLowerCase(),
        geojsonLength: 0,
        csvLength: 0,
      });
    }
  }

  const byCode = new Map<string, Property>();
  for (const property of properties) {
    // +1: a quebra de linha / vírgula que separa os itens no arquivo final.
    property.geojsonLength = JSON.stringify(toFeature(property)).length + 1;
    property.csvLength = toCsvRow(property).length + 1;
    byCode.set(property.cod_imovel, property);
  }

  const lifecycleEvents = createLifecycleEvents(properties, random);

  const brazilOutlinePath = `M${BRAZIL_OUTLINE.map(
    ([lng, lat]) => `${toMapX(lng).toFixed(1)} ${toMapY(lat).toFixed(1)}`,
  ).join("L")}Z`;

  const greenCredit = CLUSTER_KEYS[0];
  const eligible =
    properties.find((p) => p.cluster_perfil === greenCredit && p.uf === "PR") ??
    properties.find((p) => p.cluster_perfil === greenCredit);
  const overlap =
    properties.find((p) => p.sobreposicao_ti_uc && p.uf === "MT") ??
    properties.find((p) => p.sobreposicao_ti_uc);
  if (!eligible || !overlap) throw new Error("Base demonstrativa sem imóveis de exemplo");

  return {
    properties,
    byCode,
    municipalities,
    lifecycleEvents,
    brazilOutlinePath,
    examples: { eligible, overlap },
  };
}

interface ClusterInput {
  hasOverlap: boolean;
  status: StatusCode;
  restoration: number;
  fiscalModules: number;
  stageIndex: number;
}

/**
 * Regra aberta dos clusters, avaliada nesta ordem: Alerta, Crédito Verde,
 * Pequena Propriedade e Passivo. Todo imóvel cai em exatamente um grupo.
 */
export function classifyCluster({
  hasOverlap,
  status,
  restoration,
  fiscalModules,
  stageIndex,
}: ClusterInput): ClusterKey {
  if (hasOverlap || status === "SU" || status === "CA") return "ALERTA_SOBREPOSICAO_FISCAL";
  if (status === "AT" && restoration === 0) return "CREDITO_VERDE_PRONTO";
  if (fiscalModules <= 4 && (stageIndex === 2 || status === "PE")) {
    return "PEQUENA_PROPRIEDADE_PENDENTE";
  }
  return "PASSIVO_RECOMPOSICAO_PRIORITARIO";
}

/** Tabela eventos_ciclo_vida: 12 UFs × 6 etapas × 12 meses de 2026. */
function createLifecycleEvents(properties: readonly Property[], random: () => number) {
  const events = {} as LifecycleEvents;
  for (const state of STATES) {
    const uf = state.code;
    const byStage: LifecycleEvent[][] = [];
    for (let stageIndex = 0; stageIndex < STAGES.length; stageIndex++) {
      const inStage = properties.filter((p) => p.uf === uf && p.stageIndex === stageIndex);
      const count = inStage.length;
      const averageDays = count ? sumBy(inStage, (p) => p.dias_na_etapa) / count : 0;
      const months: LifecycleEvent[] = [];
      for (let month = 0; month < 12; month++) {
        // A ordem das três chamadas ao gerador (quantidade, tempo, taxa) importa.
        const quantity = Math.round(
          count *
            (1 + (11 - month) * 0.012 * (stageIndex === 2 ? -1 : 1)) *
            (0.93 + random() * 0.14),
        );
        const averageTime = Math.round(averageDays * (0.9 + random() * 0.2));
        const resolutionRate =
          stageIndex === 5
            ? 0
            : roundTo1(
                ((BASE_RESOLUTION_RATE[stageIndex] as number) / SLOWNESS[uf]) *
                  (0.85 + random() * 0.3),
              );
        months.push({
          mes: `2026-${String(month + 1).padStart(2, "0")}`,
          uf,
          etapa_ciclo_vida: STAGES[stageIndex] as Stage,
          quantidade_imoveis: quantity,
          tempo_medio_dias: averageTime,
          taxa_resolucao_pct: resolutionRate,
        });
      }
      byStage.push(months);
    }
    events[uf] = byStage;
  }
  return events;
}

/** A base usada pela tela e pela API (gerada uma vez, ao carregar o módulo). */
export const dataset: Dataset = createDataset();

export const findProperty = (code: string): Property | undefined => dataset.byCode.get(code);
