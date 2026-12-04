import assert from 'node:assert/strict'
import test from 'node:test'
import { buildKBAccessQuery } from './kbAccessQuery.ts'

// The member panel's tag filter was wired in the UI but never reached the
// server; this test is the guard that keeps it in the query string.

test('builds an empty string when no filters are given', () => {
  assert.equal(buildKBAccessQuery(), '')
  assert.equal(buildKBAccessQuery({}), '')
})

test('carries search, pagination and the tag filter', () => {
  const qs = buildKBAccessQuery({ q: '张松', tag: 'BD', page: 2, page_size: 50 })
  const params = new URLSearchParams(qs)
  assert.equal(params.get('q'), '张松')
  assert.equal(params.get('tag'), 'BD')
  assert.equal(params.get('page'), '2')
  assert.equal(params.get('page_size'), '50')
})

test('omits the tag parameter when the filter is cleared', () => {
  const params = new URLSearchParams(buildKBAccessQuery({ q: 'x', tag: '', page: 1 }))
  assert.equal(params.has('tag'), false)
  assert.equal(params.get('q'), 'x')
})