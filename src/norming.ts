export type NormProfile = {
  id: string
  version: string
  calibrationVersion: string
  population: string
  normingDate: string
  sampleSize: number
  representativeSamplingDocumented: boolean
  externalValidationDocumented: boolean
  fairnessReviewDocumented: boolean
  meanTheta: number
  standardDeviationTheta: number
}

export type NormingReadiness = {
  ready: boolean
  missing: string[]
}

export type NormedScore =
  | { available: false; reason: string }
  | { available: true; iq: number; percentile: number; standardError: number; low95: number; high95: number; profileId: string }

// Deliberately null. Adding arbitrary sample statistics here would manufacture an IQ claim.
// Only install a profile after the evidence gates in docs/normed-scoring-contract.md are met.
export const ACTIVE_NORM_PROFILE: NormProfile | null = null

export function normingReadiness(profile: NormProfile | null): NormingReadiness {
  if (!profile) return { ready: false, missing: ['No active representative norm profile is installed.'] }
  const missing: string[] = []
  if (profile.sampleSize < 1000) missing.push('Norming sample is below the minimum programme threshold of 1,000.')
  if (!profile.representativeSamplingDocumented) missing.push('Representative sampling is not documented.')
  if (!profile.externalValidationDocumented) missing.push('External validation is not documented.')
  if (!profile.fairnessReviewDocumented) missing.push('Fairness and measurement-invariance review is not documented.')
  if (profile.standardDeviationTheta <= 0) missing.push('Norm-profile scale variation is invalid.')
  return { ready: missing.length === 0, missing }
}

const erf = (value: number) => {
  const sign = value < 0 ? -1 : 1
  const x = Math.abs(value)
  const t = 1 / (1 + 0.3275911 * x)
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x)))
  return sign * y
}

const normalCdf = (z: number) => 0.5 * (1 + erf(z / Math.sqrt(2)))

/**
 * Conditional conversion for an already calibrated theta estimate. This function is intentionally
 * unusable with the prototype's editorial routing values because ACTIVE_NORM_PROFILE is null.
 */
export function calculateNormedScore(theta: number, thetaStandardError: number, profile: NormProfile | null = ACTIVE_NORM_PROFILE): NormedScore {
  const readiness = normingReadiness(profile)
  if (!profile || !readiness.ready) return { available: false, reason: readiness.missing.join(' ') }
  const z = (theta - profile.meanTheta) / profile.standardDeviationTheta
  const iq = 100 + 15 * z
  const standardError = 15 * (thetaStandardError / profile.standardDeviationTheta)
  return {
    available: true,
    iq: Math.round(iq),
    percentile: Number((normalCdf(z) * 100).toFixed(1)),
    standardError: Number(standardError.toFixed(1)),
    low95: Math.round(iq - 1.96 * standardError),
    high95: Math.round(iq + 1.96 * standardError),
    profileId: profile.id,
  }
}
