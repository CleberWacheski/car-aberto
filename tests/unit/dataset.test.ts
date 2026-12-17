import { describe, expect, it } from "vitest";
import { createDataset, dataset } from "@/domain/dataset";
import type { Property } from "@/domain/property";
import { STATES } from "@/domain/reference-data";
import { readBaselineJson, readBaselineText } from "../support/golden";

/**
 * Monta o imóvel com as chaves e a ordem do objeto do código original
 * (campos internos com prefixo "_"), para comparar o JSON byte a byte.
 */
function toOriginalShape(p: Property) {
  return {
    cod_imovel: p.cod_imovel,
    uf: p.uf,
    municipio: p.municipio,
    codigo_ibge: p.codigo_ibge,
    bioma: p.bioma,
    bacia_hidrografica: p.bacia_hidrografica,
    lat: p.lat,
    lng: p.lng,
    tipo_imovel: p.tipo_imovel,
    area_total_ha: p.area_total_ha,
    modulos_fiscais: p.modulos_fiscais,
    status_cadastro: p.status_cadastro,
    etapa_ciclo_vida: p.etapa_ciclo_vida,
    dias_na_etapa: p.dias_na_etapa,
    data_inscricao: p.data_inscricao,
    data_ultima_analise: p.data_ultima_analise,
    area_vegetacao_nativa_ha: p.area_vegetacao_nativa_ha,
    area_app_ha: p.area_app_ha,
    area_reserva_legal_ha: p.area_reserva_legal_ha,
    area_recomposicao_ha: p.area_recomposicao_ha,
    sobreposicao_ti_uc: p.sobreposicao_ti_uc,
    cluster_perfil: p.cluster_perfil,
    _e: p.stageIndex,
    _ins: p.registeredAt,
    _ult: p.lastAnalysisAt,
    _d30: p.analyzedLast30Days,
    _x: p.mapX,
    _y: p.mapY,
    _w: p.mapWidth,
    _clip: p.clipPath,
    _ring: p.ring,
    _mn: p.municipalitySearchKey,
    _cn: p.codeSearchKey,
    _gj: p.geojsonLength,
    _csv: p.csvLength,
  };
}

interface BaselineTables {
  ufm: Record<string, { uf: string; nome: string; mfHa: number; sicar: number; n: number }>;
  muns: {
    uf: string;
    nome: string;
    ibge: string;
    lat: number;
    lng: number;
    bioma: string;
    bacia: string;
    nn: string;
  }[];
  path: string;
  exOk: string;
  exBad: string;
}

describe("base demonstrativa", () => {
  it("gera os 2.000 imóveis idênticos, byte a byte, aos do código original", () => {
    const json = `${JSON.stringify(dataset.properties.map(toOriginalShape))}\n`;
    expect(dataset.properties).toHaveLength(2000);
    expect(json).toBe(readBaselineText("domain/dataset.json"));
  });

  it("gera a tabela eventos_ciclo_vida idêntica à original", () => {
    expect(`${JSON.stringify(dataset.lifecycleEvents)}\n`).toBe(
      readBaselineText("domain/lifecycle-events.json"),
    );
  });

  it("mantém UFs, municípios, contorno do Brasil e imóveis de exemplo", () => {
    const tables = readBaselineJson<BaselineTables>("domain/tables.json");
    expect(
      STATES.map((s) => ({
        uf: s.code,
        nome: s.name,
        mfHa: s.fiscalModuleHa,
        sicar: s.sicarTotal,
        n: s.sampleSize,
      })),
    ).toEqual(Object.values(tables.ufm));
    expect(
      dataset.municipalities.map((m) => ({
        uf: m.uf,
        nome: m.name,
        ibge: m.ibgeCode,
        lat: m.lat,
        lng: m.lng,
        bioma: m.biome,
        bacia: m.basin,
        nn: m.searchKey,
      })),
    ).toEqual(tables.muns);
    expect(dataset.brazilOutlinePath).toBe(tables.path);
    expect(dataset.examples.eligible.cod_imovel).toBe(tables.exOk);
    expect(dataset.examples.overlap.cod_imovel).toBe(tables.exBad);
  });

  it("indexa todos os imóveis pelo código", () => {
    expect(dataset.byCode.size).toBe(2000);
    expect(dataset.byCode.get(dataset.examples.eligible.cod_imovel)).toBe(
      dataset.examples.eligible,
    );
  });

  it("é determinística: gerar de novo devolve os mesmos dados", () => {
    const again = createDataset();
    expect(again.properties.map(toOriginalShape)).toEqual(dataset.properties.map(toOriginalShape));
  });
});
