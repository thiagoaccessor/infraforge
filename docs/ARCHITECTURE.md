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

Separar lógica pura da interface. Usar aritmética sem overflow de 32 bits (BigInt ou Number seguro); testar limites. Dependências de parsing YAML e cron devem ser mantidas e auditadas. Usar rotas SPA com fallback para index.html na Vercel.

## CI/CD
PRs e pushes: checkout, setup Node, npm ci, lint, typecheck, testes unitários, build, E2E. Scripts padronizados: dev, lint, typecheck, test (não interativo), test:e2e, build. CodeQL e Dependabot em configurações separadas. Proteger main com checks obrigatórios quando disponível.

Deploy somente após CI aprovada: preview em branches internas autorizadas; produção em push para main. PRs de forks executam CI sem secrets nem deploy privilegiado. Usar permissões mínimas, actions fixadas por SHA e concurrency por ambiente. Não usar pull_request_target para executar código não confiável.

### Vercel
Criar projeto, executar `vercel link` localmente e configurar secrets VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID no GitHub. Não versionar .vercel. Desabilitar deploy automático da integração Git ou não conectar a integração para evitar duplicidade. Usar CLI Vercel com versão fixada.

Sequência preview: `vercel pull --yes --environment=preview`, `vercel build`, `vercel deploy --prebuilt`. Produção: `vercel pull --yes --environment=production`, `vercel build --prod`, `vercel deploy --prebuilt --prod`. Fornecer token via secret em cada comando e IDs via ambiente. Validar URL e smoke test; rollback para deployment anterior em caso de regressão.

Vercel Hobby é destinado a uso pessoal não comercial; revisar limites e termos antes de publicar ou monetizar. Domínio pretendido sujeito a disponibilidade.
