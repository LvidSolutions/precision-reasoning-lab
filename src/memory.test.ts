import { describe, expect, it } from 'vitest'
import { ITEM_BANK } from './itemBank'
import { calculateMemoryAnswer, memoryTokens, validateMemoryItem } from './memory'

describe('working-memory task controls', () => {
  it('derives each keyed memory answer from the displayed sequence and declared rule', () => {
    const memoryItems = ITEM_BANK.filter((item) => item.domain === 'workingMemory')
    expect(memoryItems.length).toBeGreaterThanOrEqual(18)
    for (const item of memoryItems) {
      expect(item.memoryRule).toBeDefined()
      expect(calculateMemoryAnswer(memoryTokens(item.display), item.memoryRule!)).toBe(item.answer)
      expect(validateMemoryItem(item)).toEqual([])
    }
  })

  it('rejects a mismatched key before it can enter a pilot', () => {
    const item = ITEM_BANK.find((candidate) => candidate.id === 'm1')!
    expect(validateMemoryItem({ ...item, answer: '4 9 2' })).toContain('Keyed answer does not match the declared memory rule and display sequence.')
  })
})
