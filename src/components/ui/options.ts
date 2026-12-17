// Opções reaproveitadas pelos filtros das telas.
import { STATES } from "@/domain/reference-data";
import { type SelectOption, toOptions } from "./field";

/** UFs com o nome por extenso; a primeira opção (vazia) recebe o rótulo dado. */
export function stateOptions(allLabel: string): SelectOption[] {
  return toOptions([
    ["", allLabel],
    ...STATES.map((state) => [state.code, `${state.code} — ${state.name}`] as const),
  ]);
}

export const SIZE_CLASS_OPTIONS = toOptions([
  ["", "Todos"],
  ["P", "Pequena propriedade ≤ 4 MF"],
  ["M", "Média: 4 a 15 MF"],
  ["G", "Grande: > 15 MF"],
]);
