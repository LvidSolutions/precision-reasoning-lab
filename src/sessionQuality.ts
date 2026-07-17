import { ITEM_BANK } from './itemBank'
import type { Response } from './types'

export type SessionQuality = {
  label: 'high confidence' | 'good confidence' | 'moderate confidence' | 'low confidence' | 'insufficient evidence'
  rapidGuessCount: number
  timeoutCount: number
  focusFlags: number
  qualityMultiplier: number
  notes: string[]
}

export function assessSessionQuality(responses: Response[], focusFlags: number, expectedItems: number): SessionQuality {
  const rapidGuessCount = responses.filter((response) => {
    const item = ITEM_BANK.find((candidate) => candidate.id === response.itemId)
    return Boolean(item && response.elapsedSeconds > 0 && response.elapsedSeconds < Math.max(2, item.limitSeconds * 0.08))
  }).length
  const timeoutCount = responses.filter((response) => response.timedOut).length
  const notes: string[] = []
  if (responses.length < expectedItems) notes.push('Session ended before the selected form was complete.')
  if (rapidGuessCount > 0) notes.push(`${rapidGuessCount} response${rapidGuessCount === 1 ? '' : 's'} were faster than the item-relative rapid-response screen.`)
  if (timeoutCount > 0) notes.push(`${timeoutCount} item${timeoutCount === 1 ? '' : 's'} timed out.`)
  if (focusFlags > 0) notes.push(`${focusFlags} focus change${focusFlags === 1 ? '' : 's'} recorded.`)
  const penalty = (rapidGuessCount / Math.max(responses.length, 1)) * 1.6 + (timeoutCount / Math.max(responses.length, 1)) * 0.8 + focusFlags * 0.04
  const qualityMultiplier = Number(Math.min(2.2, 1 + penalty).toFixed(2))
  const label: SessionQuality['label'] = responses.length < expectedItems ? 'insufficient evidence'
    : penalty < 0.05 ? 'high confidence'
      : penalty < 0.15 ? 'good confidence'
        : penalty < 0.35 ? 'moderate confidence' : 'low confidence'
  return { label, rapidGuessCount, timeoutCount, focusFlags, qualityMultiplier, notes }
}
