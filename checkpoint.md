# Checkpoint da reescrita (Next.js)

Plano: `docs/PLANO.md`. Atualizar a cada commit.

## Estado

| Etapa                          | Situação                                                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| 1. Baseline (telas, API, base) | feito (`db7a3e2`)                                                                                                      |
| 2. Plano e checkpoint          | feito (`4fba3fa`)                                                                                                      |
| 3. Esqueleto Next.js           | feito (`92baae5`)                                                                                                      |
| 4. Domínio TS                  | feito (`ca996e8`, testes extras em `test(domain)`)                                                                     |
| 5. API                         | feito (`ec64e03`)                                                                                                      |
| 6. Telas                       | feito (tela 1 `cc5e283`; ajuste de texto `2a94fba`; telas 2 a 6 `e73e60f`, `4a5c09d`, `4d1fdbd`, `9a90234`, `13c8334`) |
| 7. Remover arquivos antigos    | feito (`2ffc7df`)                                                                                                      |
| 8. README, CONTRIBUTING, CI    | feito (commit `docs:` seguinte)                                                                                        |
| 9. Verificação final           | ver relatório final                                                                                                    |

Nada foi enviado ao GitHub (sem push) e nada foi publicado na Vercel.

## Observações

- 17/12/2026: durante a gravação do baseline o firewall da Vercel passou a responder 403 ("ponto de verificação de segurança") ao navegador automatizado e ao `curl` desta máquina. O restante do baseline foi gravado com o `index.html` publicado servido localmente e com o handler original da API chamado sem rede (mesmo código). Nada foi alterado na Vercel.
- O `vercel.json` ficou só com `"framework": "nextjs"`, para a Vercel construir como Next.js mesmo que o projeto esteja configurado como "Other" (era um site estático com uma função). As antigas regras de rewrite de `/api/v1` deixaram de ser necessárias.

## Diferenças conhecidas em relação ao original

Nenhuma muda texto, número ou dado. Todas foram mantidas de propósito ou são inevitáveis:

1. **Pixels residuais (teste visual):** as 62 capturas passam com a tolerância padrão (0,2% da página). No modo estrito (`VISUAL_STRICT=1`), 56 são idênticas pixel a pixel e 6 têm de 123 a 791 pixels diferentes (explorador desktop e celular, assistente com pergunta livre, snippet Python, clusters e gestão no celular). São diferenças de suavização subpixel de algumas letras, invisíveis a olho nu (conferidas com ampliação).
2. **Cabeçalho `Vary` extra na API:** o Next.js acrescenta `Vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch` às respostas. Os cabeçalhos do contrato (ETag, Cache-Control, X-Total-Count, X-Bytes-Saved, X-Base, CORS) e os corpos são iguais.
3. **Código CAR malformado no caminho** (por exemplo `/api/v1/esg/%E0%A4%A`): devolve `404 rota_nao_encontrada`; no original, o `decodeURIComponent` sem tratamento derrubava a função (erro 500 da plataforma).
4. **Snippets de integração:** no original, o código digitado no campo "Código CAR" só aparecia no snippet depois do próximo clique; agora aparece enquanto se digita (só quando o código existe na base, como antes). O texto copiado já era o atual nos dois casos.
5. **Endereços antigos com `#`:** `/#/assistente` e os demais levam à rota nova; um `#/...` desconhecido leva ao Explorador (`/`), que era a tela padrão do original.
