import { describe, expect, it } from 'vitest'
import { shouldAdvanceDomain } from './assessment'
import { ITEM_BANK } from './itemBank'
import { calculateProvisionalIQ } from './scoring'
import { TEST_MODES } from './testModes'
import type { Response } from './types'

const responseFor = (itemId: string, correct = true): Response => {
  const item = ITEM_BANK.find((candidate) => candidate.id === itemId)!
  return { itemId, domain: item.domain, selected: correct ? item.answer : item.choices.find((choice) => choice !== item.answer), correct, elapsedSeconds: 12, difficulty: item.difficulty, discrimination: item.discrimination, timedOut: false, optionOrder: item.choices, responseStartedAt: '2026-07-17T00:00:00.000Z' }
}

describe('test modes and provisional scoring', () => {
  it('provides 36, 72, and 108 item fixed-coverage forms', () => {
    expect(TEST_MODES.quick.itemsPerDomain * 6).toBe(36)
    expect(TEST_MODES.standard.itemsPerDomain * 6).toBe(72)
    expect(TEST_MODES.extended.itemsPerDomain * 6).toBe(108)
  })

  it('does not advance a domain before its selected form length', () => {
    const responses = ITEM_BANK.filter((item) => item.domain === 'fluid').slice(0, 11).map((item) => responseFor(item.id))
    expect(shouldAdvanceDomain('fluid', responses, 'standard')).toBe(false)
    expect(shouldAdvanceDomain('fluid', [...responses, responseFor(ITEM_BANK.filter((item) => item.domain === 'fluid')[11].id)], 'standard')).toBe(true)
  })

  it('produces one internally consistent IQ-scale report from a complete form', () => {
    const responses = ITEM_BANK.filter((item) => item.domain === 'fluid').slice(0, 6).flatMap((_, index) => ITEM_BANK.filter((item) => item.domain === ['fluid', 'quantitative', 'verbal', 'deductive', 'spatial', 'workingMemory'][index]).slice(0, 6).map((item) => responseFor(item.id, item.difficulty !== 3)))
    const report = calculateProvisionalIQ(responses, 0, 'quick')
    expect(report.iq).toBeGreaterThan(55)
    expect(report.iq).toBeLessThan(145)
    expect(report.low95).toBeLessThan(report.iq)
    expect(report.high95).toBeGreaterThan(report.iq)
    expect(report.domains).toHaveLength(6)
    expect(report.percentile).toBeGreaterThanOrEqual(0)
    expect(report.percentile).toBeLessThanOrEqual(100)
  })
})
