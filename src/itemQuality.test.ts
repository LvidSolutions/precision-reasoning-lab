import { describe, expect, it } from 'vitest'
import { chooseResearchItem, itemInformation, shouldAdvanceDomain } from './assessment'
import { ITEM_BANK } from './itemBank'
import { validateItemBank } from './itemQuality'
import type { Response } from './types'

describe('item-bank quality gates', () => {
  it('has no structural errors', () => {
    expect(validateItemBank(ITEM_BANK).filter((issue) => issue.severity === 'error')).toEqual([])
  })

  it('keeps all keyed answers in their option sets', () => {
    for (const item of ITEM_BANK) expect(item.choices).toContain(item.answer)
  })

  it('keeps a balanced 100+ item versioned source bank while routing only reviewed pilot items', () => {
    expect(ITEM_BANK.length).toBeGreaterThanOrEqual(100)
    for (const domain of ['fluid', 'quantitative', 'verbal', 'deductive', 'spatial', 'workingMemory'] as const) {
      expect(ITEM_BANK.filter((item) => item.domain === domain).length).toBeGreaterThanOrEqual(18)
      expect(ITEM_BANK.filter((item) => item.domain === domain && item.status === 'pilot-ready').length).toBeGreaterThanOrEqual(8)
    }
  })
})

describe('research routing', () => {
  it('selects an unused item and records placeholder calibration', () => {
    const { item, routing } = chooseResearchItem('fluid', [], [])
    expect(item.domain).toBe('fluid')
    expect(routing.calibrationState).toBe('editorial-placeholder')
    expect(routing.candidateIds).toContain(item.id)
    expect(itemInformation(0, item)).toBeGreaterThan(0)
  })

  it('requires a minimum number of observations before advancing', () => {
    const responses: Response[] = ITEM_BANK.filter((item) => item.domain === 'fluid').slice(0, 3).map((item) => ({
      itemId: item.id,
      domain: item.domain,
      selected: item.answer,
      correct: true,
      elapsedSeconds: 10,
      difficulty: item.difficulty,
      discrimination: item.discrimination,
      timedOut: false,
      optionOrder: item.choices,
      responseStartedAt: '2026-01-01T00:00:00.000Z',
    }))
    expect(shouldAdvanceDomain('fluid', responses)).toBe(false)
  })
})
