import { ITEM_BANK } from './itemBank'
import { TEST_MODES } from './testModes'
import type { CalibrationState, Domain, Item, Response, RoutingDecision, TestMode } from './types'

export const MIN_ITEMS_PER_DOMAIN = TEST_MODES.quick.itemsPerDomain
export const MAX_ITEMS_PER_DOMAIN = TEST_MODES.extended.itemsPerDomain

export type AbilityEstimate = { theta: number; standardError: number; information: number }

const logistic = (value: number) => 1 / (1 + Math.exp(-value))

function responseProbability(theta: number, item: Item) {
  const { discrimination: a, difficulty: b, guessing: c } = item.parameters
  return c + (1 - c) * logistic(a * (theta - b))
}

export function itemInformation(theta: number, item: Item) {
  const { discrimination: a, guessing: c } = item.parameters
  const probability = responseProbability(theta, item)
  // Three-parameter logistic Fisher information. Placeholder inputs are used for routing only.
  return (a ** 2 * (probability - c) ** 2 * (1 - probability)) / ((1 - c) ** 2 * probability)
}

export function estimateAbility(responses: Response[], items = ITEM_BANK): AbilityEstimate {
  if (responses.length === 0) return { theta: 0, standardError: 1, information: 1 }
  let bestTheta = 0
  let bestLogPosterior = Number.NEGATIVE_INFINITY
  for (let theta = -3.5; theta <= 3.5; theta += 0.05) {
    let logPosterior = -(theta ** 2) / 2 // weak N(0, 1) prior: route stabilisation, not a reported score
    for (const response of responses) {
      const item = items.find((candidate) => candidate.id === response.itemId)
      if (!item) continue
      const p = Math.min(0.999999, Math.max(0.000001, responseProbability(theta, item)))
      logPosterior += response.correct ? Math.log(p) : Math.log(1 - p)
    }
    if (logPosterior > bestLogPosterior) {
      bestLogPosterior = logPosterior
      bestTheta = theta
    }
  }
  const information = responses.reduce((sum, response) => {
    const item = items.find((candidate) => candidate.id === response.itemId)
    return sum + (item ? itemInformation(bestTheta, item) : 0)
  }, 1) // prior information
  return { theta: Number(bestTheta.toFixed(2)), standardError: Number((1 / Math.sqrt(information)).toFixed(2)), information: Number(information.toFixed(3)) }
}

export function estimateDomain(responses: Response[], items = ITEM_BANK) {
  return estimateAbility(responses, items)
}

export function chooseResearchItem(domain: Domain, usedIds: string[], allResponses: Response[]): { item: Item; routing: RoutingDecision } {
  const domainResponses = allResponses.filter((response) => response.domain === domain)
  const candidates = ITEM_BANK.filter((item) => item.domain === domain && item.status === 'pilot-ready' && !usedIds.includes(item.id))
  if (candidates.length === 0) throw new Error(`No unused pilot-ready items remain for ${domain}.`)

  const estimate = estimateDomain(domainResponses)
  const usedFamilies = new Set(ITEM_BANK.filter((item) => usedIds.includes(item.id) && item.domain === domain).map((item) => item.familySignature ?? item.family))
  const spacedCandidates = candidates.filter((item) => !usedFamilies.has(item.familySignature ?? item.family))
  const familyEligible = spacedCandidates.length > 0 ? spacedCandidates : candidates
  const ranked = [...familyEligible].sort((left, right) => itemInformation(estimate.theta, right) - itemInformation(estimate.theta, left))
  // Randomise within a near-equivalent information band to avoid deterministic overexposure in pilot routing.
  const topInformation = itemInformation(estimate.theta, ranked[0])
  const nearEquivalent = ranked.filter((item) => itemInformation(estimate.theta, item) >= topInformation * 0.97)
  const item = nearEquivalent[Math.floor(Math.random() * nearEquivalent.length)]
  const calibrationState: CalibrationState = item.parameters.source
  return {
    item,
    routing: {
      domain,
      itemId: item.id,
      candidateIds: ranked.map((candidate) => candidate.id),
      provisionalTheta: estimate.theta,
      provisionalStandardError: estimate.standardError,
      itemInformation: Number(itemInformation(estimate.theta, item).toFixed(3)),
      calibrationState,
    },
  }
}

export function shouldAdvanceDomain(domain: Domain, responses: Response[], mode: TestMode = 'quick') {
  const config = TEST_MODES[mode]
  const domainResponses = responses.filter((response) => response.domain === domain)
  // Fixed length preserves comparable domain coverage. Information is still used for selection.
  return domainResponses.length >= config.itemsPerDomain
}
