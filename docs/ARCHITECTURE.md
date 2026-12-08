# Arquitetura técnica

## Decisão arquitetural
SPA estática React + TypeScript + Vite, Tailwind CSS, componentes acessíveis (shadcn/ui quando adequado), Lucide, Vitest e Playwright. Node.js LTS suportado, versão fixada no projeto; npm e lockfile versionado. Sem backend, Gemini SDK, banco ou secrets no frontend.

```mermaid
flowchart TD
 A[Google AI Studio] --> B[Claude Code]
 B --> C[GitHub]
 C --> D[GitHub Actions: CI]
 D --> E[Vercel Preview]
 D --> F[Vercel Production]
 F --> G[Navegador: cálculos locais]
```

## Estrutura alvo
```text
src/
  components/
  pages/
  tools/
    subnet/
    overlap/
    cloud-subnet/
    base64/
    json-yaml/
    cron/
  lib/
  i18n/
tests/e2e/
.github/workflows/
docs/
```

### Estrutura implementada (revisão 2026-12-07)
Divergências aprovadas em relação à estrutura alvo: `e2e/` mantido na raiz (em vez de `tests/e2e/`); módulos puros em arquivos únicos por ferramenta (`src/tools/<ferramenta>.ts`, testes em `src/tools/__tests__/`); páginas em `src/components/tools/`; sem shadcn/ui.

```text
src/
  App.tsx                 # layout, rotas, ErrorBoundary
  lib/router.ts           # roteador History API: /, /tools/<id>, 404 (sem dependência)
  tools/*.ts              # lógica pura: ipv4-subnet, cidr-overlap, cloud-subnet, base64, json-yaml, cron
  components/             # Sidebar, TopBar, Dashboard, NotFound, ErrorBoundary, tools/*
  i18n/translations.ts    # PT-BR e EN (chaves de erro tipadas a partir das funções puras)
  hooks/usePreferences.ts # tema e idioma (únicos dados persistidos)
public/theme-init.js      # aplica o tema antes da renderização (arquivo próprio, compatível com CSP)
e2e/                      # Playwright: tools, a11y (axe), mobile, fixture de privacidade/CSP
```

Limites de robustez: conversores e Base64 aceitam até 256 KiB; aninhamento JSON/YAML limitado a 100 níveis com varredura iterativa (sem recursão sobre entrada do usuário); YAML com schema core, chaves únicas, até 25 aliases e 10 000 nós. Nenhuma função pura lança exceção para entrada inválida; um ErrorBoundary por rota isola falhas inesperadas.

Separar lógica pura da interface. Usar aritmética sem overflow de 32 bits (BigInt ou Number seguro); testar limites. Dependências de parsing YAML e cron devem ser mantidas e auditadas. Usar rotas SPA com fallback para index.html na Vercel.

## CI/CD
PRs e pushes: checkout, setup Node, npm ci, lint, typecheck, testes unitários, build, E2E. Scripts padronizados: dev, lint, typecheck, test (não interativo), test:e2e, build. CodeQL e Dependabot em configurações separadas. Proteger main com checks obrigatórios quando disponível.

Deploy somente após CI aprovada: preview em branches internas autorizadas; produção em push para main. PRs de forks executam CI sem secrets nem deploy privilegiado. Usar permissões mínimas, actions fixadas por SHA e concurrency por ambiente. Não usar pull_request_target para executar código não confiável.

### Vercel
Criar projeto, executar `vercel link` localmente e configurar secrets VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID no GitHub. Não versionar .vercel. Desabilitar deploy automático da integração Git ou não conectar a integração para evitar duplicidade. Usar CLI Vercel com versão fixada.

Sequência preview: `vercel pull --yes --environment=preview`, `vercel build`, `vercel deploy --prebuilt`. Produção: `vercel pull --yes --environment=production`, `vercel build --prod`, `vercel deploy --prebuilt --prod`. Fornecer token via secret em cada comando e IDs via ambiente. Validar URL e smoke test; rollback para deployment anterior em caso de regressão.

