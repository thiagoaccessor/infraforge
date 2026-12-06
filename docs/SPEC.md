# Especificação funcional — InfraForge v1.0.0

## Objetivo
Disponibilizar seis ferramentas confiáveis, gratuitas para uso, sem cadastro, com interface responsiva, PT-BR e EN, tema claro/escuro e navegação por categorias. Nenhuma entrada técnica deve sair do navegador.

## Requisitos e critérios de aceitação

| ID | Ferramenta | Requisitos e exemplos de aceitação |
|---|---|---|
| NET-01 | IPv4 Subnet Calculator | Aceitar IPv4/prefixo 0–32; exibir rede, máscara, wildcard, broadcast, intervalo e quantidade. 192.168.1.10/24 → rede .0, broadcast .255, 254 hosts convencionais. /31 ponto a ponto conforme RFC 3021: 2 endereços; /32: 1 endereço, sem broadcast operacional. /0 deve calcular 4294967296 endereços sem overflow. Rejeitar octetos >255 e prefixos inválidos. |
| NET-02 | CIDR Overlap | Comparar dois CIDRs normalizados; classificar iguais, contidos, sobrepostos ou disjuntos. 10.0.0.0/16 e 10.0.1.0/24 → contido; 10.0.0.0/24 e 10.0.1.0/24 → disjuntos. |
| CLD-01 | Cloud Subnet | Selecionar provedor, mostrar total, reservados, utilizáveis e limitações. AWS/Azure: normalmente 5 reservados; GCP: normalmente 4 em faixa IPv4 primária; OCI: normalmente 3. Validar prefixos e exceções por provedor, região/tipo quando aplicável; não aplicar regra genérica a faixas especiais. Confirmar documentação oficial antes de liberar. |
| ENC-01 | Base64 | Codificar/decodificar UTF-8, validar entrada e padding; 'Olá' → T2zDoQ==. Informar que Base64 não é criptografia. |
| CNV-01 | JSON/YAML | Conversão bidirecional, erros legíveis, copiar e baixar resultado; preservar tipos JSON compatíveis; rejeitar tags executáveis, chaves duplicadas e estruturas não representáveis em JSON. Limitar tamanho e expansão de aliases. |
| AUT-01 | Cron | Gerar e validar cron Unix de cinco campos, mostrar descrição e próximas cinco execuções com fuso explícito (UTC inicialmente). 0 9 * * 1-5 → dias úteis às 09:00 UTC. Não prometer compatibilidade com Quartz ou AWS EventBridge. |

## UX e requisitos não funcionais
- Dashboard, busca por nome/categoria, páginas individuais, exemplos, limpar e copiar resultados.
- Acessibilidade: teclado, foco visível, labels, contraste WCAG AA como meta; testar mobile a partir de 360 px.
- Entradas inválidas nunca devem causar crash. Limite inicial de 256 KiB para conversores; não enumerar todos os IPs de grandes redes.
- Persistir apenas idioma e tema; não persistir entradas, não usar telemetria ou serviços externos em runtime.
- IPv6, login, API pública e ferramentas adicionais ficam fora do MVP.

## Definition of Done
Seis ferramentas funcionais; testes unitários de casos normais, limites e erros; E2E de cada ferramenta; lint, typecheck e build aprovados; revisão de segurança; documentação atualizada; deploy validado em preview e produção. Nenhuma funcionalidade fictícia ou placeholder no release.

## Referências para validação
- https://www.rfc-editor.org/rfc/rfc3021
- https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html
- https://learn.microsoft.com/azure/virtual-network/virtual-networks-faq
- https://cloud.google.com/vpc/docs/subnets
- https://docs.oracle.com/en-us/iaas/Content/Network/Tasks/managingVCNs.htm

As regras cloud acima são hipóteses iniciais para sub-redes IPv4 comuns, não uma validação atual das políticas de cada provedor.
