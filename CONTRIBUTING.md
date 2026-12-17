# Como contribuir

Obrigado pelo interesse. Este repositório é o protótipo do AXIS CAR Aberto (InovaCAR, Desafio 3). Sugestões, correções e relatos de problema são bem-vindos por _issue_ ou _pull request_.

## Preparar o ambiente

Requisitos: Node.js 24 e pnpm 11.

```bash
pnpm install
pnpm exec playwright install chromium   # só para a comparação visual
pnpm dev                                # http://localhost:3000
```

## Antes de abrir um pull request

Rode tudo e deixe verde:

```bash
pnpm lint        # Biome; pnpm lint:fix corrige o que for automático
pnpm typecheck
pnpm test        # domínio + API contra as respostas gravadas
pnpm build
pnpm test:e2e    # comparação visual das 6 telas (desktop e celular)
```

O GitHub Actions roda `lint`, `typecheck`, `test` e `build` em cada _push_ e _pull request_. A comparação visual roda localmente, porque as capturas de referência foram gravadas no macOS.

## Onde fica cada coisa

| Pasta                    | Regra                                                                                              |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| `src/domain`             | Regras puras (sem React, sem HTTP). Telas e API importam daqui; não duplique regra em outro lugar. |
| `src/server/api`         | Roteador da API, validação com Zod, cabeçalhos HTTP.                                               |
| `src/components`         | Telas em React. Estado compartilhado entre telas em `providers/app-state.tsx`.                     |
| `src/content`            | Textos fixos (guias, FAQ, catálogo da API).                                                        |
| `src/styles/globals.css` | Folha de estilos única, organizada por seções.                                                     |

## Convenções

- Código e identificadores em inglês; comentários, documentação e textos da tela em português do Brasil.
- Mensagens de commit no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- Dependências novas só com justificativa: o projeto evita bibliotecas de UI, CSS utilitário, banco e analytics.
- Nada de dado pessoal (CPF, nome, e-mail, telefone) em código, testes ou exemplos. A base é sintética.

## A referência do protótipo original

`tests/fixtures/baseline` guarda o que o protótipo original mostrava e respondia: 62 capturas de tela, 54 respostas da API e a base sintética completa. Os testes provam que a versão atual é igual a ela.

- **Mudou um texto ou um estilo de propósito?** Regrave as capturas com `pnpm test:e2e:update`, confira as imagens alteradas no `git diff` e explique a mudança no _pull request_.
- **Mudou a API de propósito?** Atualize a resposta gravada correspondente em `tests/fixtures/baseline/api` no mesmo _pull request_.
- `VISUAL_STRICT=1 pnpm test:e2e` compara pixel a pixel, sem a tolerância padrão de 0,2%.

### Texto composto em um único nó

Ao montar um texto com partes fixas e variáveis, use uma única string:

```tsx
<span>{`${p.municipio} / ${p.uf}`}</span>   // certo
<span>{p.municipio} / {p.uf}</span>         // evite
```

O React separa a segunda forma em vários nós de texto, e o navegador posiciona as letras de um jeito um pouco diferente, o que quebra a comparação visual.

## Licença

Ao contribuir, você concorda que sua contribuição seja publicada sob a licença MIT do projeto.
