# Galaxie Sports Docs

Documentação da API e dos produtos da Galaxie Sports, publicada em **docs.galaxiesports.com**
(acesso com o login da Galaxie Sports, issue #3). Repo privada, com CI/CD próprio, separada do monorepo.

- Motor: [Fumadocs](https://fumadocs.dev) (Next.js + Tailwind), no estilo da documentação do shadcn.
- Idiomas: inglês (principal, sem prefixo na URL), espanhol neutro (`/es`) e português (`/pt`).
  Página que ainda não existe num idioma cai na versão em inglês.
- Épico: galaxie-works/galaxie-sports#1483.

## Rodar

```bash
pnpm install
pnpm dev
```

## Login

Todo o site (inclusive busca e /errors) exige a sessão da Galaxie Sports. Sem sessão, o visitante vai para
`<CONSOLE_URL>/docs-handoff`, faz o login de lá e volta por `/auth/callback` com um passe de 60 s; a sessão das docs
fica num cookie assinado de 12 h. Variáveis em `.env.example`; `DOCS_SSO_SECRET` é o mesmo do console
(galaxie-works/galaxie-sports#1486).

## Onde fica cada coisa

| Caminho | O quê |
| --- | --- |
| `content/docs/<idioma>/` | Páginas em MDX; a ordem da barra lateral vem dos `meta.json` |
| `content/docs/<idioma>/errors/` | **Gerado**: uma página por código de erro da API. Não edite à mão |
| `data/errors.mjs` | Fonte das páginas de erro (status, o que significa, como resolver, nos 3 idiomas) |
| `scripts/gen-errors.mjs` | `pnpm errors:gen` escreve as páginas; `pnpm errors:check` confere no CI |
| `app/`, `lib/` | O site (layout, busca, i18n) |

## Regras do conteúdo

- Tudo é conferido contra o código do monorepo antes de entrar; exemplo de rota tem que existir na API.
- Nada interno: custo, margem, preço de compra, nomes de clientes ou de fornecedores de dados.
- Inglês primeiro; depois espanhol neutro (sem voseo) e português do Brasil.
- Códigos de erro: o `type` de todo erro da API aponta para `/errors/<código-em-kebab-case>`.
  Código novo no `ERROR_CODES` do monorepo faz o `pnpm test` falhar até ganhar entrada em `data/errors.mjs`.
