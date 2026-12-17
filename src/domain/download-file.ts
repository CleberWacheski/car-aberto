// Arquivos baixados pela tela ("Baixar CSV", "Baixar GeoJSON"): nome,
// conteúdo e tipo. Função pura; o download em si fica no navegador.
import { toCsv, toFeature } from "./export-formats";
import type { Property } from "./property";

export type DownloadFormat = "csv" | "geojson";

export interface DownloadFile {
  name: string;
  content: string;
  mimeType: string;
}

/** Marca de ordem de bytes: faz o Excel abrir o CSV em UTF-8. */
const BYTE_ORDER_MARK = "﻿";

/**
 * @param tag identifica o recorte no nome do arquivo (UF, cluster ou código CAR);
 *   caracteres fora de [A-Za-z0-9_-] são removidos.
 */
export function buildDownloadFile(
  properties: readonly Property[],
  format: DownloadFormat,
  tag: string,
  now: Date,
): DownloadFile {
  const date = now.toISOString().slice(0, 10);
  const safeTag = tag.replace(/[^A-Za-z0-9_-]/g, "");
  const baseName = `car-aberto_${safeTag}`;
  if (format === "csv") {
    return {
      name: `${baseName}_${date}.csv`,
      content: BYTE_ORDER_MARK + toCsv(properties),
      mimeType: "text/csv;charset=utf-8",
    };
  }
  return {
    name: `${baseName}_${date}.geojson`,
    content: JSON.stringify({
      type: "FeatureCollection",
      name: baseName,
      metadata: {
        fonte: "AXIS CAR Aberto — base demonstrativa sintética no padrão SICAR",
        lgpd: "sem dados pessoais",
        crs: "EPSG:4326",
        gerado_em: now.toISOString(),
        total: properties.length,
      },
      features: properties.map(toFeature),
    }),
    mimeType: "application/geo+json",
  };
}
