# AXIS CAR Aberto

Protótipo navegável de uma plataforma aberta de acesso aos dados públicos do Cadastro Ambiental Rural (CAR/SICAR), apresentado ao InovaCAR (Enap / MGI / FBDS, Edital nº 299/2026, Desafio 3: ampliando o acesso aos dados do CAR).

**Demonstração no ar:** https://car-aberto.goaxis.com.br

![Explorador com mapa, filtros e medidor de banda](tests/fixtures/baseline/screens/desktop/explorador.webp)

## O que este protótipo mostra

| Tela            | Endereço        | O que faz                                                                                                                                                |
| --------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Explorador   | `/`             | Mapa e filtros antes do download (UF, município, bioma, status, módulos fiscais), com a chamada de API equivalente e quanto de banda o recorte economiza |
| 2. Assistente   | `/assistente`   | Pergunta em português que mostra os filtros aplicados e a chamada de API correspondente                                                                  |
| 3. Clusters     | `/clusters`     | Agrupamento de imóveis por perfil ambiental, com critérios explicados                                                                                    |
| 4. Gestão SICAR | `/gestao-sicar` | Painel do ciclo de vida do cadastro: onde os cadastros ficam parados e por quanto tempo                                                                  |
| 5. API pública  | `/api-docs`     | Documentação da API, verificação para crédito verde e exemplos em Python, R e QGIS                                                                       |
| 6. Conhecimento | `/conhecimento` | Dicionário de dados, guias por perfil e perguntas frequentes                                                                                             |

Os endereços antigos com `#` (por exemplo `/#/assistente`) continuam funcionando e levam à tela certa.

<details>
<summary>Ver as outras telas</summary>

![Assistente](tests/fixtures/baseline/screens/desktop/assistente.webp)
![Clusters](tests/fixtures/baseline/screens/desktop/clusters.webp)
![Gestão SICAR](tests/fixtures/baseline/screens/desktop/gestao.webp)
![API pública](tests/fixtures/baseline/screens/desktop/api.webp)
![Conhecimento](tests/fixtures/baseline/screens/desktop/conhecimento.webp)

</details>

## API pública

A API responde em `https://car-aberto.goaxis.com.br/api/v1` sobre a mesma base de demonstração das telas:

| Rota                                  | O que faz                                                                                                                                                                                                                                                          |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /api/v1`                         | Índice: base de dados, aviso, licença, rotas e exemplos                                                                                                                                                                                                            |
| `GET /api/v1/imoveis`                 | Consulta com filtros (`uf`, `municipio`, `bioma`, `bacia`, `status`, `mf_min`, `mf_max`, `etapa`, `analisado_30d`, `recomposicao`, `recomposicao_min`, `sobreposicao`, `cluster`, `bbox`) e paginação por cursor (`limit` até 500); o total vem em `X-Total-Count` |
| `GET /api/v1/imoveis/{codigo}`        | Ficha e geometria GeoJSON de um imóvel                                                                                                                                                                                                                             |
| `GET /api/v1/esg/{codigo}`            | Verificação para crédito verde, com motivos                                                                                                                                                                                                                        |
| `GET /api/v1/estatisticas/ciclo-vida` | Estoque, tempo médio e gargalo por etapa (`uf`, `bioma`, `mes`)                                                                                                                                                                                                    |
| `GET /api/v1/export`                  | Recorte em CSV ou GeoJSON (`format=csv` ou `geojson`, também `/export.csv` e `/export.geojson`), com o cabeçalho `X-Bytes-Saved`                                                                                                                                   |
| `POST /api/v1/nlp/query`              | Pergunta em português (`{"pergunta": "..."}`) convertida em filtros por regras fixas, sem modelo generativo                                                                                                                                                        |

- As respostas têm `ETag` e `Cache-Control`; com `If-None-Match` a API devolve `304` sem corpo.
- CORS aberto (`Access-Control-Allow-Origin: *`); `OPTIONS` responde `204`.
- Parâmetro inválido devolve `400` com `erro` e `mensagem` em português; rota ou imóvel inexistente devolve `404`.

```bash
curl https://car-aberto.goaxis.com.br/api/v1/esg/PR-4128104-B48222FD4416BA2F780560EB813315C5
curl "https://car-aberto.goaxis.com.br/api/v1/imoveis?uf=PA&analisado_30d=true&limit=5"
curl -X POST https://car-aberto.goaxis.com.br/api/v1/nlp/query \
  -H "Content-Type: application/json" -d '{"pergunta":"imóveis no Pará analisados nos últimos 30 dias"}'
