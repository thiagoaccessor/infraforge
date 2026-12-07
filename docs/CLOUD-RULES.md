# Regras de sub-rede cloud — validação

**Data da revisão:** 2026-12-07 · **Escopo:** sub-redes IPv4 (faixas primárias). IPv6 está fora do MVP.

As regras abaixo foram conferidas nas páginas oficiais dos provedores. Os valores implementados ficam em `src/tools/cloud-subnet.ts` (`CLOUD_PROVIDER_SPECS`, `CLOUD_RULES_REVIEWED_AT`, `CLOUD_RULE_SOURCES`) e as fontes são exibidas na interface. Reavalie a cada release e atualize a data.

| Provedor | Prefixos aceitos | Reservados | Implementação |
|---|---|---|---|
| AWS | /16 a /28 | 5: +0, +1, +2, +3, último | `aws` 16–28 |
| Azure | /2 a /29 | 5: +0, +1, +2, +3, último | `azure` 2–29 |
| GCP | /4 a /29 (recomendado ≤ /8) | 4: +0, +1, penúltimo, último | `gcp` 4–29 + aviso < /8 + faixas proibidas |
| OCI | /16 a /30 (derivado, ver nota) | 3: +0, +1, último | `oci` 16–30 |

## AWS
Fonte: https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html (sem data na página)
- "The allowed IPv4 CIDR block size for a subnet is between a /28 netmask and /16 netmask."
- "The first four IP addresses and the last IP address in each subnet CIDR block are not available for your use." (+0 rede, +1 roteador da VPC, +2 DNS, +3 uso futuro, último: "We do not support broadcast in a VPC, therefore we reserve this address.")
- Exceção documentada e **não modelada**: em faixas BYOIP, "you can use all of the IP addresses in the range, including the first address … and the last address".

## Azure
Fonte: https://learn.microsoft.com/azure/virtual-network/virtual-networks-faq (atualizada em 2026-07-09)
- "The smallest supported IPv4 subnet is /29, and the largest is /2 (using CIDR subnet definitions)."
- "Azure reserves the first four addresses and the last address, for a total of five IP addresses within each subnet." (+0 rede, +1 gateway padrão, +2/+3 mapeamento do DNS do Azure, último broadcast)

Exceções exibidas como regra (não validadas por nome de sub-rede):
- GatewaySubnet — https://learn.microsoft.com/azure/vpn-gateway/vpn-gateway-about-vpn-gateway-settings: "/29 (applicable to the Basic SKU only), all other SKUs require a gateway subnet of size /27 or larger".
- AzureBastionSubnet — https://learn.microsoft.com/azure/bastion/configuration-settings: "Subnet size must be /26 or larger".
- AzureFirewallSubnet — https://learn.microsoft.com/azure/firewall/firewall-faq: "A /26 subnet ensures sufficient IP addresses for scaling". A FAQ não traz uma frase de mínimo obrigatório; a UI usa "dimensionada em /26".

## Google Cloud
Fonte: https://cloud.google.com/vpc/docs/subnets (redireciona para docs.cloud.google.com; sem data na página)
- "the longest subnet mask that you can use is /29" / "The shortest subnet mask that you can use is /4" / "we recommend that you limit your maximum subnet size to /8" (a maioria das faixas /4–/7 falha em validações adicionais) → aviso `gcp_wide_range`.
- "Google Cloud uses the first two and last two IPv4 addresses in each subnet primary IPv4 address range" (rede, gateway padrão, penúltimo reservado para uso futuro, broadcast).
- Exceção documentada e **não modelada**: faixas secundárias — "Google Cloud lets you use all addresses in secondary IPv4 ranges."
- Faixas proibidas rejeitadas: 0.0.0.0/8, 127.0.0.0/8, 169.254.0.0/16, 224.0.0.0/4, 255.255.255.255/32 (a página também proíbe IPs públicos do Google — **não modelado**).

## OCI
Fontes: https://docs.oracle.com/en-us/iaas/Content/Network/Concepts/overview.htm e https://docs.oracle.com/en-us/iaas/Content/Network/Tasks/Overview_of_VCNs_and_Subnets.htm (sem data)
- "The allowable VCN size range is /16 to /30."
- "The Networking service reserves the first two IP addresses and the last one in each subnet's CIDR." (rede, gateway padrão da sub-rede, broadcast)
- **Nota:** as páginas consultadas não publicam uma faixa de prefixo específica para sub-redes. Como a sub-rede precisa caber na VCN, aplicamos /16–/30; /30 é também o menor tamanho que deixa 1 endereço utilizável após os 3 reservados. **Pendência:** confirmar com a referência de API/limites da Oracle.

## Cron (referência de semântica)
Fonte: cronie `src/entry.c` e `src/cron.c` (https://github.com/cronie-crond/cronie), crontab(5).
- Campo de dia iniciado por `*` (incluindo `*/n`) é "star"; se qualquer um dos dois campos de dia for star, a combinação é **E**; somente com ambos restritos é **OU**.
- Passo (`/n`) só é aceito após `*` ou intervalo `a-b` (ex.: `5/15` é rejeitado); `0` e `7` representam domingo.
