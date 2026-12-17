"use client";

import { useMemo } from "react";
import { useAppActions, useAppState } from "@/components/providers/app-state";
import { ClusterLegend } from "@/components/ui/clusters";
import { ExportButtons } from "@/components/ui/export-buttons";
import { SelectField, toOptions } from "@/components/ui/field";
import { stateOptions } from "@/components/ui/options";
import { PropertyRow } from "@/components/ui/property-row";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { dataset } from "@/domain/dataset";
import { formatNumber, sumBy } from "@/domain/format";
import type { Property } from "@/domain/property";
import {
  BIOMES,
  CLUSTER_KEYS,
  CLUSTERS,
  type ClusterKey,
  STATES,
  STATUS_LABELS,
} from "@/domain/reference-data";

const BIOME_OPTIONS = toOptions([["", "Todos os biomas"], ...BIOMES]);
const STATE_OPTIONS = stateOptions("Todas — nacional");
const VISIBLE_ROWS = 10;

/** Módulo 3: os quatro perfis automáticos, cada um com sua regra aberta. */
export function ClustersScreen() {
  const { clusters } = useAppState();
  const { update, openInExplorer } = useAppActions();
  const { biome, uf, selected } = clusters;
  const base = useMemo(
    () => dataset.properties.filter((p) => (!biome || p.bioma === biome) && (!uf || p.uf === uf)),
    [biome, uf],
  );
  const total = base.length || 1;
  const ofCluster = (key: ClusterKey) => base.filter((p) => p.cluster_perfil === key);
  const selectedList = ofCluster(selected);
  const openCluster = (key: ClusterKey) => openInExplorer({ cluster: key, biome, uf });
  const exportTag = (key: ClusterKey) => `cl-${key.toLowerCase()}`;

  return (
    <section className="col" aria-labelledby="h3m">
      <ScreenHeading
        number={3}
        route="/clusters"
        id="h3m"
        title="Classificação e clusterização explicável"
        lead="Quatro perfis automáticos, cada um com a regra aberta que o define. As regras são avaliadas em ordem — Alerta, Crédito Verde, Pequena Propriedade, Passivo — e todo imóvel cai em exatamente um grupo."
      />
      <div
        className="card"
        style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end" }}
      >
        <div style={{ flex: "1 1 200px" }}>
          <SelectField
            id="c-bi"
            label="Bioma"
            value={biome}
            options={BIOME_OPTIONS}
            onChange={(value) => update("clusters", { biome: value })}
          />
        </div>
        <div style={{ flex: "1 1 200px" }}>
          <SelectField
            id="c-uf"
            label="UF"
            value={uf}
            options={STATE_OPTIONS}
            onChange={(value) => update("clusters", { uf: value })}
          />
        </div>
        <div className="sm mut" style={{ flex: "2 1 260px", paddingBottom: 10 }}>
          {"Base do recorte: "}
          <strong style={{ color: "var(--ink)" }}>{`${formatNumber(base.length)} imóveis`}</strong>
        </div>
      </div>
      <div className="ccards">
        {CLUSTER_KEYS.map((key) => {
          const list = ofCluster(key);
          return (
            <article className="cc" key={key}>
              <i style={{ background: CLUSTERS[key].color }} />
              <div>
                <h2>{CLUSTERS[key].name}</h2>
                <div className="nums">
                  <div>
                    <b className="big">{formatNumber(list.length)}</b>
                    <span className="xs mut">
                      {`${formatNumber((list.length / total) * 100, 1)}% da base`}
                    </span>
                  </div>
                  <div>
                    <b>{`${formatNumber(sumBy(list, (p) => p.area_total_ha))} ha`}</b>
                    <span className="xs mut">área total</span>
                  </div>
                  <div>
                    <b>{`${formatNumber(sumBy(list, (p) => p.area_recomposicao_ha))} ha`}</b>
                    <span className="xs mut">a recompor</span>
                  </div>
                </div>
                <div className="rule">
                  <span className="cap">REGRA EXPLÍCITA · SEM CAIXA-PRETA</span>
                  <code>{CLUSTERS[key].rule}</code>
                  <span className="xs mut">{CLUSTERS[key].basis}</span>
                </div>
                <div className="btns">
                  <button
                    type="button"
                    aria-pressed={selected === key}
                    onClick={() => update("clusters", { selected: key })}
                  >
                    Ver imóveis
                  </button>
                  <button type="button" onClick={() => openCluster(key)}>
                    Abrir no mapa
                  </button>
                  <ClusterExportButtons properties={() => ofCluster(key)} tag={exportTag(key)} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <section className="card" aria-labelledby="h-dist" style={{ gap: 16 }}>
        <h2 id="h-dist">Distribuição dos clusters por bioma e por UF</h2>
        <ClusterLegend />
        <div className="rowf" style={{ gap: 28 }}>
          <div className="col" style={{ flex: "1 1 380px", minWidth: 0, gap: 8 }}>
            <b className="sm">Por bioma</b>
            {BIOMES.map((name) => (
              <DistributionRow
                key={name}
                name={name}
                properties={base.filter((p) => p.bioma === name)}
              />
            ))}
          </div>
          <div className="col" style={{ flex: "1 1 380px", minWidth: 0, gap: 8 }}>
            <b className="sm">Por UF</b>
            {STATES.map((state) => (
              <DistributionRow
                key={state.code}
                name={`${state.code} — ${state.name}`}
                properties={base.filter((p) => p.uf === state.code)}
                wide
              />
            ))}
          </div>
        </div>
      </section>
      <section className="card" aria-labelledby="h-scl">
        <div className="hd">
          <h2 id="h-scl">
            {`Imóveis do perfil: ${CLUSTERS[selected].name} `}
            <span className="mut" style={{ fontWeight: 400 }}>
              {`(${formatNumber(selectedList.length)})`}
            </span>
          </h2>
          <div className="btns">
            <button type="button" className="bp" onClick={() => openCluster(selected)}>
              Abrir no Explorador
            </button>
            <ExportButtons properties={() => ofCluster(selected)} tag={exportTag(selected)} />
          </div>
        </div>
        <div className="rt">
          <div>
            {selectedList.slice(0, VISIBLE_ROWS).map((p) => (
              <PropertyRow key={p.cod_imovel} property={p} grid="g6">
                <span>{`${p.municipio} / ${p.uf}`}</span>
                <span>{p.bioma}</span>
                <span>{`${formatNumber(p.modulos_fiscais, 2)} MF`}</span>
                <span>{`${p.status_cadastro} · ${STATUS_LABELS[p.status_cadastro]}`}</span>
                <span>{`${formatNumber(p.area_recomposicao_ha, 1)} ha`}</span>
              </PropertyRow>
            ))}
          </div>
        </div>
        {selectedList.length > VISIBLE_ROWS ? (
          <div className="sm mut">
            {`Mostrando ${VISIBLE_ROWS} de ${formatNumber(selectedList.length)}. Abra no Explorador para ver todos no mapa.`}
          </div>
        ) : null}
      </section>
    </section>
  );
}

/** Botões curtos "CSV" e "GeoJSON" dos cartões de cluster. */
function ClusterExportButtons({
  properties,
  tag,
}: {
  properties: () => readonly Property[];
  tag: string;
}) {
  const { exportProperties } = useAppActions();
  return (
    <>
      <button type="button" onClick={() => exportProperties(properties(), "csv", tag)}>
        CSV
      </button>
      <button type="button" onClick={() => exportProperties(properties(), "geojson", tag)}>
        GeoJSON
      </button>
    </>
  );
}

/** Barra empilhada com a proporção de cada cluster num bioma ou UF. */
function DistributionRow({
  name,
  properties,
  wide = false,
}: {
  name: string;
  properties: readonly Property[];
  wide?: boolean;
}) {
  const count = properties.length;
  if (!count) return null;
  const counts = CLUSTER_KEYS.map(
    (key) => properties.filter((p) => p.cluster_perfil === key).length,
  );
  const description = `${name}: ${CLUSTER_KEYS.map((key, index) => `${CLUSTERS[key].name} ${counts[index]}`).join(", ")}`;
  return (
    <div className={wide ? "dist wide" : "dist"}>
      <span>{name}</span>
      <div className="bar" role="img" aria-label={description}>
        {CLUSTER_KEYS.map((key, index) => {
          const value = counts[index] ?? 0;
          return (
            <i
              key={key}
              title={`${CLUSTERS[key].name}: ${value} (${formatNumber((value / count) * 100, 1)}%)`}
              style={{
                width: `${((value / count) * 100).toFixed(2)}%`,
                background: CLUSTERS[key].color,
              }}
            />
          );
        })}
      </div>
      <span className="mut" style={{ textAlign: "right" }}>
        {formatNumber(count)}
      </span>
    </div>
  );
}
