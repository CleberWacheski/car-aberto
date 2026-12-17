// API pública mínima do AXIS CAR Aberto (protótipo InovaCAR, Desafio 3).
// Serve a MESMA base demonstrativa sintética do protótipo (2.000 imóveis no
// padrão de dados públicos do SICAR, sem nenhum dado pessoal).
// Todas as rotas /api/v1/* chegam aqui pela regra de rewrite do vercel.json.
import { D, COLS, CK, ET, BIOMAS, blank, query, api, bw, parse, esgBody, pub, feat, csvRow, fnv } from './_core.mjs';

const BASE_INFO = {
  base: 'demonstrativa-sintetica-v1',
  aviso: 'Base demonstrativa com 2.000 imóveis sintéticos no padrão de dados públicos do SICAR. Não contém dados reais nem dados pessoais (LGPD).',
  codigo_fonte: 'https://github.com/CleberWacheski/car-aberto',
  licenca: 'MIT'
};
const UFS = Object.keys(D.ufm);
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, If-None-Match',
  'Access-Control-Expose-Headers': 'ETag, X-Total-Count, X-Bytes-Saved, X-Base'
};
const CACHE = 'public, max-age=300, s-maxage=300, stale-while-revalidate=60';

const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body, null, 2), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Base': BASE_INFO.base, ...CORS, ...extra }
});
const erro = (status, codigo, mensagem, extra) => json({ erro: codigo, mensagem, ...extra }, status, { 'Cache-Control': 'no-store' });
const etagDe = (s) => 'W/"' + fnv(s) + '"';
const naoMudou = (req, etag) => {
  const inm = req.headers.get('if-none-match');
  return inm && inm.split(',').map((x) => x.trim()).includes(etag);
};
const comEtag = (req, body, etagSrc, extra = {}) => {
  const etag = etagDe(etagSrc);
  if (naoMudou(req, etag)) return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': CACHE, ...CORS } });
  return json(body, 200, { ETag: etag, 'Cache-Control': CACHE, ...extra });
};

// Lê os filtros da query string (mesmos nomes do explorador do protótipo).
const filtros = (sp) => {
  const f = blank(), invalidos = [];
  const v = (k) => (sp.get(k) || '').trim();
  if (v('q')) f.q = v('q');
  if (v('uf')) { const u = v('uf').toUpperCase(); if (UFS.includes(u)) f.uf = u; else invalidos.push('uf'); }
  if (v('municipio')) f.mun = v('municipio');
  if (v('bioma')) { const b = BIOMAS.find((x) => x.toLowerCase() === v('bioma').toLowerCase()); if (b) f.bioma = b; else invalidos.push('bioma'); }
  if (v('bacia')) f.bacia = v('bacia');
  if (v('status')) { const s = v('status').toUpperCase(); if (['AT', 'PE', 'SU', 'CA'].includes(s)) f.status = s; else invalidos.push('status'); }
  if (v('etapa')) { const e = v('etapa').toUpperCase(); if (ET.includes(e)) f.etapa = e; else invalidos.push('etapa'); }
  if (v('analisado_30d') === 'true') f.d30 = true;
  if (v('recomposicao') === 'true') f.rec = true;
  if (v('recomposicao_min')) { const n = parseFloat(v('recomposicao_min').replace(',', '.')); if (n >= 0) { f.rec = true; f.recMin = n; } else invalidos.push('recomposicao_min'); }
  if (v('sobreposicao')) f.sob = v('sobreposicao') === 'true' ? 'S' : 'N';
  if (v('cluster')) { const c = v('cluster').toUpperCase(); if (CK.includes(c)) f.cluster = c; else invalidos.push('cluster'); }
  const extra = {};
  if (v('mf_min')) { const n = parseFloat(v('mf_min')); if (n >= 0) extra.mfMin = n; else invalidos.push('mf_min'); }
  if (v('mf_max')) { const n = parseFloat(v('mf_max')); if (n >= 0) extra.mfMax = n; else invalidos.push('mf_max'); }
  if (v('bbox')) {
    const b = v('bbox').split(',').map(Number);
    if (b.length === 4 && b.every(Number.isFinite)) extra.bbox = b; else invalidos.push('bbox');
  }
  return { f, extra, invalidos };
};
const aplicar = ({ f, extra }) => query(f).filter((p) =>
  (extra.mfMin == null || p.modulos_fiscais > extra.mfMin) &&
  (extra.mfMax == null || p.modulos_fiscais <= extra.mfMax) &&
  (!extra.bbox || (p.lng >= extra.bbox[0] && p.lat >= extra.bbox[1] && p.lng <= extra.bbox[2] && p.lat <= extra.bbox[3])));

