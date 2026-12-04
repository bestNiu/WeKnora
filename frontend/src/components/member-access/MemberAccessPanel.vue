<template>
  <section class="member-access">
    <!-- 可见范围：两种资源共用一套措辞，模式值由调用方给定（restricted / allowlist）。 -->
    <div class="member-access__mode">
      <span class="member-access__mode-label">{{ t('memberAccess.visibility') }}</span>
      <t-radio-group :model-value="mode" variant="default-filled" @change="onModeChange">
        <t-radio-button value="tenant">{{ t('memberAccess.modeTenant') }}</t-radio-button>
        <t-radio-button :value="props.scopedMode">{{ t('memberAccess.modeScoped') }}</t-radio-button>
      </t-radio-group>
      <span class="member-access__summary">
        {{ t('memberAccess.totalSummary', { granted: grantedTotal, total }) }}
      </span>
    </div>
    <p v-if="mode !== 'tenant' && props.hint" class="member-access__hint">{{ props.hint }}</p>

    <div class="member-access__toolbar">
      <t-checkbox
        class="member-access__page-select"
        :checked="allPageSelected"
        :indeterminate="somePageSelected"
        :disabled="!selectableRows.length"
        @change="togglePageSelection"
      >
        {{ t('memberAccess.selectPage') }}
      </t-checkbox>
      <t-input
        v-model="query"
        size="small"
        clearable
        class="member-access__search"
        :placeholder="t('memberAccess.searchPlaceholder')"
        :aria-label="t('memberAccess.searchPlaceholder')"
        @change="onSearch"
      >
        <template #prefix-icon><t-icon name="search" size="16px" /></template>
      </t-input>
      <t-select
        v-if="props.tagOptions && props.tagOptions.length"
        v-model="tag"
        size="small"
        clearable
        class="member-access__tagfilter"
        :placeholder="t('memberAccess.tagFilter')"
        @change="onSearch"
      >
        <t-option v-for="opt in props.tagOptions" :key="opt.tag" :value="opt.tag"
          :label="`${opt.tag} (${opt.count})`" />
      </t-select>
    </div>

    <!-- Gmail 式：先选本页，再一次性扩到全部匹配成员（全量批量）。 -->
    <div v-if="showSelectAllBanner" class="member-access__banner">
      <span>{{ t('memberAccess.selectedOnPage', { count: selected.size }) }}</span>
      <t-button v-if="!selectAllMatching" size="small" variant="text" @click="selectAllMatchingNow">
        {{ t('memberAccess.selectAllMatching', { count: total }) }}
      </t-button>
      <span v-else class="member-access__banner-all">
        {{ t('memberAccess.allMatchingSelected', { count: total }) }}
        <t-button size="small" variant="text" @click="clearSelection">
          {{ t('memberAccess.clearSelection') }}
        </t-button>
      </span>
    </div>

    <div v-if="error" class="member-access__error">
      <t-alert theme="error" :message="t('memberAccess.loadFailed')">
        <template #operation>
          <t-button size="small" @click="load">{{ t('memberAccess.retry') }}</t-button>
        </template>
      </t-alert>
    </div>
    <template v-else>
      <t-table
        :data="rows"
        :columns="columns"
        row-key="user_id"
        size="medium"
        hover
        :loading="loading"
        class="member-access__table"
      >
        <template #select="{ row }">
          <t-checkbox
            :checked="selected.has(row.user_id)"
            :disabled="!!row.implicit"
            :aria-label="primary(row)"
            @change="(checked: boolean) => toggleRow(row, checked)"
          />
        </template>
        <template #member="{ row }">
          <div class="member-cell">
            <span class="member-name">{{ primary(row) }}</span>
            <span v-if="secondary(row)" class="member-email">{{ secondary(row) }}</span>
          </div>
        </template>
        <template #role="{ row }">
          <t-tag v-if="row.role" :theme="roleTagTheme(row.role)" size="small">
            {{ roleLabel(row.role) }}
          </t-tag>
          <span v-else class="member-access__muted">—</span>
        </template>
        <template #tags="{ row }">
          <div class="member-access__tags">
            <t-tag v-for="tagName in row.tags || []" :key="tagName" size="small" variant="light">
              {{ tagName }}
            </t-tag>
            <t-button v-if="variant === 'kb'" size="small" variant="text"
              :aria-label="t('memberAccess.editTags')" @click="startEditTags(row)">
              {{ (row.tags || []).length ? t('memberAccess.editTags') : '+' }}
            </t-button>
            <t-input
              v-if="variant === 'kb' && editingUser === row.user_id"
              v-model="editingTags"
              size="small"
              class="member-access__tag-input"
              :placeholder="t('memberAccess.tagsHint')"
              @enter="saveTags(row.user_id)"
              @blur="editingUser = ''"
            />
          </div>
        </template>
        <template #stats="{ row }">
          <span class="member-access__num">{{ row.views_total || 0 }}</span>
          <span class="member-access__num">{{ row.downloads_total || 0 }}</span>
          <span class="member-access__num">{{ row.downloads_today || 0 }}</span>
        </template>
        <template #view="{ row }">
          <t-checkbox
            :checked="row.can_view"
            :disabled="mode === 'tenant' || !!row.implicit"
            :aria-label="t('memberAccess.colCanView')"
            @change="(checked: boolean) => toggleView(row, checked)"
          />
        </template>
        <template #download="{ row }">
          <span v-if="variant === 'agent'" class="member-access__muted">—</span>
          <template v-else>
            <t-checkbox
              :checked="!!row.can_download"
              :disabled="!!row.implicit"
              :aria-label="t('memberAccess.colCanDownload')"
              @change="(checked: boolean) => toggleDownload(row, checked)"
            />
            <t-tooltip v-if="isSuspended(row)" :content="t('memberAccess.risk')" placement="top">
              <t-tag theme="danger" variant="light" size="small">{{ t('memberAccess.risk') }}</t-tag>
            </t-tooltip>
          </template>
        </template>
        <template #empty>
          <t-empty :description="emptyDescription" />
        </template>
      </t-table>
    </template>

    <!-- sticky 底栏：改动数、批量动作、分页，滚到哪儿都在。 -->
    <footer class="member-access__footer">
      <div class="member-access__footer-state">
        <span v-if="dirty" class="member-access__dirty">
          {{ t('memberAccess.unsaved', { count: touched.size }) }}
        </span>
        <span v-else-if="selected.size" class="member-access__selected">
          {{ t('memberAccess.selectedCount', { count: selected.size }) }}
        </span>
      </div>
      <div class="member-access__footer-actions">
        <t-button size="small" variant="outline" :disabled="!canBulk" @click="applyBulk('grant')">
          {{ t('memberAccess.bulkGrant') }}
        </t-button>
        <t-button size="small" variant="outline" :disabled="!canBulk" @click="applyBulk('revoke')">
          {{ t('memberAccess.bulkRevoke') }}
        </t-button>
        <template v-if="variant === 'kb'">
          <t-button size="small" variant="outline" :disabled="!canBulk" @click="applyBulk('allow-download')">
            {{ t('memberAccess.bulkAllowDownload') }}
          </t-button>
          <t-button size="small" variant="outline" :disabled="!canBulk" @click="applyBulk('deny-download')">
            {{ t('memberAccess.bulkDenyDownload') }}
          </t-button>
        </template>
        <t-button size="small" :disabled="!dirty" @click="discard">{{ t('memberAccess.discard') }}</t-button>
        <t-button size="small" theme="primary" :loading="saving" :disabled="!dirty" @click="save">
          {{ t('common.save') }}
        </t-button>
      </div>
      <t-pagination
        :current="page"
        :total="total"
        :page-size="pageSize"
        :page-size-options="PAGE_SIZE_OPTIONS"
        size="small"
        :show-jumper="false"
        show-page-number
        :show-page-size="total > 10"
        class="member-access__pager"
        @current-change="goTo"
        @page-size-change="onPageSizeChange"
      />
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { DialogPlugin, MessagePlugin } from 'tdesign-vue-next'
import { useI18n } from 'vue-i18n'
import type {
  AccessMember,
  AccessPage,
  AccessPatch,
  AccessPatchResult,
  AccessQuery,
  BulkAction,
} from './types'

