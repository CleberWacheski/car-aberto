// Formatação e utilidades puras usadas pela tela e pela API.

/** Remove acentos e passa para minúsculas: "São Félix" → "sao felix". */
export function normalizeText(value: unknown): string {
  return String(value || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

const numberFormatters = new Map<number, Intl.NumberFormat>();

/** Número no padrão brasileiro (1.234,5) com casas decimais fixas. */
export function formatNumber(value: number, decimals = 0): string {
  let formatter = numberFormatters.get(decimals);
  if (!formatter) {
    formatter = new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    numberFormatters.set(decimals, formatter);
  }
  return formatter.format(Number(value || 0));
}

const KB = 1024;
const MB = 1024 ** 2;
const GB = 1024 ** 3;

/** Tamanho em bytes legível: "512 B", "3,4 KB", "1,2 MB", "38,1 GB". */
export function formatBytes(bytes: number): string {
  if (bytes < KB) return `${formatNumber(bytes)} B`;
  if (bytes < MB) return `${formatNumber(bytes / KB, 1)} KB`;
  if (bytes < GB) return `${formatNumber(bytes / MB, 1)} MB`;
  return `${formatNumber(bytes / GB, 1)} GB`;
}

/** Milhares abreviados: 1.250 → "1,3k"; abaixo de mil, o número inteiro. */
export function formatThousands(value: number): string {
  return value >= 1000 ? `${formatNumber(value / 1000, 1)}k` : formatNumber(value);
}

/** Hash FNV-1a de 32 bits em hexadecimal (8 caracteres). Base dos ETags. */
export function fnv1a(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/** Código CAR encurtado para tabelas: "PA-1506807-316AC5…". */
export function shortCode(code: string): string {
  return `${code.slice(0, code.lastIndexOf("-") + 7)}…`;
}

/** Soma de um campo numérico de uma lista. */
export function sumBy<T>(items: readonly T[], pick: (item: T) => number): number {
  return items.reduce((total, item) => total + pick(item), 0);
}

export const roundTo1 = (value: number): number => Math.round(value * 10) / 10;
export const roundTo2 = (value: number): number => Math.round(value * 100) / 100;
export const roundTo6 = (value: number): number => Math.round(value * 1e6) / 1e6;
