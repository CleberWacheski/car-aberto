"use client";

import { useAppActions, useAppState } from "@/components/providers/app-state";
import { CodeBlock } from "@/components/ui/code-block";
import { Field } from "@/components/ui/field";
import { Tile } from "@/components/ui/tile";
import type { EsgSimulation } from "@/domain/api-simulations";
import { dataset } from "@/domain/dataset";
import { formatBytes, formatNumber } from "@/domain/format";

const MONO_VALUE = { fontSize: 14 } as const;

/** Simulador bancário: GET /api/v1/esg/{codigo} no momento da concessão do crédito. */
export function EsgSimulator() {
  const { apiDocs } = useAppState();
  const { update, runEsgCheck } = useAppActions();
  const { eligible, overlap } = dataset.examples;

  return (
    <section className="card pri" aria-labelledby="h-esg" style={{ gap: 14 }}>
      <div>
        <h2 id="h-esg" style={{ fontSize: 18 }}>
          {"Simulador bancário ESG · GET /api/v1/esg/{codigo}"}
        </h2>
        <div className="mut sm">
          Verificação de elegibilidade socioambiental para crédito rural sustentável, no momento da
          concessão.
        </div>
      </div>
      <div className="btns">
        <button type="button" onClick={() => runEsgCheck(eligible.cod_imovel)}>
          {`Exemplo elegível (${eligible.uf} · ${eligible.municipio})`}
        </button>
        <button type="button" onClick={() => runEsgCheck(overlap.cod_imovel)}>
          {`Exemplo com sobreposição (${overlap.uf} · ${overlap.municipio})`}
        </button>
      </div>
      <div className="btns" style={{ alignItems: "flex-end" }}>
        <div style={{ flex: "999 1 340px" }}>
          <Field id="esg-in" label="Código CAR">
            <input
              id="esg-in"
              type="text"
              className="mono"
              value={apiDocs.esgInput}
              placeholder={eligible.cod_imovel}
              style={{ fontSize: 13 }}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => update("apiDocs", { esgInput: event.target.value })}
            />
          </Field>
        </div>
        <button
          type="button"
          className="bp"
          style={{ flex: "1 0 auto", minHeight: 42 }}
          onClick={() => runEsgCheck(apiDocs.esgInput || eligible.cod_imovel)}
        >
          Testar Consulta ESG
        </button>
      </div>
      {apiDocs.esgResult ? <EsgResult result={apiDocs.esgResult} /> : null}
    </section>
  );
}

function EsgResult({ result }: { result: EsgSimulation }) {
  const approved = result.found && result.eligible;
  const verdict = !result.found
    ? "Imóvel não encontrado"
    : approved
      ? "Elegível — Crédito Verde"
      : "Restrição identificada";
  const latency = `${formatNumber(result.elapsedMs, 3)} ms`;
  const headers: [string, string][] = [
    ["Content-Type", "application/json; charset=utf-8"],
    ["ETag", result.etag],
    ["Cache-Control", "public, max-age=300, stale-while-revalidate=60"],
    ["X-Cache-Strategy", "edge-cache; key=codigo_car; ttl=300s"],
    ["X-Cache", result.cacheHit ? "HIT (borda)" : "MISS → origem indexada"],
    ["X-Response-Time", latency],
  ];

  return (
    <>
      <div className="rowf" style={{ gap: 16 }}>
        <div className="col" style={{ flex: "1 1 300px", gap: 12 }}>
          <div className={`verd ${approved ? "ok" : "no"}`}>
            <span className="cap" style={{ color: "inherit" }}>
              VEREDICTO
            </span>
            <div className="v">{verdict}</div>
            <ul>
              {result.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8 }}>
            <Tile
              label="HTTP"
              value={
                <span className="mono" style={MONO_VALUE}>
                  {result.found ? "200 OK" : "404"}
                </span>
              }
            />
            <Tile
              label="Latência medida"
              value={
                <span className="mono" style={MONO_VALUE}>
                  {latency}
                </span>
              }
            />
            <Tile
              label="Payload"
              value={
                <span className="mono" style={MONO_VALUE}>
                  {formatBytes(result.bytes)}
                </span>
              }
            />
          </div>
          <div className="fld">
            <span className="lbl">Cabeçalhos de resposta</span>
            <div className="hdrs">
              {headers.map(([name, value]) => (
                <HeaderRow key={name} name={name} value={value} />
              ))}
            </div>
          </div>
        </div>
        <div style={{ flex: "1 1 360px", minWidth: 0 }}>
          <CodeBlock maxHeight={420}>{result.json}</CodeBlock>
        </div>
      </div>
      <div className="xs mut">
        Latência medida no navegador (consulta indexada na base demonstrativa). Repita o teste para
        ver o cache de borda responder HIT com o mesmo ETag.
      </div>
    </>
  );
}

function HeaderRow({ name, value }: { name: string; value: string }) {
  return (
    <>
      <b>{name}:</b>
      <span>{value}</span>
    </>
  );
}
