export const DOMAIN_ORDER = [
  'fluid',
  'quantitative',
  'verbal',
  'deductive',
  'spatial',
  'workingMemory',
] as const

export type Domain = (typeof DOMAIN_ORDER)[number]

export type CalibrationState = 'editorial-placeholder' | 'pilot-calibrated' | 'operational-calibrated'
export type ItemStatus = 'draft' | 'content-reviewed' | 'pilot-ready' | 'retired'
export type MemoryRule = 'reverse' | 'sortAscending' | 'lastThree' | 'middleThree'
export type TestMode = 'quick' | 'standard' | 'extended'

export type IrtParameters = {
  discrimination: number
  difficulty: number
  guessing: number
  source: CalibrationState
  calibrationVersion?: string
}

export type Item = {
  id: string
  domain: Domain
  title: string
  prompt: string
  display?: string
  choices: string[]
  answer: string
  difficulty: 1 | 2 | 3
  discrimination: number
  limitSeconds: number
  memoryExposureSeconds?: number
  memoryRule?: MemoryRule
  version: string
  family: string
  subdomain?: string
  familySignature?: string
  enemyItemIds?: string[]
  complexityScore?: number
  targetTheta?: number
  solution?: string
  sourceType?: 'original' | 'public-domain' | 'open-license'
  speeded?: boolean
  language: 'en'
  status: ItemStatus
  parameters: IrtParameters
}

export type Response = {
  itemId: string
  domain: Domain
  selected?: string
  correct: boolean
  elapsedSeconds: number
  difficulty: number
  discrimination: number
  timedOut: boolean
  optionOrder: string[]
  responseStartedAt: string
}

export type RoutingDecision = {
  domain: Domain
  itemId: string
  candidateIds: string[]
  provisionalTheta: number
  provisionalStandardError: number
  itemInformation: number
  calibrationState: CalibrationState
}

export type DomainResult = {
  domain: Domain
  correct: number
  answered: number
  weightedCorrect: number
  weightedPossible: number
}
