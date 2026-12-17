"use client";
import type { CSSProperties } from "react";

import { ClusterBadge } from "@/components/ui/clusters";
import { PropertyRow } from "@/components/ui/property-row";
import { formatNumber } from "@/domain/format";
import type { Property } from "@/domain/property";
import { STATUS_LABELS } from "@/domain/reference-data";

export const PAGE_SIZE = 10;

/** Tabela paginada do recorte (10 por página), sincronizada com o mapa. */
export function ExplorerTable({
  properties,
  page,
  pageCount,
  onPageChange,
}: {
  properties: readonly Property[];
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  const rows = properties.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  return (
    <>
      <div className="rt" style={{ "--mw": "760px" } as CSSProperties}>
        <div>
          <div className="tr th g8" aria-hidden="true">
            <span>Código CAR</span>
            <span>Município / UF</span>
            <span>Bioma</span>
            <span>Área (ha)</span>
            <span>MF</span>
            <span>Status</span>
            <span>A recompor (ha)</span>
            <span>Cluster</span>
          </div>
          {rows.map((p) => (
            <PropertyRow key={p.cod_imovel} property={p} grid="g8">
              <span>
                {p.municipio} / {p.uf}
              </span>
              <span>{p.bioma}</span>
              <span>{formatNumber(p.area_total_ha, 1)}</span>
              <span>{formatNumber(p.modulos_fiscais, 2)}</span>
              <span>
                {p.status_cadastro} · {STATUS_LABELS[p.status_cadastro]}
              </span>
              <span>{formatNumber(p.area_recomposicao_ha, 1)}</span>
              <ClusterBadge cluster={p.cluster_perfil} />
            </PropertyRow>
          ))}
        </div>
      </div>
      <div className="hd sm">
        <span className="mut">
          Página {page + 1} de {formatNumber(pageCount)} · {formatNumber(properties.length)} imóveis
        </span>
        <div className="btns">
          <button type="button" disabled={page <= 0} onClick={() => onPageChange(page - 1)}>
            ← Anterior
          </button>
          <button
            type="button"
            disabled={page >= pageCount - 1}
            onClick={() => onPageChange(page + 1)}
          >
            Próxima →
          </button>
        </div>
      </div>
    </>
  );
}