// One panel for both resources. The caller injects the transport (`fetch`,
// `patch`) so the knowledge-base tab and the agent drawer share every bit of
// UX: paging, selection, bulk actions, dirty tracking, empty/error states.
const props = defineProps<{
  variant: 'kb' | 'agent'
  /** Mode value that means "selected members only" (restricted / allowlist). */
  scopedMode: string
  fetch: (query: AccessQuery) => Promise<AccessPage | undefined>
  patch: (payload: AccessPatch) => Promise<AccessPatchResult | void>
  hint?: string
  tagOptions?: { tag: string; count: number }[]
  /** Saves member tags straight away (KB only: tags are per member, not a grant). */
  saveTagsFor?: (userId: string, tags: string[]) => Promise<void>
}>()

const emit = defineEmits<{ (e: 'saved'): void; (e: 'dirty-change', dirty: boolean): void }>()
const { t } = useI18n()

const PAGE_SIZE_OPTIONS = [20, 50, 100] as const
/** Server clamps page_size to 100, so bulk collection pages at that size. */
const MAX_PAGE_SIZE = 100
/** Keep one PATCH body bounded; the API accepts an array, not a stream. */
const PATCH_CHUNK = 100

const mode = ref('tenant')
const rows = ref<AccessMember[]>([])
const total = ref(0)
const grantedTotal = ref(0)
const page = ref(1)
const pageSize = ref(20)
const query = ref('')
const tag = ref('')
const loading = ref(false)
const saving = ref(false)
const error = ref(false)
const editingUser = ref('')
const editingTags = ref('')

