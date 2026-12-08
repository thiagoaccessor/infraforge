import { Binary, Clock, Cloud, FileCode2, GitCompareArrows, Network } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ToolId } from '../types/infraforge';

export const TOOL_ICONS: Record<ToolId, ReactNode> = {
  'ipv4-subnet': <Network className="w-4 h-4 shrink-0" aria-hidden="true" />,
  'cidr-overlap': <GitCompareArrows className="w-4 h-4 shrink-0" aria-hidden="true" />,
  'cloud-subnet': <Cloud className="w-4 h-4 shrink-0" aria-hidden="true" />,
  base64: <Binary className="w-4 h-4 shrink-0" aria-hidden="true" />,
  'json-yaml': <FileCode2 className="w-4 h-4 shrink-0" aria-hidden="true" />,
  cron: <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />,
};
