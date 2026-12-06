# Prompt para Google AI Studio — Build

Crie uma aplicação web chamada InfraForge, slogan “The Infrastructure Engineer's Toolkit”, autoria Thiago Accessor. Produto open source para Infraestrutura, Cloud, SRE e DevOps.

Use React, TypeScript, Vite, Tailwind CSS e Lucide. Crie uma SPA estática sem backend, Gemini API, login, banco, analytics ou chamadas externas em runtime. Todos os cálculos e conversões devem ocorrer no navegador. Não inclua chaves de API.

Design: dashboard profissional, grafite e azul elétrico, tema claro/escuro, sidebar responsiva, busca de ferramentas, navegação mobile, PT-BR/EN, foco visível e contraste adequado. Cada ferramenta deve ter formulário, exemplos, validação, resultados, copiar e limpar. Persistir apenas tema e idioma.

Implemente seis ferramentas:
1. IPv4 Subnet Calculator: CIDR /0 a /32, máscara, wildcard, rede, broadcast, intervalo e quantidade; tratar /31 e /32 corretamente.
2. CIDR Overlap Checker: comparar duas redes normalizadas, indicar igualdade, contenção ou disjunção.
3. Cloud Subnet Calculator: AWS, Azure, GCP, OCI; regras específicas, limitações e exceções documentadas; não inventar políticas cloud.
4. Base64 Encoder/Decoder UTF-8 com validação.
5. JSON/YAML Converter seguro, bidirecional, limite 256 KiB, rejeitar tags inseguras, duplicatas e expansão excessiva de aliases.
6. Cron Generator Unix cinco campos, descrição e próximas cinco execuções em UTC.

Separe lógica pura TypeScript dos componentes. Use módulos por ferramenta, dependências mínimas e scripts dev, lint, typecheck, test, test:e2e, build. Inclua testes unitários e E2E quando possível. Não simule resultados. Se algo não puder ser implementado corretamente, identifique a pendência explicitamente.

O projeto será exportado para GitHub, revisado com Claude Code e publicado via GitHub Actions na Vercel. Não configure deployment Google Cloud, não publique automaticamente. Entregue código exportável e instruções locais. Priorize o SPEC.md se fornecido junto deste prompt.
