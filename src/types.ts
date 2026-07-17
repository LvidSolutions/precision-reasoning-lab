export const DOMAIN_ORDER = [
  'fluid',
  'quantitative',
  'verbal',
  'deductive',
  'spatial',
  'workingMemory',
] as const

export type Domain = (typeof DOMAIN_ORDER)[number]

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
}

export type DomainResult = {
  domain: Domain
  correct: number
  answered: number
  weightedCorrect: number
  weightedPossible: number
}
