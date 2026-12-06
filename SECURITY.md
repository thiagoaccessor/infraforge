# Política de segurança

## Privacidade
Entradas, tokens, configurações e resultados devem permanecer no navegador. Não registrar entradas no console, URLs, storage, analytics ou serviços externos. Não inserir dados reais de produção durante desenvolvimento ou testes.

## Controles
- Validar entradas e limitar tamanho/complexidade; evitar HTML não sanitizado e execução dinâmica de código.
- YAML com parser seguro e limites de aliases; prevenir XSS e travamentos.
- CSP restritiva compatível com build, frame-ancestors none, X-Content-Type-Options nosniff e Referrer-Policy no-referrer; validar headers em produção.
- Dependabot, CodeQL, auditoria de dependências e revisão de PRs; nenhuma chave em código ou variáveis VITE_.
- Secrets de deploy somente no GitHub Actions; menor privilégio e rotação após exposição.

## Reportar vulnerabilidade
Preferir relato privado pelo recurso Security > Report a vulnerability do GitHub, após habilitá-lo. Não publicar dados sensíveis em issues. Se indisponível, solicitar canal privado ao mantenedor sem divulgar detalhes exploráveis.

Versão suportada: última versão estável após o primeiro release. Não há garantia de SLA. Esta política é planejada e deve ser validada antes da publicação.
