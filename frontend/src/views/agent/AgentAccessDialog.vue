<template>
  <t-drawer
    :visible="visible"
    :header="t('agentAccess.title', { name: agent?.name || '' })"
    size="640px"
    placement="right"
    :footer="false"
    :destroy-on-close="true"
    @close="requestClose"
  >
    <p class="agent-access__hint">{{ t('agentAccess.hint') }}</p>
    <!-- 抽屉只做外壳：名单本体与知识库共用一个面板。 -->
    <MemberAccessPanel
      v-if="visible && agent"
      ref="panelRef"
      variant="agent"
      scoped-mode="allowlist"
      :hint="t('agentAccess.allowlistHint')"
      :fetch="fetchPage"
      :patch="applyPatch"
      @saved="onSaved"
    />
  </t-drawer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import MemberAccessPanel from '@/components/member-access/MemberAccessPanel.vue'
import type { AccessPage, AccessPatch, AccessPatchResult, AccessQuery } from '@/components/member-access/types'
import {
  getAgentAccess,
  patchAgentAccess,
  type CustomAgent,
} from '@/api/agent'

const props = defineProps<{ visible: boolean; agent: CustomAgent | null }>()
const emit = defineEmits<{ (e: 'update:visible', value: boolean): void; (e: 'saved'): void }>()
const { t } = useI18n()

const panelRef = ref<InstanceType<typeof MemberAccessPanel> | null>(null)

async function fetchPage(query: AccessQuery): Promise<AccessPage | undefined> {
  const agent = props.agent
  if (!agent) return undefined
  const res = await getAgentAccess(agent.id, {
    page: query.page,
    page_size: query.page_size,
    q: query.q,
  })
  const policy = res?.data
  return {
    visibility_mode: policy?.visibility_mode || 'tenant',
    members: (policy?.members || []) as any,
    total: Number(policy?.total ?? 0),
    granted_total: Number(policy?.granted_total ?? 0),
  }
}

async function applyPatch(payload: AccessPatch): Promise<AccessPatchResult> {
  const agent = props.agent
  if (!agent) return {}
  const res: any = await patchAgentAccess(agent.id, {
    visibility_mode: payload.visibility_mode,
    members: payload.members as any,
  })
  return { updated: Number(res?.updated || 0), failed: Number(res?.failed || 0) }
}

function onSaved() {
  emit('saved')
}

/** 关闭前拦一道：名单有未保存改动时确认，避免“点了 X 但以为已保存”。 */
async function requestClose() {
  const unsaved = await panelRef.value?.confirmDiscard()
  if (unsaved === false) return
  emit('update:visible', false)
}
</script>

<style scoped>
.agent-access__hint {
  margin: 0 0 var(--app-space-3);
  color: var(--td-text-color-secondary);
  font-size: var(--app-text-md);
}
</style>