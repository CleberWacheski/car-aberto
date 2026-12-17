import { FAQ, LEGAL_FRAMEWORK } from "@/content/knowledge";

/** Perguntas frequentes e normas (conteúdo estático, renderizado no servidor). */
export function KnowledgeReference() {
  return (
    <div className="rowf">
      <section className="card" aria-labelledby="h-faq" style={{ flex: "1 1 420px", gap: 0 }}>
        <h2 id="h-faq" style={{ marginBottom: 6 }}>
          Pílulas de conhecimento e FAQ técnico
        </h2>
        {FAQ.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
      <section className="card" aria-labelledby="h-lei" style={{ flex: "1 1 420px" }}>
        <h2 id="h-lei">Arcabouço legislativo e padrões oficiais</h2>
        {LEGAL_FRAMEWORK.map(([law, summary]) => (
          <article className="law" key={law}>
            <b>{law}</b>
            <span className="sm">{summary}</span>
          </article>
        ))}
      </section>
    </div>
  );
}
