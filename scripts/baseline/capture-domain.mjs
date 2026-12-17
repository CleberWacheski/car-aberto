// Grava a base demonstrativa e estruturas derivadas, geradas pelo código
// original (api/_core.mjs), em tests/fixtures/baseline/domain/.
// Os testes de unidade provam que o domínio em TypeScript gera exatamente
// os mesmos dados.
// Uso: node scripts/baseline/capture-domain.mjs --core <caminho do _core.mjs original>
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    core: { type: "string", default: "api/_core.mjs" },
    out: { type: "string", default: "tests/fixtures/baseline/domain" },
  },
});
const core = await import(pathToFileURL(resolve(values.core)).href);
const { D, blank, query, api, bw, parse, esgBody, pub, feat, csvRow, fnv, norm } = core;

const outDir = resolve(values.out);
mkdirSync(outDir, { recursive: true });
const write = (name, data, pretty = true) =>
  writeFileSync(resolve(outDir, name), `${JSON.stringify(data, null, pretty ? 2 : 0)}\n`);

// 1) Base completa, com os campos internos (prefixo "_") usados pela tela.
write("dataset.json", D.all, false);

// 2) Tabelas auxiliares geradas junto com a base.
write("tables.json", {
  ufm: D.ufm,
  muns: D.muns,
  path: D.path,
  exOk: D.exOk.cod_imovel,
  exBad: D.exBad.cod_imovel,
});
write("lifecycle-events.json", D.evx, false);

// 3) Interpretação de perguntas em português (motor de regras).
const QUESTIONS = [
  "Imóveis analisados nos últimos 30 dias no Pará com área a recompor acima de 10 hectares",
  "Pequenas propriedades de até 4 módulos fiscais pendentes de retificação na Bahia",
  "Imóveis ativos prontos para crédito verde no Paraná sem sobreposição",
  "Cadastros com alerta de sobreposição em Unidade de Conservação no Mato Grosso",
  "imóveis suspensos no Cerrado com área a recompor",
  "olá, tudo bem?",
  "cadastros no Mato Grosso do Sul em validação estadual",
  "propriedades em Sorriso com passivo ambiental",
  "grandes propriedades consolidadas no Rio Grande do Sul",
  "médias propriedades na Caatinga inscritas no último mês",
  "imóveis no PA cancelados",
  "imóveis do Pará para crédito verde",
  "para fins de crédito no para",
  "propriedades em terra indígena em RO",
  "imóveis com recomposição prioritária em Goiás aguardando análise",
  "análise automatizada em Minas Gerais com recompor mais de 2,5 ha",
  "regularização ambiental no Maranhão",
  "PRA em São Paulo últimas 4 semanas",
  "elegíveis no Ceará sem alerta de sobreposição",
  "imóveis notificados pendentes até 4 mf em Rondônia",
  "Pantanal e Pampa ativos",
  "<= 4 mf na Mata Atlântica com recomposição superior a 100 hectares",
];
write(
  "nlp.json",
  QUESTIONS.map((question) => {
    const parsed = parse(question);
    return {
      question,
      filters: parsed.f,
      recognized: parsed.src,
      url: api(parsed.f),
      total: query(parsed.f).length,
      sample: query(parsed.f)
        .slice(0, 5)
        .map((p) => p.cod_imovel),
    };
  }),
);

// 4) Consultas, URL equivalente e medidor de banda.
const FILTER_CASES = [
  {},
  { uf: "PA", d30: true },
  { uf: "PA", d30: true, rec: true },
  { uf: "MT", mun: "Sinop", status: "PE", rec: true },
  { q: "Sorriso" },
  { q: "pa-1506807" },
  { q: "zzzz" },
  { bioma: "Cerrado", bacia: "São Francisco" },
  { mf: "P" },
  { mf: "M", etapa: "VALIDACAO_ESTADUAL" },
  { mf: "G", sob: "S" },
  { sob: "N", cluster: "CREDITO_VERDE_PRONTO" },
  { mfMax: 2.5, recMin: 10 },
  { rec: true, recMin: 3.5 },
  { uf: "SP", status: "SU" },
  { cluster: "PEQUENA_PROPRIEDADE_PENDENTE", uf: "BA" },
  { etapa: "ADESAO_PRA" },
];
write(
  "queries.json",
  FILTER_CASES.map((partial) => {
    const filters = { ...blank(), ...partial };
    const list = query(filters);
    return {
      filters,
      total: list.length,
      codes: list.map((p) => p.cod_imovel),
      url: api(filters),
      exportUrl: api(filters, "/api/v1/export"),
      bandwidth: bw(list, filters.uf),
    };
  }),
);

// 5) Verificação ESG, exportações e utilidades.
const { verificado_em: _ok, ...esgOk } = esgBody(D.exOk);
const { verificado_em: _bad, ...esgBad } = esgBody(D.exBad);
write("misc.json", {
  esgOk,
  esgBad,
  esgAll: D.all.map((p) => {
    const { verificado_em, ...rest } = esgBody(p);
    return [rest.elegivel_credito_verde, rest.motivos];
  }),
  publicOk: pub(D.exOk),
  featureOk: feat(D.exOk),
  csvRowOk: csvRow(D.exOk),
  csvRowBad: csvRow(D.exBad),
  fnv: ["", "a", "abc", `imovel|${D.exOk.cod_imovel}`, "Ação ✓"].map((s) => [s, fnv(s)]),
  norm: ["São Félix do Xingu", "AÇAILÂNDIA", "Crédito Verde", null, ""].map((s) => [s, norm(s)]),
});
console.log("Fixtures de domínio gravadas em", outDir);
