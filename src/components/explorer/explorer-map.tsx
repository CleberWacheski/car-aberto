"use client";

import { useAppActions, useAppState } from "@/components/providers/app-state";
import { ClusterLegend } from "@/components/ui/clusters";
import { dataset, toMapX, toMapY } from "@/domain/dataset";
import type { PropertyFilters } from "@/domain/filters";
import { formatNumber } from "@/domain/format";
import { computeViewport, isInsideViewport, toFramePosition } from "@/domain/map-viewport";
import type { Property } from "@/domain/property";
import { CLUSTERS, STATES } from "@/domain/reference-data";

/** Mapa do recorte: contorno do Brasil, um polígono por imóvel e rótulos das UFs. */
export function ExplorerMap({
  properties,
  filters,
  onChange,
}: {
  properties: readonly Property[];
  filters: PropertyFilters;
  onChange: (filters: PropertyFilters) => void;
}) {
  const { selectedCode } = useAppState();
  const { selectProperty } = useAppActions();
  const viewport = computeViewport(properties, dataset.properties.length);
  const { x, y, width, height } = viewport;
  const selected = selectedCode ? dataset.byCode.get(selectedCode) : undefined;
  const caption = viewport.zoomed
    ? `Zoom automático no recorte (${formatNumber(properties.length)} polígonos)`
    : properties.length
      ? "Visão nacional · 12 UFs · 6 biomas"
      : "Recorte vazio";
  // Rótulos de UF só dentro do quadro, longe das bordas.
  const labels = STATES.map((state) => ({
    state,
    mapX: toMapX(state.labelLng),
    mapY: toMapY(state.labelLat),
  })).filter(
    (label) =>
      label.mapX > x + width * 0.03 &&
      label.mapX < x + width * 0.97 &&
      label.mapY > y + height * 0.04 &&
      label.mapY < y + height * 0.96,
  );

  return (
    <section className="card" aria-label="Mapa do recorte">
      <div className="hd">
        <b style={{ fontSize: 16 }}>Mapa interativo</b>
        <span className="xs mut">{`${caption} · clique num polígono para abrir o dossiê`}</span>
      </div>
      <div className="map">
        <svg
          viewBox={[x, y, width, height].map((value) => value.toFixed(2)).join(" ")}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d={dataset.brazilOutlinePath}
            fill="var(--card)"
            stroke="var(--mut)"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
        {properties.map((property) => (
          <button
            key={property.cod_imovel}
            type="button"
            className="mk"
            tabIndex={-1}
            title={`${property.cod_imovel} · ${property.municipio}/${property.uf}`}
            style={{
              ...toFramePosition(viewport, property.mapX, property.mapY),
              width: `max(11px,${((property.mapWidth / width) * 100).toFixed(2)}%)`,
              background: CLUSTERS[property.cluster_perfil].color,
              clipPath: `polygon(${property.clipPath})`,
            }}
            onClick={() => selectProperty(property.cod_imovel)}
          />
        ))}
        {selected && isInsideViewport(viewport, selected.mapX, selected.mapY) ? (
          <div className="ring" style={toFramePosition(viewport, selected.mapX, selected.mapY)} />
        ) : null}
        {labels.map(({ state, mapX, mapY }) => (
          <button
            key={state.code}
            type="button"
            className={filters.uf === state.code ? "ufl on" : "ufl"}
            aria-label={`Filtrar estado ${state.name}`}
            style={toFramePosition(viewport, mapX, mapY)}
            onClick={() =>
              onChange({
                ...filters,
                uf: filters.uf === state.code ? "" : state.code,
                municipality: "",
              })
            }
          >
            {state.code}
          </button>
        ))}
        {properties.length ? null : (
          <div className="empty">
            Nenhum imóvel atende a esta combinação de filtros. Ajuste ou limpe os filtros.
          </div>
        )}
      </div>
      <ClusterLegend properties={properties} />
    </section>
  );
}
