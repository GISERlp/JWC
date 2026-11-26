import { readonly, ref } from 'vue';
import type { AssistantSlotConfig, PortalAssistantAdapter } from '@/types/assistant';

const slotConfig = ref<AssistantSlotConfig>({
  featureEnabled: import.meta.env.VITE_ENABLE_ASSISTANT_PREVIEW === 'true',
  routePath: '/assistant',
  mountMode: 'route-only',
  label: '教务智能体扩展位（V1 未启用）'
});

const registeredAdapter = ref<PortalAssistantAdapter | null>(null);

/**
 * Non-intrusive AI Assistant registration hook reserved for post-V1 integration.
 * Renders nothing on V1 portal pages by default.
 */
export function useAssistantSlot() {
  const registerAdapter = (adapter: PortalAssistantAdapter) => {
    registeredAdapter.value = adapter;
  };

  return {
    config: readonly(slotConfig),
    adapter: readonly(registeredAdapter),
    registerAdapter
  };
}
