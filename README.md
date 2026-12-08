# InfraForge

> The Infrastructure Engineer's Toolkit

Projeto open source de Thiago Accessor para profissionais de Infraestrutura, Cloud, SRE e DevOps. Status: v1.0.0 em preparação — seis ferramentas implementadas e testadas localmente; publicação pendente (ver [critérios](#publicação)).

## Ferramentas

| Rota | Ferramenta |
|---|---|
| `/` | Painel com busca e categorias |
| `/tools/ipv4-subnet` | Calculadora IPv4/CIDR (/0–/32, RFC 3021 /31, /32) |
| `/tools/cidr-overlap` | Verificador de sobreposição CIDR |
| `/tools/cloud-subnet` | Sub-redes AWS, Azure, GCP e OCI ([regras validadas](docs/CLOUD-RULES.md)) |
| `/tools/base64` | Base64 UTF-8 (padrão e URL-safe) |
| `/tools/json-yaml` | Conversor JSON/YAML seguro (copiar e baixar) |
| `/tools/cron` | Gerador/validador cron Unix de 5 campos em UTC |

Interface em PT-BR e EN, tema claro/escuro, responsiva a partir de 360 px.

## Privacidade

Processamento 100% local no navegador: sem backend, login, banco, analytics ou API de IA. Entradas nunca são enviadas, registradas, colocadas na URL ou armazenadas; apenas idioma e tema ficam no `localStorage`. Os testes E2E falham se qualquer requisição sair da origem local.

## Desenvolvimento

React 19, TypeScript, Vite, Tailwind CSS, Vitest e Playwright. Requisitos: **Node.js 24 LTS** (ver `.nvmrc`) e npm.

```bash
npm ci
npm run dev          # servidor local
npm run lint         # oxlint
npm run typecheck    # tsc --noEmit
npm test             # Vitest (unitários + integração)
npm run build        # build estático em dist/
npx playwright install chromium
npm run test:e2e     # Playwright: funcionais, acessibilidade (axe), mobile 360 px, privacidade/CSP
```

`npm run preview` serve o build com os mesmos headers de segurança definidos em `vercel.json`.

## Publicação

Publicação exclusivamente pelo GitHub Actions (`.github/workflows/ci-deploy.yml`) na Vercel, após CI aprovada e somente com a variável de repositório `VERCEL_ENABLE=true` e os secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` configurados. Detalhes em [Arquitetura](docs/ARCHITECTURE.md#cicd).

Smoke test pós-deploy: `bash scripts/smoke-test.sh <url>` verifica todas as rotas (fallback SPA), os headers de segurança e se a URL serve o build recém-publicado. Ele primeiro aguarda, com backoff exponencial e por no máximo 120 s, até a URL servir o marcador `<meta name="infraforge-build">` definido por `INFRAFORGE_BUILD_ID`; veja `docs/ARCHITECTURE.md`. Só HTTP 200 conta como sucesso: 401 ou redirecionamento para o SSO da Vercel falha com mensagem própria. Para o preview protegido, configure o secret `VERCEL_AUTOMATION_BYPASS_SECRET`. A produção é testada no domínio público (`vars.VERCEL_PRODUCTION_URL`, padrão `https://infraforge-tools.vercel.app`).

## Documentação

- [Especificações](docs/SPEC.md)
- [Arquitetura](docs/ARCHITECTURE.md)
- [Regras cloud validadas](docs/CLOUD-RULES.md)
- [Roadmap](docs/ROADMAP.md)
- [Prompt AI Studio](docs/PROMPT-AI-STUDIO.md)
- [Claude Code](CLAUDE.md)
- [Segurança](SECURITY.md)
- [Contribuição](CONTRIBUTING.md)

Licença: [MIT](LICENSE) © Thiago Accessor. URL pretendida: infraforge.vercel.app, sujeita a disponibilidade.
