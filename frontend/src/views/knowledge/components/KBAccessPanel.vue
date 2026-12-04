<template>
  <section class="kb-access-panel">
    <header class="kb-access-panel__header">
      <div>
        <h3>{{ t('knowledgeBase.access.title') }}</h3>
        <p class="kb-access-panel__hint">{{ t('knowledgeBase.access.hint') }}</p>
      </div>
    </header>

    <!-- 成员名单本体与智能体共用一个面板，这里只注入知识库的传输适配器。 -->
    <MemberAccessPanel
      :key="kbId"
      ref="panelRef"
      variant="kb"
      scoped-mode="restricted"
      :hint="t('knowledgeBase.access.restrictedHint')"
      :fetch="fetchPage"
      :patch="applyPatch"
      :tag-options="tagOptions"
      :save-tags-for="saveMemberTags"
      @saved="loadRisk"
    />

    <!-- 风控名单：被下载守卫标记/冻结的成员，可在此解冻 -->
    <div class="kb-access-panel__risk">
      <div class="kb-access-panel__risk-head">
        <strong>{{ t('knowledgeBase.access.riskList') }}</strong>
        <t-button size="small" variant="text" @click="loadRisk">{{ t('common.refresh') }}</t-button>
      </div>
      <p v-if="!riskRows.length" class="kb-access-panel__hint">{{ t('knowledgeBase.access.riskEmpty') }}</p>
      <div v-for="row in riskRows" :key="row.user_id" class="kb-access-panel__risk-row">
        <div class="kb-access-panel__identity">
          <strong>{{ row.username || row.email || row.user_id }}</strong>
          <span>{{ row.risk_reason || row.email }}</span>
        </div>
        <span class="kb-access-panel__num">{{ row.downloads_today }}</span>
        <t-popconfirm
          :content="t('knowledgeBase.access.clearRiskConfirm', { name: row.username || row.email || row.user_id })"
          :confirm-btn="{ content: t('knowledgeBase.access.clearRisk') }"
          :cancel-btn="{ content: t('common.cancel') }"
          placement="left"
          @confirm="clearRisk(row.user_id)"
        >
          <t-button size="small" variant="outline">{{ t('knowledgeBase.access.clearRisk') }}</t-button>
        </t-popconfirm>
      </div>
    </div>

    <div v-if="isAdmin" class="kb-access-panel__backfill">
      <div>
        <strong>{{ t('knowledgeBase.access.backfill') }}</strong>
        <p class="kb-access-panel__hint">
          {{ t('knowledgeBase.access.backfillStats', {
            ready: previewStats.ready || 0,
            pending: previewStats.pending || 0,
            failed: previewStats.failed || 0,
          }) }}
        </p>
      </div>
      <t-button size="small" :loading="backfilling" @click="startBackfill">
        {{ t('knowledgeBase.access.backfill') }}
      </t-button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { useI18n } from 'vue-i18n'
import MemberAccessPanel from '@/components/member-access/MemberAccessPanel.vue'
import type { AccessPage, AccessPatch, AccessPatchResult, AccessQuery } from '@/components/member-access/types'
import {
  backfillKnowledgePreviews,
  clearKBAccessRisk,
  getKBAccessRisk,
  getKBAccessTags,
  getKnowledgeBaseAccess,
  getPreviewBackfillStatus,
  patchKnowledgeBaseAccess,
  putKBAccessTags,
  type KBAccessRiskMember,
} from '@/api/knowledge-base/index'
import { useAuthStore } from '@/stores/auth'

const props = defineProps<{ kbId: string }>()
const { t } = useI18n()
const authStore = useAuthStore()

const panelRef = ref<InstanceType<typeof MemberAccessPanel> | null>(null)
const riskRows = ref<KBAccessRiskMember[]>([])
const tagOptions = ref<{ tag: string; count: number }[]>([])
const backfilling = ref(false)
const previewStats = ref<Record<string, number>>({})
const isAdmin = computed(() => authStore.hasRole('admin'))

