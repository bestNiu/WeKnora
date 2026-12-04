// Shared shapes for the member-access panel used by knowledge bases and agents.
//
// The two policies differ in vocabulary, not in structure: a mode plus a list of
// members with can_view (and, for KBs, can_download). Keeping one shape here is
// what lets a single panel serve both.

export type AccessMemberRole = 'owner' | 'admin' | 'contributor' | 'viewer' | string

export interface AccessMember {
  user_id: string
  username?: string
  email?: string
  role?: AccessMemberRole
  status?: string
  tags?: string[]
  can_view: boolean
  can_download?: boolean
  /** The creator and workspace admins always see the resource: not revocable. */
  implicit?: boolean
  views_total?: number
  downloads_total?: number
  downloads_today?: number
  risk_flag?: boolean
  download_suspended_until?: string | null
}

export interface AccessPage {
  visibility_mode: string
  members: AccessMember[]
  total: number
  page?: number
  page_size?: number
  /** Effective grantees across all pages, not just this one. */
  granted_total?: number
}

export interface AccessQuery {
  q: string
  tag?: string
  page: number
  page_size: number
}

export interface AccessPatchMember {
  user_id: string
  can_view: boolean
  can_download?: boolean
}

export interface AccessPatch {
  visibility_mode: string
  members: AccessPatchMember[]
}

export interface AccessPatchResult {
  failed?: number
  updated?: number
}

/** Bulk actions the footer offers; KBs get the two download ones as well. */
export type BulkAction = 'grant' | 'revoke' | 'allow-download' | 'deny-download'