import { Tile } from "@/components/ui/tile";
import type { BandwidthEstimate } from "@/domain/bandwidth";

/** Medidor de Alívio do SICAR: o tráfego que o recorte granular evita. */
export function BandwidthMeter({ estimate }: { estimate: BandwidthEstimate }) {
  return (
    <section className="card" aria-label="Medidor de Alívio do SICAR">
      <div className="hd">
        <b style={{ fontSize: 16 }}>Medidor de Alívio do SICAR</b>
        <span className="xs mut">Atualiza a cada filtro · bytes reais do GeoJSON gerado</span>
      </div>
      <div className="tiles t4" aria-live="polite">
        <Tile
          label="Imóveis no recorte"
          value={estimate.count}
          note={`de ${estimate.total} imóveis na base`}
        />
        <Tile
          label="Extração granular"
          value={estimate.geojsonSize}
          note={`GeoJSON · CSV: ${estimate.csvSize}`}
        />
        <Tile
          label="Download integral evitado"
          value={estimate.avoidedSize}
          note={estimate.baseLabel}
        />
        <Tile
          label="Banda economizada"
          value={`${estimate.savedPercent}%`}
          note="de tráfego poupado nos servidores do SICAR"
          primary
        />
      </div>
      <div className="xs mut">
        Estimativa do download integral: pacote shapefile completo do SICAR ≈ 11,8 KB por imóvel ×
        total de imóveis cadastrados na UF ou no país.
      </div>
    </section>
  );
}