// 只记录被改过的成员：PATCH 是增量语义，整表提交会把别页的人撤掉。
const touched = ref(new Map<string, { can_view: boolean; can_download?: boolean }>())
const selected = ref(new Set<string>())
const selectAllMatching = ref(false)
// 已加载的筛选状态：取消分页/搜索确认时回退到这一组值，不重新请求。
const lastLoaded = ref({ query: '', tag: '', pageSize: 20, page: 1, mode: 'tenant' })

const dirty = computed(() => touched.value.size > 0)
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)))
const selectableRows = computed(() => rows.value.filter((row) => !row.implicit))
const allPageSelected = computed(
  () => selectableRows.value.length > 0 && selectableRows.value.every((row) => selected.value.has(row.user_id)),
)
const somePageSelected = computed(() => !allPageSelected.value && selectableRows.value.some((row) => selected.value.has(row.user_id)))
const showSelectAllBanner = computed(() => total.value > rows.value.length || selectAllMatching.value)
const canBulk = computed(() => selected.value.size > 0 || selectAllMatching.value)

const emptyDescription = computed(() =>
  query.value.trim() ? t('memberAccess.emptySearch', { q: query.value.trim() }) : t('memberAccess.empty'),
)

const columns = computed(() => {
  const base: Array<Record<string, unknown>> = [
    { colKey: 'select', width: 44 },
    { colKey: 'member', title: t('memberAccess.colMember'), ellipsis: true, minWidth: 180 },
    { colKey: 'role', title: t('memberAccess.colRole'), width: 120 },
  ]
  if (props.variant === 'kb') {
    base.push(
      { colKey: 'tags', title: t('memberAccess.colTags'), width: 200 },
      { colKey: 'stats', title: t('memberAccess.colUsage'), width: 210 },
    )
  }
  base.push(
    { colKey: 'view', title: t('memberAccess.colCanView'), width: 92 },
    { colKey: 'download', title: t('memberAccess.colCanDownload'), width: 140 },
  )
  return base
})

function primary(row: AccessMember): string {
  return row.username?.trim() || row.email?.trim() || row.user_id
}

function secondary(row: AccessMember): string {
  const name = row.username?.trim()
  const mail = row.email?.trim()
  return name && mail ? mail : ''
}

function roleLabel(role: string): string {
  const key = `tenantMember.role.${role}`
  const label = t(key)
  return label === key ? role : label
}

function roleTagTheme(role: string): 'primary' | 'warning' | 'success' | 'default' {
  if (role === 'owner') return 'primary'
  if (role === 'admin') return 'warning'
  if (role === 'contributor') return 'success'
  return 'default'
}

function isSuspended(member: AccessMember): boolean {
  if (!member.download_suspended_until) return false
  return new Date(member.download_suspended_until).getTime() > Date.now()
}

function syncDirty() {
  emit('dirty-change', dirty.value)
}

