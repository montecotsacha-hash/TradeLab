import { CORE_ENTRIES, type CoachKnowledgeEntry } from './knowledgeCore';
import { BASIC_CHART_ENTRIES } from './knowledgeCore2';
import { CHART_ENTRIES } from './knowledgeCharts';
import { RISK_ENTRIES } from './knowledgeRisk';
import { PLATFORM_ENTRIES } from './knowledgePlatform';

export const KNOWLEDGE_ENTRIES: CoachKnowledgeEntry[] = [
  ...CORE_ENTRIES,
  ...BASIC_CHART_ENTRIES,
  ...CHART_ENTRIES,
  ...RISK_ENTRIES,
  ...PLATFORM_ENTRIES,
];

export type { CoachKnowledgeEntry };