```

## Arquitetura

As telas e a API usam o **mesmo código de domínio** (`src/domain`): a base sintética, os filtros, o motor de perguntas e a regra de crédito verde existem uma vez só.

```mermaid
flowchart LR
  subgraph Navegador
    UI["Telas React<br/>src/components"]
  end
  subgraph Next.js
    Pages["Rotas das telas<br/>src/app/*/page.tsx"]
    Handler["Route Handler<br/>src/app/api/v1/[[...path]]/route.ts"]
    Router["Roteador da API<br/>src/server/api (Zod, ETag, CORS)"]
  end
  Domain["Domínio puro<br/>src/domain<br/>base sintética, filtros,<br/>perguntas, ESG, ciclo de vida"]
  UI --> Pages
  Pages --> Domain
  UI --> Domain
  Client["Clientes da API<br/>curl, Python, R, QGIS"] --> Handler --> Router --> Domain
```

```
src/
  app/            rotas do Next.js (6 telas + /api/v1)
  components/     telas e peças de interface em React
  content/        textos fixos (perguntas sugeridas, catálogo da API, guias, FAQ)
  domain/         regras puras, sem React e sem HTTP
  server/api/     roteador, validação dos parâmetros (Zod) e respostas HTTP
  styles/         folha de estilos única
tests/
  unit/           domínio (a base gerada é comparada byte a byte com a original)
  integration/    API contra 54 respostas gravadas do protótipo original
  e2e/            comparação visual das telas (desktop 1440×900 e celular 390×844)
  fixtures/       referência gravada do protótipo original
```

## Como rodar

Requisitos: Node.js 24 e pnpm 11.

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

| Comando                    | O que faz                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `pnpm lint`                | Biome (estilo e erros comuns)                                                                          |
| `pnpm typecheck`           | TypeScript estrito                                                                                     |
| `pnpm test`                | Testes do domínio e da API (Vitest)                                                                    |
| `pnpm build && pnpm start` | Versão de produção                                                                                     |
| `pnpm test:e2e`            | Comparação visual das telas (Playwright; na primeira vez rode `pnpm exec playwright install chromium`) |

## Limites desta versão

- A base é **sintética**: 2.000 imóveis fictícios no formato dos dados públicos do SICAR, gerados de forma determinística (sempre os mesmos). Não há nenhum dado pessoal (CPF, nome, e-mail ou telefone), em linha com a LGPD.
- A base fica em memória no servidor (Vercel Functions, Node.js), sem banco de dados.
- O assistente usa regras fixas de linguagem, não um modelo generativo: a mesma pergunta sempre dá a mesma resposta.

## Próximos passos na aceleração

1. **Dados oficiais do SICAR:** carga dos shapefiles e tabelas públicas por UF, com atualização periódica.
2. **Banco com índice espacial (PostGIS):** consultas por recorte geográfico (`bbox`, município, bacia) sobre milhões de imóveis.
3. **Cache na borda:** respostas e recortes frequentes servidos perto do usuário, com o `ETag` que a API já devolve.
4. Testes de carga e acompanhamento de uso da API com os órgãos parceiros.

## Contribuir

Veja [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

Dupla licença, à escolha de quem usa: **MIT** ([LICENSE](LICENSE)) ou **Apache-2.0** ([LICENSE-APACHE](LICENSE-APACHE)). Como bem público digital, o código pode ser auditado, copiado, adaptado e hospedado por qualquer órgão, sem custo de licença.
