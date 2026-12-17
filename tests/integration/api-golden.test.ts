import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { handleApiRequest } from "@/server/api/router";
import { readBaselineJson } from "../support/golden";

/** Cabeçalhos que fazem parte do contrato da API (os mesmos do baseline). */
const CONTRACT_HEADERS = [
  "content-type",
  "etag",
  "cache-control",
  "x-total-count",
  "x-bytes-saved",
  "x-base",
  "content-disposition",
  "access-control-allow-origin",
  "access-control-allow-methods",
  "access-control-allow-headers",
  "access-control-expose-headers",
];

interface Golden {
  request: { method: string; path: string; headers: Record<string, string>; body: string | null };
  response: { status: number; headers: Record<string, string>; body: string };
}

const ORIGIN = "https://car-aberto.goaxis.com.br";
const API_DIR = resolve(import.meta.dirname, "../fixtures/baseline/api");
const goldens = readdirSync(API_DIR)
  .filter((file) => file.endsWith(".json"))
  .map((file) => [file.replace(/\.json$/, ""), readBaselineJson<Golden>(`api/${file}`)] as const);

/** O horário da verificação ESG muda a cada chamada: vira um marcador. */
const normalizeBody = (text: string) =>
  text.replace(/"verificado_em": "[^"]+"/g, '"verificado_em": "<verificado_em>"');

describe("API pública: mesmas respostas do protótipo original", () => {
  it("tem o baseline completo", () => {
    expect(goldens.length).toBeGreaterThanOrEqual(50);
  });

  it.each(goldens)("%s", async (_, golden) => {
    const { method, path, headers, body } = golden.request;
    const response = await handleApiRequest(
      new Request(ORIGIN + path, { method, headers, body: body ?? undefined }),
    );
    expect(response.status).toBe(golden.response.status);
    const contractHeaders: Record<string, string> = {};
    for (const name of CONTRACT_HEADERS) {
      const value = response.headers.get(name);
      if (value !== null) contractHeaders[name] = value;
    }
    expect(contractHeaders).toEqual(golden.response.headers);
    expect(normalizeBody(await response.text())).toBe(golden.response.body);
  });

  it("registra na verificação ESG o horário em ISO 8601", async () => {
    const response = await handleApiRequest(
      new Request(`${ORIGIN}/api/v1/esg/PR-4128104-B48222FD4416BA2F780560EB813315C5`),
    );
    const body = (await response.json()) as { verificado_em: string };
    expect(new Date(body.verificado_em).toISOString()).toBe(body.verificado_em);
  });

  it("trata HEAD como GET", async () => {
    const response = await handleApiRequest(
      new Request(`${ORIGIN}/api/v1/imoveis?limit=1`, { method: "HEAD" }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("x-total-count")).toBe("2000");
  });

  it("responde 404 em JSON para caminho com codificação inválida", async () => {
    const response = await handleApiRequest(new Request(`${ORIGIN}/api/v1/esg/%E0%A4%A`));
    expect(response.status).toBe(404);
  });
});
