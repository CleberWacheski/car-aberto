// Grava as respostas "golden" da API pública (status, cabeçalhos do contrato
// e corpo) em tests/fixtures/baseline/api/<nome>.json.
//
// Duas fontes possíveis:
//   node scripts/baseline/capture-api.mjs --base-url https://car-aberto.goaxis.com.br --out <dir>
//   node scripts/baseline/capture-api.mjs --handler <caminho do api/index.mjs original> --out <dir>
//
// A segunda chama o handler original (export default { fetch }) direto, sem
// rede: é o mesmo código publicado na Vercel.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import {
  API_REQUESTS,
  CONTRACT_HEADERS,
  normalizeBody,
} from "./api-requests.mjs";

const { values } = parseArgs({
  options: {
    "base-url": { type: "string" },
    handler: { type: "string" },
    out: { type: "string", default: "tests/fixtures/baseline/api" },
  },
});

const ORIGIN = "https://car-aberto.goaxis.com.br";
let send;
if (values.handler) {
  const mod = await import(pathToFileURL(resolve(values.handler)).href);
  send = (path, init) => mod.default.fetch(new Request(ORIGIN + path, init));
} else if (values["base-url"]) {
  send = (path, init) => fetch(values["base-url"] + path, init);
} else {
  throw new Error("Informe --base-url ou --handler");
}

const outDir = resolve(values.out);
mkdirSync(outDir, { recursive: true });
const etags = new Map();

for (const request of API_REQUESTS) {
  const headers = {};
  if (request.body) headers["content-type"] = "application/json";
  if (request.ifNoneMatchFrom) {
    headers["if-none-match"] = etags.get(request.ifNoneMatchFrom);
  }
  const response = await send(request.path, {
    method: request.method,
    headers,
    body: request.body,
  });
  const contractHeaders = {};
  for (const name of CONTRACT_HEADERS) {
    const value = response.headers.get(name);
    if (value !== null) contractHeaders[name] = value;
  }
  if (contractHeaders.etag) etags.set(request.name, contractHeaders.etag);
  const body = normalizeBody(await response.text());
  const golden = {
    request: { method: request.method, path: request.path, headers, body: request.body ?? null },
    response: { status: response.status, headers: contractHeaders, body },
  };
  writeFileSync(
    resolve(outDir, `${request.name}.json`),
    `${JSON.stringify(golden, null, 2)}\n`,
  );
  console.log(response.status, request.method, request.path);
}
