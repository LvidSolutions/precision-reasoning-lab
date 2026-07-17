import { DOMAIN_ORDER, type DomainResult, type Response } from './types'
import { DOMAIN_LABELS } from './itemBank'
import { estimateDomain } from './assessment'
import { empiricalPercentile } from './norming'
import { PROVISIONAL_SCORE_PROFILE } from './provisionalProfile'
import { assessSessionQuality, type SessionQuality } from './sessionQuality'
import { TEST_MODES } from './testModes'
import type { Domain, TestMode } from './types'

export type DomainEstimateReport = { domain: Domain; theta: number; standardError: number; iq: number; low95: number; high95: number; information: number }

export type ProvisionalIQReport = {
  iq: number
  percentile: number
  low95: number
  high95: number
  standardError: number
  theta: number
  profileConsistency: 'balanced' | 'meaningful domain scatter' | 'insufficient domain evidence'
  domains: DomainEstimateReport[]
  quality: SessionQuality
  profileId: string
  profileVersion: string
}

export function calculateProvisionalIQ(responses: Response[], focusFlags: number, mode: TestMode): ProvisionalIQReport {
  const config = TEST_MODES[mode]
  const domains = DOMAIN_ORDER.map((domain) => {
    const estimate = estimateDomain(responses.filter((response) => response.domain === domain))
    const standardError = 15 * estimate.standardError
    return { domain, theta: estimate.theta, standardError: Number(standardError.toFixed(1)), iq: Math.round(100 + 15 * estimate.theta), low95: Math.round(100 + 15 * estimate.theta - 1.96 * standardError), high95: Math.round(100 + 15 * estimate.theta + 1.96 * standardError), information: estimate.information }
  })
  const quality = assessSessionQuality(responses, focusFlags, config.itemsPerDomain * DOMAIN_ORDER.length)
  const weighted = domains.map((domain) => {
    const weight = PROVISIONAL_SCORE_PROFILE.domainWeights[domain.domain]
    const precision = 1 / Math.max((domain.standardError / 15) ** 2, 0.04)
    return { theta: domain.theta, weight: weight * precision }
  })
  const totalWeight = weighted.reduce((sum, entry) => sum + entry.weight, 0)
  const theta = totalWeight ? weighted.reduce((sum, entry) => sum + entry.theta * entry.weight, 0) / totalWeight : 0
  const posteriorThetaSE = totalWeight ? Math.sqrt(1 / totalWeight) : 1
  const thetaSE = Math.sqrt(posteriorThetaSE ** 2 + PROVISIONAL_SCORE_PROFILE.modelUncertaintyTheta ** 2) * quality.qualityMultiplier
  const iq = Math.round(100 + 15 * theta)
  const standardError = Number((15 * thetaSE).toFixed(1))
  const thetaSpread = Math.max(...domains.map((entry) => entry.theta)) - Math.min(...domains.map((entry) => entry.theta))
  return {
    iq,
    percentile: Number(empiricalPercentile(theta, [...PROVISIONAL_SCORE_PROFILE.percentileAnchors]).toFixed(1)),
    low95: Math.round(iq - 1.96 * standardError),
    high95: Math.round(iq + 1.96 * standardError),
    standardError,
    theta: Number(theta.toFixed(2)),
    profileConsistency: responses.length < DOMAIN_ORDER.length * config.itemsPerDomain ? 'insufficient domain evidence' : thetaSpread > 1.5 ? 'meaningful domain scatter' : 'balanced',
    domains,
    quality,
    profileId: PROVISIONAL_SCORE_PROFILE.id,
    profileVersion: PROVISIONAL_SCORE_PROFILE.version,
  }
}

export function calculateResults(responses: Response[]) {
  const byDomain: DomainResult[] = DOMAIN_ORDER.map((domain) => {
    const subset = responses.filter((response) => response.domain === domain)
    const weightedPossible = subset.reduce((sum, response) => sum + response.discrimination, 0)
    const weightedCorrect = subset.filter((response) => response.correct).reduce((sum, response) => sum + response.discrimination, 0)
    return {
      domain,
      correct: subset.filter((response) => response.correct).length,
      answered: subset.length,
      weightedCorrect,
      weightedPossible,
    }
  })

  const rawCorrect = responses.filter((response) => response.correct).length
  const elapsedSeconds = responses.reduce((sum, response) => sum + response.elapsedSeconds, 0)

  return {
    byDomain,
    rawCorrect,
    totalItems: responses.length,
    elapsedSeconds,
    resultStatement: 'Unnormed research result — no individual ability estimate, IQ, or population percentile can be validly reported.',
    domainLabels: DOMAIN_LABELS,
  }
}

export function downloadJson(payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `precision-reasoning-session-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
