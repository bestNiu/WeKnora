import assert from 'node:assert/strict'
import test, { type TestContext } from 'node:test'
import { fixture, flush } from '../../test-utils/vueFixture.ts'

// The panel is the single implementation behind both the knowledge-base tab and
// the agent drawer, so these cases carry the contract for both: paged loading,
// incremental saving, page-scoped and all-matching bulk actions, and the guard
// that stops pagination from silently dropping edits.

interface MemberOverrides {
  user_id: string
  can_view?: boolean
  can_download?: boolean
  implicit?: boolean
  role?: string
}

function member(overrides: MemberOverrides) {
  return {
    user_id: overrides.user_id,
    username: overrides.user_id,
    email: `${overrides.user_id}@example.com`,
    role: overrides.role ?? 'viewer',
    status: 'active',
    can_view: overrides.can_view ?? false,
    can_download: overrides.can_download ?? false,
    implicit: overrides.implicit ?? false,
  }
}

function setup(
  t: TestContext,
  options: {
    variant?: 'kb' | 'agent'
    members?: ReturnType<typeof member>[]
    total?: number
    grantedTotal?: number
    mode?: string
    pagedFetch?: (query: { page: number; page_size: number }) => { members: any[]; total: number }
    confirm?: boolean
  } = {},
) {
  const f = fixture(t)
  const members = options.members ?? [
    member({ user_id: 'creator', implicit: true, can_view: true, role: 'admin' }),
    member({ user_id: 'alice', can_view: true, can_download: true }),
    member({ user_id: 'bob' }),
  ]
  const scopedMode = options.variant === 'kb' ? 'restricted' : 'allowlist'
  const fetchPage = t.mock.fn(async (query: { page: number; page_size: number }) => {
    if (options.pagedFetch) {
      const page = options.pagedFetch(query)
      return {
        visibility_mode: options.mode ?? scopedMode,
        members: page.members,
        total: page.total,
        granted_total: options.grantedTotal ?? 1,
      }
    }
    return {
      visibility_mode: options.mode ?? scopedMode,
      members,
      total: options.total ?? members.length,
      granted_total: options.grantedTotal ?? members.filter((row) => row.can_view).length,
    }
  })
  const patch = t.mock.fn(async (_payload: any) => ({ updated: 1 }))

  const confirmResult = options.confirm ?? true
  const panel = f.component(
    new URL('../../components/member-access/MemberAccessPanel.vue', import.meta.url),
    {
      'vue-i18n': { useI18n: () => ({ t: (key: string) => key }) },
      'tdesign-vue-next': {
        MessagePlugin: { success() {}, error() {}, warning() {} },
        DialogPlugin: {
          confirm: (opts: any) => {
            if (confirmResult) opts.onConfirm?.()
            else opts.onCancel?.()
            return { destroy() {} }
          },
        },
      },
    },
    {
      variant: options.variant ?? 'agent',
      scopedMode,
      fetch: fetchPage,
      patch,
      hint: 'hint',
    },
  )
  return { ...panel, fetchPage, patch, scopedMode }
}

function callArgs(fn: { mock: { calls: { arguments: unknown }[] } }, index = 0) {
  return JSON.parse(JSON.stringify(fn.mock.calls[index].arguments))
}

test('loads the first page with the requested page size', async t => {
  const f = setup(t)
  await flush()

  assert.equal(f.fetchPage.mock.callCount(), 1)
  const firstQuery = callArgs(f.fetchPage)[0] as any
  assert.equal(firstQuery.q, '')
  assert.equal(firstQuery.page, 1)
  assert.equal(firstQuery.page_size, 20)
  assert.equal(firstQuery.tag, undefined)
  assert.equal(f.vm.rows.length, 3)
  assert.equal(f.vm.total, 3)
  assert.equal(f.vm.mode, 'allowlist')
})

test('saving sends only the touched member', async t => {
  const f = setup(t)
  await flush()

  f.vm.toggleView(f.vm.rows[2], true)
  assert.equal(f.vm.dirty, true)
  await f.vm.save()

  const [payload] = callArgs(f.patch) as [any]
  assert.equal(payload.visibility_mode, 'allowlist')
  assert.deepEqual(payload.members, [{ user_id: 'bob', can_view: true }])
})

