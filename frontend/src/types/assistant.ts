/**
 * Non-intrusive extension contract reserved for future LZU Academic AI Assistant & Knowledge Base (R8).
 * Strictly dormant in V1: no chat widget is rendered on portal pages unless explicitly enabled in future phases.
 */
export interface AssistantContextPayload {
  routePath: string;
  categorySlug?: string;
  articleId?: string;
  userRoleHint?: 'student' | 'teacher' | 'staff' | 'guest';
}

export interface AssistantCitation {
  title: string;
  sourceUrl: string;
  category: string;
}

export interface AssistantQueryResponse {
  answer: string;
  citations: AssistantCitation[];
  confidence: 'high' | 'medium' | 'low';
  disclaimer: string;
}

export interface PortalAssistantAdapter {
  readonly id: string;
  readonly enabled: boolean;
  query(question: string, context: AssistantContextPayload): Promise<AssistantQueryResponse>;
}

export interface AssistantSlotConfig {
  featureEnabled: boolean;
  routePath: string;
  mountMode: 'route-only' | 'sidebar' | 'drawer';
  label: string;
}
