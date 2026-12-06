# InfraForge

> The Infrastructure Engineer's Toolkit

Projeto open source de Thiago Accessor para profissionais de Infraestrutura, Cloud, SRE e DevOps. Status: planejamento da v1.0.0; funcionalidades ainda não implementadas.

## Ferramentas planejadas

- Calculadora IPv4/CIDR e verificador de sobreposição.
- Calculadora de sub-redes multicloud (AWS, Azure, GCP e OCI).
- Base64, conversor JSON/YAML e gerador Cron.

## Desenvolvimento

React, TypeScript, Vite, Tailwind CSS, Vitest e Playwright. Processamento local no navegador, sem login, banco ou API de IA em produção.

Após a geração do código, com Node.js LTS e npm instalados:

```bash
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

Os scripts deverão ser implementados conforme a arquitetura. Publicação via GitHub Actions e Vercel.

## Documentação

- [Especificações](docs/SPEC.md)
- [Arquitetura](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Prompt AI Studio](docs/PROMPT-AI-STUDIO.md)
- [Claude Code](CLAUDE.md)
- [Segurança](SECURITY.md)
- [Contribuição](CONTRIBUTING.md)

Licença proposta: MIT (manter o LICENSE criado no GitHub). URL pretendida: infraforge.vercel.app, sujeita a disponibilidade.
