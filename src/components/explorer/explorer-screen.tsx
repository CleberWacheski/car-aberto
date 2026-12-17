"use client";

import { useDeferredValue, useMemo } from "react";
import { useAppActions, useAppState } from "@/components/providers/app-state";
import { ExportButtons } from "@/components/ui/export-buttons";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { estimateBandwidth } from "@/domain/bandwidth";
import { type PropertyFilters, queryProperties } from "@/domain/filters";
import { BandwidthMeter } from "./bandwidth-meter";
import { ExplorerFilters } from "./explorer-filters";
import { ExplorerMap } from "./explorer-map";
import { ExplorerTable, PAGE_SIZE } from "./explorer-table";

/** Módulo 1: filtros antes do download, mapa, medidor de banda e tabela. */
export function ExplorerScreen() {
  const { explorer } = useAppState();
  const { update } = useAppActions();
  // A busca por texto recalcula 2.000 imóveis: o mapa e a tabela acompanham sem travar a digitação.
  const filters = useDeferredValue(explorer.filters);
  const properties = useMemo(() => queryProperties(filters), [filters]);
  const bandwidth = useMemo(
    () => estimateBandwidth(properties, filters.uf),
    [properties, filters.uf],
  );
  const pageCount = Math.max(1, Math.ceil(properties.length / PAGE_SIZE));
  const page = Math.min(explorer.page, pageCount - 1);

  const setFilters = (next: PropertyFilters) => update("explorer", { filters: next, page: 0 });

  return (
    <section className="col" aria-labelledby="h1">
      <ScreenHeading
        number={1}
        route="/"
        id="h1"
        title="Explorador granular — filtre antes de baixar"
        lead="Recorte por território, situação cadastral e passivo ambiental, veja os imóveis no mapa e extraia só o que precisa. O medidor mostra, a cada filtro, o tráfego que deixa de pesar nos servidores do SICAR."
      />
      <div className="rowf">
        <ExplorerFilters filters={explorer.filters} onChange={setFilters} />
        <div className="col" style={{ flex: "999 1 440px", minWidth: 0, gap: 16 }}>
          <BandwidthMeter estimate={bandwidth} />
          <ExplorerMap properties={properties} filters={filters} onChange={setFilters} />
        </div>
      </div>
      <section className="card" aria-labelledby="h-tab">
        <div className="hd">
          <h2 id="h-tab">
            {"Imóveis do recorte "}
            <span className="mut" style={{ fontWeight: 400 }}>
              · sincronizado com o mapa
            </span>
          </h2>
          <div className="btns">
            <ExportButtons
              properties={() => properties}
              tag={filters.uf || "BR"}
              primary
              currentCut
            />
          </div>
        </div>
        <ExplorerTable
          properties={properties}
          page={page}
          pageCount={pageCount}
          onPageChange={(next) => update("explorer", { page: next })}
        />
      </section>
    </section>
  );
}
