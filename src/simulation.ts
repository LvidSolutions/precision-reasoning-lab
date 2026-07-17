import { ITEM_BANK } from './itemBank'
import { TEST_MODES } from './testModes'
import { DOMAIN_ORDER, type Response, type TestMode } from './types'

const logistic = (value: number) => 1 / (1 + Math.exp(-value))

function seededUniform(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (1664525 * state + 1013904223) >>> 0
    return state / 4294967296
  }
}

/** Synthetic-only response generation for score-recovery regression tests. */
export function simulateSession(theta: number, mode: TestMode = 'quick', seed = 42): Response[] {
  const random = seededUniform(seed)
  return DOMAIN_ORDER.flatMap((domain) => ITEM_BANK.filter((item) => item.domain === domain).slice(0, TEST_MODES[mode].itemsPerDomain).map((item) => {
    const { discrimination, difficulty, guessing } = item.parameters
    const probability = guessing + (1 - guessing) * logistic(discrimination * (theta - difficulty))
    const correct = random() <= probability
    return { itemId: item.id, domain, selected: correct ? item.answer : item.choices.find((choice) => choice !== item.answer), correct, elapsedSeconds: Math.round(Math.max(3, item.limitSeconds * (0.25 + random() * 0.35))), difficulty: item.difficulty, discrimination: item.discrimination, timedOut: false, optionOrder: item.choices, responseStartedAt: '2026-07-17T00:00:00.000Z' }
  }))
}
