/**
 * Validate and normalize a bottle message before submission.
 *
 * @param {unknown} text
 * @param {number} [maxLength=500]
 * @returns {{ valid: boolean, cleaned: string, error: string | null }}
 */
export function validateMessage(text, maxLength = 500) {
  if (typeof text !== 'string') {
    return { valid: false, cleaned: '', error: 'Pesan harus berupa teks.' }
  }

  const cleaned = text.trim()

  if (!cleaned) {
    return { valid: false, cleaned: '', error: 'Pesan tidak boleh kosong.' }
  }

  if (cleaned.length > maxLength) {
    return {
      valid: false,
      cleaned: '',
      error: `Pesan maksimal ${maxLength} karakter.`,
    }
  }

  return { valid: true, cleaned, error: null }
}

/**
 * Filter message items by approval state and case-insensitive search query.
 *
 * @param {Array<object>} items
 * @param {{ query?: string, state?: string }} [options]
 * @returns {Array<object>}
 */
export function filterMessages(items, { query = '', state = 'All' } = {}) {
  if (!Array.isArray(items)) return []

  const normalizedQuery =
    typeof query === 'string' ? query.trim().toLowerCase() : ''
  const normalizedState =
    typeof state === 'string' && state.trim() ? state : 'All'

  return items.filter((item) => {
    if (!item || typeof item !== 'object') return false

    const matchesState =
      normalizedState === 'All' || item.state === normalizedState

    if (!matchesState) return false
    if (!normalizedQuery) return true

    const messageText = String(item.message ?? '').toLowerCase()
    const sourceText = String(item.source ?? '').toLowerCase()

    return (
      messageText.includes(normalizedQuery) ||
      sourceText.includes(normalizedQuery)
    )
  })
}

/**
 * Paginate an array of items with safe clamping for page and pageSize.
 *
 * @param {Array<any>} items
 * @param {number} [page=1]
 * @param {number} [pageSize=10]
 * @returns {{
 *   items: Array<any>,
 *   page: number,
 *   pageSize: number,
 *   totalItems: number,
 *   totalPages: number,
 *   hasPrev: boolean,
 *   hasNext: boolean,
 * }}
 */
export function paginateItems(items, page = 1, pageSize = 10) {
  const list = Array.isArray(items) ? items : []
  const safePageSize =
    Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 10
  const totalItems = list.length
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize))
  const requestedPage = Number.isFinite(page) ? Math.floor(page) : 1
  const safePage = Math.min(Math.max(1, requestedPage), totalPages)

  const start = (safePage - 1) * safePageSize
  const slice = list.slice(start, start + safePageSize)

  return {
    items: slice,
    page: safePage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
    hasPrev: safePage > 1,
    hasNext: safePage < totalPages,
  }
}
