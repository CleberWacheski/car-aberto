// Leitura das fixtures do baseline (tests/fixtures/baseline), gravadas a partir
// do código original antes da reescrita.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const BASELINE_DIR = resolve(import.meta.dirname, "../fixtures/baseline");

export function readBaselineText(relativePath: string): string {
  return readFileSync(resolve(BASELINE_DIR, relativePath), "utf8");
}

export function readBaselineJson<T>(relativePath: string): T {
  return JSON.parse(readBaselineText(relativePath)) as T;
}
