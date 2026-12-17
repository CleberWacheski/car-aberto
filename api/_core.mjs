// ARQUIVO GERADO por scripts/gerar-core.mjs a partir de index.html. Não editar à mão.
/* eslint-disable */
const BASE = 'https://car-aberto.goaxis.com.br';
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const nf = (n, d = 0) => Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const fb = (b) => b < 1024 ? nf(b) + ' B' : b < 1048576 ? nf(b / 1024, 1) + ' KB' : b < 1073741824 ? nf(b / 1048576, 1) + ' MB' : nf(b / 1073741824, 1) + ' GB';
const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, '0'); };
const short = (c) => c.slice(0, c.lastIndexOf('-') + 7) + '…';
const nk = (n) => n >= 1000 ? nf(n / 1000, 1) + 'k' : nf(n);
const sum = (a, k) => a.reduce((t, p) => t + p[k], 0);

const SL = { AT: 'Ativo', PE: 'Pendente', SU: 'Suspenso', CA: 'Cancelado' };
const ET = ['INSCRITO', 'ANALISE_AUTOMATIZADA', 'NOTIFICADO_RETIFICACAO', 'VALIDACAO_ESTADUAL', 'CONSOLIDADO', 'ADESAO_PRA'];
const EL = ['Inscrito', 'Análise Automatizada', 'Notificado / Retificação', 'Validação Estadual', 'Consolidado', 'Adesão ao PRA'];
const ELL = ['Inscrito / Aguardando Análise', 'Em Análise Automatizada', 'Notificado / Aguardando Retificação', 'Em Validação pelo Órgão Estadual (OEMA)', 'Consolidado / Analisado', 'Adesão ao PRA'];
const CK = ['CREDITO_VERDE_PRONTO', 'PASSIVO_RECOMPOSICAO_PRIORITARIO', 'PEQUENA_PROPRIEDADE_PENDENTE', 'ALERTA_SOBREPOSICAO_FISCAL'];
const CL = {
  CREDITO_VERDE_PRONTO: { n: 'Crédito Verde Pronto', c: 'var(--c1)', rule: "status_cadastro = 'AT'\nE sobreposicao_ti_uc = false\nE area_recomposicao_ha = 0", basis: 'Cadastro ativo, sem conflito territorial e sem passivo: apto à verificação de crédito rural sustentável.' },
  PASSIVO_RECOMPOSICAO_PRIORITARIO: { n: 'Passivo de Recomposição Prioritário', c: 'var(--c2)', rule: 'area_recomposicao_ha > 0\nE não enquadrado nas regras anteriores', basis: 'Passivo de APP/RL elegível a acompanhamento e adesão ao PRA (Lei nº 12.651/2012, arts. 59–66).' },
  PEQUENA_PROPRIEDADE_PENDENTE: { n: 'Pequena Propriedade Pendente ≤ 4 MF', c: 'var(--c3)', rule: "modulos_fiscais ≤ 4\nE (etapa = 'NOTIFICADO_RETIFICACAO'\n   OU status_cadastro = 'PE')\nE sem sobreposição/suspensão", basis: 'Pequena propriedade (Lei nº 12.651/2012, art. 3º, V) com pendência: prioridade para apoio à retificação.' },
  ALERTA_SOBREPOSICAO_FISCAL: { n: 'Alerta de Sobreposição / Revisão Fiscal', c: 'var(--c4)', rule: "sobreposicao_ti_uc = true\nOU status_cadastro ∈ {'SU', 'CA'}", basis: 'Sobreposição com Terra Indígena / Unidade de Conservação (Lei nº 9.985/2000) ou cadastro suspenso/cancelado.' }
};
const COLS = ['cod_imovel', 'uf', 'municipio', 'codigo_ibge', 'bioma', 'bacia_hidrografica', 'tipo_imovel', 'area_total_ha', 'modulos_fiscais', 'status_cadastro', 'etapa_ciclo_vida', 'dias_na_etapa', 'data_inscricao', 'data_ultima_analise', 'area_vegetacao_nativa_ha', 'area_app_ha', 'area_reserva_legal_ha', 'area_recomposicao_ha', 'sobreposicao_ti_uc', 'cluster_perfil', 'lat', 'lng'];
const BIOMAS = ['Amazônia', 'Cerrado', 'Mata Atlântica', 'Caatinga', 'Pampa', 'Pantanal'];
const BACIAS = ['Amazônica', 'Tocantins-Araguaia', 'Atlântico Nordeste Ocidental', 'Parnaíba', 'Atlântico Nordeste Oriental', 'São Francisco', 'Atlântico Leste', 'Atlântico Sudeste', 'Paraná', 'Paraguai', 'Uruguai', 'Atlântico Sul'];
const pub = (p) => { const o = {}; COLS.forEach((k) => { o[k] = p[k]; }); return o; };
const feat = (p) => ({ type: 'Feature', properties: pub(p), geometry: { type: 'Polygon', coordinates: [p._ring] } });
const csvRow = (p) => COLS.map((k) => { const v = p[k]; if (v == null) return ''; if (typeof v === 'string' && /[",;\s]/.test(v)) return '"' + v.replace(/"/g, '""') + '"'; return String(v); }).join(',');

/* ============ Base demonstrativa determinística (padrão SICAR, sem dados pessoais) ============ */
const UF = [['PA', 'Pará', 70, 310000, 190, -52.6, -4.6], ['MT', 'Mato Grosso', 90, 195000, 180, -55.9, -12.9], ['PR', 'Paraná', 18, 485000, 170, -51.6, -24.7], ['MG', 'Minas Gerais', 30, 1050000, 190, -44.7, -18.4], ['BA', 'Bahia', 50, 1080000, 220, -41.7, -12.5], ['GO', 'Goiás', 40, 205000, 150, -49.6, -15.9], ['RS', 'Rio Grande do Sul', 20, 575000, 160, -53.3, -29.7], ['MS', 'Mato Grosso do Sul', 80, 78000, 140, -54.8, -20.6], ['RO', 'Rondônia', 60, 145000, 150, -62.8, -10.9], ['MA', 'Maranhão', 70, 310000, 150, -45.3, -5.3], ['SP', 'São Paulo', 20, 390000, 160, -48.6, -22.3], ['CE', 'Ceará', 50, 410000, 140, -39.5, -5.2]];
const M = [
  ['PA', 'Santarém', '1506807', -2.44, -54.71, 'Amazônia', 'Amazônica'], ['PA', 'Marabá', '1504208', -5.37, -49.12, 'Amazônia', 'Tocantins-Araguaia'], ['PA', 'Altamira', '1500602', -3.2, -52.21, 'Amazônia', 'Amazônica'], ['PA', 'Paragominas', '1505502', -2.99, -47.35, 'Amazônia', 'Atlântico Nordeste Ocidental'], ['PA', 'São Félix do Xingu', '1507300', -6.64, -51.99, 'Amazônia', 'Amazônica'],
  ['MT', 'Sorriso', '5107925', -12.54, -55.71, 'Cerrado', 'Amazônica'], ['MT', 'Sinop', '5107909', -11.86, -55.5, 'Amazônia', 'Amazônica'], ['MT', 'Cáceres', '5102504', -16.07, -57.4, 'Pantanal', 'Paraguai'], ['MT', 'Nova Mutum', '5106224', -13.83, -56.08, 'Cerrado', 'Amazônica'], ['MT', 'Barra do Garças', '5101803', -15.89, -52.26, 'Cerrado', 'Tocantins-Araguaia'],
  ['PR', 'Cascavel', '4104808', -24.96, -53.46, 'Mata Atlântica', 'Paraná'], ['PR', 'Guarapuava', '4109401', -25.39, -51.46, 'Mata Atlântica', 'Paraná'], ['PR', 'Ponta Grossa', '4119905', -25.09, -50.16, 'Mata Atlântica', 'Paraná'], ['PR', 'Toledo', '4127700', -24.72, -53.74, 'Mata Atlântica', 'Paraná'], ['PR', 'Umuarama', '4128104', -23.77, -53.32, 'Mata Atlântica', 'Paraná'],
  ['MG', 'Unaí', '3170404', -16.36, -46.9, 'Cerrado', 'São Francisco'], ['MG', 'Uberaba', '3170107', -19.75, -47.93, 'Cerrado', 'Paraná'], ['MG', 'Montes Claros', '3143302', -16.73, -43.86, 'Cerrado', 'São Francisco'], ['MG', 'Paracatu', '3147006', -17.22, -46.87, 'Cerrado', 'São Francisco'], ['MG', 'Teófilo Otoni', '3168606', -17.86, -41.51, 'Mata Atlântica', 'Atlântico Leste'],
  ['BA', 'Barreiras', '2903201', -12.15, -45.0, 'Cerrado', 'São Francisco'], ['BA', 'Luís Eduardo Magalhães', '2919553', -12.09, -45.79, 'Cerrado', 'São Francisco'], ['BA', 'Vitória da Conquista', '2933307', -14.86, -40.84, 'Caatinga', 'Atlântico Leste'], ['BA', 'Juazeiro', '2918407', -9.41, -40.5, 'Caatinga', 'São Francisco'], ['BA', 'Formosa do Rio Preto', '2911105', -11.05, -45.19, 'Cerrado', 'São Francisco'],
  ['GO', 'Rio Verde', '5218805', -17.79, -50.92, 'Cerrado', 'Paraná'], ['GO', 'Jataí', '5211909', -17.88, -51.72, 'Cerrado', 'Paraná'], ['GO', 'Cristalina', '5206206', -16.77, -47.61, 'Cerrado', 'Paraná'], ['GO', 'Mineiros', '5213103', -17.57, -52.55, 'Cerrado', 'Paraná'],
  ['RS', 'Santana do Livramento', '4317103', -30.6, -55.3, 'Pampa', 'Uruguai'], ['RS', 'Alegrete', '4300406', -29.78, -55.79, 'Pampa', 'Uruguai'], ['RS', 'Bagé', '4301602', -31.33, -54.11, 'Pampa', 'Atlântico Sul'], ['RS', 'Passo Fundo', '4314100', -28.26, -52.41, 'Mata Atlântica', 'Uruguai'],
  ['MS', 'Corumbá', '5003207', -19.01, -57.0, 'Pantanal', 'Paraguai'], ['MS', 'Aquidauana', '5001102', -20.47, -55.79, 'Pantanal', 'Paraguai'], ['MS', 'Dourados', '5003702', -22.22, -54.81, 'Cerrado', 'Paraná'], ['MS', 'Ponta Porã', '5006606', -22.2, -55.3, 'Mata Atlântica', 'Paraná'],
  ['RO', 'Porto Velho', '1100205', -8.76, -63.9, 'Amazônia', 'Amazônica'], ['RO', 'Ji-Paraná', '1100122', -10.88, -61.95, 'Amazônia', 'Amazônica'], ['RO', 'Vilhena', '1100304', -12.74, -60.15, 'Amazônia', 'Amazônica'], ['RO', 'Ariquemes', '1100023', -9.91, -63.04, 'Amazônia', 'Amazônica'],
  ['MA', 'Balsas', '2101400', -7.53, -46.04, 'Cerrado', 'Parnaíba'], ['MA', 'Imperatriz', '2105302', -5.53, -47.49, 'Amazônia', 'Tocantins-Araguaia'], ['MA', 'Açailândia', '2100055', -4.95, -47.5, 'Amazônia', 'Tocantins-Araguaia'], ['MA', 'Caxias', '2103000', -4.86, -43.36, 'Cerrado', 'Parnaíba'],
  ['SP', 'Ribeirão Preto', '3543402', -21.18, -47.81, 'Cerrado', 'Paraná'], ['SP', 'Presidente Prudente', '3541406', -22.12, -51.39, 'Mata Atlântica', 'Paraná'], ['SP', 'Registro', '3542602', -24.49, -47.84, 'Mata Atlântica', 'Atlântico Sudeste'], ['SP', 'Araçatuba', '3502804', -21.21, -50.43, 'Mata Atlântica', 'Paraná'],
  ['CE', 'Quixadá', '2311306', -4.97, -39.02, 'Caatinga', 'Atlântico Nordeste Oriental'], ['CE', 'Crateús', '2304103', -5.18, -40.67, 'Caatinga', 'Parnaíba'], ['CE', 'Iguatu', '2305506', -6.36, -39.3, 'Caatinga', 'Atlântico Nordeste Oriental'], ['CE', 'Sobral', '2312908', -3.9, -40.35, 'Caatinga', 'Atlântico Nordeste Oriental']];
const DAY = 86400000, TODAY = Date.UTC(2026, 11, 9);
const D = (() => {
  const SLW = { PA: 1.3, MA: 1.35, BA: 1.25, MT: 1.1, RO: 1.15, CE: 1.2, MG: 1, GO: 0.95, MS: 1, RS: 0.9, PR: 0.8, SP: 0.75 }, AL = { PA: 1, MT: 1, RO: 1, MA: 1 };
  const VG = { 'Amazônia': [0.55, 0.35], 'Cerrado': [0.25, 0.35], 'Mata Atlântica': [0.1, 0.25], 'Caatinga': [0.3, 0.4], 'Pampa': [0.15, 0.3], 'Pantanal': [0.5, 0.35] };
  let sd = 20261209;
  const R = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const HX = '0123456789ABCDEF', MIN = Date.UTC(2015, 4, 5), iso = (ms) => new Date(ms).toISOString().slice(0, 10);
  const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100, r6 = (x) => Math.round(x * 1e6) / 1e6;
  const EC = [0.14, 0.22, 0.52, 0.66, 0.88, 1.01], P30 = [0, 0, 0.16, 0.25, 0.22, 0.18], P26 = [0, 0, 0.5, 0.55, 0.5, 0.5];
  const ufm = {}; UF.forEach((u) => { ufm[u[0]] = { uf: u[0], nome: u[1], mfHa: u[2], sicar: u[3], n: u[4] }; });
  const muns = M.map((m) => ({ uf: m[0], nome: m[1], ibge: m[2], lat: m[3], lng: m[4], bioma: m[5], bacia: m[6], nn: norm(m[1]) }));
  const all = [];
  UF.forEach(([uf]) => {
    const U = ufm[uf], sl = SLW[uf], ms = muns.filter((m) => m.uf === uf);
    for (let i = 0; i < U.n; i++) {
      const m = ms[Math.floor(R() * ms.length)], q = R();
      const mf = r2(q < 0.8 ? 0.15 + R() * 3.85 : q < 0.94 ? 4.01 + R() * 11 : 15.01 + R() * 45), area = r1(mf * U.mfHa);
      const tq = R(), tipo = tq < 0.9 ? 'IRU' : tq < 0.96 ? 'AST' : 'PCT';
      const eq = R(); let e = 0; while (eq > EC[e]) e++;
      let ult = null, dias, ins;
      if (e >= 2) {
        const r = R(), a = P30[e] / sl, b = a + P26[e];
        ult = r < a ? TODAY - (1 + Math.floor(R() * 29)) * DAY : r < b ? Date.UTC(2026, 0, 1) + Math.floor(R() * 311) * DAY : Date.UTC(2025, 1, 1) + Math.floor(R() * 330) * DAY;
        dias = Math.round((TODAY - ult) / DAY); ins = Math.max(MIN, ult - Math.floor(30 + R() * 1800) * DAY);
      } else if (e === 1) { dias = 3 + Math.floor(R() * 42); ins = Math.max(MIN, TODAY - Math.floor(dias + R() * 500) * DAY); }
      else { dias = 20 + Math.floor(R() * 380 * sl); ins = TODAY - dias * DAY; }
      let st = e >= 4 ? 'AT' : e === 3 ? (R() < 0.5 ? 'AT' : 'PE') : 'PE';
      const sq = R(); if (sq < 0.045) st = 'SU'; else if (sq < 0.065) st = 'CA';
      const sob = R() < (AL[uf] ? 0.11 : 0.04);
      const rlReq = AL[uf] ? (m.bioma === 'Amazônia' ? 0.8 : m.bioma === 'Cerrado' ? 0.35 : 0.2) : 0.2;
      let pas = R() < (AL[uf] ? 0.46 : 0.34); if (st === 'PE' && mf > 4) pas = true;
      const rec = pas ? Math.max(0.5, r1(area * rlReq * (0.08 + R() * 0.4))) : 0;
      const rl = r1(Math.max(0, pas ? area * rlReq - rec : area * rlReq * (1 + R() * 0.1)));
      const app = r1(area * (0.03 + R() * 0.09)), vg = VG[m.bioma];
      const veg = r1(Math.min(area, Math.max(rl + app * 0.5, area * (vg[0] + R() * vg[1]))));
      const cl = (sob || st === 'SU' || st === 'CA') ? CK[3] : (st === 'AT' && rec === 0) ? CK[0] : (mf <= 4 && (e === 2 || st === 'PE')) ? CK[2] : CK[1];
      let h = ''; for (let k = 0; k < 32; k++) h += HX[Math.floor(R() * 16)];
      const lat = r6(m.lat + (R() - 0.5) * 0.9), lng = r6(m.lng + (R() - 0.5) * 0.9);
      const rk = Math.sqrt(area / 100 / Math.PI) / 111, cosl = Math.cos(lat * Math.PI / 180), ring = [], clip = [];
      for (let k = 0; k < 7; k++) { const a = k * 2 * Math.PI / 7 + (R() - 0.5) * 0.5, rr = 0.75 + R() * 0.45; ring.push([r6(lng + rk * rr * Math.cos(a) / cosl), r6(lat + rk * rr * Math.sin(a))]); clip.push((50 + 41 * rr * Math.cos(a)).toFixed(1) + '% ' + (50 - 41 * rr * Math.sin(a)).toFixed(1) + '%'); }
      ring.push(ring[0]);
      const p = { cod_imovel: uf + '-' + m.ibge + '-' + h, uf, municipio: m.nome, codigo_ibge: m.ibge, bioma: m.bioma, bacia_hidrografica: m.bacia, lat, lng, tipo_imovel: tipo, area_total_ha: area, modulos_fiscais: mf, status_cadastro: st, etapa_ciclo_vida: ET[e], dias_na_etapa: dias, data_inscricao: iso(ins), data_ultima_analise: ult ? iso(ult) : null, area_vegetacao_nativa_ha: veg, area_app_ha: app, area_reserva_legal_ha: rl, area_recomposicao_ha: rec, sobreposicao_ti_uc: sob, cluster_perfil: cl,
        _e: e, _ins: ins, _ult: ult, _d30: !!ult && ult >= TODAY - 30 * DAY, _x: (lng + 75) * 10, _y: (6 - lat) * 10, _w: rk * 2.4 * 10 / cosl, _clip: clip.join(','), _ring: ring, _mn: m.nn };
      p._cn = p.cod_imovel.toLowerCase();
      all.push(p);
    }
  });
  const byCod = new Map();
  all.forEach((p) => { p._gj = JSON.stringify(feat(p)).length + 1; p._csv = csvRow(p).length + 1; byCod.set(p.cod_imovel, p); });
  const BR = [24, 38, 7, 16, 10, 0], evx = {};
  UF.forEach(([uf]) => {
    evx[uf] = [];
    for (let e = 0; e < 6; e++) {
      const ps = all.filter((p) => p.uf === uf && p._e === e), c = ps.length, av = c ? sum(ps, 'dias_na_etapa') / c : 0; evx[uf][e] = [];
      for (let mo = 0; mo < 12; mo++) evx[uf][e][mo] = { mes: '2026-' + String(mo + 1).padStart(2, '0'), uf, etapa_ciclo_vida: ET[e], quantidade_imoveis: Math.round(c * (1 + (11 - mo) * 0.012 * (e === 2 ? -1 : 1)) * (0.93 + R() * 0.14)), tempo_medio_dias: Math.round(av * (0.9 + R() * 0.2)), taxa_resolucao_pct: e === 5 ? 0 : r1(BR[e] / SLW[uf] * (0.85 + R() * 0.3)) };
    }
  });
  const BRP = [[-73.9, -7.4], [-72.9, -5.2], [-70, -4.3], [-69.4, -1.1], [-69.9, 1], [-67.1, 2], [-64, 4], [-62.8, 3.8], [-60.2, 5.2], [-59.8, 4.2], [-59.6, 2.4], [-58.8, 1.3], [-56, 2], [-54, 2.2], [-51.6, 4.4], [-50.6, 2], [-49.9, 0.9], [-48.5, -1], [-46.8, -0.9], [-44.3, -2.5], [-41.5, -2.9], [-38.5, -3.7], [-36, -5], [-35.2, -5.5], [-34.8, -7.1], [-35, -9], [-37, -11], [-38.5, -13], [-39, -15.5], [-39.2, -18], [-40.3, -20.3], [-41, -22], [-43.2, -23], [-45.5, -23.8], [-48.5, -25.8], [-48.6, -28.5], [-50.2, -30.5], [-52.1, -32], [-53.4, -33.7], [-53.6, -32.5], [-55.5, -30.9], [-57.6, -30.2], [-55.7, -27.4], [-53.8, -27.1], [-54.6, -25.6], [-54.3, -24], [-55.6, -22.6], [-57.9, -22.1], [-57.7, -19], [-58.2, -16.3], [-60.2, -15.1], [-60, -13.5], [-62, -13], [-65.3, -10.8], [-66.6, -9.9], [-68.6, -11], [-70.5, -11], [-72.5, -10]];
  const path = 'M' + BRP.map((c) => ((c[0] + 75) * 10).toFixed(1) + ' ' + ((6 - c[1]) * 10).toFixed(1)).join('L') + 'Z';
  const exOk = all.find((p) => p.cluster_perfil === CK[0] && p.uf === 'PR') || all.find((p) => p.cluster_perfil === CK[0]);
  const exBad = all.find((p) => p.sobreposicao_ti_uc && p.uf === 'MT') || all.find((p) => p.sobreposicao_ti_uc);
  return { ufm, muns, all, byCod, evx, path, exOk, exBad };
})();

/* ============ Motor de consulta ============ */
const blank = () => ({ q: '', uf: '', mun: '', bioma: '', bacia: '', status: '', mf: '', d30: false, rec: false, recMin: 0, cluster: '', etapa: '', sob: '', mfMax: 0 });
const mfOk = (p, mf) => { const v = p.modulos_fiscais; return mf === 'P' ? v <= 4 : mf === 'M' ? v > 4 && v <= 15 : mf === 'G' ? v > 15 : true; };
const match = (p, f) => {
  if (f.uf && p.uf !== f.uf) return false; if (f.mun && p.municipio !== f.mun) return false;
  if (f.bioma && p.bioma !== f.bioma) return false; if (f.bacia && p.bacia_hidrografica !== f.bacia) return false;
  if (f.status && p.status_cadastro !== f.status) return false; if (f.mf && !mfOk(p, f.mf)) return false;
  if (f.mfMax && p.modulos_fiscais > f.mfMax) return false; if (f.d30 && !p._d30) return false;
  if (f.rec && !(p.area_recomposicao_ha > 0)) return false; if (f.recMin && !(p.area_recomposicao_ha > f.recMin)) return false;
  if (f.cluster && p.cluster_perfil !== f.cluster) return false; if (f.etapa && p.etapa_ciclo_vida !== f.etapa) return false;
  if (f.sob === 'S' && !p.sobreposicao_ti_uc) return false; if (f.sob === 'N' && p.sobreposicao_ti_uc) return false;
  if (f.q) { const q = norm(f.q).trim(); if (q && !(p._cn.includes(q) || p._mn.includes(q))) return false; }
  return true;
};
const query = (f) => D.all.filter((p) => match(p, f));
const api = (f, path) => {
  const q = [], add = (k, v) => q.push(k + '=' + encodeURIComponent(v));
  if (f.q) add('q', f.q); if (f.uf) add('uf', f.uf); if (f.mun) add('municipio', f.mun); if (f.bioma) add('bioma', f.bioma); if (f.bacia) add('bacia', f.bacia); if (f.status) add('status', f.status);
  if (f.mf === 'P') add('mf_max', 4); if (f.mf === 'M') { add('mf_min', 4); add('mf_max', 15); } if (f.mf === 'G') add('mf_min', 15); if (f.mfMax) add('mf_max', f.mfMax);
  if (f.etapa) add('etapa', f.etapa); if (f.d30) add('analisado_30d', 'true');
  if (f.recMin) add('recomposicao_min', f.recMin); else if (f.rec) add('recomposicao', 'true');
  if (f.sob) add('sobreposicao', f.sob === 'S' ? 'true' : 'false'); if (f.cluster) add('cluster', f.cluster);
  return (path || '/api/v1/imoveis') + (q.length ? '?' + q.join('&') : '');
};
const bw = (list, uf) => {
  let gj = 40, csv = 260; for (const p of list) { gj += p._gj; csv += p._csv; }
  const base = uf ? D.ufm[uf].sicar : 8100000, av = base * 11800, pc = (1 - gj / av) * 100;
  return { n: nf(list.length), total: nf(D.all.length), ext: fb(gj), csv: fb(csv), avoided: fb(av), pct: pc >= 99.9995 ? '99,999' : nf(Math.floor(pc * 1000) / 1000, 3), baseLbl: uf ? 'base estadual ' + uf + ' (~' + nf(base) + ' imóveis)' : 'base nacional (~8,1 mi de imóveis)', gjB: gj, avB: av };
};
const chips = (f, src) => {
  const out = [], c = (key, l) => out.push({ key, l, s: src && src[key] ? 'de “' + src[key] + '”' : '' });
  if (f.q) c('q', 'Busca = ' + f.q); if (f.uf) c('uf', 'UF = ' + f.uf + ' (' + D.ufm[f.uf].nome + ')'); if (f.mun) c('mun', 'Município = ' + f.mun);
  if (f.bioma) c('bioma', 'Bioma = ' + f.bioma); if (f.bacia) c('bacia', 'Bacia = ' + f.bacia); if (f.status) c('status', 'Status = ' + f.status + ' (' + SL[f.status] + ')');
  if (f.mf) c('mf', { P: 'Módulos fiscais ≤ 4', M: 'Módulos fiscais 4–15', G: 'Módulos fiscais > 15' }[f.mf]); if (f.mfMax) c('mfMax', 'Módulos fiscais ≤ ' + f.mfMax);
  if (f.etapa) c('etapa', 'Etapa = ' + ELL[ET.indexOf(f.etapa)]); if (f.d30) c('d30', 'Analisados nos últimos 30 dias');
  if (f.recMin) c('rec', 'Área a recompor > ' + nf(f.recMin) + ' ha'); else if (f.rec) c('rec', 'Área a recompor > 0 ha');
  if (f.sob) c('sob', 'Sobreposição TI/UC = ' + (f.sob === 'S' ? 'sim' : 'não')); if (f.cluster) c('cluster', 'Cluster = ' + CL[f.cluster].n);
  return out;
};
const unset = (f, key) => { const n = { ...f }; if (key === 'rec') { n.rec = false; n.recMin = 0; } else n[key] = blank()[key]; if (key === 'uf') n.mun = ''; return n; };

/* Texto → filtros: regras determinísticas e auditáveis (sem modelo generativo) */
const parse = (text) => {
  const raw = String(text || ''), t = ' ' + norm(raw).replace(/[^a-z0-9.,<=]+/g, ' ') + ' ', f = blank(), src = {};
  const names = [['MS', 'mato grosso do sul'], ['RS', 'rio grande do sul'], ['MT', 'mato grosso'], ['PR', 'parana'], ['MG', 'minas gerais'], ['BA', 'bahia'], ['GO', 'goias'], ['RO', 'rondonia'], ['MA', 'maranhao'], ['SP', 'sao paulo'], ['CE', 'ceara']];
  for (const [uf, n] of names) { if (new RegExp(' ' + n + ' ' + (uf === 'MT' ? '(?!do sul)' : '')).test(t)) { f.uf = uf; src.uf = n; break; } }
  if (!f.uf && (/pará(?![a-zà-ú])/i.test(raw) || / (no|do|em|estado do) para (?!o |a |os |as |credito|fins)/.test(t))) { f.uf = 'PA'; src.uf = 'pará'; }
  if (!f.uf) { const m = raw.match(/\b(PA|MT|PR|MG|BA|GO|RS|MS|RO|MA|SP|CE)\b/); if (m) { f.uf = m[1]; src.uf = m[1]; } }
  for (const m of D.muns) if (t.includes(' ' + m.nn + ' ')) { f.uf = m.uf; f.mun = m.nome; src.mun = m.nome; break; }
  for (const b of BIOMAS) { const k = norm(b); if (t.includes(' ' + k + ' ')) { f.bioma = b; src.bioma = k; break; } }
  let m = t.match(/ (ultimos? 30 dias|ultimo mes|mes passado|ultimas? (4|quatro) semanas) /); if (m) { f.d30 = true; src.d30 = m[1]; }
  m = t.match(/ (area a recompor|areas a recompor|recomposicao|recompor|passivo ambiental|passivo) /);
  if (m) { f.rec = true; src.rec = m[1]; const n = t.match(/ (acima|mais|maior|superior) (de|a|que) (\d+(?:[.,]\d+)?) ?(hectares|hectare|ha) /); if (n) { f.recMin = parseFloat(n[3].replace(',', '.')); src.rec = m[1] + ' ' + n[1] + ' de ' + n[3] + ' ' + n[4]; } }
  m = t.match(/ (pequenas? propriedades?|ate (4|quatro) modulos fiscais|ate (4|quatro) modulos|ate (4|quatro) mf|<= ?4 ?mf) /);
  if (m) { f.mf = 'P'; src.mf = m[1]; } else if ((m = t.match(/ (medias? propriedades?) /))) { f.mf = 'M'; src.mf = m[1]; } else if ((m = t.match(/ (grandes? propriedades?) /))) { f.mf = 'G'; src.mf = m[1]; }
  const et = [[/ (retificacao|retificar|notificados?) /, ET[2]], [/ (pra|regularizacao ambiental) /, ET[5]], [/ (validacao estadual|em validacao|validacao) /, ET[3]], [/ (consolidados?|analise concluida) /, ET[4]], [/ (analise automatizada) /, ET[1]], [/ (aguardando analise|inscritos?) /, ET[0]]];
  for (const [re, v] of et) { const x = t.match(re); if (x) { f.etapa = v; src.etapa = x[1]; break; } }
  for (const [re, v] of [[/ (ativos?) /, 'AT'], [/ (suspensos?) /, 'SU'], [/ (cancelados?) /, 'CA'], [/ (pendentes?) /, 'PE']]) { const x = t.match(re); if (x && !(v === 'PE' && f.etapa === ET[2])) { f.status = v; src.status = x[1]; break; } }
  if ((m = t.match(/ (sem sobreposicao|sem alerta de sobreposicao) /))) { f.sob = 'N'; src.sob = m[1]; } else if ((m = t.match(/ (sobreposicao|terra indigena|unidade de conservacao|ti|uc) /))) { f.sob = 'S'; src.sob = m[1]; }
  if ((m = t.match(/ (credito verde|elegiveis?) /))) { f.cluster = CK[0]; src.cluster = m[1]; } else if ((m = t.match(/ (passivo prioritario|recomposicao prioritaria) /))) { f.cluster = CK[1]; src.cluster = m[1]; }
  return { f, src };
};

const esgOf = (p) => {
  if (p.cluster_perfil === CK[0]) return { ok: true, motivos: ['Cadastro ativo (AT)', 'Sem sobreposição com Terra Indígena ou Unidade de Conservação', 'Sem passivo de recomposição (0 ha)'] };
  const mot = [];
  if (p.status_cadastro !== 'AT') mot.push('Status cadastral ' + p.status_cadastro + ' (' + SL[p.status_cadastro] + ') — exige AT');
  if (p.sobreposicao_ti_uc) mot.push('Sobreposição com Terra Indígena ou Unidade de Conservação identificada');
  if (p.area_recomposicao_ha > 0) mot.push('Passivo de recomposição de ' + nf(p.area_recomposicao_ha, 1) + ' ha');
  return { ok: false, motivos: mot };
};
const esgBody = (p) => { const e = esgOf(p); return { codigo_car: p.cod_imovel, elegivel_credito_verde: e.ok, motivos: e.motivos, status_cadastro: p.status_cadastro, sobreposicao_ti_uc: p.sobreposicao_ti_uc, area_recomposicao_ha: p.area_recomposicao_ha, etapa_ciclo_vida: p.etapa_ciclo_vida, cluster_perfil: p.cluster_perfil, verificado_em: new Date().toISOString(), base: 'demonstrativa-sintetica-v1', dados_pessoais: 'nenhum (LGPD)' }; };

export { D, COLS, CK, CL, ET, SL, BIOMAS, blank, query, api, bw, parse, esgBody, pub, feat, csvRow, fnv, norm };
