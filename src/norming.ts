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
  conditionalPrecisionDocumented: boolean
  itemParameterUncertaintyHandled: boolean
  practiceEffectsDocumented: boolean
  meanTheta: number
  standardDeviationTheta: number
  percentileAnchors: Array<{ theta: number; percentile: number }>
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
  if (!profile.conditionalPrecisionDocumented) missing.push('Conditional precision and standard-error reporting are not documented.')
  if (!profile.itemParameterUncertaintyHandled) missing.push('Item-parameter uncertainty has not been incorporated into score precision.')
  if (!profile.practiceEffectsDocumented) missing.push('Retest/practice effects are not documented.')
  if (profile.standardDeviationTheta <= 0) missing.push('Norm-profile scale variation is invalid.')
  if (profile.percentileAnchors.length < 5) missing.push('An empirical percentile table with at least five anchors is required.')
  for (let index = 1; index < profile.percentileAnchors.length; index += 1) {
    const previous = profile.percentileAnchors[index - 1]
    const current = profile.percentileAnchors[index]
    if (current.theta <= previous.theta || current.percentile <= previous.percentile) {
      missing.push('Empirical percentile anchors must increase strictly by theta and percentile.')
      break
    }
  }
  return { ready: missing.length === 0, missing }
}

export function empiricalPercentile(theta: number, anchors: NormProfile['percentileAnchors']) {
  if (theta <= anchors[0].theta) return anchors[0].percentile
  if (theta >= anchors.at(-1)!.theta) return anchors.at(-1)!.percentile
  const upperIndex = anchors.findIndex((anchor) => anchor.theta >= theta)
  const lower = anchors[upperIndex - 1]
  const upper = anchors[upperIndex]
  const fraction = (theta - lower.theta) / (upper.theta - lower.theta)
  return lower.percentile + fraction * (upper.percentile - lower.percentile)
}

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
    percentile: Number(empiricalPercentile(theta, profile.percentileAnchors).toFixed(1)),
    standardError: Number(standardError.toFixed(1)),
    low95: Math.round(iq - 1.96 * standardError),
    high95: Math.round(iq + 1.96 * standardError),
    profileId: profile.id,
  }
}
