import type { CSSProperties } from "react";
import { formatNumber, formatThousands } from "@/domain/format";
import type { MonthlyFlow } from "@/domain/management-panel";

const BAR_RADIUS = "2px 2px 0 0";

/** Evolução mensal de 2026: analisados × consolidados e estoque represado. */
export function MonthlyCharts({ months }: { months: readonly MonthlyFlow[] }) {
  const maxAnalyzed = Math.max(1, ...months.map((month) => month.analyzed));
  const maxBacklog = Math.max(1, ...months.map((month) => month.backlog));
  const flowDescription = `Analisados e consolidados por mês em 2026: ${months
    .map((month) => `${month.label} ${month.analyzed} e ${month.consolidated}`)
    .join("; ")}`;
  const backlogDescription = `Estoque represado ao fim do mês: ${months
    .map((month) => `${month.label} ${month.backlog}`)
    .join("; ")}`;

  return (
    <section className="card" aria-labelledby="h-mon" style={{ flex: "1 1 420px" }}>
      <h2 id="h-mon">Evolução mensal 2026 — Analisados x Consolidados</h2>
      <div className="legend">
        <span className="cl">
          <i className="dot lg" style={{ background: "var(--c3)" }} />
          Analisados no mês (1ª linha de valores)
        </span>
        <span className="cl">
          <i className="dot lg" style={{ background: "var(--c1)" }} />
          Consolidados no mês (2ª linha)
        </span>
      </div>
      <div className="chart" style={{ height: 150 }} role="img" aria-label={flowDescription}>
        {months.map((month) => (
          <div
            key={month.label}
            title={`${month.label}/2026: ${month.analyzed} analisados, ${month.consolidated} consolidados`}
          >
            <i
              style={{
                width: "42%",
                background: "var(--c3)",
                borderRadius: BAR_RADIUS,
                height: `${((month.analyzed / maxAnalyzed) * 100).toFixed(1)}%`,
              }}
            />
            <i
              style={{
                width: "42%",
                background: "var(--c1)",
                borderRadius: BAR_RADIUS,
                height: `${((month.consolidated / maxAnalyzed) * 100).toFixed(1)}%`,
              }}
            />
          </div>
        ))}
      </div>
      <AxisRow values={months.map((month) => month.label)} />
      <AxisRow
        values={months.map((month) => formatNumber(month.analyzed))}
        style={{ fontWeight: 600, color: "var(--c3)" }}
      />
      <AxisRow
        values={months.map((month) => formatNumber(month.consolidated))}
        style={{ fontWeight: 600, color: "var(--c1)" }}
      />
      <b className="sm" style={{ marginTop: 6 }}>
        Estoque represado ao fim de cada mês (etapas 1–4)
      </b>
      <div className="chart" style={{ height: 90 }} role="img" aria-label={backlogDescription}>
        {months.map((month) => (
          <div key={month.label} title={`${month.label}/2026: ${month.backlog} represados`}>
            <i
              style={{
                width: "100%",
                background: "var(--c2)",
                borderRadius: BAR_RADIUS,
                height: `${((month.backlog / maxBacklog) * 100).toFixed(1)}%`,
              }}
            />
          </div>
        ))}
      </div>
      <AxisRow values={months.map((month) => formatThousands(month.backlog))} />
    </section>
  );
}

function AxisRow({ values, style }: { values: readonly string[]; style?: CSSProperties }) {
  return (
    <div className="axis" aria-hidden="true" style={style}>
      {values.map((value, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: os 12 meses têm posição fixa.
        <span key={index}>{value}</span>
      ))}
    </div>
  );
}
