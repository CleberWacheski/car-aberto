import type { ReactNode } from "react";

/** Rótulo + controle, empilhados. */
export function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="fld">
      <label className="lbl" htmlFor={id}>
        {label}
      </label>
      {children}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

/** Converte listas simples (["AT", "PE"]) ou pares ([valor, rótulo]) em opções. */
export function toOptions(items: readonly (string | readonly [string, string])[]): SelectOption[] {
  return items.map((item) =>
    typeof item === "string" ? { value: item, label: item } : { value: item[0], label: item[1] },
  );
}

interface SelectFieldProps<V extends string> {
  id: string;
  label: string;
  value: V;
  options: readonly SelectOption[];
  onChange: (value: V) => void;
}

export function SelectField<V extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: SelectFieldProps<V>) {
  return (
    <Field id={id} label={label}>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value as V)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
