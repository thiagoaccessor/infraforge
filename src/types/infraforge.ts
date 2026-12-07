export type Language = 'pt-BR' | 'en';
export type ThemeMode = 'light' | 'dark';

export type ToolId =
  | 'ipv4-subnet'
  | 'cidr-overlap'
  | 'cloud-subnet'
  | 'base64'
  | 'json-yaml'
  | 'cron';

export type ToolCategory = 'networking' | 'data' | 'automation';

export interface ToolDefinition {
  id: ToolId;
  category: ToolCategory;
  keywords: string[];
}

export const TOOLS_REGISTRY: ToolDefinition[] = [
  {
    id: 'ipv4-subnet',
    category: 'networking',
    keywords: ['ipv4', 'subnet', 'cidr', 'mask', 'wildcard', 'broadcast', 'netmask', 'sub-rede', 'mascara', 'rede'],
  },
  {
    id: 'cidr-overlap',
    category: 'networking',
    keywords: ['cidr', 'overlap', 'peering', 'vpc', 'routing', 'supernet', 'subnet', 'conflito', 'sobreposicao', 'contencao'],
  },
  {
    id: 'cloud-subnet',
    category: 'networking',
    keywords: ['cloud', 'aws', 'azure', 'gcp', 'oci', 'vpc', 'vnet', 'vcn', 'reserved', 'reservado', 'nuvem'],
  },
  {
    id: 'base64',
    category: 'data',
    keywords: ['base64', 'utf8', 'utf-8', 'encode', 'decode', 'secret', 'kubernetes', 'codificar', 'decodificar'],
  },
  {
    id: 'json-yaml',
    category: 'data',
    keywords: ['json', 'yaml', 'yml', 'converter', 'manifest', 'k8s', 'helm', 'ansible', 'conversor', 'seguro'],
  },
  {
    id: 'cron',
    category: 'automation',
    keywords: ['cron', 'crontab', 'utc', 'schedule', 'unix', 'job', 'agendamento', 'execucoes'],
  },
];
