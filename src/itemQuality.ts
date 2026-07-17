import { DOMAIN_ORDER, type Item } from './types'
import { validateMemoryItem } from './memory'

export type ItemQualityIssue = {
  itemId: string
  severity: 'error' | 'warning'
  message: string
}

export function validateItemBank(items: Item[]): ItemQualityIssue[] {
  const issues: ItemQualityIssue[] = []
  const seen = new Set<string>()
  for (const item of items) {
    if (seen.has(item.id)) issues.push({ itemId: item.id, severity: 'error', message: 'Duplicate item ID.' })
    seen.add(item.id)
    if (!item.choices.includes(item.answer)) issues.push({ itemId: item.id, severity: 'error', message: 'Keyed answer is not present in choices.' })
    if (new Set(item.choices).size !== item.choices.length) issues.push({ itemId: item.id, severity: 'error', message: 'Choices must be unique.' })
    if (item.choices.length < 4) issues.push({ itemId: item.id, severity: 'warning', message: 'Fewer than four choices changes guessing behaviour.' })
    if (item.parameters.source === 'operational-calibrated' && !item.parameters.calibrationVersion) {
      issues.push({ itemId: item.id, severity: 'error', message: 'Operational parameters require a calibration version.' })
    }
    if (item.status === 'pilot-ready' && item.parameters.source !== 'editorial-placeholder') {
      issues.push({ itemId: item.id, severity: 'warning', message: 'Pilot-ready item has a non-placeholder calibration state; review release state.' })
    }
    for (const message of validateMemoryItem(item)) issues.push({ itemId: item.id, severity: 'error', message })
  }
  if (items.length < 100) issues.push({ itemId: 'bank', severity: 'error', message: `Source bank has ${items.length} items; at least 100 are required for versioned content coverage.` })
  for (const domain of DOMAIN_ORDER) {
    const available = items.filter((item) => item.domain === domain && item.status === 'pilot-ready').length
    if (available < 6) issues.push({ itemId: domain, severity: 'error', message: `Only ${available} pilot-ready items; at least six are needed for the current route.` })
  }
  return issues
}
