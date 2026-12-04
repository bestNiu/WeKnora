// Query string for GET /knowledge-bases/:id/access.
//
// Kept separate from the axios wrapper so the parameters the panel relies on
// (notably `tag`) are covered by a dependency-free test: dropping one here is a
// silent UI bug — the filter selects but the server never hears about it.

export interface KBAccessQueryParams {
  q?: string
  tag?: string
  page?: number
  page_size?: number
}

export function buildKBAccessQuery(params?: KBAccessQueryParams): string {
  const query = new URLSearchParams()
  if (params?.q) query.set('q', params.q)
  if (params?.tag) query.set('tag', params.tag)
  if (params?.page) query.set('page', String(params.page))
  if (params?.page_size) query.set('page_size', String(params.page_size))
  return query.toString()
}