# Plano da reescrita em Next.js

Objetivo: trocar o protótipo de arquivo único (`index.html` minificado + `api/`) por um app
Next.js + React + TypeScript legível, **sem mudar nada do que o avaliador vê**: as 6 telas, os
textos, as cores, os dados sintéticos e as respostas da API continuam iguais.

## Regra de ouro

Primeiro grava-se a referência (baseline), depois se reescreve, e cada etapa é provada contra ela:

- **Dados:** a base gerada em TypeScript precisa ser idêntica, campo a campo, à base do código original (`tests/fixtures/baseline/domain`).
- **API:** cada rota responde com o mesmo status, os mesmos cabeçalhos do contrato e o mesmo corpo (`tests/fixtures/baseline/api`).
- **Telas:** cada tela e cada estado de interação é comparado pixel a pixel com as capturas do original (`tests/fixtures/baseline/screens`).

## Etapas

1. Baseline do original (telas, API, base). ✔
2. Este plano e o `checkpoint.md`.
3. Esqueleto Next.js 16 (pnpm, Biome, Vitest, Playwright, TypeScript estrito, Node 24).
4. Domínio em TypeScript puro (`src/domain`), com testes primeiro: gerador da base, filtros, URL equivalente, medidor de banda, motor de perguntas, regra ESG, clusters, estatísticas do ciclo de vida, exportação CSV/GeoJSON.
5. API como Route Handlers (`src/app/api/v1/[[...path]]/route.ts` → `src/server/api`), validação com Zod, testes de integração contra os goldens.
6. Telas em React, uma por vez, cada uma com teste visual contra o baseline.
7. Remoção dos arquivos antigos (`index.html`, `api/`, `scripts/gerar-core.mjs`).
8. README, CONTRIBUTING e CI no GitHub Actions.
9. Verificação final: lint, typecheck, testes, build, e2e e `curl` em todas as rotas.

## Decisões

- **Uma única fonte da verdade:** a tela e a API importam o mesmo `src/domain`. Acaba o arquivo gerado `api/_core.mjs`.
- **CSS:** a folha de estilos original vira `src/styles/globals.css`, organizada por seções e com os mesmos nomes de classe (garante o visual idêntico).
- **Estado:** um provedor React no layout guarda os filtros e a seleção entre as telas, como o original fazia entre as rotas com `#`.
- **Rotas antigas:** `/#/assistente` e as demais redirecionam para `/assistente` etc.
- **Sem dependências extras:** nada de Tailwind, kit de UI, banco ou analytics.
- **Push e deploy:** só com a aprovação do Cleber.
