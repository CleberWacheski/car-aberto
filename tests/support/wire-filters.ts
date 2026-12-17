// Conversão entre os filtros do código original (chaves curtas: q, mun, d30...)
// e o tipo PropertyFilters do domínio novo.
import {
  emptyFilters,
  FILTER_WIRE_NAMES,
  type FilterKey,
  type PropertyFilters,
} from "@/domain/filters";

const KEY_BY_WIRE_NAME = Object.fromEntries(
  Object.entries(FILTER_WIRE_NAMES).map(([key, wire]) => [wire, key]),
) as Record<string, FilterKey>;

export function fromWireFilters(wire: Record<string, unknown>): PropertyFilters {
  const filters = emptyFilters();
  for (const [name, value] of Object.entries(wire)) {
    const key = KEY_BY_WIRE_NAME[name];
    if (!key) throw new Error(`Filtro desconhecido: ${name}`);
    Object.assign(filters, { [key]: value });
  }
  return filters;
}
