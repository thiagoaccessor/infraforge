# Instruções para Claude Code

Leia README.md, docs/SPEC.md, docs/ARCHITECTURE.md, docs/ROADMAP.md e SECURITY.md antes de editar. Inspecione o código exportado do AI Studio e preserve trabalho existente.

1. Apresente plano curto e identifique divergências antes de mudanças estruturais.
2. Implemente por ferramenta, com funções puras TypeScript e testes de casos normais, extremos e inválidos.
3. Não introduza backend, API Gemini, login, analytics ou dependências desnecessárias. Não envie entradas para rede.
4. Valide regras cloud nas fontes oficiais; documente exceções e data da revisão. Não invente resultados.
5. Mantenha UI responsiva, acessível e bilíngue; não use placeholders como funcionalidades finais.
6. Execute npm ci, lint, typecheck, test, build e test:e2e quando disponíveis; reporte resultados reais e falhas.
7. Configure CI/CD conforme arquitetura, sem secrets reais, sem deploy automático não autorizado e sem push direto para main.
8. Atualize documentação e descreva alterações, riscos e pendências. Não declare testes aprovados se não executados.

Não sobrescreva LICENSE, histórico Git ou arquivos do usuário. Solicite aprovação antes de alterações destrutivas, publicação ou mudanças de escopo.
