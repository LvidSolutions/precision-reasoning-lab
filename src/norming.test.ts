import { describe, expect, it } from 'vitest'
import { calculateNormedScore, normingReadiness, type NormProfile } from './norming'

const validProfile: NormProfile = {
  id: 'adult-en-desktop-2026',
  version: '1.0.0',
  calibrationVersion: 'cal-1.0.0',
  population: 'Illustrative adult desktop cohort',
  normingDate: '2026-01-01',
  sampleSize: 1200,
  representativeSamplingDocumented: true,
  externalValidationDocumented: true,
  fairnessReviewDocumented: true,
  meanTheta: 0,
  standardDeviationTheta: 1,
}

describe('normed-score contract', () => {
  it('keeps IQ scoring locked without an active norm profile', () => {
    expect(calculateNormedScore(0, 0.2, null)).toMatchObject({ available: false })
  })

  it('rejects a profile that misses evidence gates', () => {
    expect(normingReadiness({ ...validProfile, externalValidationDocumented: false }).ready).toBe(false)
  })

  it('applies deviation IQ and an uncertainty interval only to a qualified profile', () => {
    const score = calculateNormedScore(1, 0.2, validProfile)
    expect(score).toMatchObject({ available: true, iq: 115, percentile: expect.any(Number), standardError: 3 })
    if (score.available) expect([score.low95, score.high95]).toEqual([109, 121])
  })
})
