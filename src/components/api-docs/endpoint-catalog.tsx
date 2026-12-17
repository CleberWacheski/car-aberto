"use client";

import { useAppActions, useAppState } from "@/components/providers/app-state";
import { CodeBlock } from "@/components/ui/code-block";
import { ENDPOINTS, endpointExample } from "@/content/api-catalog";

/** Os 6 endpoints, com parâmetros e um exemplo gerado agora pela base. */
export function EndpointCatalog() {
  const { apiDocs } = useAppState();
  const { update } = useAppActions();
  const current = ENDPOINTS[apiDocs.endpointIndex] ?? ENDPOINTS[0];
  const [request, response] = endpointExample(apiDocs.endpointIndex);
  if (!current) return null;

  return (
    <section className="card" aria-labelledby="h-cat">
      <h2 id="h-cat">Catálogo dos 6 endpoints</h2>
      <div className="rowf" style={{ gap: 16 }}>
        <div className="col" style={{ flex: "1 1 300px", gap: 6 }}>
          {ENDPOINTS.map((endpoint, index) => (
            <button
              key={endpoint.path}
              type="button"
              aria-pressed={apiDocs.endpointIndex === index}
              className="mono"
              style={{ display: "flex", gap: 10, textAlign: "left", fontSize: 13 }}
              onClick={() => update("apiDocs", { endpointIndex: index })}
            >
              <b style={{ minWidth: 42 }}>{endpoint.method}</b>
              <span style={{ wordBreak: "break-all" }}>{endpoint.path}</span>
            </button>
          ))}
        </div>
        <div className="col" style={{ flex: "999 1 420px", minWidth: 0, gap: 10 }}>
          <b className="mono" style={{ fontSize: 15, wordBreak: "break-all" }}>
            {`${current.method} ${current.path}`}
          </b>
          <span className="mut">{current.description}</span>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(140px,auto) 1fr",
              gap: "4px 14px",
              fontSize: 13,
            }}
          >
            {current.params.map(([name, description]) => (
              <ParamRow key={name} name={name} description={description} />
            ))}
          </div>
          <span className="lbl">Exemplo ao vivo (gerado agora pela base)</span>
          <code className="url" style={{ whiteSpace: "pre-wrap" }}>
            {request}
          </code>
          <CodeBlock maxHeight={320}>{response}</CodeBlock>
        </div>
      </div>
    </section>
  );
}

function ParamRow({ name, description }: { name: string; description: string }) {
  return (
    <>
      <code style={{ fontWeight: 600 }}>{name}</code>
      <span>{description}</span>
    </>
  );
}
