# Baseline do protótipo original

Referência gravada **antes** da reescrita em Next.js, a partir do protótipo publicado em
`https://car-aberto.goaxis.com.br` (commit `5a0bd58`: `index.html`, `api/index.mjs`, `api/_core.mjs`).
O app novo precisa reproduzir exatamente o que está aqui.

| Pasta | O que guarda | Como foi gravado |
|---|---|---|
| `screens/desktop`, `screens/mobile` | 62 capturas de página inteira (1440×900 e 390×844) das 6 telas e dos principais estados de interação | `tests/e2e/visual.spec.ts` com `--update-snapshots`. 36 capturas vieram do site no ar (`TARGET=live`); quando o firewall da Vercel passou a desafiar o navegador automatizado (HTTP 403), as demais foram gravadas com o mesmo `index.html`, servido localmente (`TARGET=original`). As 36 capturas do site no ar foram conferidas contra o arquivo servido localmente e são iguais. |
| `api/` | 54 respostas da API (status, cabeçalhos do contrato e corpo) | `node scripts/baseline/capture-api.mjs --handler <api/index.mjs original>`: o handler publicado, chamado sem rede. O horário `verificado_em` da verificação ESG vira o marcador `<verificado_em>`. |
| `domain/` | Os 2.000 imóveis sintéticos com todos os campos (inclusive os internos, com prefixo `_`), tabelas auxiliares, eventos do ciclo de vida e resultados de consultas, do motor de perguntas e da verificação ESG | `node scripts/baseline/capture-domain.mjs --core <api/_core.mjs original>` |

Relógio fixo nas capturas: `2026-12-09T12:00:00Z` (a mesma data de referência da base sintética).
Valores medidos no navegador (latência em ms) aparecem mascarados nas capturas.

Para regravar a partir do código original: `git show 5a0bd58:index.html` (e os arquivos de `api/`) numa pasta temporária.
