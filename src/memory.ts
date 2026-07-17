import type { Item, MemoryRule } from './types'

export function memoryTokens(display: string | undefined) {
  return display?.trim().split(/\s+/).filter(Boolean) ?? []
}

export function calculateMemoryAnswer(tokens: string[], rule: MemoryRule) {
  if (rule === 'reverse') return [...tokens].reverse().join(' ')
  if (rule === 'sortAscending') return [...tokens].sort((left, right) => left.localeCompare(right, 'en')).join(' ')
  if (rule === 'lastThree') return tokens.slice(-3).join(' ')
  const start = Math.floor((tokens.length - 3) / 2)
  return tokens.slice(start, start + 3).join(' ')
}

export function validateMemoryItem(item: Item) {
  if (item.domain !== 'workingMemory') return []
  const issues: string[] = []
  const tokens = memoryTokens(item.display)
  if (!item.display || tokens.length < 3) issues.push('Working-memory items require a visible sequence of at least three tokens.')
  if (!item.memoryExposureSeconds || item.memoryExposureSeconds <= 0) issues.push('Working-memory items require a positive exposure duration.')
  if (!item.memoryRule) issues.push('Working-memory items require a machine-readable memory rule.')
  if (item.memoryRule && tokens.length >= 3 && calculateMemoryAnswer(tokens, item.memoryRule) !== item.answer) {
    issues.push('Keyed answer does not match the declared memory rule and display sequence.')
  }
  return issues
}
