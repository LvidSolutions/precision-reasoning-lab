import { describe, expect, it } from 'vitest'
import { calculateProvisionalIQ } from './scoring'
import { simulateSession } from './simulation'

describe('deterministic provisional score simulation', () => {
  it('recovers higher provisional IQ estimates for a high-theta synthetic examinee', () => {
    const low = calculateProvisionalIQ(simulateSession(-1.5, 'standard', 77), 0, 'standard')
    const high = calculateProvisionalIQ(simulateSession(1.5, 'standard', 77), 0, 'standard')
    expect(high.iq).toBeGreaterThan(low.iq)
    expect(high.percentile).toBeGreaterThan(low.percentile)
  })

  it('is deterministic for a fixed synthetic seed', () => {
    expect(simulateSession(0.5, 'quick', 19)).toEqual(simulateSession(0.5, 'quick', 19))
  })
})
