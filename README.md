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

## Limites desta versão

- É um site estático de um único arquivo (`index.html`), sem servidor nem banco de dados.
- A base é **sintética**: 2.000 imóveis fictícios no formato dos dados públicos do SICAR. Não há nenhum dado pessoal (CPF, nome, e-mail ou telefone).
- A API e o assistente são simulados no navegador para demonstrar o fluxo. A versão com dados oficiais, índice espacial e cache será construída durante a aceleração.

## Como abrir

Baixe o `index.html` e abra no navegador, ou acesse a demonstração acima.

## Licença

MIT. Veja [LICENSE](LICENSE).
