# AXIS CAR Aberto

Protótipo navegável de uma plataforma aberta de acesso aos dados públicos do Cadastro Ambiental Rural (CAR/SICAR), apresentado ao InovaCAR (Enap / MGI / FBDS, Edital nº 299/2026, Desafio 3: ampliando o acesso aos dados do CAR).

**Demonstração no ar:** https://car-aberto.goaxis.com.br

## O que este protótipo mostra

1. Explorador com mapa e filtros antes do download (recorte por UF, município, bioma, status e módulos fiscais).
2. Assistente de consulta em português que mostra os filtros aplicados e a chamada de API correspondente.
3. Agrupamento de imóveis por perfil ambiental, com critérios explicados.
4. Painel gerencial do ciclo de vida do cadastro (onde os cadastros ficam parados e por quanto tempo).
5. Documentação da API proposta, incluindo a verificação para crédito verde.
6. Hub de conhecimento com dicionário de dados, guias e perguntas frequentes.

## API pública (no ar)

A API responde em `https://car-aberto.goaxis.com.br/api/v1` sobre a mesma base de demonstração do protótipo:

| Rota                                  | O que faz                                                                                                                                                                                                                          |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/imoveis`                 | Consulta com filtros (`uf`, `municipio`, `bioma`, `bacia`, `status`, `mf_min`, `mf_max`, `etapa`, `analisado_30d`, `recomposicao`, `recomposicao_min`, `sobreposicao`, `cluster`, `bbox`) e paginação por cursor (`limit` até 500) |
| `GET /api/v1/imoveis/{codigo}`        | Ficha e geometria GeoJSON de um imóvel                                                                                                                                                                                             |
| `GET /api/v1/esg/{codigo}`            | Verificação para crédito verde, com motivos                                                                                                                                                                                        |
| `GET /api/v1/estatisticas/ciclo-vida` | Estoque, tempo médio e gargalo por etapa (`uf`, `bioma`, `mes`)                                                                                                                                                                    |
| `GET /api/v1/export`                  | Recorte em CSV ou GeoJSON (`format=csv` ou `geojson`), com o cabeçalho `X-Bytes-Saved`                                                                                                                                             |
| `POST /api/v1/nlp/query`              | Pergunta em português (`{"pergunta": "..."}`) convertida em filtros por regras fixas, sem modelo generativo                                                                                                                        |

As respostas têm `ETag` e `Cache-Control`; com `If-None-Match` a API devolve `304` sem corpo.

Exemplo:

```bash
curl https://car-aberto.goaxis.com.br/api/v1/esg/PR-4128104-B48222FD4416BA2F780560EB813315C5
```

## Limites desta versão

- A base é **sintética**: 2.000 imóveis fictícios no formato dos dados públicos do SICAR. Não há nenhum dado pessoal (CPF, nome, e-mail ou telefone).
- A base fica em memória na função (Vercel Functions, Node.js), sem banco de dados. A versão com dados oficiais do SICAR, banco com índice espacial e cache na borda será construída durante a aceleração.
- `api/_core.mjs` é gerado a partir do `index.html` por `node scripts/gerar-core.mjs`, para a API e a tela usarem a mesma base e as mesmas regras.

## Como rodar

Acesse a demonstração acima ou abra o `index.html` no navegador. Para a API local: `npx vercel dev`.

## Licença

MIT. Veja [LICENSE](LICENSE).
