import { formatNumber } from "@/domain/format";
import type { StateRanking } from "@/domain/management-panel";
import type { StateCode } from "@/domain/reference-data";

/** Comparativo entre UFs: onde os cadastros ficam mais tempo parados. */
export function StateRankingCard({
  ranking,
  selectedState,
}: {
  ranking: readonly StateRanking[];
  selectedState: StateCode | "";
}) {
  const longest = Math.max(1, ...ranking.map((row) => row.averageDays));
  return (
    <section className="card" aria-labelledby="h-rk" style={{ flex: "1 1 420px", gap: 8 }}>
      <h2 id="h-rk">Comparativo entre UFs — onde priorizar apoio às OEMAs</h2>
      <div className="rk xs mut" aria-hidden="true" style={{ fontWeight: 600 }}>
        <span>UF</span>
        <span>Tempo médio parado (etapas 1–4)</span>
        <span>Dias</span>
        <span>Resolução</span>
        <span>Represados</span>
      </div>
      {ranking.map((row) => (
        <div key={row.uf} className={selectedState === row.uf ? "rk on" : "rk"}>
          <span className="mono" style={{ fontWeight: 600 }}>
            {row.uf}
          </span>
          <span className="tk" style={{ height: 12 }}>
            <i
              style={{
                background: "var(--c2)",
                width: `${((row.averageDays / longest) * 100).toFixed(1)}%`,
              }}
            />
          </span>
          <span>{formatNumber(row.averageDays)}</span>
          <span>{`${formatNumber(row.resolutionRate, 1)}%`}</span>
          <span>{formatNumber(row.backlog)}</span>
        </div>
      ))}
      <div className="xs mut">
        Resolução = média da taxa mensal de avanço (dez/2026) nas etapas 1–4, a partir da tabela
        eventos_ciclo_vida.
      </div>
    </section>
  );
}
