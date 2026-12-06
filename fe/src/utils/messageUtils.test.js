import { describe, it, expect } from 'vitest'
import {
  validateMessage,
  filterMessages,
  paginateItems,
} from './messageUtils'

describe('validateMessage', () => {
  it('accepts valid message and trims surrounding whitespace', () => {
    // Arrange
    const input = '   Hello from the shore!   '

    // Act
    const result = validateMessage(input)

    // Assert
    expect(result).toEqual({
      valid: true,
      cleaned: 'Hello from the shore!',
      error: null,
    })
  })

  it('accepts message with length exactly equal to maxLength', () => {
    // Arrange
    const input = 'a'.repeat(500)

    // Act
    const result = validateMessage(input, 500)

    // Assert
    expect(result.valid).toBe(true)
    expect(result.cleaned).toHaveLength(500)
    expect(result.error).toBeNull()
  })

  it('rejects empty or whitespace-only string', () => {
    // Arrange
    const input = '   \n\t  '

    // Act
    const result = validateMessage(input)

    // Assert
    expect(result).toEqual({
      valid: false,
      cleaned: '',
      error: 'Pesan tidak boleh kosong.',
    })
  })

  it('rejects message exceeding maxLength', () => {
    // Arrange
    const input = 'x'.repeat(501)

    // Act
    const result = validateMessage(input, 500)

    // Assert
    expect(result.valid).toBe(false)
    expect(result.cleaned).toBe('')
    expect(result.error).toBe('Pesan maksimal 500 karakter.')
  })

  it('rejects non-string input', () => {
    // Arrange
    const input = null

    // Act
    const result = validateMessage(input)

    // Assert
    expect(result).toEqual({
      valid: false,
      cleaned: '',
      error: 'Pesan harus berupa teks.',
    })
  })
})

describe('filterMessages', () => {
  const sampleItems = [
    { id: 1, message: 'Hello ocean', source: '127.0.0.1', state: 'Approved' },
    { id: 2, message: 'Wave goodbye', source: '10.0.0.2', state: 'Rejected' },
    {
      id: 3,
      message: 'Bottle on shore',
      source: '192.168.1.5',
      state: 'Waiting for approval',
    },
  ]

  it('filters by query (case-insensitive on message and source) and state without mutating input', () => {
    // Arrange
    const originalSnapshot = [...sampleItems]

    // Act
    const byMessage = filterMessages(sampleItems, {
      query: 'OCEAN',
      state: 'Approved',
    })
    const bySource = filterMessages(sampleItems, {
      query: '192.168',
      state: 'All',
    })

    // Assert
    expect(byMessage).toEqual([sampleItems[0]])
    expect(bySource).toEqual([sampleItems[2]])
    expect(sampleItems).toEqual(originalSnapshot)
  })

  it('returns all items when state is All and query is empty', () => {
    // Arrange
    const options = { query: '', state: 'All' }

    // Act
    const result = filterMessages(sampleItems, options)

    // Assert
    expect(result).toHaveLength(3)
    expect(result).not.toBe(sampleItems)
  })

  it('handles items with missing message or source fields safely', () => {
    // Arrange
    const partialItems = [{ id: 9, state: 'Approved' }]

    // Act
    const result = filterMessages(partialItems, {
      query: 'anything',
      state: 'Approved',
    })

    // Assert
    expect(result).toEqual([])
  })

  it('returns empty array when items is not an array', () => {
    // Arrange
    const invalidItems = null

    // Act
    const result = filterMessages(invalidItems, { query: 'test' })

    // Assert
    expect(result).toEqual([])
  })
})

describe('paginateItems', () => {
  const items = Array.from({ length: 12 }, (_, idx) => ({ id: idx + 1 }))

  it('returns correct slice and metadata for page 1 and page 2', () => {
    // Arrange
    const pageSize = 5

    // Act
    const page1 = paginateItems(items, 1, pageSize)
    const page2 = paginateItems(items, 2, pageSize)

    // Assert
    expect(page1.items.map((i) => i.id)).toEqual([1, 2, 3, 4, 5])
    expect(page1).toMatchObject({
      page: 1,
      pageSize: 5,
      totalItems: 12,
      totalPages: 3,
      hasPrev: false,
      hasNext: true,
    })

    expect(page2.items.map((i) => i.id)).toEqual([6, 7, 8, 9, 10])
    expect(page2).toMatchObject({
      page: 2,
      totalPages: 3,
      hasPrev: true,
      hasNext: true,
    })
  })

  it('clamps page below 1 and above totalPages', () => {
    // Arrange
    const pageSize = 5

    // Act
    const tooLow = paginateItems(items, -3, pageSize)
    const tooHigh = paginateItems(items, 99, pageSize)

    // Assert
    expect(tooLow.page).toBe(1)
    expect(tooLow.items.map((i) => i.id)).toEqual([1, 2, 3, 4, 5])
    expect(tooHigh.page).toBe(3)
    expect(tooHigh.items.map((i) => i.id)).toEqual([11, 12])
    expect(tooHigh.hasNext).toBe(false)
  })

  it('handles empty array safely', () => {
    // Arrange
    const empty = []

    // Act
    const result = paginateItems(empty, 1, 10)

    // Assert
    expect(result).toEqual({
      items: [],
      page: 1,
      pageSize: 10,
      totalItems: 0,
      totalPages: 1,
      hasPrev: false,
      hasNext: false,
    })
  })

  it('falls back to default pageSize when pageSize is invalid or items is not an array', () => {
    // Arrange
    const invalidItems = undefined

    // Act
    const result = paginateItems(invalidItems, 1, 0)

    // Assert
    expect(result).toEqual({
      items: [],
      page: 1,
      pageSize: 10,
      totalItems: 0,
      totalPages: 1,
      hasPrev: false,
      hasNext: false,
    })
  })
})
