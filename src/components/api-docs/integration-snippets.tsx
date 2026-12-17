"use client";

import { useAppActions, useAppState } from "@/components/providers/app-state";
import { CodeBlock } from "@/components/ui/code-block";
import { integrationSnippets, SNIPPET_LANGUAGES } from "@/content/api-catalog";

/** Exemplos prontos de integração em curl, Python, R e QGIS. */
export function IntegrationSnippets() {
  const { apiDocs, copied } = useAppState();
  const { update, setCopied, copy } = useAppActions();
  const snippet = integrationSnippets(apiDocs.esgInput)[apiDocs.snippetLanguage];
  const copyLabel =
    copied === "snip"
      ? "Copiado ✓"
      : copied === "erro"
        ? "Cópia bloqueada pelo navegador — selecione o texto"
        : "Copiar snippet";

  return (
    <section className="card" aria-labelledby="h-sn">
      <div className="hd">
        <h2 id="h-sn">Snippets de integração</h2>
        {/* biome-ignore lint/a11y/useSemanticElements: grupo de botões alternáveis, como no original. */}
        <div className="btns" role="group" aria-label="Linguagem" style={{ gap: 6 }}>
          {SNIPPET_LANGUAGES.map(([language, label]) => (
            <button
              key={language}
              type="button"
              aria-pressed={apiDocs.snippetLanguage === language}
              onClick={() => {
                update("apiDocs", { snippetLanguage: language });
                setCopied("");
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <CodeBlock>{snippet}</CodeBlock>
      <div>
        <button type="button" onClick={() => copy(snippet, "snip")}>
          {copyLabel}
        </button>
      </div>
    </section>
  );
}
