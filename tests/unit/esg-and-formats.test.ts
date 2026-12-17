import { describe, expect, it } from "vitest";
import { dataset } from "@/domain/dataset";
import { buildEsgReport, evaluateEsg, stableEsgReport } from "@/domain/esg";
import { toCsvRow, toFeature, toPublicRecord } from "@/domain/export-formats";
import {
  fnv1a,
  formatBytes,
  formatNumber,
  formatThousands,
  normalizeText,
  shortCode,
} from "@/domain/format";
import { readBaselineJson } from "../support/golden";

interface MiscGolden {
  esgOk: object;
  esgBad: object;
  esgAll: [boolean, string[]][];
  publicOk: object;
  featureOk: object;
  csvRowOk: string;
  csvRowBad: string;
  fnv: [string, string][];
  norm: [string | null, string][];
}

const golden = readBaselineJson<MiscGolden>("domain/misc.json");
const { eligible, overlap } = dataset.examples;

describe("verificação ESG (crédito verde)", () => {
  it("devolve o mesmo relatório do original para os imóveis de exemplo", () => {
    expect(JSON.stringify(stableEsgReport(buildEsgReport(eligible)))).toBe(
      JSON.stringify(golden.esgOk),
    );
    expect(JSON.stringify(stableEsgReport(buildEsgReport(overlap)))).toBe(
      JSON.stringify(golden.esgBad),
    );
  });

  it("dá o mesmo veredicto e os mesmos motivos para todos os 2.000 imóveis", () => {
    expect(
      dataset.properties.map((p) => {
        const evaluation = evaluateEsg(p);
        return [evaluation.eligible, evaluation.reasons];
      }),
    ).toEqual(golden.esgAll);
  });

  it("registra o horário da verificação", () => {
    const report = buildEsgReport(eligible, new Date("2026-12-09T12:00:00.000Z"));
    expect(report.verificado_em).toBe("2026-12-09T12:00:00.000Z");
  });
});

describe("formatos abertos", () => {
  it("gera registro público, feição GeoJSON e linha CSV iguais aos do original", () => {
    expect(JSON.stringify(toPublicRecord(eligible))).toBe(JSON.stringify(golden.publicOk));
    expect(JSON.stringify(toFeature(eligible))).toBe(JSON.stringify(golden.featureOk));
    expect(toCsvRow(eligible)).toBe(golden.csvRowOk);
    expect(toCsvRow(overlap)).toBe(golden.csvRowBad);
  });
});

describe("utilidades de formatação", () => {
  it("calcula o mesmo hash FNV-1a dos ETags", () => {
    for (const [text, hash] of golden.fnv) expect(fnv1a(text)).toBe(hash);
  });

  it("normaliza texto removendo acentos", () => {
    for (const [text, normalized] of golden.norm) expect(normalizeText(text)).toBe(normalized);
  });

  it("formata números, bytes e milhares no padrão brasileiro", () => {
    expect(formatNumber(1234.56, 1)).toBe("1.234,6");
    expect(formatNumber(Number.NaN)).toBe("0");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2,0 KB");
    expect(formatBytes(3 * 1024 ** 2)).toBe("3,0 MB");
    expect(formatBytes(5 * 1024 ** 3)).toBe("5,0 GB");
    expect(formatThousands(999)).toBe("999");
    expect(formatThousands(1250)).toBe("1,3k");
    expect(shortCode("PA-1506807-316AC54450C323605270077A0E977C89")).toBe("PA-1506807-316AC5…");
  });
});
