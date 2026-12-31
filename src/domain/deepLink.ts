import { isFatigueState } from './states'
import type { FatigueState } from './types'

export const DEEP_LINK_STATE_PARAM = 'state'

export function parseDeepLinkFatigueState(search: string): FatigueState | null {
  const params = new URLSearchParams(search)
  const raw = params.get(DEEP_LINK_STATE_PARAM)
  return isFatigueState(raw) ? raw : null
}

export function buildCleanUrlWithoutState(
  pathname: string,
  search: string,
  hash = '',
): string {
  const params = new URLSearchParams(search)
  params.delete(DEEP_LINK_STATE_PARAM)
  const remaining = params.toString()
  return remaining ? `${pathname}?${remaining}${hash}` : `${pathname}${hash}`
}
