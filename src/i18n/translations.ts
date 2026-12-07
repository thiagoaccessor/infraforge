import type { Base64ErrorCode } from '../tools/base64';
import type { CloudSubnetWarning } from '../tools/cloud-subnet';
import type { CronErrorCode } from '../tools/cron';
import type { Ipv4Scope } from '../tools/ipv4-subnet';
import type { JsonYamlErrorCode } from '../tools/json-yaml';
import type { Language, ToolCategory, ToolId } from '../types/infraforge';

export interface TranslationBundle {
  app: {
    name: string;
    slogan: string;
    authorLabel: string;
    openSourceLabel: string;
    clientSideNotice: string;
    searchPlaceholder: string;
    noToolsFound: string;
    clearSearch: string;
    menuOpen: string;
    menuClose: string;
    themeLight: string;
    themeDark: string;
    switchToLight: string;
    switchToDark: string;
    languageLabel: string;
    skipToContent: string;
    navLabel: string;
    mobileNavLabel: string;
    homeLabel: string;
    dashboardTitle: string;
    dashboardIntro: string;
    dashboardPrivacy: string;
    openTool: string;
    notFoundTitle: string;
    notFoundBody: string;
    backToDashboard: string;
    crashTitle: string;
    crashBody: string;
    crashReset: string;
    categories: Record<ToolCategory, string>;
  };
  common: {
    examples: string;
    calculate: string;
    clear: string;
    copy: string;
    copied: string;
    copyAll: string;
    results: string;
    validationError: string;
    normalizedNotice: string;
    inputLabel: string;
    outputLabel: string;
    bytesLabel: string;
    charsLabel: string;
  };
  tools: Record<
    ToolId,
    {
      name: string;
      shortName: string;
      description: string;
    }
  >;
  ipv4: {
    cidrLabel: string;
    cidrPlaceholder: string;
    cidrHint: string;
    fields: {
      normalizedCidr: string;
      inputIp: string;
      subnetMask: string;
      wildcardMask: string;
      networkAddress: string;
      broadcastAddress: string;
      usableRange: string;
      totalAddresses: string;
      usableHosts: string;
      rangeScope: string;
      binaryBreakdown: string;
      binaryIp: string;
      binaryMask: string;
      binaryNetwork: string;
      binaryBroadcast: string;
    };
    hostModes: {
      standard: string;
      rfc3021_p2p: string;
      rfc_host_32: string;
    };
    broadcastNa31: string;
    broadcastNa32: string;
    scopes: Record<Ipv4Scope, string>;
    errors: {
      empty: string;
      format: string;
      ip: string;
      prefix: string;
    };
  };
  overlap: {
    cidrALabel: string;
    cidrBLabel: string;
    cidrAPlaceholder: string;
    cidrBPlaceholder: string;
    compareAction: string;
    swapAction: string;
    relations: {
      identical: string;
      a_contains_b: string;
      b_contains_a: string;
      disjoint: string;
    };
    relationDetails: {
      identical: string;
      a_contains_b: string;
      b_contains_a: string;
      disjoint: string;
    };
    networkAHeading: string;
    networkBHeading: string;
    overlapCidr: string;
    overlapRange: string;
    overlapAddresses: string;
    addressRange: string;
    totalAddresses: string;
    none: string;
    errorTargetPrefixA: string;
    errorTargetPrefixB: string;
    exampleLabels: {
      containment: string;
      disjoint: string;
      normalizedEqual: string;
    };
  };
  cloud: {
    providerLabel: string;
    cidrLabel: string;
    cidrPlaceholder: string;
    allowedRangeLabel: string;
    reservedIpsTitle: string;
    limitationsTitle: string;
    offsetCol: string;
    ipCol: string;
    purposeCol: string;
    usableIps: string;
    totalIps: string;
    reservedCount: string;
    usableRange: string;
    networkAddress: string;
    broadcastAddress: string;
    subnetMask: string;
    roles: {
      network: string;
      vpc_router: string;
      default_gateway: string;
      aws_dns: string;
      aws_future: string;
      azure_dns_1: string;
      azure_dns_2: string;
      gcp_future: string;
      broadcast: string;
    };
    providers: {
      aws: {
        name: string;
        platform: string;
        rules: string[];
      };
      azure: {
        name: string;
        platform: string;
        rules: string[];
      };
      gcp: {
        name: string;
        platform: string;
        rules: string[];
      };
      oci: {
        name: string;
        platform: string;
        rules: string[];
      };
    };
    prefixOutOfRange: (provider: string, actual: number, min: number, max: number) => string;
    prohibitedRange: (provider: string, range: string) => string;
    warnings: Record<CloudSubnetWarning, string>;
    minLabel: string;
    reviewedOn: (date: string) => string;
    sourcesLabel: string;
  };
  base64: {
    modeLabel: string;
    encodeMode: string;
    decodeMode: string;
    urlSafeOption: string;
    omitPaddingOption: string;
    ignoreWhitespaceOption: string;
    inputPlaceholderEncode: string;
    inputPlaceholderDecode: string;
    runEncode: string;
    runDecode: string;
    swapOutputToInput: string;
    notEncryptionNotice: string;
    exampleLabels: {
      k8sSecret: string;
      jsonHeader: string;
      decodePayload: string;
    };
    errors: Record<Base64ErrorCode, string>;
  };
  jsonYaml: {
    directionLabel: string;
    yamlToJson: string;
    jsonToYaml: string;
    indentLabel: string;
    convertAction: string;
    swapAction: string;
    securityPolicyTitle: string;
    securityPolicyItems: string[];
    limitLabel: string;
    inputPlaceholderYaml: string;
    inputPlaceholderJson: string;
    downloadAction: string;
    indentOption: (spaces: number) => string;
    exampleLabels: {
      k8sDeployment: string;
      terraformOutputs: string;
      unsafeTag: string;
      duplicateKeys: string;
    };
    errors: Record<JsonYamlErrorCode, string>;
  };
  cron: {
    expressionLabel: string;
    expressionPlaceholder: string;
    evaluateAction: string;
    builderTitle: string;
    fieldNames: {
      minute: string;
      hour: string;
      dom: string;
      month: string;
      dow: string;
    };
    fieldRanges: {
      minute: string;
      hour: string;
      dom: string;
      month: string;
      dow: string;
    };
    humanSummaryLabel: string;
    orSemanticsNote: string;
    nextExecutionsTitle: string;
    executionColIndex: string;
    executionColUtc: string;
    executionColIso: string;
    refreshNow: string;
    compatibilityNote: string;
    errors: Record<CronErrorCode, string>;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    app: {
      name: 'InfraForge',
      slogan: "The Infrastructure Engineer's Toolkit",
      authorLabel: 'Author: Thiago Accessor',
      openSourceLabel: 'Open Source · Client-Side Only',
      clientSideNotice: '100% browser-executed. No API keys, no telemetry, no external calls.',
      searchPlaceholder: 'Search tools...',
      noToolsFound: 'No tools match your search.',
      clearSearch: 'Clear search',
      menuOpen: 'Open navigation menu',
      menuClose: 'Close navigation menu',
      themeLight: 'Light',
      themeDark: 'Dark',
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
      languageLabel: 'Language',
      skipToContent: 'Skip to main content',
      navLabel: 'Tools',
      mobileNavLabel: 'Navigation',
      homeLabel: 'Dashboard',
      dashboardTitle: 'Infrastructure toolkit',
      dashboardIntro: 'Six focused utilities for Infrastructure, Cloud, SRE and DevOps work. Pick a tool to get started.',
      dashboardPrivacy: 'Everything runs locally in your browser: inputs are never sent to a server, logged or stored.',
      openTool: 'Open tool',
      notFoundTitle: 'Page not found',
      notFoundBody: 'This address does not match any InfraForge tool.',
      backToDashboard: 'Back to dashboard',
      crashTitle: 'Something went wrong',
      crashBody: 'This tool hit an unexpected error. No data left your browser. Reset the tool and try again.',
      crashReset: 'Reset tool',
      categories: {
        networking: 'Networking & Cloud',
        data: 'Encoding & Serialization',
        automation: 'Scheduling & Ops',
      },
    },
    common: {
      examples: 'Examples',
      calculate: 'Calculate',
      clear: 'Clear',
      copy: 'Copy',
      copied: 'Copied',
      copyAll: 'Copy summary',
      results: 'Results',
      validationError: 'Validation Error',
      normalizedNotice: 'Host bits were masked to normalize the network address.',
      inputLabel: 'Input',
      outputLabel: 'Output',
      bytesLabel: 'bytes',
      charsLabel: 'chars',
    },
    tools: {
      'ipv4-subnet': {
        name: 'IPv4 Subnet Calculator',
        shortName: 'IPv4 Subnet',
        description: 'Calculate CIDR ranges (/0–/32), netmask, wildcard, broadcast, and RFC 3021 /31 & /32 host handling.',
      },
      'cidr-overlap': {
        name: 'CIDR Overlap Checker',
        shortName: 'CIDR Overlap',
        description: 'Compare two normalized IPv4 CIDR blocks to verify equality, containment, or disjoint routing.',
      },
      'cloud-subnet': {
        name: 'Cloud Subnet Calculator',
        shortName: 'Cloud Subnets',
        description: 'Compute usable IPs and provider-reserved addresses for AWS, Azure, GCP, and OCI with documented limits.',
      },
      base64: {
        name: 'Base64 UTF-8 Encoder / Decoder',
        shortName: 'Base64 UTF-8',
        description: 'Encode and strictly decode UTF-8 payloads with alphabet, padding, and malformed byte validation.',
      },
      'json-yaml': {
        name: 'Secure JSON / YAML Converter',
        shortName: 'JSON / YAML',
        description: 'Bidirectional converter with 256 KiB cap, unsafe tag rejection, duplicate key checks, and alias limits.',
      },
      cron: {
        name: 'Unix Cron Generator (UTC)',
        shortName: 'Cron UTC',
        description: 'Build and validate 5-field Unix cron expressions with plain-language summary and next 5 UTC runs.',
      },
    },
    ipv4: {
      cidrLabel: 'IPv4 CIDR Notation',
      cidrPlaceholder: 'e.g. 192.168.10.42/24',
      cidrHint: 'Enter an IPv4 address and prefix length between /0 and /32.',
      fields: {
        normalizedCidr: 'Normalized CIDR',
        inputIp: 'Input IPv4 Address',
        subnetMask: 'Subnet Mask',
        wildcardMask: 'Wildcard Mask',
        networkAddress: 'Network Address',
        broadcastAddress: 'Broadcast Address',
        usableRange: 'Usable Host Range',
        totalAddresses: 'Total Addresses',
        usableHosts: 'Usable Hosts',
        rangeScope: 'RFC Classification',
        binaryBreakdown: '32-Bit Binary Breakdown',
        binaryIp: 'Input IP',
        binaryMask: 'Subnet Mask',
        binaryNetwork: 'Network',
        binaryBroadcast: 'Broadcast',
      },
      hostModes: {
        standard: 'Standard IPv4 subnet (network and broadcast excluded from host count).',
        rfc3021_p2p: 'RFC 3021 /31 point-to-point link: both addresses are usable hosts; no broadcast address.',
        rfc_host_32: 'Host route (/32): single IPv4 host address; no broadcast address.',
      },
      broadcastNa31: 'N/A (RFC 3021 point-to-point)',
      broadcastNa32: 'N/A (Single host /32)',
      scopes: {
        rfc1918: 'Private Network (RFC 1918)',
        cgnat: 'Shared Address Space / CGNAT (RFC 6598)',
        loopback: 'Loopback (RFC 1122)',
        link_local: 'Link-Local (RFC 3927)',
        multicast: 'Multicast (RFC 5771)',
        documentation: 'Documentation / Test-Net (RFC 5737)',
        default_route: 'Default Route / Unspecified (/0)',
        public: 'Public / Routable IPv4 Space',
        this_network: '"This network" (RFC 791 / RFC 6890)',
        benchmarking: 'Benchmarking (RFC 2544)',
        reserved: 'Reserved / IETF Special Purpose (RFC 6890)',
        limited_broadcast: 'Limited Broadcast (RFC 919)',
        mixed: 'Mixed: spans public and special-purpose ranges',
      },
      errors: {
        empty: 'Enter an IPv4 CIDR block (for example, 10.0.0.0/24).',
        format: 'CIDR must contain one IPv4 address and a slash prefix (example: 192.168.1.0/24).',
        ip: 'Invalid IPv4 address. Use four decimal octets between 0 and 255 without leading zeros.',
        prefix: 'Invalid CIDR prefix. Must be an integer from 0 to 32.',
      },
    },
    overlap: {
      cidrALabel: 'Network A (CIDR)',
      cidrBLabel: 'Network B (CIDR)',
      cidrAPlaceholder: 'e.g. 10.10.0.0/16',
      cidrBPlaceholder: 'e.g. 10.10.24.0/22',
      compareAction: 'Compare CIDRs',
      swapAction: 'Swap A / B',
      relations: {
        identical: 'Identical Networks',
        a_contains_b: 'Network A Contains Network B',
        b_contains_a: 'Network B Contains Network A',
        disjoint: 'Disjoint (No Overlap)',
      },
      relationDetails: {
        identical: 'After normalization, both CIDR blocks represent the exact same IPv4 address space.',
        a_contains_b: 'Network B is a subnet inside Network A. All addresses in B overlap with A.',
        b_contains_a: 'Network A is a subnet inside Network B. All addresses in A overlap with B.',
        disjoint: 'The two normalized CIDR ranges share zero IP addresses and will not collide in routing or peering.',
      },
      networkAHeading: 'Normalized Network A',
      networkBHeading: 'Normalized Network B',
      overlapCidr: 'Overlapping Block',
      overlapRange: 'Overlapping Range',
      overlapAddresses: 'Overlapping IPs',
      addressRange: 'Address Range',
      totalAddresses: 'Total IPs',
      none: 'None',
      errorTargetPrefixA: 'Network A:',
      errorTargetPrefixB: 'Network B:',
      exampleLabels: {
        containment: 'Containment',
        disjoint: 'Disjoint',
        normalizedEqual: 'Equal after normalization',
      },
    },
    cloud: {
      providerLabel: 'Cloud Provider',
      cidrLabel: 'Subnet CIDR',
      cidrPlaceholder: 'e.g. 10.0.1.0/24',
      allowedRangeLabel: 'Allowed IPv4 Prefix',
      reservedIpsTitle: 'Provider-Reserved Addresses',
      limitationsTitle: 'Documented Rules, Limits & Exceptions',
      offsetCol: 'Offset',
      ipCol: 'Reserved IP',
      purposeCol: 'Documented Role',
      usableIps: 'Usable IPs',
      totalIps: 'Total IPs',
      reservedCount: 'Reserved IPs',
      usableRange: 'Usable IP Range',
      networkAddress: 'Network Address',
      broadcastAddress: 'Broadcast Address',
      subnetMask: 'Subnet Mask',
      roles: {
        network: 'Network address (subnet base)',
        vpc_router: 'VPC router',
        default_gateway: 'Default gateway',
        aws_dns: 'Amazon-provided DNS server',
        aws_future: 'Reserved by AWS for future use',
        azure_dns_1: 'Mapped to Azure DNS IP (1)',
        azure_dns_2: 'Mapped to Azure DNS IP (2)',
        gcp_future: 'Reserved by Google Cloud (second-to-last IP)',
        broadcast: 'Network broadcast address',
      },
      providers: {
        aws: {
          name: 'AWS',
          platform: 'Amazon VPC',
          rules: [
            'The allowed IPv4 subnet CIDR block size is between /28 and /16.',
            'AWS reserves the first four and the last IP address of each subnet: +0 (network), +1 (VPC router), +2 (DNS), +3 (future use) and the last IP (broadcast; broadcast is not supported in a VPC).',
            'The smallest AWS subnet (/28) provides 16 total IPs and 11 usable IPs.',
            'Exception: with BYOIP address ranges, AWS documents that all addresses, including the first and last, can be used. This calculator models standard subnets only.',
          ],
        },
        azure: {
          name: 'Azure',
          platform: 'Azure Virtual Network (VNet)',
          rules: [
            'The smallest supported IPv4 subnet is /29 (3 usable IPs) and the largest is /2.',
            'Azure reserves the first four and the last address of each subnet: +0 (network), +1 (default gateway), +2 and +3 (Azure DNS mapping) and the last IP (broadcast).',
            'Exception — GatewaySubnet: /29 is accepted only for the Basic VPN gateway SKU; all other SKUs require /27 or larger.',
            'Exception — AzureBastionSubnet must be /26 or larger; AzureFirewallSubnet is sized /26 for scaling.',
          ],
        },
        gcp: {
          name: 'GCP',
          platform: 'Google Cloud VPC (Primary Range)',
          rules: [
            'Primary IPv4 ranges accept masks from /4 to /29; Google recommends limiting subnets to /8, because most larger ranges fail additional validation.',
            'Google Cloud uses the first two and last two addresses of every primary IPv4 range: +0 (network), +1 (default gateway), second-to-last (reserved for future use) and last (broadcast).',
            'Exception: secondary IPv4 ranges (e.g. GKE pods/services) have no reserved addresses — all addresses are usable. This calculator models primary ranges only.',
            'Prohibited ranges are rejected: 0.0.0.0/8, 127.0.0.0/8, 169.254.0.0/16, 224.0.0.0/4 and 255.255.255.255/32.',
          ],
        },
        oci: {
          name: 'OCI',
          platform: 'Oracle Cloud Infrastructure VCN',
          rules: [
            'The allowed VCN size range is /16 to /30. Oracle does not publish a separate subnet range; since a subnet must fit inside its VCN, /16–/30 is applied here.',
            'OCI reserves the first two and the last address of each subnet: +0 (network), +1 (subnet default gateway) and the last IP (broadcast).',
            'The smallest subnet (/30) yields 4 total IPs and 1 usable IP.',
          ],
        },
      },
      prefixOutOfRange: (provider, actual, min, max) =>
        `${provider} only supports IPv4 subnet prefixes from /${min} to /${max}. Received /${actual}.`,
      prohibitedRange: (provider, range) =>
        `${provider} does not allow subnets that overlap the prohibited range ${range}.`,
      warnings: {
        gcp_wide_range:
          'Ranges wider than /8 are accepted by the /4 limit, but Google recommends /8 at most: most of them fail additional validation.',
      },
      minLabel: 'min',
      reviewedOn: (date) => `Rules reviewed against official documentation on ${date}.`,
      sourcesLabel: 'Official sources',
    },
    base64: {
      modeLabel: 'Operation',
      encodeMode: 'Encode (UTF-8 → Base64)',
      decodeMode: 'Decode (Base64 → UTF-8)',
      urlSafeOption: 'URL-safe alphabet (- and _)',
      omitPaddingOption: 'Omit trailing = padding',
      ignoreWhitespaceOption: 'Ignore line breaks & whitespace',
      inputPlaceholderEncode: 'Enter UTF-8 text, credentials, or config snippets...',
      inputPlaceholderDecode: 'Enter Base64 payload to validate and decode as UTF-8...',
      runEncode: 'Encode UTF-8',
      runDecode: 'Decode UTF-8',
      swapOutputToInput: 'Use output as input',
      notEncryptionNotice:
        'Base64 is an encoding, not encryption: anyone can decode it. Do not treat Base64 as a way to protect secrets.',
      exampleLabels: {
        k8sSecret: 'Kubernetes Secret value (UTF-8)',
        jsonHeader: 'JSON payload',
        decodePayload: 'Decode UTF-8 payload',
      },
      errors: {
        too_large: 'Input exceeds the 256 KiB (262,144 bytes) limit.',
        empty: 'Provide an input string before running the operation.',
        invalid_chars: 'Input contains characters outside the selected Base64 alphabet.',
        invalid_length: 'Invalid Base64 length. Unpadded standard Base64 or length mod 4 = 1 cannot be decoded.',
        invalid_padding: 'Invalid Base64 padding. Equals signs (=) may only appear once or twice at the end, and unused trailing bits must be zero.',
        invalid_utf8: 'Decoded bytes do not form a valid UTF-8 character sequence.',
      },
    },
    jsonYaml: {
      directionLabel: 'Direction',
      yamlToJson: 'YAML → JSON',
      jsonToYaml: 'JSON → YAML',
      indentLabel: 'Indentation',
      convertAction: 'Convert',
      swapAction: 'Swap direction',
      securityPolicyTitle: 'Active Safety Guards',
      securityPolicyItems: [
        'Maximum payload size enforced at 256 KiB (262,144 bytes UTF-8).',
        'Rejects custom or executable YAML tags (only YAML core/JSON types allowed).',
        'Rejects duplicate mapping/object keys in both YAML and JSON.',
        'Caps YAML aliases (max 25) and expanded node count (max 10,000) to prevent alias bombs.',
        'Limits nesting depth to 100 levels to prevent stack exhaustion.',
      ],
      limitLabel: 'Max 256 KiB',
      inputPlaceholderYaml: 'Paste YAML manifest (e.g. Kubernetes, Helm, GitHub Actions)...',
      inputPlaceholderJson: 'Paste JSON payload...',
      downloadAction: 'Download',
      indentOption: (spaces) => `${spaces} spaces`,
      exampleLabels: {
        k8sDeployment: 'Kubernetes Deployment (YAML → JSON)',
        terraformOutputs: 'Terraform outputs (JSON → YAML)',
        unsafeTag: 'Reject unsafe tag (!!js/function)',
        duplicateKeys: 'Reject duplicate keys',
      },
      errors: {
        nesting_too_deep: 'Nesting is deeper than the 100-level safety limit.',
        empty: 'Enter JSON or YAML content to convert.',
        payload_too_large: 'Input exceeds the 256 KiB (262,144 bytes) safety limit.',
        unsafe_tag: 'Rejected unsafe or non-core YAML tag. Only standard JSON/core YAML types are permitted.',
        duplicate_key: 'Duplicate key detected. Duplicate keys are rejected to avoid silent overwrites.',
        alias_expansion_limit: 'Excessive YAML alias usage or expansion detected (Billion Laughs protection triggered).',
        non_finite_number: 'Non-finite numbers (NaN, Infinity) cannot be represented in valid JSON.',
        non_scalar_key: 'Complex/non-scalar YAML mapping keys cannot be safely converted to JSON objects.',
        syntax_error: 'Syntax error while parsing input.',
        output_too_large: 'Converted output exceeds the 256 KiB safety limit.',
      },
    },
    cron: {
      expressionLabel: '5-Field Unix Cron Expression',
      expressionPlaceholder: 'e.g. */15 * * * *',
      evaluateAction: 'Evaluate Cron',
      builderTitle: 'Field Breakdown',
      fieldNames: {
        minute: 'Minute',
        hour: 'Hour',
        dom: 'Day (Month)',
        month: 'Month',
        dow: 'Day (Week)',
      },
      fieldRanges: {
        minute: '0–59',
        hour: '0–23',
        dom: '1–31',
        month: '1–12 / JAN–DEC',
        dow: '0–7 / SUN–SAT',
      },
      humanSummaryLabel: 'Schedule Description',
      orSemanticsNote:
        'Unix cron (Vixie/cronie) rule: when both Day of Month and Day of Week are restricted (neither starts with *), the job runs when EITHER matches.',
      nextExecutionsTitle: 'Next 5 Executions (UTC)',
      executionColIndex: '#',
      executionColUtc: 'UTC Timestamp',
      executionColIso: 'ISO-8601 UTC',
      refreshNow: 'Recompute from now (UTC)',
      compatibilityNote:
        'Follows Unix cron (Vixie/cronie) five-field syntax. Not compatible with Quartz or AWS EventBridge expressions.',
      errors: {
        empty: 'Enter a 5-field Unix cron expression.',
        field_count: 'Standard Unix cron requires exactly 5 whitespace-separated fields (minute hour day-of-month month day-of-week).',
        invalid_minute: 'Invalid Minute field (allowed: 0–59, *, */n, ranges a-b[/n], lists).',
        invalid_hour: 'Invalid Hour field (allowed: 0–23, *, */, ranges, lists).',
        invalid_dom: 'Invalid Day-of-Month field (allowed: 1–31, *, */, ranges, lists).',
        invalid_month: 'Invalid Month field (allowed: 1–12 or JAN–DEC).',
        invalid_dow: 'Invalid Day-of-Week field (allowed: 0–7 or SUN–SAT; 0 and 7 represent Sunday).',
        unreachable_schedule: 'No valid UTC calendar date matches this Day-of-Month and Month combination.',
      },
    },
  },
  'pt-BR': {
    app: {
      name: 'InfraForge',
      slogan: "The Infrastructure Engineer's Toolkit",
      authorLabel: 'Autoria: Thiago Accessor',
      openSourceLabel: 'Open Source · 100% Local',
      clientSideNotice: 'Executado inteiramente no navegador. Sem API keys, telemetria ou chamadas externas.',
      searchPlaceholder: 'Buscar ferramentas...',
      noToolsFound: 'Nenhuma ferramenta encontrada para sua busca.',
      clearSearch: 'Limpar busca',
      menuOpen: 'Abrir menu de navegação',
      menuClose: 'Fechar menu de navegação',
      themeLight: 'Claro',
      themeDark: 'Escuro',
      switchToLight: 'Mudar para tema claro',
      switchToDark: 'Mudar para tema escuro',
      languageLabel: 'Idioma',
      skipToContent: 'Ir para o conteúdo principal',
      navLabel: 'Ferramentas',
      mobileNavLabel: 'Navegação',
      homeLabel: 'Painel',
      dashboardTitle: 'Kit de ferramentas de infraestrutura',
      dashboardIntro: 'Seis utilitários objetivos para Infraestrutura, Cloud, SRE e DevOps. Escolha uma ferramenta para começar.',
      dashboardPrivacy: 'Tudo é executado localmente no seu navegador: as entradas nunca são enviadas a servidores, registradas ou armazenadas.',
      openTool: 'Abrir ferramenta',
      notFoundTitle: 'Página não encontrada',
      notFoundBody: 'Este endereço não corresponde a nenhuma ferramenta do InfraForge.',
      backToDashboard: 'Voltar ao painel',
      crashTitle: 'Algo deu errado',
      crashBody: 'Esta ferramenta encontrou um erro inesperado. Nenhum dado saiu do seu navegador. Reinicie a ferramenta e tente novamente.',
      crashReset: 'Reiniciar ferramenta',
      categories: {
        networking: 'Redes & Cloud',
        data: 'Codificação & Dados',
        automation: 'Agendamento & Ops',
      },
    },
    common: {
      examples: 'Exemplos',
      calculate: 'Calcular',
      clear: 'Limpar',
      copy: 'Copiar',
      copied: 'Copiado',
      copyAll: 'Copiar resumo',
      results: 'Resultados',
      validationError: 'Erro de validação',
      normalizedNotice: 'Bits de host foram zerados para normalizar o endereço de rede.',
      inputLabel: 'Entrada',
      outputLabel: 'Saída',
      bytesLabel: 'bytes',
      charsLabel: 'caracteres',
    },
    tools: {
      'ipv4-subnet': {
        name: 'Calculadora de Sub-rede IPv4',
        shortName: 'Sub-rede IPv4',
        description: 'Calcula faixas CIDR (/0–/32), máscara, wildcard, broadcast e trata /31 (RFC 3021) e /32 corretamente.',
      },
      'cidr-overlap': {
        name: 'Verificador de Sobreposição CIDR',
        shortName: 'Sobreposição CIDR',
        description: 'Compara dois blocos CIDR normalizados indicando igualdade, contenção ou disjunção de rotas.',
      },
      'cloud-subnet': {
        name: 'Calculadora de Sub-rede Cloud',
        shortName: 'Sub-redes Cloud',
        description: 'Calcula IPs utilizáveis e reservados na AWS, Azure, GCP e OCI com regras e exceções documentadas.',
      },
      base64: {
        name: 'Codificador / Decodificador Base64 UTF-8',
        shortName: 'Base64 UTF-8',
        description: 'Codifica e decodifica payloads UTF-8 com validação estrita de alfabeto, padding e bytes inválidos.',
      },
      'json-yaml': {
        name: 'Conversor JSON / YAML Seguro',
        shortName: 'JSON / YAML',
        description: 'Conversor bidirecional com limite de 256 KiB, bloqueio de tags inseguras, duplicatas e aliases excessivos.',
      },
      cron: {
        name: 'Gerador Cron Unix (UTC)',
        shortName: 'Cron UTC',
        description: 'Valida expressões cron Unix de cinco campos, gera descrição clara e lista as próximas 5 execuções em UTC.',
      },
    },
    ipv4: {
      cidrLabel: 'Notação CIDR IPv4',
      cidrPlaceholder: 'ex.: 192.168.10.42/24',
      cidrHint: 'Informe um endereço IPv4 e prefixo entre /0 e /32.',
      fields: {
        normalizedCidr: 'CIDR Normalizado',
        inputIp: 'Endereço IPv4 Informado',
        subnetMask: 'Máscara de Sub-rede',
        wildcardMask: 'Máscara Wildcard',
        networkAddress: 'Endereço de Rede',
        broadcastAddress: 'Endereço de Broadcast',
        usableRange: 'Intervalo de Hosts Utilizáveis',
        totalAddresses: 'Total de Endereços',
        usableHosts: 'Hosts Utilizáveis',
        rangeScope: 'Classificação RFC',
        binaryBreakdown: 'Representação Binária (32 bits)',
        binaryIp: 'IP Informado',
        binaryMask: 'Máscara',
        binaryNetwork: 'Rede',
        binaryBroadcast: 'Broadcast',
      },
      hostModes: {
        standard: 'Sub-rede IPv4 padrão (rede e broadcast excluídos da contagem de hosts).',
        rfc3021_p2p: 'Link ponto a ponto /31 (RFC 3021): ambos os endereços são hosts utilizáveis; sem broadcast.',
        rfc_host_32: 'Rota de host (/32): endereço IPv4 único; sem endereço de broadcast.',
      },
      broadcastNa31: 'N/A (RFC 3021 ponto a ponto)',
      broadcastNa32: 'N/A (Host único /32)',
      scopes: {
        rfc1918: 'Rede Privada (RFC 1918)',
        cgnat: 'Espaço Compartilhado / CGNAT (RFC 6598)',
        loopback: 'Loopback (RFC 1122)',
        link_local: 'Link-Local (RFC 3927)',
        multicast: 'Multicast (RFC 5771)',
        documentation: 'Documentação / Test-Net (RFC 5737)',
        default_route: 'Rota Padrão / Não Especificado (/0)',
        public: 'Espaço IPv4 Público / Roteável',
        this_network: '"Esta rede" (RFC 791 / RFC 6890)',
        benchmarking: 'Benchmarking (RFC 2544)',
        reserved: 'Reservado / Uso Especial IETF (RFC 6890)',
        limited_broadcast: 'Broadcast Limitado (RFC 919)',
        mixed: 'Misto: abrange faixas públicas e de uso especial',
      },
      errors: {
        empty: 'Informe um bloco CIDR IPv4 (por exemplo, 10.0.0.0/24).',
        format: 'O CIDR deve conter um endereço IPv4 e barra com prefixo (exemplo: 192.168.1.0/24).',
        ip: 'Endereço IPv4 inválido. Use quatro octetos decimais de 0 a 255 sem zeros à esquerda.',
        prefix: 'Prefixo CIDR inválido. Deve ser um número inteiro entre 0 e 32.',
      },
    },
    overlap: {
      cidrALabel: 'Rede A (CIDR)',
      cidrBLabel: 'Rede B (CIDR)',
      cidrAPlaceholder: 'ex.: 10.10.0.0/16',
      cidrBPlaceholder: 'ex.: 10.10.24.0/22',
      compareAction: 'Comparar CIDRs',
      swapAction: 'Inverter A / B',
      relations: {
        identical: 'Redes Idênticas',
        a_contains_b: 'Rede A Contém a Rede B',
        b_contains_a: 'Rede B Contém a Rede A',
        disjoint: 'Disjuntas (Sem Sobreposição)',
      },
      relationDetails: {
        identical: 'Após a normalização, ambos os blocos CIDR representam exatamente o mesmo espaço de endereços IPv4.',
        a_contains_b: 'A Rede B é uma sub-rede contida na Rede A. Todos os IPs de B se sobrepõem a A.',
        b_contains_a: 'A Rede A é uma sub-rede contida na Rede B. Todos os IPs de A se sobrepõem a B.',
        disjoint: 'As duas faixas CIDR normalizadas não compartilham nenhum endereço IP e não colidem em roteamento ou peering.',
      },
      networkAHeading: 'Rede A Normalizada',
      networkBHeading: 'Rede B Normalizada',
      overlapCidr: 'Bloco Sobreposto',
      overlapRange: 'Intervalo Sobreposto',
      overlapAddresses: 'IPs Sobrepostos',
      addressRange: 'Intervalo de Endereços',
      totalAddresses: 'Total de IPs',
      none: 'Nenhum',
      errorTargetPrefixA: 'Rede A:',
      errorTargetPrefixB: 'Rede B:',
      exampleLabels: {
        containment: 'Contenção',
        disjoint: 'Disjuntas',
        normalizedEqual: 'Iguais após normalização',
      },
    },
    cloud: {
      providerLabel: 'Provedor Cloud',
      cidrLabel: 'CIDR da Sub-rede',
      cidrPlaceholder: 'ex.: 10.0.1.0/24',
      allowedRangeLabel: 'Prefixo IPv4 Permitido',
      reservedIpsTitle: 'Endereços Reservados pelo Provedor',
      limitationsTitle: 'Regras, Limitações e Exceções Documentadas',
      offsetCol: 'Posição',
      ipCol: 'IP Reservado',
      purposeCol: 'Função Documentada',
      usableIps: 'IPs Utilizáveis',
      totalIps: 'Total de IPs',
      reservedCount: 'IPs Reservados',
      usableRange: 'Intervalo Utilizável',
      networkAddress: 'Endereço de Rede',
      broadcastAddress: 'Endereço de Broadcast',
      subnetMask: 'Máscara de Sub-rede',
      roles: {
        network: 'Endereço de rede (base da sub-rede)',
        vpc_router: 'Roteador da VPC',
        default_gateway: 'Gateway padrão',
        aws_dns: 'Servidor DNS fornecido pela Amazon',
        aws_future: 'Reservado pela AWS para uso futuro',
        azure_dns_1: 'Mapeado para IP DNS do Azure (1)',
        azure_dns_2: 'Mapeado para IP DNS do Azure (2)',
        gcp_future: 'Reservado pelo Google Cloud (penúltimo IP)',
        broadcast: 'Endereço de broadcast da rede',
      },
      providers: {
        aws: {
          name: 'AWS',
          platform: 'Amazon VPC',
          rules: [
            'O tamanho permitido de bloco CIDR IPv4 para sub-rede vai de /28 a /16.',
            'A AWS reserva os quatro primeiros e o último endereço de cada sub-rede: +0 (rede), +1 (roteador da VPC), +2 (DNS), +3 (uso futuro) e o último IP (broadcast; broadcast não é suportado na VPC).',
            'A menor sub-rede na AWS (/28) possui 16 IPs totais e 11 IPs utilizáveis.',
            'Exceção: em faixas BYOIP, a AWS documenta que todos os endereços, inclusive o primeiro e o último, podem ser usados. Esta calculadora modela apenas sub-redes padrão.',
          ],
        },
        azure: {
          name: 'Azure',
          platform: 'Azure Virtual Network (VNet)',
          rules: [
            'A menor sub-rede IPv4 suportada é /29 (3 IPs utilizáveis) e a maior é /2.',
            'O Azure reserva os quatro primeiros e o último endereço de cada sub-rede: +0 (rede), +1 (gateway padrão), +2 e +3 (mapeamento do DNS do Azure) e o último IP (broadcast).',
            'Exceção — GatewaySubnet: /29 é aceito apenas no SKU Basic do VPN Gateway; os demais SKUs exigem /27 ou maior.',
            'Exceção — AzureBastionSubnet deve ser /26 ou maior; AzureFirewallSubnet é dimensionada em /26 para escalabilidade.',
          ],
        },
        gcp: {
          name: 'GCP',
          platform: 'Google Cloud VPC (Faixa Primária)',
          rules: [
            'Faixas primárias IPv4 aceitam máscaras de /4 a /29; o Google recomenda limitar sub-redes a /8, pois a maioria das faixas maiores falha em validações adicionais.',
            'O Google Cloud usa os dois primeiros e os dois últimos endereços de toda faixa primária IPv4: +0 (rede), +1 (gateway padrão), penúltimo (reservado para uso futuro) e último (broadcast).',
            'Exceção: faixas IPv4 secundárias (ex.: pods/serviços GKE) não têm endereços reservados — todos são utilizáveis. Esta calculadora modela apenas faixas primárias.',
            'Faixas proibidas são rejeitadas: 0.0.0.0/8, 127.0.0.0/8, 169.254.0.0/16, 224.0.0.0/4 e 255.255.255.255/32.',
          ],
        },
        oci: {
          name: 'OCI',
          platform: 'Oracle Cloud Infrastructure VCN',
          rules: [
            'O tamanho permitido de VCN vai de /16 a /30. A Oracle não publica uma faixa separada para sub-redes; como a sub-rede deve caber na VCN, aplica-se /16–/30.',
            'A OCI reserva os dois primeiros e o último endereço de cada sub-rede: +0 (rede), +1 (gateway padrão da sub-rede) e o último IP (broadcast).',
            'A menor sub-rede (/30) oferece 4 IPs totais e 1 IP utilizável.',
          ],
        },
      },
      prefixOutOfRange: (provider, actual, min, max) =>
        `${provider} aceita apenas prefixos de sub-rede IPv4 de /${min} até /${max}. Recebido /${actual}.`,
      prohibitedRange: (provider, range) =>
        `${provider} não permite sub-redes que se sobreponham à faixa proibida ${range}.`,
      warnings: {
        gcp_wide_range:
          'Faixas maiores que /8 são aceitas pelo limite /4, mas o Google recomenda no máximo /8: a maioria delas falha em validações adicionais.',
      },
      minLabel: 'mín.',
      reviewedOn: (date) => `Regras revisadas na documentação oficial em ${date}.`,
      sourcesLabel: 'Fontes oficiais',
    },
    base64: {
      modeLabel: 'Operação',
      encodeMode: 'Codificar (UTF-8 → Base64)',
      decodeMode: 'Decodificar (Base64 → UTF-8)',
      urlSafeOption: 'Alfabeto URL-safe (- e _)',
      omitPaddingOption: 'Omitir padding = final',
      ignoreWhitespaceOption: 'Ignorar quebras de linha e espaços',
      inputPlaceholderEncode: 'Digite texto UTF-8, credenciais ou trechos de configuração...',
      inputPlaceholderDecode: 'Cole um payload Base64 para validar e decodificar em UTF-8...',
      runEncode: 'Codificar UTF-8',
      runDecode: 'Decodificar UTF-8',
      swapOutputToInput: 'Enviar saída para entrada',
      notEncryptionNotice:
        'Base64 é uma codificação, não criptografia: qualquer pessoa pode decodificá-la. Não use Base64 para proteger segredos.',
      exampleLabels: {
        k8sSecret: 'Valor de Secret Kubernetes (UTF-8)',
        jsonHeader: 'Payload JSON',
        decodePayload: 'Decodificar payload UTF-8',
      },
      errors: {
        too_large: 'A entrada ultrapassa o limite de 256 KiB (262.144 bytes).',
        empty: 'Informe um texto de entrada antes de executar a operação.',
        invalid_chars: 'A entrada contém caracteres fora do alfabeto Base64 selecionado.',
        invalid_length: 'Comprimento Base64 inválido. Base64 padrão sem padding ou comprimento mod 4 = 1 não é decodificável.',
        invalid_padding: 'Padding Base64 inválido. O caractere (=) só pode aparecer 1 ou 2 vezes no final e os bits finais não usados devem ser zero.',
        invalid_utf8: 'Os bytes decodificados não formam uma sequência UTF-8 válida.',
      },
    },
    jsonYaml: {
      directionLabel: 'Direção',
      yamlToJson: 'YAML → JSON',
      jsonToYaml: 'JSON → YAML',
      indentLabel: 'Indentação',
      convertAction: 'Converter',
      swapAction: 'Inverter direção',
      securityPolicyTitle: 'Proteções de Segurança Ativas',
      securityPolicyItems: [
        'Limite máximo de payload fixado em 256 KiB (262.144 bytes UTF-8).',
        'Rejeita tags YAML customizadas ou executáveis (apenas tipos padrão JSON/core).',
        'Rejeita chaves duplicadas tanto em YAML quanto em JSON.',
        'Limita aliases YAML (máx. 25) e nós expandidos (máx. 10.000) contra bombas de expansão.',
        'Limita a profundidade de aninhamento a 100 níveis para evitar estouro de pilha.',
      ],
      limitLabel: 'Máx. 256 KiB',
      inputPlaceholderYaml: 'Cole um manifesto YAML (Kubernetes, Helm, GitHub Actions)...',
      inputPlaceholderJson: 'Cole um payload JSON...',
      downloadAction: 'Baixar',
      indentOption: (spaces) => `${spaces} espaços`,
      exampleLabels: {
        k8sDeployment: 'Deployment Kubernetes (YAML → JSON)',
        terraformOutputs: 'Outputs Terraform (JSON → YAML)',
        unsafeTag: 'Rejeitar tag insegura (!!js/function)',
        duplicateKeys: 'Rejeitar chaves duplicadas',
      },
      errors: {
        nesting_too_deep: 'O aninhamento ultrapassa o limite de segurança de 100 níveis.',
        empty: 'Informe conteúdo JSON ou YAML para converter.',
        payload_too_large: 'A entrada ultrapassa o limite de segurança de 256 KiB (262.144 bytes).',
        unsafe_tag: 'Tag YAML insegura ou não-padrão rejeitada. Apenas tipos padrão JSON/core são permitidos.',
        duplicate_key: 'Chave duplicada detectada. Chaves repetidas são rejeitadas para evitar sobrescrita silenciosa.',
        alias_expansion_limit: 'Uso ou expansão excessiva de aliases YAML detectada (proteção contra alias bomb).',
        non_finite_number: 'Números não finitos (NaN, Infinity) não são válidos em JSON.',
        non_scalar_key: 'Chaves de mapeamento YAML complexas/não escalares não podem ser convertidas com segurança para JSON.',
        syntax_error: 'Erro de sintaxe ao analisar a entrada.',
        output_too_large: 'A saída convertida ultrapassa o limite de segurança de 256 KiB.',
      },
    },
    cron: {
      expressionLabel: 'Expressão Cron Unix (5 campos)',
      expressionPlaceholder: 'ex.: */15 * * * *',
      evaluateAction: 'Avaliar Cron',
      builderTitle: 'Campos da Expressão',
      fieldNames: {
        minute: 'Minuto',
        hour: 'Hora',
        dom: 'Dia (Mês)',
        month: 'Mês',
        dow: 'Dia (Semana)',
      },
      fieldRanges: {
        minute: '0–59',
        hour: '0–23',
        dom: '1–31',
        month: '1–12 / JAN–DEC',
        dow: '0–7 / SUN–SAT',
      },
      humanSummaryLabel: 'Descrição do Agendamento',
      orSemanticsNote:
        'Regra do cron Unix (Vixie/cronie): quando Dia do Mês e Dia da Semana são restritos (nenhum começa com *), a execução ocorre se QUALQUER UM dos dois coincidir (OU lógico).',
      nextExecutionsTitle: 'Próximas 5 Execuções (UTC)',
      executionColIndex: '#',
      executionColUtc: 'Horário UTC',
      executionColIso: 'ISO-8601 UTC',
      refreshNow: 'Recalcular a partir de agora (UTC)',
      compatibilityNote:
        'Segue a sintaxe de cinco campos do cron Unix (Vixie/cronie). Não é compatível com expressões Quartz ou AWS EventBridge.',
      errors: {
        empty: 'Informe uma expressão cron Unix de 5 campos.',
        field_count: 'O cron Unix padrão exige exatamente 5 campos separados por espaço (minuto hora dia-do-mês mês dia-da-semana).',
        invalid_minute: 'Campo Minuto inválido (permitido: 0–59, *, */n, intervalos a-b[/n], listas).',
        invalid_hour: 'Campo Hora inválido (permitido: 0–23, *, */, intervalos, listas).',
        invalid_dom: 'Campo Dia do Mês inválido (permitido: 1–31, *, */, intervalos, listas).',
        invalid_month: 'Campo Mês inválido (permitido: 1–12 ou JAN–DEC).',
        invalid_dow: 'Campo Dia da Semana inválido (permitido: 0–7 ou SUN–SAT; 0 e 7 representam Domingo).',
        unreachable_schedule: 'Nenhuma data válida do calendário UTC corresponde a esta combinação de Dia do Mês e Mês.',
      },
    },
  },
};
