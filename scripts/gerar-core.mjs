// Gera api/_core.mjs a partir do index.html: a API usa exatamente a mesma
// base demonstrativa (sintética) e as mesmas regras do protótipo.
// Uso: node scripts/gerar-core.mjs   (rodar na pasta prototipo/)
import { readFileSync, writeFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const corte = (ini, fimInclusivo) => {
  const a = html.indexOf(ini);
  const b = html.indexOf(fimInclusivo, a);
  if (a < 0 || b < 0) throw new Error('Marcador não encontrado: ' + (a < 0 ? ini : fimInclusivo));
  return html.slice(a, b + fimInclusivo.length);
};

const parteA = corte("const BASE = '", 'return { ufm, muns, all, byCod, evx, path, exOk, exBad };\n})();');
const iniB = '/* ============ Motor de consulta';
const b0 = html.indexOf(iniB);
const b1 = html.indexOf('const esgBody', b0);
const b2 = html.indexOf('\n', b1);
if (b0 < 0 || b1 < 0) throw new Error('Marcador do motor não encontrado');
const parteB = html.slice(b0, b2);

const saida = `// ARQUIVO GERADO por scripts/gerar-core.mjs a partir de index.html. Não editar à mão.
/* eslint-disable */
${parteA}

${parteB}

export { D, COLS, CK, CL, ET, SL, BIOMAS, blank, query, api, bw, parse, esgBody, pub, feat, csvRow, fnv, norm };
`;
writeFileSync(new URL('../api/_core.mjs', import.meta.url), saida);
console.log('api/_core.mjs gerado:', saida.length, 'bytes');