### Implementação atual (revisão 2026-12-07)
- `.github/workflows/ci-deploy.yml`: job `quality` (npm ci → `npm audit --omit=dev --audit-level=high` → lint → typecheck → test → build → Playwright) em PRs para `main` e pushes em `main`, `feature/**`, `fix/**`. `permissions: contents: read`, actions fixadas por SHA, `persist-credentials: false`, Node a partir do `.nvmrc`, concurrency por ref.
- `deploy-preview` (push em branches internas) e `deploy-production` (push em `main`) só rodam após `quality`, em eventos `push` (nunca `pull_request`, portanto forks não recebem secrets) e somente com `vars.VERCEL_ENABLE == 'true'`. Usam environments `preview`/`production` (configurar revisores obrigatórios em `production`), Vercel CLI fixada (`VERCEL_CLI_VERSION`) e smoke test (status HTTP e headers de segurança).
- `.github/workflows/codeql.yml` (javascript-typescript, `security-extended`, semanal) e `.github/dependabot.yml` (npm e github-actions, semanal).
- `vercel.json`: `npm ci`, rewrite SPA, headers de segurança/CSP e `git.deploymentEnabled: false` para evitar deploy duplicado pela integração Git. O `vite preview` aplica os mesmos headers, de modo que os testes E2E validam a CSP.
- Node.js 24.x (`.nvmrc` e `engines.node`, que na Vercel tem precedência sobre a configuração do projeto; Vercel lista 26.x, 24.x e 22.x como disponíveis — consulta de 2026-12-07).

### Correção pós-deploy (2026-12-07)
- **Sintoma:** no primeiro deploy, `/` respondia 200, mas `/tools/cron` e as demais rotas internas respondiam 404.
- **Causa raiz:** com `cleanUrls: true`, a Vercel trata `/index.html` como URL "suja": responde 308 para `/` (confirmado com `curl`) e não o resolve como destino de rewrite. O rewrite `/(.*)` → `/index.html` não encontrava arquivo e caía no 404.
- **Correção:** destino do rewrite alterado para `/`. Os headers e o `cleanUrls` foram mantidos. O teste `src/__tests__/vercel-config.test.ts` impede a regressão.
- **Smoke tests:** foram reescritos em `scripts/smoke-test.sh`. Os antigos aceitavam 401 no preview como sucesso, e a produção testava a URL individual do deployment, que é protegida pela Vercel Authentication e responde 302 para `vercel.com/sso-api`.
  - Agora só HTTP 200 com o `index.html` da aplicação é aceito.
  - 401 e redirecionamento para o SSO/login da Vercel falham como "proteção ativa, não validado". Outros redirecionamentos e 404 falham como erro da aplicação.
  - O script verifica as 6 rotas de ferramenta, uma rota inexistente (fallback SPA), os 8 headers, as diretivas essenciais da CSP e o bundle JS com cache imutável.
  - Ele aguarda até o domínio servir o build recém-publicado (`EXPECTED_ASSET`).
  - **Produção:** domínio público em `vars.VERCEL_PRODUCTION_URL`, com padrão `https://infraforge-tools.vercel.app`. O domínio `infraforge-mu.vercel.app` passou a redirecionar (307) para ele.
  - **Preview:** URL do deployment com o header `x-vercel-protection-bypass`, a partir do secret `VERCEL_AUTOMATION_BYPASS_SECRET`.
- **Observação:** o primeiro deployment do projeto recebeu o domínio de produção, embora tenha vindo do job de preview. Isso deve ser conferido no painel da Vercel.

Pendências manuais (fora do repositório): criar o projeto na Vercel, `vercel link`, secrets/variável no GitHub, environments e proteção da `main` com checks obrigatórios.

Vercel Hobby é destinado a uso pessoal não comercial; revisar limites e termos antes de publicar ou monetizar. Domínio pretendido sujeito a disponibilidade.
