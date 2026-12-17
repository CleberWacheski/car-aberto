"use client";

import type { ReactNode } from "react";
import { useAppActions } from "@/components/providers/app-state";
import { shortCode } from "@/domain/format";
import type { Property } from "@/domain/property";

/** Linha clicável de imóvel: abre o dossiê. "grid" define as colunas (g8, g5, g6, g5b). */
export function PropertyRow({
  property,
  grid,
  children,
}: {
  property: Property;
  grid: string;
  children: ReactNode;
}) {
  const { selectProperty } = useAppActions();
  return (
    <button
      type="button"
      className={`tr ${grid}`}
      aria-label={`Abrir dossiê do imóvel ${property.cod_imovel}, ${property.municipio} ${property.uf}`}
      onClick={() => selectProperty(property.cod_imovel)}
    >
      <span className="cod" title={property.cod_imovel}>
        {shortCode(property.cod_imovel)}
      </span>
      {children}
    </button>
  );
}
