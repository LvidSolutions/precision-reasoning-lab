import type { TestMode } from './types'

export type TestModeConfig = {
  id: TestMode
  label: string
  itemsPerDomain: number
  targetMinutes: string
  description: string
  recommended?: boolean
}

// Fixed lengths preserve domain coverage. The mode only changes the number of independent
// item families sampled per domain; it never silently turns a response-time signal into points.
export const TEST_MODES: Record<TestMode, TestModeConfig> = {
  quick: { id: 'quick', label: 'Quick', itemsPerDomain: 6, targetMinutes: '25–35 min', description: 'Broad screening form with lower precision.' },
  standard: { id: 'standard', label: 'Standard', itemsPerDomain: 12, targetMinutes: '50–70 min', description: 'Balanced full form with confirmation items.' },
  extended: { id: 'extended', label: 'Extended', itemsPerDomain: 18, targetMinutes: '90–120 min', description: 'Maximum available coverage; recommended for the tightest provisional interval.', recommended: true },
}

export const testModeList = Object.values(TEST_MODES)
