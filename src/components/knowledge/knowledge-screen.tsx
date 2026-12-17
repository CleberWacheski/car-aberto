"use client";

import { type ReactNode, useMemo } from "react";
import { useAppActions, useAppState } from "@/components/providers/app-state";
import { CodeBlock } from "@/components/ui/code-block";
import { Field } from "@/components/ui/field";
import { ScreenHeading } from "@/components/ui/screen-heading";
import {
  DATA_DICTIONARY,
  dictionarySearchText,
  GUIDE_KEYS,
  PROFILE_GUIDES,
} from "@/content/knowledge";
import { normalizeText } from "@/domain/format";

const SEARCH_INDEX = DATA_DICTIONARY.map((field) => normalizeText(dictionarySearchText(field)));

/**
 * Módulo 6: dicionário de dados vivo e guias por perfil. As perguntas
 * frequentes e o arcabouço legal (estáticos) chegam prontos do servidor.
 */
export function KnowledgeScreen({ reference }: { reference: ReactNode }) {
  const { knowledge } = useAppState();
  const { update } = useAppActions();
  const query = normalizeText(knowledge.dictionaryQuery).trim();
  const fields = useMemo(
    () => DATA_DICTIONARY.filter((_, index) => !query || SEARCH_INDEX[index]?.includes(query)),
    [query],
  );
  const guide = PROFILE_GUIDES[knowledge.guide];

  return (
    <section className="col" aria-labelledby="h6m">
      <ScreenHeading
        number={6}
        route="/conhecimento"
        id="h6m"
        title="Hub de Conhecimento do SICAR"
        lead="Dicionário de dados vivo, trilhas por perfil, perguntas frequentes e o arcabouço legal — em linguagem simples, com o nome técnico ao lado."
      />
      <section className="card" aria-labelledby="h-dic">
        <h2 id="h-dic">Dicionário de dados vivo</h2>
        <Field id="dq" label="Buscar por nome técnico, termo em português ou categoria">
          <input
            id="dq"
            type="search"
            value={knowledge.dictionaryQuery}
            placeholder="Ex.: recomposicao, mod_fiscal, APP, status"
            autoComplete="off"
            onChange={(event) => update("knowledge", { dictionaryQuery: event.target.value })}
          />
        </Field>
        <div className="sm mut" aria-live="polite">
          {`${fields.length} de ${DATA_DICTIONARY.length} campos`}
        </div>
        <div className="dict">
          {fields.map((field) => (
            <article key={field.name}>
              <div className="hd" style={{ alignItems: "baseline" }}>
                <code style={{ fontSize: 14, fontWeight: 600, color: "var(--pri)" }}>
                  {field.name}
                </code>
                <span
                  className="pill"
                  style={{ fontSize: 11, padding: "2px 8px", background: "var(--soft)" }}
                >
                  {field.category}
                </span>
              </div>
              <div style={{ fontSize: 14 }}>{field.description}</div>
              <div className="kv">
                <span className="mut">Tipo</span>
                <span>{field.type}</span>
                <span className="mut">Valores</span>
                <code>{field.values}</code>
                <span className="mut">Unidade</span>
                <span>{field.unit}</span>
                <span className="mut">Norma</span>
                <span>{field.legalBasis}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="card" aria-labelledby="h-gd">
        <div className="hd">
          <h2 id="h-gd">Guias rápidos por perfil</h2>
          {/* biome-ignore lint/a11y/useSemanticElements: grupo de botões alternáveis, como no original. */}
          <div className="btns" role="group" aria-label="Perfil" style={{ gap: 6 }}>
            {GUIDE_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={knowledge.guide === key}
                onClick={() => update("knowledge", { guide: key })}
              >
                {PROFILE_GUIDES[key].title}
              </button>
            ))}
          </div>
        </div>
        <div className="rowf" style={{ gap: 16 }}>
          <ol
            style={{
              flex: "1 1 320px",
              margin: 0,
              paddingLeft: 22,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div style={{ flex: "1 1 360px", minWidth: 0 }}>
            <CodeBlock>{guide.code}</CodeBlock>
          </div>
        </div>
      </section>
      {reference}
    </section>
  );
}
