import { DOMAIN_ORDER, type DomainResult, type Response } from './types'
import { DOMAIN_LABELS } from './itemBank'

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

  const totalPossible = responses.reduce((sum, response) => sum + response.discrimination, 0)
  const totalCorrect = responses.filter((response) => response.correct).reduce((sum, response) => sum + response.discrimination, 0)
  const weightedAccuracy = totalPossible === 0 ? 0 : totalCorrect / totalPossible
  const rawCorrect = responses.filter((response) => response.correct).length
  const elapsedSeconds = responses.reduce((sum, response) => sum + response.elapsedSeconds, 0)

  return {
    byDomain,
    rawCorrect,
    totalItems: responses.length,
    weightedAccuracy,
    provisionalReasoningIndex: Math.round(weightedAccuracy * 100),
    elapsedSeconds,
    resultStatement: 'Unnormed pilot result — no IQ or population percentile can be validly reported.',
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
