"use client";

import { type CSSProperties, useMemo } from "react";
import { useAppActions, useAppState } from "@/components/providers/app-state";
import { SelectField, toOptions } from "@/components/ui/field";
import { WarningIcon } from "@/components/ui/icons";
import { SIZE_CLASS_OPTIONS, stateOptions } from "@/components/ui/options";
import { PropertyRow } from "@/components/ui/property-row";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { formatNumber } from "@/domain/format";
import { computeManagementPanel } from "@/domain/management-panel";
import {
  BIOMES,
  STAGE_LABELS,
  STAGE_LONG_LABELS,
  STAGES,
  STATES_BY_CODE,
  STATUS_LABELS,
} from "@/domain/reference-data";
import { MonthlyCharts } from "./monthly-charts";
import { StateRankingCard } from "./state-ranking";

const STATE_OPTIONS = stateOptions("Nacional (12 UFs do MVP)");
const BIOME_OPTIONS = toOptions([["", "Todos os biomas"], ...BIOMES]);
const SIZE_SCOPE_LABELS = { P: "≤ 4 MF", M: "4–15 MF", G: "> 15 MF" } as const;
const VISIBLE_ROWS = 10;

/** O que fazer em cada gargalo possível (etapas 1 a 4). */
const RECOMMENDATIONS = [
  "Recomendação: ampliar a triagem de entrada e a capacidade de análise inicial dos cadastros.",
  "Recomendação: revisar regras e filas de processamento da análise automatizada.",
  "Recomendação: priorizar mutirões de retificação e notificação ativa, com foco nas pequenas propriedades ≤ 4 MF.",
  "Recomendação: direcionar apoio técnico federal às OEMAs com maior fila de validação.",
];