async function load() {
  loading.value = true
  error.value = false
  try {
    const policy = await props.fetch({
      q: query.value,
      tag: tag.value || undefined,
      page: page.value,
      page_size: pageSize.value,
    })
    if (!policy) return
    mode.value = policy.visibility_mode === props.scopedMode ? props.scopedMode : 'tenant'
    rows.value = policy.members || []
    total.value = Number(policy.total ?? rows.value.length)
    grantedTotal.value = Number(policy.granted_total ?? rows.value.filter((row) => row.can_view).length)
    lastLoaded.value = {
      query: query.value,
      tag: tag.value,
      pageSize: pageSize.value,
      page: page.value,
      mode: mode.value,
    }
    touched.value = new Map()
    selected.value = new Set()
    selectAllMatching.value = false
    syncDirty()
  } catch (err) {
    console.error('Failed to load member access:', err)
    error.value = true
  } finally {
    loading.value = false
  }
}

function goTo(target: number) {
  if (target < 1 || target > pageCount.value) return
  void guardedNav(() => {
    page.value = target
    void load()
  })
}

function onPageSizeChange(size: number) {
  void guardedNav(() => {
    pageSize.value = size
    page.value = 1
    void load()
  })
}

function onSearch() {
  void guardedNav(() => {
    page.value = 1
    void load()
  })
}

/** Page/search changes would silently drop edits: ask before losing them. */
async function guardedNav(run: () => void) {
  if (dirty.value) {
    const confirmed = await confirm({
      header: t('memberAccess.unsavedTitle'),
      body: t('memberAccess.unsavedBody', { count: touched.value.size }),
      confirmText: t('memberAccess.discard'),
    })
    if (!confirmed) {
      // 取消后把控件值退回已加载的那一页：不重新请求，也不丢改动。
      restoreLoadedFilters()
      return
    }
    touched.value = new Map()
    syncDirty()
  }
  run()
}

function restoreLoadedFilters() {
  const last = lastLoaded.value
  query.value = last.query
  tag.value = last.tag
  pageSize.value = last.pageSize
  page.value = last.page
}

async function onModeChange(value: string | number) {
  const next = String(value)
  if (next === mode.value) return
  if (next !== 'tenant' && dirty.value) {
    const confirmed = await confirm({
      header: t('memberAccess.unsavedTitle'),
      body: t('memberAccess.unsavedBody', { count: touched.value.size }),
      confirmText: t('memberAccess.discard'),
    })
    if (!confirmed) {
      mode.value = lastLoaded.value.mode
      return
    }
    touched.value = new Map()
    syncDirty()
  }
  mode.value = next
  // Switching visibility is itself a pending change; save applies it.
  touched.value.set(MODE_SENTINEL, { can_view: true })
  syncDirty()
}

/** Sentinel user id so a mode-only change still counts as dirty. */
const MODE_SENTINEL = '__mode__'

function toggleRow(row: AccessMember, checked: boolean) {
  const next = new Set(selected.value)
  if (checked) next.add(row.user_id)
  else next.delete(row.user_id)
  selected.value = next
  if (next.size === 0) selectAllMatching.value = false
}

function togglePageSelection(checked: boolean) {
  if (!checked) {
    selected.value = new Set()
    selectAllMatching.value = false
    return
  }
  selected.value = new Set(selectableRows.value.map((row) => row.user_id))
}

function clearSelection() {
  selected.value = new Set()
  selectAllMatching.value = false
}

/** Walk every matching page so bulk actions cover the whole filtered set. */
async function collectMatching(): Promise<AccessMember[]> {
  const collected: AccessMember[] = []
  let current = 1
  for (;;) {
    const policy = await props.fetch({
      q: query.value,
      tag: tag.value || undefined,
      page: current,
      page_size: MAX_PAGE_SIZE,
    })
    const batch = policy?.members || []
    collected.push(...batch)
    const totalMatching = Number(policy?.total ?? collected.length)
    if (batch.length === 0 || collected.length >= totalMatching || current * MAX_PAGE_SIZE >= totalMatching) break
    current += 1
  }
  return collected
}

async function selectAllMatchingNow() {
  // Confirm the scope with a real count rather than the possibly stale total.
  const all = await collectMatching()
  const ids = all.filter((row) => !row.implicit).map((row) => row.user_id)
  selected.value = new Set(ids)
  selectAllMatching.value = true
}