/** 分页/搜索/标签筛选都走服务端：面板拿到的是工作区成员的一页。 */
async function fetchPage(query: AccessQuery): Promise<AccessPage | undefined> {
  const res: any = await getKnowledgeBaseAccess(props.kbId, {
    q: query.q,
    tag: query.tag,
    page: query.page,
    page_size: query.page_size,
  })
  const policy: any = res?.data || {}
  return {
    visibility_mode: policy.visibility_mode,
    members: policy.members || [],
    total: Number(policy.total ?? 0),
  }
}

async function applyPatch(payload: AccessPatch): Promise<AccessPatchResult> {
  const res: any = await patchKnowledgeBaseAccess(props.kbId, {
    visibility_mode: payload.visibility_mode,
    members: payload.members as any,
  })
  return { updated: Number(res?.updated || 0) }
}

async function saveMemberTags(userId: string, tags: string[]) {
  await putKBAccessTags(props.kbId, userId, tags)
  await loadTags()
}

async function loadTags() {
  try {
    const res: any = await getKBAccessTags(props.kbId)
    tagOptions.value = (res?.data || []) as { tag: string; count: number }[]
  } catch {
    tagOptions.value = []
  }
}

async function loadRisk() {
  try {
    const res: any = await getKBAccessRisk(props.kbId)
    riskRows.value = (res?.data || []) as KBAccessRiskMember[]
  } catch {
    // 风控名单是附加信息，失败不影响权限编辑。
  }
}

async function clearRisk(userId: string) {
  try {
    await clearKBAccessRisk(props.kbId, userId)
    MessagePlugin.success(t('knowledgeBase.access.riskCleared'))
    await loadRisk()
    await panelRef.value?.load()
  } catch (err) {
    console.error('Failed to clear download freeze:', err)
    MessagePlugin.error(t('memberAccess.saveFailed'))
  }
}

async function loadPreviewStats() {
  if (!isAdmin.value) return
  try {
    const res: any = await getPreviewBackfillStatus()
    previewStats.value = (res?.data || {}) as Record<string, number>
  } catch {
    // Reporting is best effort; the policy editor still works.
  }
}

async function startBackfill() {
  backfilling.value = true
  try {
    const res: any = await backfillKnowledgePreviews()
    const queued = res?.data?.queued ?? 0
    MessagePlugin.success(t('knowledgeBase.access.backfillQueued', { count: queued }))
    await loadPreviewStats()
  } catch (err) {
    console.error('Preview backfill failed:', err)
    MessagePlugin.error(t('memberAccess.saveFailed'))
  } finally {
    backfilling.value = false
  }
}

onMounted(async () => {
  void loadTags()
  void loadRisk()
  void loadPreviewStats()
})
</script>

<style scoped>
.kb-access-panel {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-5);
  max-width: 1100px;
  margin: 0 auto;
  padding: var(--app-space-6);
}
.kb-access-panel__header h3 {
  margin: 0;
  font-size: var(--app-text-2xl);
  font-weight: 600;
}
.kb-access-panel__hint {
  margin: var(--app-space-1) 0 0;
  color: var(--td-text-color-secondary);
  font-size: var(--app-text-md);
}
.kb-access-panel__risk {
  border-top: 1px solid var(--td-component-stroke);
  padding-top: var(--app-space-3);
}
.kb-access-panel__risk-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.kb-access-panel__risk-row {
  display: flex;
  align-items: center;
  gap: var(--app-space-4);
  padding: var(--app-space-2) 0;
  border-top: 1px dashed var(--td-component-stroke);
}
.kb-access-panel__identity {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.kb-access-panel__identity span {
  color: var(--td-text-color-secondary);
  font-size: var(--app-text-sm);
}
.kb-access-panel__num {
  width: 64px;
  text-align: right;
  color: var(--td-text-color-secondary);
}
.kb-access-panel__backfill {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--app-space-4);
  border-top: 1px solid var(--td-component-stroke);
  padding-top: var(--app-space-3);
}
@media (max-width: 768px) {
  .kb-access-panel {
    padding: var(--app-space-4) var(--app-space-3);
  }
  .kb-access-panel__risk-row,
  .kb-access-panel__backfill {
    flex-wrap: wrap;
  }
}
</style>