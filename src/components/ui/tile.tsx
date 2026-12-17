import type { ReactNode } from "react";

/** Bloco de número com rótulo e nota opcional ("primary" = destaque na cor principal). */
export function Tile({
  label,
  value,
  note,
  primary = false,
}: {
  label: string;
  value: ReactNode;
  note?: string;
  primary?: boolean;
}) {
  return (
    <div className={primary ? "tile p" : "tile"}>
      <div className="k">{label}</div>
      <b>{value}</b>
      {note ? <small>{note}</small> : null}
    </div>
  );
}