function toggleView(row: AccessMember, checked: boolean) {
  row.can_view = checked
  if (!checked) row.can_download = false
  touched.value.set(row.user_id, { can_view: checked, can_download: !!row.can_download })
  syncDirty()
}

function toggleDownload(row: AccessMember, checked: boolean) {
  row.can_download = checked
  if (checked) row.can_view = true
  touched.value.set(row.user_id, { can_view: !!row.can_view, can_download: checked })
  syncDirty()
}

function startEditTags(row: AccessMember) {
  editingUser.value = row.user_id
  editingTags.value = (row.tags || []).join(', ')
}

async function saveTags(userId: string) {
  if (!props.saveTagsFor) return
  const tags = editingTags.value.split(',').map((v) => v.trim()).filter(Boolean)
  try {
    await props.saveTagsFor(userId, tags)
    editingUser.value = ''
    MessagePlugin.success(t('memberAccess.saved'))
    await load()
  } catch (err) {
    console.error('Failed to save member tags:', err)
    MessagePlugin.error(t('memberAccess.saveFailed'))
  }
}

function patchFor(action: BulkAction, member: AccessMember): { can_view: boolean; can_download?: boolean } {
  switch (action) {
    case 'grant':
      return { can_view: true, can_download: props.variant === 'kb' ? !!member.can_download : undefined }
    case 'revoke':
      return { can_view: false, can_download: props.variant === 'kb' ? false : undefined }
    case 'allow-download':
      return { can_view: true, can_download: true }
    case 'deny-download':
      return { can_view: !!member.can_view, can_download: false }
  }
}

async function applyBulk(action: BulkAction) {
  const scopeAll = selectAllMatching.value
  const targets = scopeAll
    ? (await collectMatching()).filter((row) => !row.implicit)
    : rows.value.filter((row) => selected.value.has(row.user_id) && !row.implicit)
  if (!targets.length) return

  const confirmed = await confirm({
    header: t(`memberAccess.bulk.${action}.title`),
    body: t('memberAccess.bulkConfirmBody', {
      action: t(`memberAccess.bulk.${action}.label`),
      count: targets.length,
    }),
    confirmText: t('memberAccess.bulkConfirm'),
  })
  if (!confirmed) return

  saving.value = true
  try {
    for (let i = 0; i < targets.length; i += PATCH_CHUNK) {
      const chunk = targets.slice(i, i + PATCH_CHUNK)
      await props.patch({
        visibility_mode: mode.value,
        members: chunk.map((member) => ({ user_id: member.user_id, ...patchFor(action, member) })),
      })
    }
    MessagePlugin.success(t('memberAccess.saved'))
    await load()
    emit('saved')
  } catch (err) {
    console.error('Failed to apply bulk access change:', err)
    MessagePlugin.error(t('memberAccess.saveFailed'))
  } finally {
    saving.value = false
  }
}

function discard() {
  touched.value = new Map()
  syncDirty()
  void load()
}

async function save() {
  const members = [...touched.value.entries()]
    .filter(([userId]) => userId !== MODE_SENTINEL)
    .map(([userId, value]) => ({
      user_id: userId,
      can_view: value.can_view,
      ...(props.variant === 'kb' ? { can_download: !!value.can_download } : {}),
    }))

  if (mode.value !== 'tenant' && grantedTotal.value === 0 && members.every((m) => !m.can_view)) {
    const confirmed = await confirm({
      header: t('memberAccess.confirmEmptyTitle'),
      body: t('memberAccess.confirmEmptyBody'),
    })
    if (!confirmed) return
  }

  saving.value = true
  try {
    const result = await props.patch({ visibility_mode: mode.value, members })
    if (result && Number(result.failed || 0) > 0) {
      MessagePlugin.warning(t('memberAccess.partialFailed', { count: result.failed }))
      await load()
      return
    }
    MessagePlugin.success(t('memberAccess.saved'))
    await load()
    emit('saved')
  } catch (err) {
    console.error('Failed to save member access:', err)
    MessagePlugin.error(t('memberAccess.saveFailed'))
  } finally {
    saving.value = false
  }
}