const cursorLer = (c) => {
  if (!c) return 0;
  try { const o = JSON.parse(Buffer.from(c, 'base64').toString('utf8')); return Number.isInteger(o.offset) && o.offset >= 0 ? o.offset : -1; } catch { return -1; }
};
const cursorDe = (offset) => Buffer.from(JSON.stringify({ offset })).toString('base64');

const rotas = {
  indice: () => json({
    nome: 'AXIS CAR Aberto: API pública (protótipo)',
    ...BASE_INFO,
    endpoints: [
      'GET  /api/v1/imoveis?uf=PA&analisado_30d=true&limit=50',
      'GET  /api/v1/imoveis/{codigo}',
      'GET  /api/v1/esg/{codigo}',
      'GET  /api/v1/estatisticas/ciclo-vida?uf=PA&mes=2026-12',
      'GET  /api/v1/export?uf=PA&recomposicao=true&format=csv',
      'POST /api/v1/nlp/query  {"pergunta": "..."}'
    ],
    exemplos: {
      imovel_credito_verde: D.exOk.cod_imovel,
      imovel_com_sobreposicao: D.exBad.cod_imovel
    }
  }, 200, { 'Cache-Control': CACHE }),

  imoveis: (req, sp) => {
    const fl = filtros(sp);
    if (fl.invalidos.length) return erro(400, 'parametro_invalido', 'Parâmetros inválidos: ' + fl.invalidos.join(', '));
    const limit = Math.min(500, Math.max(1, parseInt(sp.get('limit') || '50', 10) || 50));
    const offset = cursorLer(sp.get('cursor'));
    if (offset < 0) return erro(400, 'cursor_invalido', 'Use o next_cursor devolvido pela página anterior.');
    const l = aplicar(fl), pagina = l.slice(offset, offset + limit);
    const prox = offset + limit < l.length ? cursorDe(offset + limit) : null;
    return comEtag(req, { meta: { total: l.length, limit, next_cursor: prox, ...BASE_INFO }, data: pagina.map(pub) },
      pagina.map((p) => p.cod_imovel).join() + '|' + l.length + '|' + offset, { 'X-Total-Count': String(l.length) });
  },

  imovel: (req, codigo) => {
    const p = D.byCod.get(codigo.toUpperCase());
    if (!p) return erro(404, 'imovel_nao_encontrado', 'Código CAR não localizado na base demonstrativa.', { codigo_car: codigo });
    return comEtag(req, feat(p), 'imovel|' + p.cod_imovel);
  },

  esg: (req, codigo) => {
    const p = D.byCod.get(codigo.toUpperCase());
    if (!p) return erro(404, 'imovel_nao_encontrado', 'Código CAR não localizado na base demonstrativa. Formato: UF-IBGE-HASH32.', { codigo_car: codigo });
    const body = esgBody(p);
    const { verificado_em, ...estavel } = body;
    return comEtag(req, body, JSON.stringify(estavel));
  },

  ciclo: (req, sp) => {
    const uf = (sp.get('uf') || '').toUpperCase();
    if (uf && !UFS.includes(uf)) return erro(400, 'parametro_invalido', 'UF fora da base demonstrativa. Use: ' + UFS.join(', '));
    const bioma = sp.get('bioma') ? BIOMAS.find((x) => x.toLowerCase() === sp.get('bioma').toLowerCase()) : '';
    if (sp.get('bioma') && !bioma) return erro(400, 'parametro_invalido', 'Bioma inválido. Use: ' + BIOMAS.join(', '));
    const mes = sp.get('mes') || '2026-12';
    const mi = /^2026-(0[1-9]|1[0-2])$/.test(mes) ? parseInt(mes.slice(5), 10) - 1 : -1;
    if (mi < 0) return erro(400, 'parametro_invalido', 'mes deve estar entre 2026-01 e 2026-12 na base demonstrativa.');
    const ufs = uf ? [uf] : UFS;
    const ps = D.all.filter((p) => ufs.includes(p.uf) && (!bioma || p.bioma === bioma));
    const etapas = ET.map((k, e) => {
      const rs = ufs.map((u) => D.evx[u][e][mi]);
      const q = rs.reduce((t, r) => t + r.quantidade_imoveis, 0);
      const tm = q ? Math.round(rs.reduce((t, r) => t + r.tempo_medio_dias * r.quantidade_imoveis, 0) / q) : 0;
      const tx = Math.round(rs.reduce((t, r) => t + r.taxa_resolucao_pct, 0) / rs.length * 10) / 10;
      return { etapa: k, estoque_atual: ps.filter((p) => p._e === e).length, quantidade_imoveis_mes: q, tempo_medio_dias: tm, taxa_resolucao_pct: tx };
    });
    const g = etapas.slice(0, 4).reduce((a, b) => (b.estoque_atual * b.tempo_medio_dias > a.estoque_atual * a.tempo_medio_dias ? b : a));
    const body = { uf: uf || 'BR', bioma: bioma || null, mes, etapas, gargalo: { etapa: g.etapa, tempo_medio_dias: g.tempo_medio_dias }, ...BASE_INFO };
    return comEtag(req, body, JSON.stringify([uf, bioma, mes]));
  },

  exportar: (req, sp) => {
    const fmt = (sp.get('format') || 'csv').toLowerCase();
    if (!['csv', 'geojson'].includes(fmt)) return erro(400, 'parametro_invalido', 'format deve ser csv ou geojson.');
    const fl = filtros(sp);
    if (fl.invalidos.length) return erro(400, 'parametro_invalido', 'Parâmetros inválidos: ' + fl.invalidos.join(', '));
    const l = aplicar(fl), b = bw(l, fl.f.uf);
    const etag = etagDe(fmt + '|' + l.map((p) => p.cod_imovel).join());
    const h = {
      ETag: etag, 'Cache-Control': CACHE, ...CORS,
      'X-Total-Count': String(l.length),
      'X-Bytes-Saved': String(Math.max(0, Math.round(b.avB - b.gjB))),
      'X-Base': BASE_INFO.base,
      'Content-Disposition': 'attachment; filename="car-aberto_' + (fl.f.uf || 'BR') + '.' + fmt + '"'
    };
    if (naoMudou(req, etag)) return new Response(null, { status: 304, headers: h });
    if (fmt === 'csv') return new Response(COLS.join(',') + '\n' + l.map(csvRow).join('\n') + '\n', { headers: { ...h, 'Content-Type': 'text/csv; charset=utf-8' } });
    return new Response(JSON.stringify({ type: 'FeatureCollection', metadata: BASE_INFO, features: l.map(feat) }), { headers: { ...h, 'Content-Type': 'application/geo+json; charset=utf-8' } });
  },

  nlp: async (req, sp) => {
    let pergunta = sp.get('pergunta') || '';
    if (req.method === 'POST') {
      try { const b = await req.json(); pergunta = String(b && b.pergunta || ''); } catch { return erro(400, 'json_invalido', 'Envie {"pergunta": "..."} no corpo.'); }
    }
    pergunta = pergunta.slice(0, 500);
    if (!pergunta.trim()) return erro(400, 'pergunta_vazia', 'Envie {"pergunta": "..."} no corpo (POST) ou ?pergunta= (GET).');
    const r = parse(pergunta), l = query(r.f);
    const filtrosUsados = {};
    for (const [k, v] of Object.entries(r.f)) if (v && !(k === 'recMin' && v === 0)) filtrosUsados[k] = v;
    return json({
      pergunta, filtros: filtrosUsados, termos_reconhecidos: r.src, url_equivalente: api(r.f),
      total: l.length, amostra: l.slice(0, 5).map((p) => p.cod_imovel),
      motor: 'regras-deterministicas-v1 (sem modelo generativo)', ...BASE_INFO
    }, 200, { 'Cache-Control': 'no-store' });
  }
};

