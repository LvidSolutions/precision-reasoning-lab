import type { Domain } from './types'

export const PROVISIONAL_SCORE_PROFILE = {
  id: 'prl-provisional-hierarchical-0.5',
  version: '0.5.0',
  modelType: 'information-weighted six-domain provisional hierarchical composite',
  meanTheta: 0,
  standardDeviationTheta: 1,
  // Explicit construct weights prevent verbal knowledge from dominating an unsupervised composite.
  domainWeights: { fluid: 0.22, quantitative: 0.16, verbal: 0.10, deductive: 0.16, spatial: 0.20, workingMemory: 0.16 } satisfies Record<Domain, number>,
  // This conservative variance is added to posterior error because item parameters are editorial.
  modelUncertaintyTheta: 0.75,
  percentileAnchors: [
    { theta: -4, percentile: 0.01 }, { theta: -3, percentile: 0.13 }, { theta: -2, percentile: 2.28 }, { theta: -1, percentile: 15.87 },
    { theta: 0, percentile: 50 }, { theta: 1, percentile: 84.13 }, { theta: 2, percentile: 97.72 }, { theta: 3, percentile: 99.87 }, { theta: 4, percentile: 99.99 },
  ],
  evidenceReferences: ['ICAR public-domain cognitive item types', 'AERA/APA/NCME Standards', 'CAT item-information and calibration-uncertainty research'],
} as const
