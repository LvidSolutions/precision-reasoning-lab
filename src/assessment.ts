import { ITEM_BANK } from './itemBank'
import type { CalibrationState, Domain, Item, Response, RoutingDecision } from './types'

export const MIN_ITEMS_PER_DOMAIN = 4
export const MAX_ITEMS_PER_DOMAIN = 5
export const TARGET_PROVISIONAL_SE = 0.45

type DomainEstimate = { theta: number; standardError: number }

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

export function estimateDomain(responses: Response[], items = ITEM_BANK): DomainEstimate {
  if (responses.length === 0) return { theta: 0, standardError: 1 }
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
  return { theta: Number(bestTheta.toFixed(2)), standardError: Number((1 / Math.sqrt(information)).toFixed(2)) }
}

export function chooseResearchItem(domain: Domain, usedIds: string[], allResponses: Response[]): { item: Item; routing: RoutingDecision } {
  const domainResponses = allResponses.filter((response) => response.domain === domain)
  const candidates = ITEM_BANK.filter((item) => item.domain === domain && item.status === 'pilot-ready' && !usedIds.includes(item.id))
  if (candidates.length === 0) throw new Error(`No unused pilot-ready items remain for ${domain}.`)

  const estimate = estimateDomain(domainResponses)
  const ranked = [...candidates].sort((left, right) => itemInformation(estimate.theta, right) - itemInformation(estimate.theta, left))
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

export function shouldAdvanceDomain(domain: Domain, responses: Response[]) {
  const domainResponses = responses.filter((response) => response.domain === domain)
  if (domainResponses.length < MIN_ITEMS_PER_DOMAIN) return false
  if (domainResponses.length >= MAX_ITEMS_PER_DOMAIN) return true
  return estimateDomain(domainResponses).standardError <= TARGET_PROVISIONAL_SE
}
