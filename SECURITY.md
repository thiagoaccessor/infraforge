# Política de segurança

## Privacidade
Entradas, tokens, configurações e resultados devem permanecer no navegador. Não registrar entradas no console, URLs, storage, analytics ou serviços externos. Não inserir dados reais de produção durante desenvolvimento ou testes.

## Controles
- Validar entradas e limitar tamanho/complexidade; evitar HTML não sanitizado e execução dinâmica de código.
- YAML com parser seguro e limites de aliases; prevenir XSS e travamentos.
- CSP restritiva compatível com build, frame-ancestors none, X-Content-Type-Options nosniff e Referrer-Policy no-referrer; validar headers em produção.
- Dependabot, CodeQL, auditoria de dependências e revisão de PRs; nenhuma chave em código ou variáveis VITE_.
- Secrets de deploy somente no GitHub Actions; menor privilégio e rotação após exposição.

## Estado da implementação (revisão 2026-12-07)
- Headers em `vercel.json`: `Content-Security-Policy` (`default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'; upgrade-insecure-requests`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `Permissions-Policy` e HSTS. Sem scripts inline; fontes servidas como arquivos locais. Validação em produção (2026-12-07): todos os headers estão presentes no domínio público. O smoke test (`scripts/smoke-test.sh`) os verifica em todas as rotas a cada deploy, sem tratar 401 ou o SSO da Vercel como sucesso. A proteção de deployment da Vercel continua ativa nos previews e é contornada apenas pelo secret de automação.
- `connect-src 'self'` existe apenas para o preload de módulos do próprio site; nenhum código envia entradas para a rede. Os testes E2E abortam e reprovam qualquer requisição a outra origem, violação de CSP ou erro de console.
- Limites: 256 KiB (conversores e Base64), 100 níveis de aninhamento, 25 aliases/10 000 nós YAML; tags YAML fora do schema core rejeitadas; chaves duplicadas rejeitadas; nenhum log de entradas; ErrorBoundary sem telemetria.
- Dependências: sem SDKs de IA, Express ou dotenv; `npm audit` sem vulnerabilidades (2026-12-07); Dependabot e CodeQL configurados; actions fixadas por SHA.

## Reportar vulnerabilidade
Preferir relato privado pelo recurso Security > Report a vulnerability do GitHub, após habilitá-lo. Não publicar dados sensíveis em issues. Se indisponível, solicitar canal privado ao mantenedor sem divulgar detalhes exploráveis.

Versão suportada: última versão estável após o primeiro release. Não há garantia de SLA. Esta política é planejada e deve ser validada antes da publicação.