test('a knowledge-base panel also sends can_download', async t => {
  const f = setup(t, { variant: 'kb' })
  await flush()

  f.vm.toggleDownload(f.vm.rows[2], true)
  await f.vm.save()

  const [payload] = callArgs(f.patch) as [any]
  assert.deepEqual(payload.members, [{ user_id: 'bob', can_view: true, can_download: true }])
})

test('a mode-only change saves an empty member list', async t => {
  const f = setup(t, { mode: 'tenant' })
  await flush()

  await f.vm.onModeChange('allowlist')
  assert.equal(f.vm.dirty, true)
  await f.vm.save()

  const [payload] = callArgs(f.patch) as [any]
  assert.equal(payload.visibility_mode, 'allowlist')
  assert.deepEqual(payload.members, [])
})

test('discard drops pending edits', async t => {
  const f = setup(t)
  await flush()

  f.vm.toggleView(f.vm.rows[2], true)
  f.vm.discard()
  await flush()

  assert.equal(f.vm.dirty, false)
  assert.equal(f.vm.touched.size, 0)
})

test('pagination is blocked while edits are pending (confirm can cancel)', async t => {
  const f = setup(t, { total: 60, confirm: false })
  await flush()

  f.vm.toggleView(f.vm.rows[2], true)
  f.vm.goTo(2)
  await flush()

  assert.equal(f.vm.page, 1, 'a cancelled confirmation keeps the operator on the page')
  assert.equal(f.vm.dirty, true)
})

test('bulk actions cover the selected rows of this page and skip implicit members', async t => {
  const f = setup(t)
  await flush()

  for (const row of f.vm.rows) f.vm.toggleRow(row, true)
  await f.vm.applyBulk('revoke')

  const [payload] = callArgs(f.patch) as [any]
  assert.deepEqual(
    payload.members.map((row: any) => row.user_id),
    ['alice', 'bob'],
    'the creator/admin row is implicit and cannot be revoked',
  )
  assert.ok(payload.members.every((row: any) => row.can_view === false))
})

test('select-all-matching walks every page before applying', async t => {
  const f = setup(t, {
    pagedFetch: ({ page }) => ({
      members: page === 1
        ? Array.from({ length: 100 }, (_, i) => member({ user_id: `u${i}` }))
        : Array.from({ length: 50 }, (_, i) => member({ user_id: `u${100 + i}` })),
      total: 150,
    }),
  })
  await flush()

  await f.vm.selectAllMatchingNow()
  assert.equal(f.vm.selected.size, 150, 'the banner must reflect the whole filtered set')

  const callsBefore = f.patch.mock.callCount()
  await f.vm.applyBulk('grant')
  assert.equal(f.patch.mock.callCount(), callsBefore + 2, '150 members are patched in chunks of 100')

  const firstChunk = callArgs(f.patch, callsBefore)[0] as any
  assert.equal(firstChunk.members.length, 100)
  assert.ok(firstChunk.members.every((row: any) => row.can_view === true))
})

test('an empty selected-members list is confirmed before saving', async t => {
  const f = setup(t, { members: [], total: 0, grantedTotal: 0 })
  await flush()

  await f.vm.save()
  const [payload] = callArgs(f.patch) as [any]
  assert.deepEqual(payload.members, [])
})

test('confirmDiscard blocks closing when the operator keeps the edits', async t => {
  const f = setup(t, { confirm: false })
  await flush()

  f.vm.toggleView(f.vm.rows[2], true)
  assert.equal(await f.vm.confirmDiscard(), false)
  assert.equal(f.vm.dirty, true, 'a cancelled discard keeps the pending edit')
})

test('confirmDiscard lets closing proceed after the operator discards', async t => {
  const f = setup(t)
  await flush()

  f.vm.toggleView(f.vm.rows[2], true)
  assert.equal(await f.vm.confirmDiscard(), true)
  assert.equal(f.vm.dirty, false)
})