function confirm(options: {
  header: string
  body: string
  confirmText?: string
  cancelText?: string
}): Promise<boolean> {
  return new Promise((resolve) => {
    const dialog = DialogPlugin.confirm({
      header: options.header,
      body: options.body,
      confirmBtn: { content: options.confirmText || t('common.save') },
      cancelBtn: options.cancelText || t('common.cancel'),
      theme: 'warning',
      onConfirm: () => {
        resolve(true)
        dialog.destroy()
      },
      onCancel: () => {
        resolve(false)
        dialog.destroy()
      },
      onClose: () => {
        resolve(false)
        dialog.destroy()
      },
    })
  })
}

/** Shells ask before closing a drawer/dialog with pending edits. */
async function confirmDiscard(): Promise<boolean> {
  if (!dirty.value) return true
  const confirmed = await confirm({
    header: t('memberAccess.unsavedTitle'),
    body: t('memberAccess.unsavedBody', { count: touched.value.size }),
    confirmText: t('memberAccess.discard'),
  })
  if (confirmed) {
    touched.value = new Map()
    syncDirty()
  }
  return confirmed
}

defineExpose({
  rows,
  total,
  page,
  pageSize,
  mode,
  dirty,
  touched,
  selected,
  load,
  save,
  discard,
  toggleRow,
  toggleView,
  toggleDownload,
  goTo,
  onSearch,
  applyBulk,
  selectAllMatchingNow,
  collectMatching,
  confirmDiscard,
})

void load()
</script>

<style scoped>
.member-access {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-3);
  font-size: var(--app-text-md);
}
.member-access__mode {
  display: flex;
  align-items: center;
  gap: var(--app-space-3);
  flex-wrap: wrap;
}
.member-access__mode-label {
  color: var(--td-text-color-primary);
}
.member-access__summary {
  color: var(--td-text-color-placeholder);
  font-size: var(--app-text-sm);
}
.member-access__hint {
  margin: 0;
  padding: var(--app-space-2) var(--app-space-3);
  border-radius: var(--app-radius-sm);
  background: var(--td-warning-color-light);
  color: var(--td-warning-color);
  font-size: var(--app-text-md);
}
.member-access__toolbar {
  display: flex;
  align-items: center;
  gap: var(--app-space-2);
  flex-wrap: wrap;
}
.member-access__page-select {
  white-space: nowrap;
}
.member-access__search {
  flex: 1 1 200px;
  max-width: 320px;
}
.member-access__tagfilter {
  width: 180px;
}
.member-access__banner {
  display: flex;
  align-items: center;
  gap: var(--app-space-2);
  padding: var(--app-space-2) var(--app-space-3);
  border-radius: var(--app-radius-sm);
  background: var(--td-brand-color-light);
  color: var(--td-text-color-primary);
  font-size: var(--app-text-sm);
}
.member-access__table {
  border-radius: var(--app-radius-lg);
  border: 1px solid var(--td-component-stroke);
}
.member-access__table :deep(td),
.member-access__table :deep(th) {
  padding-top: var(--app-space-3);
  padding-bottom: var(--app-space-3);
}
.member-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.member-name {
  color: var(--td-text-color-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.member-email {
  color: var(--td-text-color-secondary);
  font-size: var(--app-text-sm);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.member-access__tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--app-space-1);
}
.member-access__tag-input {
  width: 140px;
}
.member-access__num {
  display: inline-block;
  min-width: 40px;
  text-align: right;
  color: var(--td-text-color-secondary);
}
.member-access__muted {
  color: var(--td-text-color-placeholder);
}
.member-access__footer {
  position: sticky;
  bottom: 0;
  z-index: var(--z-sticky);
  display: flex;
  align-items: center;
  gap: var(--app-space-2);
  flex-wrap: wrap;
  padding: var(--app-space-3) 0;
  border-top: 1px solid var(--td-component-stroke);
  background: var(--td-bg-color-container);
}
.member-access__footer-state {
  min-width: 120px;
  font-size: var(--app-text-sm);
}
.member-access__dirty {
  color: var(--td-warning-color);
}
.member-access__selected {
  color: var(--td-text-color-secondary);
}
.member-access__footer-actions {
  display: flex;
  align-items: center;
  gap: var(--app-space-2);
  flex-wrap: wrap;
}
.member-access__pager {
  margin-left: auto;
}
.member-access__error {
  padding: var(--app-space-2) 0;
}
</style>