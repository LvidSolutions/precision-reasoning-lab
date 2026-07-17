import type { Domain, Item, MemoryRule } from './types'
import { calculateMemoryAnswer } from './memory'

type SourceItem = Omit<Item, 'version' | 'language' | 'status' | 'parameters'>

const draft = (item: SourceItem): Item => ({
  ...item,
  version: '1.2.0-source-bank',
  language: 'en',
  // Deterministic source items pass automated key/option checks and are eligible for the
  // provisional forms. Their parameters remain explicitly editorial placeholders.
  status: 'pilot-ready',
  parameters: {
    discrimination: item.discrimination,
    difficulty: item.difficulty - 2,
    guessing: 0.25,
    source: 'editorial-placeholder',
  },
})

const options = (answer: string, distractors: string[]) => [answer, ...distractors]

const fluidSeeds = [
  [2, 5, 10, 17, 26], [3, 8, 15, 24, 35], [1, 4, 9, 16, 25], [4, 9, 16, 25, 36], [5, 12, 21, 32, 45],
  [2, 7, 14, 23, 34], [3, 10, 19, 30, 43], [1, 6, 13, 22, 33], [4, 11, 20, 31, 44], [2, 9, 18, 29, 42],
]

const fluidItems = fluidSeeds.map((values, index) => {
  const answer = String(values.at(-1)!)
  return draft({
    id: `gen-f-${String(index + 1).padStart(2, '0')}`,
    domain: 'fluid', title: 'Rule progression', family: `generated-fluid-progression-${index + 1}`,
    prompt: 'The gaps follow a regular rule. What is the next number?',
    display: `${values.slice(0, -1).join(', ')}, ?`,
    choices: options(answer, [String(values.at(-2)! + 4), String(values.at(-2)! + 6), String(values.at(-2)! + 8)]),
    answer, difficulty: (index % 3 + 1) as 1 | 2 | 3, discrimination: 0.9, limitSeconds: 60,
  })
})

const quantSpecs = [
  ['Ratio scaling', 'A recipe uses 3 cups of flour for 8 servings. How many cups are needed for 24 servings?', '9', ['6', '8', '12']],
  ['Average recovery', 'The mean of five numbers is 14. Four are 8, 11, 15, and 19. What is the fifth?', '17', ['15', '16', '18']],
  ['Percentage change', 'A value rises from 80 to 100. What is the percentage increase?', '25%', ['20%', '22.5%', '30%']],
  ['Rate conversion', 'A train travels 180 km in 2.5 hours at a constant rate. What is its speed?', '72 km/h', ['60 km/h', '70 km/h', '75 km/h']],
  ['Compound growth', 'A quantity is multiplied by 1.5 twice. Its final value is what multiple of its original value?', '2.25', ['2', '2.5', '3']],
  ['Fraction comparison', 'What is 3/5 of 140?', '84', ['72', '80', '96']],
  ['Work rate', 'One worker completes a task in 4 hours and another in 12 hours. At constant rates, how long together?', '3 hours', ['2 hours', '4 hours', '6 hours']],
  ['Algebraic equivalence', 'If 4x - 7 = 21, what is x?', '7', ['6', '8', '9']],
  ['Weighted mean', 'Two items cost 20 and 40. One of the first and two of the second are bought. What is the average price per item?', '33.33', ['30', '32', '35']],
  ['Probability', 'A bag has 3 red and 5 blue counters. What is the probability of red on one random draw?', '3/8', ['1/3', '3/5', '5/8']],
] as const

const quantitativeItems = quantSpecs.map(([title, prompt, answer, distractors], index) => draft({
  id: `gen-q-${String(index + 1).padStart(2, '0')}`,
  domain: 'quantitative', title, family: `generated-quantitative-${index + 1}`, prompt,
  choices: options(answer, [...distractors]), answer,
  difficulty: (index % 3 + 1) as 1 | 2 | 3, discrimination: 0.92, limitSeconds: 75,
}))

