// Medidor de Alívio do SICAR: quanto tráfego um recorte granular economiza em
// comparação com o download integral da base estadual ou nacional.
import { dataset } from "./dataset";
import { formatBytes, formatNumber } from "./format";
import type { Property } from "./property";
import { STATES_BY_CODE, type StateCode } from "./reference-data";

/** Pacote shapefile completo do SICAR ≈ 11,8 KB por imóvel. */
const BYTES_PER_PROPERTY_FULL_DOWNLOAD = 11_800;
/** Total aproximado de imóveis no CAR nacional. */
const NATIONAL_TOTAL = 8_100_000;
/** Bytes fixos do invólucro do GeoJSON e do cabeçalho do CSV. */
const GEOJSON_ENVELOPE = 40;
const CSV_HEADER_BYTES = 260;

export interface BandwidthEstimate {
  /** Imóveis no recorte (formatado). */
  count: string;
  /** Imóveis na base demonstrativa (formatado). */
  total: string;
  /** Tamanho do GeoJSON do recorte. */
  geojsonSize: string;
  /** Tamanho do CSV do recorte. */
  csvSize: string;
  /** Tamanho do download integral evitado. */
  avoidedSize: string;
  /** Percentual de banda economizada ("99,998"). */
  savedPercent: string;
  /** Rótulo da base comparada ("base estadual PA (~310.000 imóveis)"). */
  baseLabel: string;
  geojsonBytes: number;
  avoidedBytes: number;
}

export function estimateBandwidth(
  properties: readonly Property[],
  uf: StateCode | "",
): BandwidthEstimate {
  let geojsonBytes = GEOJSON_ENVELOPE;
  let csvBytes = CSV_HEADER_BYTES;
  for (const property of properties) {
    geojsonBytes += property.geojsonLength;
    csvBytes += property.csvLength;
  }
  const baseTotal = uf ? STATES_BY_CODE[uf].sicarTotal : NATIONAL_TOTAL;
  const avoidedBytes = baseTotal * BYTES_PER_PROPERTY_FULL_DOWNLOAD;
  const percent = (1 - geojsonBytes / avoidedBytes) * 100;
  return {
    count: formatNumber(properties.length),
    total: formatNumber(dataset.properties.length),
    geojsonSize: formatBytes(geojsonBytes),
    csvSize: formatBytes(csvBytes),
    avoidedSize: formatBytes(avoidedBytes),
    savedPercent:
      percent >= 99.9995 ? "99,999" : formatNumber(Math.floor(percent * 1000) / 1000, 3),
    baseLabel: uf
      ? `base estadual ${uf} (~${formatNumber(baseTotal)} imóveis)`
      : "base nacional (~8,1 mi de imóveis)",
    geojsonBytes,
    avoidedBytes,
  };
}