export default {
  async fetch(req) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const url = new URL(req.url);
    // Caminho original (/api/v1/...) ou o que veio pelo rewrite (?__p=...).
    let caminho = url.pathname.startsWith('/api/v1') ? url.pathname.slice(7) : '/' + (url.searchParams.get('__p') || '');
    url.searchParams.delete('__p');
    caminho = caminho.replace(/\/+$/, '') || '/';
    const sp = url.searchParams, partes = caminho.split('/').filter(Boolean).map(decodeURIComponent);
    const get = req.method === 'GET' || req.method === 'HEAD';

    if (partes.length === 0 && get) return rotas.indice();
    if (partes[0] === 'imoveis' && partes.length === 1 && get) return rotas.imoveis(req, sp);
    if (partes[0] === 'imoveis' && partes.length === 2 && get) return rotas.imovel(req, partes[1]);
    if (partes[0] === 'esg' && partes.length === 2 && get) return rotas.esg(req, partes[1]);
    if (partes[0] === 'estatisticas' && partes[1] === 'ciclo-vida' && partes.length === 2 && get) return rotas.ciclo(req, sp);
    if ((partes[0] === 'export' || partes[0] === 'export.csv' || partes[0] === 'export.geojson') && partes.length === 1 && get) {
      if (partes[0] !== 'export' && !sp.get('format')) sp.set('format', partes[0].split('.')[1]);
      return rotas.exportar(req, sp);
    }
    if (partes[0] === 'nlp' && partes[1] === 'query' && partes.length === 2 && (req.method === 'POST' || get)) return rotas.nlp(req, sp);
    return erro(404, 'rota_nao_encontrada', 'Veja a lista de rotas em /api/v1', { caminho: '/api/v1' + caminho });
  }
};
