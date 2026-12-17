"use client";

import { useAppActions, useAppState } from "@/components/providers/app-state";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { PUBLIC_BASE_URL } from "@/config/site";
import { SUGGESTED_QUESTIONS } from "@/content/assistant";
import { parseQuestion } from "@/domain/question-parser";
import { AssistantAnswer } from "./assistant-answer";

/** Módulo 2: pergunta em português → filtros visíveis + chamada de API. */
export function AssistantScreen() {
  const { assistant, copied } = useAppState();
  const { update } = useAppActions();

  const ask = (question: string) => {
    const { filters, recognized } = parseQuestion(question);
    update("assistant", { question, filters, recognized });
  };

  return (
    <section className="col" aria-labelledby="h2m">
      <ScreenHeading
        number={2}
        route="/assistente"
        id="h2m"
        title="Assistente de consulta em linguagem natural — auditável"
        lead="Pergunte em português simples. Um motor de regras determinístico converte cada termo reconhecido em um filtro visível e na chamada exata da API — sem caixa-preta e sem alucinação."
      />
      <form
        className="card"
        onSubmit={(event) => {
          event.preventDefault();
          ask(assistant.question);
        }}
      >
        <label htmlFor="aq" style={{ fontWeight: 700 }}>
          Sua pergunta
        </label>
        <div className="btns">
          <input
            id="aq"
            type="text"
            value={assistant.question}
            placeholder="Ex.: imóveis suspensos no Cerrado com área a recompor"
            style={{ flex: "999 1 320px" }}
            autoComplete="off"
            onChange={(event) => update("assistant", { question: event.target.value })}
          />
          <button type="submit" className="bp" style={{ flex: "1 0 auto" }}>
            Consultar
          </button>
        </div>
        <div className="lbl">Sugestões para demonstração</div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
            gap: 8,
          }}
        >
          {SUGGESTED_QUESTIONS.map((question) => (
            <button
              key={question}
              type="button"
              style={{ textAlign: "left", background: "var(--soft)" }}
              onClick={() => ask(question)}
            >
              {question}
            </button>
          ))}
        </div>
      </form>
      {assistant.filters ? (
        <AssistantAnswer
          filters={assistant.filters}
          recognized={assistant.recognized}
          copied={copied}
          baseUrl={PUBLIC_BASE_URL}
        />
      ) : null}
    </section>
  );
}