const verbalSpecs = [
  ['Category relation', 'Ornithology is to birds as entomology is to…', 'insects', ['rocks', 'plants', 'weather']],
  ['Meaning contrast', 'Abundant is to scarce as expand is to…', 'contract', ['collect', 'continue', 'support']],
  ['Precise meaning', 'Which word most nearly means “careful and thorough”?', 'meticulous', ['impulsive', 'vague', 'temporary']],
  ['Tool relation', 'A compass is used for direction as a thermometer is used for…', 'temperature', ['distance', 'weight', 'speed']],
  ['Concept hierarchy', 'Which is the broadest category?', 'vehicle', ['bicycle', 'engine', 'wheel']],
  ['Meaning contrast', 'Candid is to evasive as transparent is to…', 'opaque', ['fragile', 'visible', 'distant']],
  ['Process relation', 'A seed develops into a plant as an idea develops into a…', 'plan', ['question', 'word', 'memory']],
  ['Precise meaning', 'To corroborate a claim is to…', 'support it with evidence', ['repeat it loudly', 'question its source', 'replace it with opinion']],
  ['Part–whole relation', 'A chapter is part of a book as a scene is part of a…', 'play', ['sentence', 'library', 'reader']],
  ['Degree relation', 'A drizzle is to rain as a murmur is to…', 'speech', ['silence', 'writing', 'echo']],
] as const

const verbalItems = verbalSpecs.map(([title, prompt, answer, distractors], index) => draft({
  id: `gen-v-${String(index + 1).padStart(2, '0')}`,
  domain: 'verbal', title, family: `generated-verbal-controlled-lexicon-${index + 1}`, prompt,
  choices: options(answer, [...distractors]), answer,
  difficulty: (index % 3 + 1) as 1 | 2 | 3, discrimination: 0.86, limitSeconds: 65,
}))

const logicSpecs = [
  ['Syllogism', 'All pems are rals. All rals are sots. Which conclusion must be true?', 'All pems are sots.', ['All sots are pems.', 'No pems are sots.', 'Some sots are pems.']],
  ['Contrapositive', 'If a device is charged, its indicator is green. The indicator is not green. What follows?', 'The device is not charged.', ['The device is charged.', 'The device may be charging.', 'Nothing follows.']],
  ['Ordering', 'Ava is before Ben, and Ben is before Chen. Which must be true?', 'Ava is before Chen.', ['Chen is before Ava.', 'Ben is first.', 'Ava is last.']],
  ['Set relation', 'No farms are cities. Some cities are ports. Which must be true?', 'Some ports are cities.', ['No ports are farms.', 'All ports are cities.', 'Some farms are ports.']],
  ['Conditional chain', 'If X then Y. If Y then Z. X is true. Which must be true?', 'Z is true.', ['Z is false.', 'Y is false.', 'X is false.']],
  ['Exclusive condition', 'Exactly one of P and Q is true. P is false. What follows?', 'Q is true.', ['Q is false.', 'Both are true.', 'Neither is true.']],
  ['Ordering', 'D is later than E. E is later than F. Which must be true?', 'D is later than F.', ['F is later than D.', 'E is first.', 'D is first.']],
  ['Syllogism', 'Some nims are vots. All vots are kels. Which conclusion follows?', 'Some nims are kels.', ['All nims are kels.', 'No kels are nims.', 'Some kels are not vots.']],
  ['Necessary condition', 'Only members may enter. Lee entered. What follows?', 'Lee is a member.', ['Lee may be a member.', 'Lee is not a member.', 'All members entered.']],
  ['Set relation', 'All haps are lins. No lins are dars. Which conclusion must be true?', 'No haps are dars.', ['All dars are haps.', 'Some haps are dars.', 'All lins are haps.']],
] as const

const deductiveItems = logicSpecs.map(([title, prompt, answer, distractors], index) => draft({
  id: `gen-d-${String(index + 1).padStart(2, '0')}`,
  domain: 'deductive', title, family: `generated-deductive-${index + 1}`, prompt,
  choices: options(answer, [...distractors]), answer,
  difficulty: (index % 3 + 1) as 1 | 2 | 3, discrimination: 0.94, limitSeconds: 70,
}))

