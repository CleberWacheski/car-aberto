"use client";

import { usePathname } from "next/navigation";
import { type RefObject, useEffect, useRef } from "react";
import { useAppActions, useAppState, useSelectedProperty } from "@/components/providers/app-state";
import { evaluateEsg } from "@/domain/esg";
import { formatNumber } from "@/domain/format";
import type { Property } from "@/domain/property";
import { CLUSTERS, STAGE_LONG_LABELS, STAGES, STATUS_LABELS } from "@/domain/reference-data";
import { moduleForPath } from "@/lib/routes";

const PROPERTY_TYPE_LABELS = {
  IRU: "IRU — Imóvel Rural",
  AST: "AST — Assentamento",
  PCT: "PCT — Povos e Comunidades Tradicionais",
} as const;

const hectares = (value: number) => `${formatNumber(value, 1)} ha`;

/**
 * Coluna lateral com todos os dados públicos do imóvel selecionado. Fica
 * sempre visível no Explorador; nas outras telas, só com um imóvel aberto.
 */
export function PropertyDossier() {
  const { selectedCode } = useAppState();
  const property = useSelectedProperty();
  const onExplorer = moduleForPath(usePathname()) === "explorer";
  const asideRef = useRef<HTMLElement>(null);

  // Ao abrir outro imóvel, rola até o dossiê se ele estiver fora da tela (celular).
  useEffect(() => {
    if (!selectedCode) return;
    const aside = asideRef.current;
    if (!aside) return;
    const { top } = aside.getBoundingClientRect();
    if (top < 0 || top > window.innerHeight - 80) {
      aside.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedCode]);

  if (!property) return onExplorer ? <EmptyDossier /> : null;
  return <FilledDossier property={property} asideRef={asideRef} />;
}

function EmptyDossier() {
  return (
    <aside className="card" aria-label="Dossiê do imóvel">
      <span className="cap">DOSSIÊ DO IMÓVEL</span>
      <b style={{ fontSize: 18, fontWeight: 600 }}>Selecione um imóvel</b>
      <p className="mut" style={{ margin: 0 }}>
        Clique num polígono do mapa ou numa linha da tabela para ver todos os dados públicos, o selo
        de elegibilidade para crédito verde e a etapa do ciclo de vida.
      </p>
      <div
        className="sm mut"
        style={{
          border: "1px dashed var(--line)",
          borderRadius: 10,
          padding: 14,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <span>• APP, Reserva Legal e área a recompor</span>
        <span>• Selo ESG com motivos objetivos</span>
        <span>• Linha do tempo nas 6 etapas</span>
        <span>• GeoJSON do imóvel e teste na API ESG</span>
      </div>
    </aside>
  );
}

function FilledDossier({
  property: p,
  asideRef,
}: {
  property: Property;
  asideRef: RefObject<HTMLElement | null>;
}) {
  const { closeDossier, testSelectedInApi } = useAppActions();
  const esg = evaluateEsg(p);
  const details: [string, string][] = [
    ["UF / Município", `${p.uf} / ${p.municipio}`],
    ["Código IBGE", p.codigo_ibge],
    ["Bioma", p.bioma],
    ["Bacia hidrográfica", p.bacia_hidrografica],
    ["Tipo de imóvel", PROPERTY_TYPE_LABELS[p.tipo_imovel]],
    ["Área total", hectares(p.area_total_ha)],
    [
      "Módulos fiscais",
      `${formatNumber(p.modulos_fiscais, 2)} MF${p.modulos_fiscais <= 4 ? " · pequena propriedade" : ""}`,
    ],
    ["Vegetação nativa", hectares(p.area_vegetacao_nativa_ha)],
    ["APP", hectares(p.area_app_ha)],
    ["Reserva Legal", hectares(p.area_reserva_legal_ha)],
    ["Área a recompor", hectares(p.area_recomposicao_ha)],
    ["Status cadastral", `${p.status_cadastro} — ${STATUS_LABELS[p.status_cadastro]}`],
    ["Sobreposição TI/UC", p.sobreposicao_ti_uc ? "Sim — alerta" : "Não"],
    ["Inscrição", p.data_inscricao],
    ["Última análise", p.data_ultima_analise || "ainda não analisado"],
  ];

  return (
    <aside
      ref={asideRef}
      className="card"
      id="dossie"
      aria-label="Dossiê do imóvel"
      style={{ gap: 14 }}
    >
      <div className="hd" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
        <div>
          <span className="cap">DOSSIÊ DO IMÓVEL</span>
          <div
            className="mono"
            style={{ fontWeight: 600, fontSize: 13, wordBreak: "break-all", marginTop: 4 }}
          >
            {p.cod_imovel}
          </div>
          <div className="sm">
            {p.municipio} / {p.uf} · {p.bioma}
          </div>
        </div>
        <button
          type="button"
          aria-label="Fechar dossiê"
          style={{ flex: "none", padding: "6px 10px" }}
          onClick={closeDossier}
        >
          ✕
        </button>
      </div>
      <span className="cl sm" style={{ fontWeight: 600 }}>
        <i className="dot lg" style={{ background: CLUSTERS[p.cluster_perfil].color }} />
        {CLUSTERS[p.cluster_perfil].name}
      </span>
      <div className={`verd ${esg.eligible ? "ok" : "no"}`}>
        <span className="cap" style={{ color: "inherit" }}>
          SELO ESG · CRÉDITO VERDE
        </span>
        <div className="v" style={{ fontSize: 19 }}>
          {esg.eligible ? "Elegível — Crédito Verde" : "Restrição identificada"}
        </div>
        <ul style={{ fontSize: 13.5 }}>
          {esg.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>
      {p.sobreposicao_ti_uc ? (
        <div
          role="note"
          className="sm"
          style={{
            padding: "10px 12px",
            borderRadius: 10,
            background: "var(--soft)",
            border: "2px solid var(--bad)",
            fontWeight: 600,
          }}
        >
          Alerta: sobreposição com Terra Indígena ou Unidade de Conservação.
        </div>
      ) : null}
      <dl>
        {details.map(([term, value]) => (
          <DetailRow key={term} term={term} value={value} />
        ))}
      </dl>
      <div>
        <b className="sm" style={{ display: "block", marginBottom: 8 }}>
          Ciclo de vida do cadastro
        </b>
        <ol className="tl">
          {STAGES.map((stage, index) => (
            <li
              key={stage}
              className={index === p.stageIndex ? "cur" : index < p.stageIndex ? "done" : "fut"}
            >
              <i aria-hidden="true" />
              <span>
                {index + 1}. {STAGE_LONG_LABELS[index]}
                {index === p.stageIndex ? (
                  <small>Etapa atual · {formatNumber(p.dias_na_etapa)} dias nesta etapa</small>
                ) : null}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="btns">
        <ExportButtonsForProperty property={p} />
        <button type="button" onClick={testSelectedInApi}>
          Testar na API ESG
        </button>
      </div>
    </aside>
  );
}

function DetailRow({ term, value }: { term: string; value: string }) {
  return (
    <>
      <dt>{term}</dt>
      <dd>{value}</dd>
    </>
  );
}

/** Só o GeoJSON, em destaque: "Baixar GeoJSON deste imóvel". */
function ExportButtonsForProperty({ property }: { property: Property }) {
  const { exportProperties } = useAppActions();
  return (
    <button
      type="button"
      className="bp"
      onClick={() => exportProperties([property], "geojson", property.cod_imovel)}
    >
      Baixar GeoJSON deste imóvel
    </button>
  );
}
