"use client";

import { useAppActions, useAppState } from "@/components/providers/app-state";
import { CodeBlock } from "@/components/ui/code-block";
import { Field, SelectField, toOptions } from "@/components/ui/field";
import { Tile } from "@/components/ui/tile";
import { simulateGranularQuery } from "@/domain/api-simulations";
import { STATE_CODES, STATUS_CODES } from "@/domain/reference-data";

const STATE_OPTIONS = toOptions([["", "(todas)"], ...STATE_CODES]);
const STATUS_OPTIONS = toOptions([["", "(todos)"], ...STATUS_CODES]);
const LIMIT_OPTIONS = toOptions(["1", "5", "20", "100"]);

/** Testador de GET /api/v1/imoveis com os principais filtros. */
export function GranularTester() {
  const { apiDocs } = useAppState();
  const { update } = useAppActions();
  const params = apiDocs.granular;
  const result = apiDocs.granularResult;
  const setParam = (patch: Partial<typeof params>) =>
    update("apiDocs", { granular: { ...params, ...patch } });

  return (
    <section className="card" aria-labelledby="h-gr">
      <h2 id="h-gr">Testador de consulta granular · GET /api/v1/imoveis</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: 10,
          alignItems: "end",
        }}
      >
        <SelectField
          id="g-puf"
          label="uf"
          value={params.uf}
          options={STATE_OPTIONS}
          onChange={(uf) => setParam({ uf })}
        />
        <SelectField
          id="g-pst"
          label="status"
          value={params.status}
          options={STATUS_OPTIONS}
          onChange={(status) => setParam({ status })}
        />
        <Field id="g-pmf" label="mf_max">
          <input
            id="g-pmf"
            type="number"
            min="0"
            step="0.5"
            value={params.maxFiscalModules}
            placeholder="ex.: 4"
            onChange={(event) => setParam({ maxFiscalModules: event.target.value })}
          />
        </Field>
        <Field id="g-prm" label="recomposicao_min (ha)">
          <input
            id="g-prm"
            type="number"
            min="0"
            value={params.restorationMin}
            placeholder="ex.: 10"
            onChange={(event) => setParam({ restorationMin: event.target.value })}
          />
        </Field>
        <SelectField
          id="g-plm"
          label="limit"
          value={params.limit}
          options={LIMIT_OPTIONS}
          onChange={(limit) => setParam({ limit })}
        />
        <label className="chk" style={{ minHeight: 42 }}>
          <input
            type="checkbox"
            id="gp-d30"
            checked={params.analyzedLast30Days}
            onChange={() => setParam({ analyzedLast30Days: !params.analyzedLast30Days })}
          />
          analisado_30d
        </label>
        <button
          type="button"
          className="bp"
          style={{ minHeight: 42 }}
          onClick={() =>
            update("apiDocs", {
              granularResult: simulateGranularQuery(params, () => performance.now()),
            })
          }
        >
          Executar consulta
        </button>
      </div>
      {result ? (
        <>
          <code className="url">{result.request}</code>
          <div className="tiles">
            <Tile label="Total no filtro" value={result.total} />
            <Tile label="Bytes transferidos" value={result.bytes} />
            <Tile label="X-Bytes-Saved" value={result.bytesSaved} />
            <Tile label="Latência medida" value={`${result.elapsedMs} ms`} />
          </div>
          <CodeBlock maxHeight={340}>{result.json}</CodeBlock>
        </>
      ) : null}
    </section>
  );
}
