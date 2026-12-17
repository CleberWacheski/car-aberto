// Indicadores do ciclo de vida do cadastro por etapa (estoque, tempo médio,
// taxa de resolução) e o gargalo: a base de GET /api/v1/estatisticas/ciclo-vida.
import { type Dataset, dataset } from "./dataset";
import { roundTo1 } from "./format";
import { type Biome, STAGES, STATE_CODES, type Stage, type StateCode } from "./reference-data";

export interface StageIndicators {
  etapa: Stage;
  /** Imóveis hoje na etapa (na base demonstrativa). */
  estoque_atual: number;
  /** Imóveis que passaram pela etapa no mês (tabela eventos_ciclo_vida). */
  quantidade_imoveis_mes: number;
  tempo_medio_dias: number;
  taxa_resolucao_pct: number;
}

export interface Bottleneck {
  etapa: Stage;
  tempo_medio_dias: number;
}

/**
 * Gargalo: entre as etapas 1 a 4 (antes da consolidação), a de maior
 * estoque × tempo médio. Em caso de empate, vale a primeira.
 */
export function findBottleneck(stages: readonly StageIndicators[]): Bottleneck {
  const candidates = stages.slice(0, 4);
  const worst = candidates.reduce((current, stage) =>
    stage.estoque_atual * stage.tempo_medio_dias > current.estoque_atual * current.tempo_medio_dias
      ? stage
      : current,
  );
  return { etapa: worst.etapa, tempo_medio_dias: worst.tempo_medio_dias };
}

export interface LifecycleQuery {
  /** UF ou vazio para o agregado nacional. */
  uf: StateCode | "";
  biome: Biome | "";
  /** Mês de 2026, de 0 (janeiro) a 11 (dezembro). */
  monthIndex: number;
}

export function computeLifecycleStats(
  { uf, biome, monthIndex }: LifecycleQuery,
  data: Dataset = dataset,
): { stages: StageIndicators[]; bottleneck: Bottleneck } {
  const states: readonly StateCode[] = uf ? [uf] : STATE_CODES;
  const inScope = data.properties.filter(
    (property) => states.includes(property.uf) && (!biome || property.bioma === biome),
  );
  const stages = STAGES.map((stage, stageIndex): StageIndicators => {
    const rows = states.map((state) => {
      const row = data.lifecycleEvents[state][stageIndex]?.[monthIndex];
      if (!row) throw new Error(`Evento inexistente: ${state}/${stage}/${monthIndex}`);
      return row;
    });
    const quantity = rows.reduce((total, row) => total + row.quantidade_imoveis, 0);
    const averageTime = quantity
      ? Math.round(
          rows.reduce((total, row) => total + row.tempo_medio_dias * row.quantidade_imoveis, 0) /
            quantity,
        )
      : 0;
    const resolutionRate = roundTo1(
      rows.reduce((total, row) => total + row.taxa_resolucao_pct, 0) / rows.length,
    );
    return {
      etapa: stage,
      estoque_atual: inScope.filter((property) => property.stageIndex === stageIndex).length,
      quantidade_imoveis_mes: quantity,
      tempo_medio_dias: averageTime,
      taxa_resolucao_pct: resolutionRate,
    };
  });
  return { stages, bottleneck: findBottleneck(stages) };
}
