"use client";

import { useAppActions } from "@/components/providers/app-state";
import type { Property } from "@/domain/property";

/** "Baixar CSV" e "Baixar GeoJSON" do recorte informado. */
export function ExportButtons({
  properties,
  tag,
  primary = false,
  currentCut = false,
}: {
  properties: () => readonly Property[];
  /** Identifica o recorte no nome do arquivo. */
  tag: string;
  primary?: boolean;
  /** Acrescenta "(recorte atual)" aos rótulos (Explorador). */
  currentCut?: boolean;
}) {
  const { exportProperties } = useAppActions();
  const suffix = currentCut ? " (recorte atual)" : "";
  const className = primary ? "bp" : undefined;
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => exportProperties(properties(), "csv", tag)}
      >
        {`Baixar CSV${suffix}`}
      </button>
      <button
        type="button"
        className={className}
        onClick={() => exportProperties(properties(), "geojson", tag)}
      >
        {`Baixar GeoJSON${suffix}`}
      </button>
    </>
  );
}
