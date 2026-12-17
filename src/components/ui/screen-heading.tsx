import type { ReactNode } from "react";

/** Cabeçalho de cada tela: "Módulo N · rota", título e texto de apoio. */
export function ScreenHeading({
  number,
  route,
  id,
  title,
  lead,
}: {
  number: number;
  route: string;
  id: string;
  title: string;
  lead: ReactNode;
}) {
  return (
    <div>
      <div className="crumb">
        Módulo {number} · {route}
      </div>
      <h1 id={id}>{title}</h1>
      <p className="lead">{lead}</p>
    </div>
  );
}
