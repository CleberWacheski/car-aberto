// Verificação de elegibilidade socioambiental para crédito rural sustentável
// (o "selo ESG"). Regra aberta: elegível = cluster Crédito Verde Pronto.
import { formatNumber } from "./format";
import type { PublicProperty } from "./property";
import { STATUS_LABELS } from "./reference-data";

export const DEMO_BASE_ID = "demonstrativa-sintetica-v1";

export interface EsgEvaluation {
  eligible: boolean;
  /** Motivos objetivos do veredicto, em português. */
  reasons: string[];
}

export function evaluateEsg(property: PublicProperty): EsgEvaluation {
  if (property.cluster_perfil === "CREDITO_VERDE_PRONTO") {
    return {
      eligible: true,
      reasons: [
        "Cadastro ativo (AT)",
        "Sem sobreposição com Terra Indígena ou Unidade de Conservação",
        "Sem passivo de recomposição (0 ha)",
      ],
    };
  }
  const reasons: string[] = [];
  if (property.status_cadastro !== "AT") {
    reasons.push(
      `Status cadastral ${property.status_cadastro} (${STATUS_LABELS[property.status_cadastro]}) — exige AT`,
    );
  }
  if (property.sobreposicao_ti_uc) {
    reasons.push("Sobreposição com Terra Indígena ou Unidade de Conservação identificada");
  }
  if (property.area_recomposicao_ha > 0) {
    reasons.push(`Passivo de recomposição de ${formatNumber(property.area_recomposicao_ha, 1)} ha`);
  }
  return { eligible: false, reasons };
}

/** Corpo de GET /api/v1/esg/{codigo} (contrato público, campos em português). */
export interface EsgReport {
  codigo_car: string;
  elegivel_credito_verde: boolean;
  motivos: string[];
  status_cadastro: PublicProperty["status_cadastro"];
  sobreposicao_ti_uc: boolean;
  area_recomposicao_ha: number;
  etapa_ciclo_vida: PublicProperty["etapa_ciclo_vida"];
  cluster_perfil: PublicProperty["cluster_perfil"];
  verificado_em: string;
  base: typeof DEMO_BASE_ID;
  dados_pessoais: "nenhum (LGPD)";
}

export function buildEsgReport(property: PublicProperty, checkedAt: Date = new Date()): EsgReport {
  const evaluation = evaluateEsg(property);
  return {
    codigo_car: property.cod_imovel,
    elegivel_credito_verde: evaluation.eligible,
    motivos: evaluation.reasons,
    status_cadastro: property.status_cadastro,
    sobreposicao_ti_uc: property.sobreposicao_ti_uc,
    area_recomposicao_ha: property.area_recomposicao_ha,
    etapa_ciclo_vida: property.etapa_ciclo_vida,
    cluster_perfil: property.cluster_perfil,
    verificado_em: checkedAt.toISOString(),
    base: DEMO_BASE_ID,
    dados_pessoais: "nenhum (LGPD)",
  };
}

/** O relatório sem o horário da verificação: base estável do ETag. */
export function stableEsgReport(report: EsgReport): Omit<EsgReport, "verificado_em"> {
  const { verificado_em: _checkedAt, ...stable } = report;
  return stable;
}
