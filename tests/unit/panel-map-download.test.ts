// Invariantes do painel de gestão, do enquadramento do mapa e dos arquivos
// baixados. Os números exibidos na tela já são conferidos pixel a pixel no
// teste visual; aqui ficam as regras que não podem quebrar numa refatoração.
import { describe, expect, it } from "vitest";
import { dataset } from "@/domain/dataset";
import { buildDownloadFile } from "@/domain/download-file";
import { CSV_HEADER } from "@/domain/export-formats";
import { computeManagementPanel } from "@/domain/management-panel";
import { computeViewport, isInsideViewport, toFramePosition } from "@/domain/map-viewport";

const ALL = { uf: "", biome: "", sizeClass: "" } as const;

describe("computeManagementPanel", () => {
  it("distribui todos os imóveis do recorte pelas 6 etapas", () => {
    const panel = computeManagementPanel(ALL);
    expect(panel.properties).toHaveLength(dataset.properties.length);
    expect(panel.counts).toHaveLength(6);
    expect(panel.counts.reduce((a, b) => a + b, 0)).toBe(panel.properties.length);
  });

  it("respeita o recorte por UF, bioma e porte", () => {
    const panel = computeManagementPanel({ uf: "PR", biome: "Mata Atlântica", sizeClass: "" });
    expect(panel.properties.length).toBeGreaterThan(0);
    for (const p of panel.properties) {
      expect(p.uf).toBe("PR");
      expect(p.bioma).toBe("Mata Atlântica");
    }
  });

  it("aponta o gargalo entre as etapas 1 a 4 pelo maior estoque × tempo", () => {
    const panel = computeManagementPanel(ALL);
    const scores = [0, 1, 2, 3].map((i) => (panel.counts[i] ?? 0) * (panel.averageDays[i] ?? 0));
    expect(panel.bottleneckIndex).toBe(scores.indexOf(Math.max(...scores)));
  });

  it("traz 12 meses e o ranking de 12 UFs em ordem decrescente de tempo parado", () => {
    const panel = computeManagementPanel(ALL);
    expect(panel.months.map((m) => m.label)).toEqual([
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez",
    ]);
    for (const month of panel.months)
      expect(month.consolidated).toBeLessThanOrEqual(month.analyzed);
    const days = panel.ranking.map((r) => r.averageDays);
    expect(days).toEqual([...days].sort((a, b) => b - a));
  });
});

describe("computeViewport", () => {
  const total = dataset.properties.length;

  it("mostra a visão nacional sem zoom para a base inteira ou vazia", () => {
    expect(computeViewport(dataset.properties, total).zoomed).toBe(false);
    expect(computeViewport([], total).zoomed).toBe(false);
  });

  it("amplia no recorte, em 4:3, com todos os pontos dentro do quadro", () => {
    const slice = dataset.properties.filter((p) => p.uf === "MT");
    const viewport = computeViewport(slice, total);
    expect(viewport.zoomed).toBe(true);
    expect(viewport.width / viewport.height).toBeCloseTo(4 / 3, 6);
    for (const p of slice) expect(isInsideViewport(viewport, p.mapX, p.mapY)).toBe(true);
  });

  it("converte coordenadas em percentuais do quadro", () => {
    const viewport = { x: 0, y: 0, width: 400, height: 300, zoomed: true };
    expect(toFramePosition(viewport, 100, 150)).toEqual({ left: "25.00%", top: "50.00%" });
  });
});

describe("buildDownloadFile", () => {
  const sample = dataset.properties.slice(0, 3);
  const now = new Date("2026-12-09T12:00:00Z");

  it("gera CSV com BOM, cabeçalho e nome com a data", () => {
    const file = buildDownloadFile(sample, "csv", "PR/x y", now);
    expect(file.name).toBe("car-aberto_PRxy_2026-12-09.csv");
    expect(file.mimeType).toBe("text/csv;charset=utf-8");
    expect(file.content.startsWith(`﻿${CSV_HEADER}`)).toBe(true);
    expect(file.content.split("\n")).toHaveLength(sample.length + 1);
  });

  it("gera GeoJSON com metadados de origem e sem dados pessoais", () => {
    const file = buildDownloadFile(sample, "geojson", "MT", now);
    const body = JSON.parse(file.content);
    expect(file.name).toBe("car-aberto_MT_2026-12-09.geojson");
    expect(file.mimeType).toBe("application/geo+json");
    expect(body.type).toBe("FeatureCollection");
    expect(body.metadata).toMatchObject({ lgpd: "sem dados pessoais", total: 3 });
    expect(body.features).toHaveLength(3);
  });
});
