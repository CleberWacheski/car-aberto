"use client";

import { Field, SelectField, toOptions } from "@/components/ui/field";
import { SIZE_CLASS_OPTIONS, stateOptions } from "@/components/ui/options";
import { dataset } from "@/domain/dataset";
import { describeFilters, removeFilter } from "@/domain/filter-chips";
import { emptyFilters, type FilterKey, type PropertyFilters } from "@/domain/filters";
import {
  BASINS,
  BIOMES,
  CLUSTER_KEYS,
  CLUSTERS,
  STATUS_CODES,
  STATUS_LABELS,
} from "@/domain/reference-data";

const STATE_OPTIONS = stateOptions("Todas — visão nacional");
const BIOME_OPTIONS = toOptions([["", "Todos os biomas"], ...BIOMES]);
const BASIN_OPTIONS = toOptions([["", "Todas as bacias"], ...BASINS]);
const STATUS_OPTIONS = toOptions([
  ["", "Todos"],
  ...STATUS_CODES.map((code) => [code, `${code} — ${STATUS_LABELS[code]}`] as const),
]);
const CLUSTER_OPTIONS = toOptions([
  ["", "Todos os clusters"],
  ...CLUSTER_KEYS.map((key) => [key, CLUSTERS[key].name] as const),
]);

/**
 * Filtros que só chegam de outras telas (Assistente, Gestão...) e não têm
 * campo próprio aqui: aparecem como etiquetas removíveis.
 */
const EXTERNAL_FILTERS: readonly FilterKey[] = ["stage", "overlap", "maxFiscalModules"];

export function ExplorerFilters({
  filters,
  onChange,
}: {
  filters: PropertyFilters;
  onChange: (filters: PropertyFilters) => void;
}) {
  const set = <K extends FilterKey>(key: K, value: PropertyFilters[K]) =>
    onChange({ ...filters, [key]: value });
  const municipalities = filters.uf
    ? dataset.municipalities.filter((municipality) => municipality.uf === filters.uf)
    : [];
  const externalChips = describeFilters(filters).filter(
    (chip) =>
      EXTERNAL_FILTERS.includes(chip.key) ||
      (chip.key === "withRestoration" && filters.restorationMin),
  );

  return (
    // biome-ignore lint/a11y/useSemanticElements: o formulário de busca do original (role="search") é mantido.
    <form
      className="card"
      role="search"
      aria-label="Filtros pré-download"
      style={{ flex: "1 1 250px", maxWidth: "100%" }}
      onSubmit={(event) => event.preventDefault()}
    >
      <b style={{ fontSize: 16 }}>Filtros pré-download</b>
      <Field id="f-q" label="Código CAR ou município">
        <input
          id="f-q"
          type="search"
          value={filters.query}
          placeholder="Ex.: PA-1506807, Sorriso"
          autoComplete="off"
          onChange={(event) => set("query", event.target.value)}
        />
      </Field>
      <SelectField
        id="f-uf"
        label="UF (Estado)"
        value={filters.uf}
        options={STATE_OPTIONS}
        onChange={(uf) => onChange({ ...filters, uf, municipality: "" })}
      />
      {filters.uf ? (
        <SelectField
          id="f-mun"
          label="Município"
          value={filters.municipality}
          options={toOptions([["", "Todos os municípios"], ...municipalities.map((m) => m.name)])}
          onChange={(municipality) => set("municipality", municipality)}
        />
      ) : (
        <Field id="f-mun" label="Município">
          <select id="f-mun" disabled>
            <option>Escolha uma UF primeiro</option>
          </select>
        </Field>
      )}
      <SelectField
        id="f-bi"
        label="Bioma"
        value={filters.biome}
        options={BIOME_OPTIONS}
        onChange={(biome) => set("biome", biome)}
      />
      <SelectField
        id="f-ba"
        label="Bacia hidrográfica"
        value={filters.basin}
        options={BASIN_OPTIONS}
        onChange={(basin) => set("basin", basin)}
      />
      <SelectField
        id="f-st"
        label="Status cadastral"
        value={filters.status}
        options={STATUS_OPTIONS}
        onChange={(status) => set("status", status)}
      />
      <SelectField
        id="f-mf"
        label="Módulos fiscais"
        value={filters.sizeClass}
        options={SIZE_CLASS_OPTIONS}
        onChange={(sizeClass) => set("sizeClass", sizeClass)}
      />
      <SelectField
        id="f-cl"
        label="Cluster de perfil"
        value={filters.cluster}
        options={CLUSTER_OPTIONS}
        onChange={(cluster) => set("cluster", cluster)}
      />
      <fieldset
        style={{
          border: "1px solid var(--line)",
          borderRadius: 10,
          padding: "10px 12px",
          margin: 0,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <legend className="lbl" style={{ padding: "0 4px" }}>
          Filtros rápidos
        </legend>
        <label className="chk">
          <input
            type="checkbox"
            id="f-d30"
            checked={filters.analyzedLast30Days}
            onChange={() => set("analyzedLast30Days", !filters.analyzedLast30Days)}
          />
          Analisados nos últimos 30 dias
        </label>
        <label className="chk">
          <input
            type="checkbox"
            id="f-rec"
            checked={filters.withRestoration}
            onChange={() =>
              onChange({
                ...filters,
                withRestoration: !filters.withRestoration,
                restorationMin: filters.withRestoration ? 0 : filters.restorationMin,
              })
            }
          />
          Apenas com área a recompor (&gt; 0 ha)
        </label>
      </fieldset>
      {externalChips.length ? (
        <div className="fld">
          <span className="lbl">Filtros vindos de outros módulos</span>
          <div className="btns" style={{ gap: 6 }}>
            {externalChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className="chip"
                aria-label={`Remover filtro ${chip.label}`}
                onClick={() => onChange(removeFilter(filters, chip.key))}
              >
                {`${chip.label} ✕`}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <button type="button" onClick={() => onChange(emptyFilters())}>
        Limpar filtros
      </button>
    </form>
  );
}
