"use client";

import { type CopyTarget, useAppActions } from "@/components/providers/app-state";
import { ClusterBadge } from "@/components/ui/clusters";
import { ExportButtons } from "@/components/ui/export-buttons";
import { PropertyRow } from "@/components/ui/property-row";
import { Tile } from "@/components/ui/tile";
import { estimateBandwidth } from "@/domain/bandwidth";
import { describeFilters, type RecognizedTerms, removeFilter } from "@/domain/filter-chips";
import { buildApiUrl, type PropertyFilters, queryProperties } from "@/domain/filters";
import { formatNumber, sumBy } from "@/domain/format";
import { STATUS_LABELS } from "@/domain/reference-data";

const VISIBLE_ROWS = 12;

/** Bloco de transparência (como a pergunta foi interpretada) e os imóveis retornados. */
export function AssistantAnswer({
  filters,
  recognized,
  copied,
  baseUrl,
}: {
  filters: PropertyFilters;
  recognized: RecognizedTerms;
  copied: CopyTarget | "";
  baseUrl: string;
}) {
  const { update, copy, openInExplorer } = useAppActions();
  const chips = describeFilters(filters, recognized);
  if (!chips.length) {
    return (
      <div className="card bad" role="status">
        Nenhum termo reconhecido. Tente mencionar um estado, bioma, prazo (“últimos 30 dias”), área
        a recompor, tamanho (“pequenas propriedades”), status, etapa (“retificação”, “PRA”) ou
        “crédito verde”.
      </div>
    );
  }

  const properties = queryProperties(filters);
  const bandwidth = estimateBandwidth(properties, filters.uf);
  const apiUrl = buildApiUrl(filters);
  const copyLabel =
    copied === "aurl" ? "Copiado ✓" : copied === "erro" ? "Cópia bloqueada" : "Copiar URL";

  return (
    <>
      <section className="card pri" aria-label="Como o sistema interpretou">
        <div className="hd">
          <b style={{ fontSize: 16 }}>Bloco de transparência — como o sistema interpretou</b>
          <span className="pill" style={{ background: "var(--soft)" }}>
            Motor determinístico por regras · sem modelo generativo
          </span>
        </div>
        <div className="fld">
          <span className="lbl">Filtros estruturados aplicados (clique para remover)</span>
          <div className="btns">
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className="chip"
                aria-label={`Remover filtro ${chip.label}`}
                onClick={() => update("assistant", { filters: removeFilter(filters, chip.key) })}
              >
                <strong>{chip.label}</strong>{" "}
                <span className="mut" style={{ fontWeight: 400 }}>
                  {chip.source}
                </span>
                {" ✕"}
              </button>
            ))}
          </div>
        </div>
        <div className="fld">
          <span className="lbl">Chamada REST equivalente</span>
          <div className="btns" style={{ alignItems: "stretch" }}>
            <code
              className="code"
              style={{
                flex: "999 1 320px",
                padding: "10px 12px",
                borderRadius: 8,
                wordBreak: "break-all",
                fontSize: 13,
              }}
            >
              {`GET ${apiUrl}`}
            </code>
            <button type="button" onClick={() => copy(baseUrl + apiUrl, "aurl")}>
              {copyLabel}
            </button>
          </div>
        </div>
        <div className="tiles">
          <Tile label="Imóveis encontrados" value={formatNumber(properties.length)} />
          <Tile
            label="Área total somada"
            value={`${formatNumber(
              sumBy(properties, (p) => p.area_total_ha),
              1,
            )} ha`}
            note={`a recompor: ${formatNumber(
              sumBy(properties, (p) => p.area_recomposicao_ha),
              1,
            )} ha`}
          />
          <Tile
            label="Banda economizada"
            value={`${bandwidth.savedPercent}%`}
            note={`${bandwidth.geojsonSize} em vez de ${bandwidth.avoidedSize}`}
          />
        </div>
      </section>
      <section className="card" aria-label="Resultados">
        <div className="hd">
          <h2>Imóveis retornados</h2>
          <div className="btns">
            <button type="button" className="bp" onClick={() => openInExplorer(filters)}>
              Abrir este recorte no Mapa
            </button>
            <ExportButtons properties={() => properties} tag="as" />
          </div>
        </div>
        {properties.length ? null : (
          <div className="mut">
            Nenhum imóvel atende a todos os filtros. Remova uma etiqueta acima para ampliar o
            recorte.
          </div>
        )}
        <div className="rt">
          <div>
            {properties.slice(0, VISIBLE_ROWS).map((p) => (
              <PropertyRow key={p.cod_imovel} property={p} grid="g5">
                <span>{`${p.municipio} / ${p.uf}`}</span>
                <span>{`${p.status_cadastro} · ${STATUS_LABELS[p.status_cadastro]}`}</span>
                <span>{`${formatNumber(p.area_recomposicao_ha, 1)} ha`}</span>
                <ClusterBadge cluster={p.cluster_perfil} />
              </PropertyRow>
            ))}
          </div>
        </div>
        {properties.length > VISIBLE_ROWS ? (
          <div className="sm mut">
            {`Mostrando ${VISIBLE_ROWS} de ${formatNumber(properties.length)} — abra no mapa ou exporte para ver todos.`}
          </div>
        ) : null}
      </section>
    </>
  );
}
