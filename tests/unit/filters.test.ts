import { describe, expect, it } from "vitest";
import { estimateBandwidth } from "@/domain/bandwidth";
import { describeFilters, removeFilter } from "@/domain/filter-chips";
import { buildApiUrl, emptyFilters, queryProperties, toWireNames } from "@/domain/filters";
import { readBaselineJson } from "../support/golden";
import { fromWireFilters } from "../support/wire-filters";

interface QueryCase {
  filters: Record<string, unknown>;
  total: number;
  codes: string[];
  url: string;
  exportUrl: string;
  bandwidth: {
    n: string;
    total: string;
    ext: string;
    csv: string;
    avoided: string;
    pct: string;
    baseLbl: string;
    gjB: number;
    avB: number;
  };
}

const cases = readBaselineJson<QueryCase[]>("domain/queries.json");

describe("consulta com filtros", () => {
  it.each(cases.map((c) => [c.url, c] as const))(
    "%s devolve os mesmos imóveis do original",
    (_, golden) => {
      const filters = fromWireFilters(golden.filters);
      const result = queryProperties(filters);
      expect(result.map((p) => p.cod_imovel)).toEqual(golden.codes);
      expect(buildApiUrl(filters)).toBe(golden.url);
      expect(buildApiUrl(filters, "/api/v1/export")).toBe(golden.exportUrl);
      const estimate = estimateBandwidth(result, filters.uf);
      expect({
        n: estimate.count,
        total: estimate.total,
        ext: estimate.geojsonSize,
        csv: estimate.csvSize,
        avoided: estimate.avoidedSize,
        pct: estimate.savedPercent,
        baseLbl: estimate.baseLabel,
        gjB: estimate.geojsonBytes,
        avB: estimate.avoidedBytes,
      }).toEqual(golden.bandwidth);
    },
  );

  it("preserva a ordem das chaves do contrato ao converter para os nomes curtos", () => {
    expect(Object.keys(toWireNames(emptyFilters()))).toEqual([
      "q",
      "uf",
      "mun",
      "bioma",
      "bacia",
      "status",
      "mf",
      "d30",
      "rec",
      "recMin",
      "cluster",
      "etapa",
      "sob",
      "mfMax",
    ]);
  });
});

describe("etiquetas de filtro", () => {
  it("descreve cada filtro em português, com o termo de origem", () => {
    const filters = {
      ...emptyFilters(),
      uf: "PA" as const,
      analyzedLast30Days: true,
      withRestoration: true,
      restorationMin: 10,
    };
    expect(
      describeFilters(filters, {
        uf: "pará",
        withRestoration: "area a recompor acima de 10 hectares",
      }),
    ).toEqual([
      { key: "uf", label: "UF = PA (Pará)", source: "de “pará”" },
      { key: "analyzedLast30Days", label: "Analisados nos últimos 30 dias", source: "" },
      {
        key: "withRestoration",
        label: "Área a recompor > 10 ha",
        source: "de “area a recompor acima de 10 hectares”",
      },
    ]);
  });

  it("remove o filtro da etiqueta; UF leva junto o município e a área a recompor leva o mínimo", () => {
    const filters = {
      ...emptyFilters(),
      uf: "MT" as const,
      municipality: "Sinop",
      withRestoration: true,
      restorationMin: 5,
    };
    expect(removeFilter(filters, "uf")).toMatchObject({ uf: "", municipality: "" });
    expect(removeFilter(filters, "withRestoration")).toMatchObject({
      withRestoration: false,
      restorationMin: 0,
      uf: "MT",
    });
  });
});
