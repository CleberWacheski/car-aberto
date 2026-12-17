import { formatNumber } from "@/domain/format";
import type { Property } from "@/domain/property";
import { CLUSTER_KEYS, CLUSTERS, type ClusterKey } from "@/domain/reference-data";

/** Quadradinho na cor do cluster + nome. */
export function ClusterBadge({ cluster }: { cluster: ClusterKey }) {
  return (
    <span className="cl">
      <i className="dot" style={{ background: CLUSTERS[cluster].color }} />
      {CLUSTERS[cluster].name}
    </span>
  );
}

/** Legenda dos 4 clusters; com a lista, mostra quantos imóveis há em cada um. */
export function ClusterLegend({ properties }: { properties?: readonly Property[] }) {
  return (
    <div className="legend">
      {CLUSTER_KEYS.map((key) => (
        <span className="cl" key={key}>
          <i className="dot lg" style={{ background: CLUSTERS[key].color }} />
          {CLUSTERS[key].name}
          {properties ? (
            <>
              {" "}
              <strong>
                ({formatNumber(properties.filter((p) => p.cluster_perfil === key).length)})
              </strong>
            </>
          ) : null}
        </span>
      ))}
    </div>
  );
}
