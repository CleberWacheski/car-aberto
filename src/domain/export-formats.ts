// Conversão dos imóveis para os formatos abertos: registro público (JSON),
// feição GeoJSON (RFC 7946) e CSV.
import type { Position, PublicProperty } from "./property";
import { PUBLIC_COLUMNS } from "./reference-data";

/** Só os atributos públicos, na ordem das colunas. */
export function toPublicRecord(property: PublicProperty): PublicProperty {
  const record: Record<string, unknown> = {};
  for (const column of PUBLIC_COLUMNS) record[column] = property[column];
  return record as unknown as PublicProperty;
}

export interface PropertyFeature {
  type: "Feature";
  properties: PublicProperty;
  geometry: { type: "Polygon"; coordinates: [Position[]] };
}

export function toFeature(property: PublicProperty & { ring: Position[] }): PropertyFeature {
  return {
    type: "Feature",
    properties: toPublicRecord(property),
    geometry: { type: "Polygon", coordinates: [property.ring] },
  };
}

const NEEDS_QUOTES = /[",;\s]/;

/** Uma linha CSV: textos com vírgula, ponto e vírgula, aspas ou espaço vão entre aspas. */
export function toCsvRow(property: PublicProperty): string {
  return PUBLIC_COLUMNS.map((column) => {
    const value = property[column];
    if (value == null) return "";
    if (typeof value === "string" && NEEDS_QUOTES.test(value)) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return String(value);
  }).join(",");
}

export const CSV_HEADER = PUBLIC_COLUMNS.join(",");

/** Cabeçalho + linhas, separados por quebra de linha (sem quebra no fim). */
export function toCsv(properties: readonly PublicProperty[]): string {
  return `${CSV_HEADER}\n${properties.map(toCsvRow).join("\n")}`;
}
