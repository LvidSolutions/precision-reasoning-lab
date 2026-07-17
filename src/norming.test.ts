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
  conditionalPrecisionDocumented: true,
  itemParameterUncertaintyHandled: true,
  practiceEffectsDocumented: true,
  meanTheta: 0,
  standardDeviationTheta: 1,
  percentileAnchors: [
    { theta: -2, percentile: 2 }, { theta: -1, percentile: 16 }, { theta: 0, percentile: 50 }, { theta: 1, percentile: 84 }, { theta: 2, percentile: 98 },
  ],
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
    expect(score).toMatchObject({ available: true, iq: 115, percentile: 84, standardError: 3 })
    if (score.available) expect([score.low95, score.high95]).toEqual([109, 121])
  })

  it('uses the empirical percentile table rather than assuming the reference sample is normal', () => {
    const score = calculateNormedScore(0.5, 0.1, validProfile)
    expect(score).toMatchObject({ available: true, percentile: 67 })
  })
})