/** Módulo 4: painel gerencial do ciclo de vida do CAR (MGI, SFB e OEMAs). */
export function ManagementScreen() {
  const { management } = useAppState();
  const { update, openInExplorer } = useAppActions();
  const { uf, biome, sizeClass, stage } = management;
  const panel = useMemo(
    () => computeManagementPanel({ uf, biome, sizeClass }),
    [uf, biome, sizeClass],
  );
  const { properties, counts, averageDays, resolutionRates, bottleneckIndex } = panel;
  const total = properties.length || 1;
  const largestStage = Math.max(1, ...counts);
  const scope =
    (uf ? STATES_BY_CODE[uf].name.toUpperCase() : "NACIONAL") +
    (biome ? ` · ${biome.toUpperCase()}` : "") +
    (sizeClass ? ` · ${SIZE_SCOPE_LABELS[sizeClass]}` : "");
  const stalled = stage
    ? properties
        .filter((p) => p.etapa_ciclo_vida === stage)
        .sort((a, b) => b.dias_na_etapa - a.dias_na_etapa)
    : [];
  const share = (index: number) => ((counts[index] ?? 0) / total) * 100;

  return (
    <section className="col" aria-labelledby="h4m">
      <ScreenHeading
        number={4}
        route="/gestao-sicar"
        id="h4m"
        title="Painel gerencial do ciclo de vida do CAR"
        lead="Para MGI, SFB e OEMAs: onde os cadastros ficam represados, por quanto tempo e em quais estados. Todos os números se recalculam a cada filtro."
      />
      <div className="card" style={{ flexDirection: "row", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 200px" }}>
          <SelectField
            id="g-uf"
            label="Abrangência"
            value={uf}
            options={STATE_OPTIONS}
            onChange={(value) => update("management", { uf: value })}
          />
        </div>
        <div style={{ flex: "1 1 200px" }}>
          <SelectField
            id="g-bi"
            label="Bioma"
            value={biome}
            options={BIOME_OPTIONS}
            onChange={(value) => update("management", { biome: value })}
          />
        </div>
        <div style={{ flex: "1 1 200px" }}>
          <SelectField
            id="g-mf"
            label="Módulos fiscais"
            value={sizeClass}
            options={SIZE_CLASS_OPTIONS}
            onChange={(value) => update("management", { sizeClass: value })}
          />
        </div>
      </div>
      <div
        className="card bad"
        role="status"
        style={{ flexDirection: "row", alignItems: "flex-start", gap: 14 }}
      >
        <WarningIcon />
        <div className="fld">
          <span className="cap" style={{ color: "var(--bad)" }}>
            {`ALERTA AUTOMÁTICO DE GARGALO · ${scope}`}
          </span>
          <b style={{ fontSize: 17, fontWeight: 600 }}>
            {properties.length
              ? `Gargalo crítico identificado: a etapa “${STAGE_LONG_LABELS[bottleneckIndex]}” concentra ${formatNumber(share(bottleneckIndex))}% do estoque com permanência média de ${formatNumber(averageDays[bottleneckIndex] ?? 0)} dias.`
              : "Sem imóveis neste recorte."}
          </b>
          <span className="mut">{RECOMMENDATIONS[bottleneckIndex]}</span>
        </div>
      </div>
      <section className="card" aria-labelledby="h-fun" style={{ gap: 10 }}>
        <div className="hd">
          <h2 id="h-fun">Linha do tempo do ciclo de vida — 6 etapas</h2>
          <span className="xs mut">
            {`Total no recorte: ${formatNumber(properties.length)} imóveis · clique numa etapa para ver os represados`}
          </span>
        </div>
        <div className="rt" style={{ "--mw": "720px" } as CSSProperties}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div
              className="stg xs mut"
              aria-hidden="true"
              style={{ fontWeight: 600, paddingBlock: 4 }}
            >
              <span />
              <span>Etapa</span>
              <span>Estoque</span>
              <span>Imóveis</span>
              <span>% total</span>
              <span>Tempo médio</span>
              <span>Avanço/mês</span>
            </div>
            {STAGES.map((key, index) => {
              const isBottleneck = index === bottleneckIndex;
              const count = counts[index] ?? 0;
              const days = averageDays[index] ?? 0;
              return (
                <button
                  key={key}
                  type="button"
                  className={isBottleneck ? "stg g" : "stg"}
                  aria-pressed={stage === key}
                  aria-label={`Etapa ${index + 1}, ${STAGE_LONG_LABELS[index]}: ${count} imóveis, ${formatNumber(days)} dias em média${isBottleneck ? ", gargalo principal" : ""}`}
                  onClick={() => update("management", { stage: stage === key ? "" : key })}
                >
                  <span className="num">{index + 1}</span>
                  <b style={{ fontWeight: 600 }}>{STAGE_LABELS[index]}</b>
                  <span className="tk">
                    <i
                      style={{
                        width: `${((count / largestStage) * 100).toFixed(1)}%`,
                        background: isBottleneck ? "var(--bad)" : "var(--pri)",
                      }}
                    />
                  </span>
                  <span>{formatNumber(count)}</span>
                  <span>{`${formatNumber(share(index), 1)}%`}</span>
                  <span>{`${formatNumber(days)} dias`}</span>
                  <span>
                    {index === 5
                      ? "etapa final"
                      : `${formatNumber(resolutionRates[index] ?? 0, 1)}%`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
      {stage ? (
        <section className="card" aria-labelledby="h-gesel">
          <div className="hd">
            <h2 id="h-gesel">
              {`Represados em “${STAGE_LABELS[STAGES.indexOf(stage)]}” `}
              <span className="mut" style={{ fontWeight: 400 }}>
                · maior tempo parado primeiro
              </span>
            </h2>
            <button
              type="button"
              className="bp"
              onClick={() => openInExplorer({ uf, biome, sizeClass, stage })}
            >
              Abrir esta etapa no Explorador
            </button>
          </div>
          <div className="rt" style={{ "--mw": "720px" } as CSSProperties}>
            <div>
              {stalled.slice(0, VISIBLE_ROWS).map((p) => (
                <PropertyRow key={p.cod_imovel} property={p} grid="g5b">
                  <span>{`${p.municipio} / ${p.uf}`}</span>
                  <span>{`${formatNumber(p.modulos_fiscais, 2)} MF`}</span>
                  <span>{`${p.status_cadastro} · ${STATUS_LABELS[p.status_cadastro]}`}</span>
                  <b
                    style={{ fontWeight: 600 }}
                  >{`${formatNumber(p.dias_na_etapa)} dias na etapa`}</b>
                </PropertyRow>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <div className="rowf">
        <MonthlyCharts months={panel.months} />
        <StateRankingCard ranking={panel.ranking} selectedState={uf} />
      </div>
    </section>
  );
}