const spatialSpecs = [
  ['Facing direction', 'You face east. Turn 90° counterclockwise. Which direction do you face?', 'north', ['east', 'south', 'west']],
  ['Facing direction', 'You face south. Turn left twice. Which direction do you face?', 'north', ['east', 'south', 'west']],
  ['Coordinate rotation', 'Rotate point (1, 3) 90° clockwise about the origin.', '(3, -1)', ['(-3, 1)', '(-1, -3)', '(1, 3)']],
  ['Coordinate reflection', 'Reflect point (-4, 2) across the x-axis.', '(-4, -2)', ['(4, 2)', '(4, -2)', '(-2, 4)']],
  ['Facing direction', 'You face northwest. Turn 90° clockwise. Which direction do you face?', 'northeast', ['northwest', 'southeast', 'southwest']],
  ['Coordinate rotation', 'Rotate point (-2, 4) 180° about the origin.', '(2, -4)', ['(-4, 2)', '(4, -2)', '(-2, 4)']],
  ['Path orientation', 'You face north. Turn right, right, then left. Which direction do you face?', 'east', ['north', 'south', 'west']],
  ['Coordinate reflection', 'Reflect point (5, -1) across the y-axis.', '(-5, -1)', ['(5, 1)', '(-5, 1)', '(-1, 5)']],
  ['Facing direction', 'You face southwest. Turn 135° counterclockwise. Which direction do you face?', 'east', ['north', 'southeast', 'west']],
  ['Coordinate rotation', 'Rotate point (3, -2) 90° counterclockwise about the origin.', '(2, 3)', ['(-2, -3)', '(-3, 2)', '(3, -2)']],
] as const

const spatialItems = spatialSpecs.map(([title, prompt, answer, distractors], index) => draft({
  id: `gen-s-${String(index + 1).padStart(2, '0')}`,
  domain: 'spatial', title, family: `generated-spatial-transform-${index + 1}`, prompt,
  choices: options(answer, [...distractors]), answer,
  difficulty: (index % 3 + 1) as 1 | 2 | 3, discrimination: 0.9, limitSeconds: 65,
}))

const memorySpecs: Array<{ tokens: string[]; rule: MemoryRule }> = [
  { tokens: ['6', '1', '8', '3'], rule: 'reverse' }, { tokens: ['J', 'C', 'F', 'A'], rule: 'sortAscending' },
  { tokens: ['2', '9', '4', '7', '1'], rule: 'lastThree' }, { tokens: ['8', '3', '6', '1', '9'], rule: 'middleThree' },
  { tokens: ['7', '2', '5', '9', '1'], rule: 'reverse' }, { tokens: ['M', 'D', 'H', 'B', 'K'], rule: 'sortAscending' },
  { tokens: ['4', '8', '1', '6', '3', '9'], rule: 'lastThree' }, { tokens: ['9', '2', '7', '4', '1'], rule: 'middleThree' },
  { tokens: ['3', '8', '5', '1', '7', '2'], rule: 'reverse' }, { tokens: ['Q', 'G', 'L', 'B', 'N', 'D'], rule: 'sortAscending' },
]

const memoryPrompt: Record<MemoryRule, string> = {
  reverse: 'Memorise the sequence. When it disappears, choose it in reverse order.',
  sortAscending: 'Memorise the sequence. When it disappears, choose it in ascending/alphabetical order.',
  lastThree: 'Memorise the sequence. When it disappears, choose the final three items in original order.',
  middleThree: 'Memorise the sequence. When it disappears, choose the middle three items in original order.',
}

const memoryItems = memorySpecs.map(({ tokens, rule }, index) => {
  const answer = calculateMemoryAnswer(tokens, rule)
  const alternatives = [tokens.join(' '), [...tokens].reverse().join(' '), [...tokens].sort().join(' ')]
    .filter((choice) => choice !== answer)
  const fillers = ['1 2 3', 'A B C', '2 1 3'].filter((choice) => choice !== answer && !alternatives.includes(choice))
  return draft({
    id: `gen-m-${String(index + 1).padStart(2, '0')}`,
    domain: 'workingMemory', title: 'Controlled memory span', family: `generated-memory-${rule}`,
    prompt: memoryPrompt[rule], display: tokens.join('   '),
    choices: options(answer, [...alternatives, ...fillers].slice(0, 3)), answer,
    difficulty: (index % 3 + 1) as 1 | 2 | 3, discrimination: 0.9, limitSeconds: 75,
    memoryExposureSeconds: Math.max(3, Math.ceil(tokens.length * 0.8)), memoryRule: rule,
  })
})

export const GENERATED_ITEM_BANK: Item[] = [
  ...fluidItems, ...quantitativeItems, ...verbalItems, ...deductiveItems, ...spatialItems, ...memoryItems,
]

export const GENERATED_SOURCE_BANK_SIZE = GENERATED_ITEM_BANK.length
export const GENERATED_DOMAIN_COUNTS = GENERATED_ITEM_BANK.reduce<Record<Domain, number>>((counts, item) => {
  counts[item.domain] += 1
  return counts
}, { fluid: 0, quantitative: 0, verbal: 0, deductive: 0, spatial: 0, workingMemory: 0 })
