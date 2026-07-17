import type { Domain, Item } from './types'

export const DOMAIN_LABELS: Record<Domain, { label: string; code: string; description: string }> = {
  fluid: { label: 'Abstract reasoning', code: 'Gf', description: 'Detecting novel rules in patterns and relationships.' },
  quantitative: { label: 'Quantitative reasoning', code: 'Gq', description: 'Finding numerical structure and proportional relations.' },
  verbal: { label: 'Verbal knowledge', code: 'Gc', description: 'Reasoning with word meanings and conceptual relationships.' },
  deductive: { label: 'Deductive logic', code: 'Gf/Gc', description: 'Drawing conclusions that must follow from stated premises.' },
  spatial: { label: 'Visual–spatial processing', code: 'Gv', description: 'Tracking transformations, orientation, and visual structure.' },
  workingMemory: { label: 'Working memory', code: 'Gwm', description: 'Holding and manipulating information over a brief interval.' },
}

const make = (item: Omit<Item, 'version' | 'family' | 'language' | 'status' | 'parameters'> & Partial<Pick<Item, 'version' | 'family' | 'language' | 'status' | 'parameters'>>): Item => ({
  ...item,
  version: item.version ?? '1.1.0',
  family: item.family ?? `${item.domain}-reasoning`,
  language: item.language ?? 'en',
  status: item.status ?? 'pilot-ready',
  parameters: item.parameters ?? {
    discrimination: item.discrimination,
    difficulty: item.difficulty - 2,
    guessing: 0.25,
    source: 'editorial-placeholder',
  },
})

// All items are original for this project. Difficulty and discrimination are design placeholders,
// not calibrated IRT parameters; no normative IQ conversion is permitted until calibration.
export const ITEM_BANK: Item[] = [
  make({ id: 'f1', domain: 'fluid', title: 'Alternating grid', prompt: 'What completes the pattern?', display: '▲  ●  ▲\n●  ▲  ●\n▲  ●  ?', choices: ['▲', '●', '■', '◆'], answer: '▲', difficulty: 1, discrimination: 0.8, limitSeconds: 45 }),
  make({ id: 'f2', domain: 'fluid', title: 'Paired progression', prompt: 'Choose the missing pair.', display: 'A1   B2   C3\nB3   C1   A2\nC2   A3   ?', choices: ['A1', 'B1', 'B2', 'C1'], answer: 'B1', difficulty: 2, discrimination: 1.0, limitSeconds: 60 }),
  make({ id: 'f3', domain: 'fluid', title: 'Rule intersection', prompt: 'Each row applies the same operation to its first two values. What is the missing value?', display: '2   3   8\n3   4  15\n4   5   ?', choices: ['20', '24', '25', '30'], answer: '24', difficulty: 2, discrimination: 1.05, limitSeconds: 60 }),
  make({ id: 'f4', domain: 'fluid', title: 'Symbol sequence', prompt: 'Which symbol comes next?', display: '○  △  □  ○  △  □  ○  ?', choices: ['○', '△', '□', '◇'], answer: '△', difficulty: 1, discrimination: 0.72, limitSeconds: 40 }),
  make({ id: 'f5', domain: 'fluid', title: 'Transformation chain', prompt: 'A rule changes each pair. Select the missing result.', display: '2 → 6\n3 → 12\n4 → 20\n5 → ?', choices: ['25', '28', '30', '35'], answer: '30', difficulty: 2, discrimination: 0.95, limitSeconds: 55 }),
  make({ id: 'f6', domain: 'fluid', title: 'Two-rule matrix', prompt: 'Choose the missing value. In each row, the third value is determined by the first two.', display: '1   2   5\n2   3  11\n3   4   ?', choices: ['15', '17', '19', '25'], answer: '19', difficulty: 3, discrimination: 1.15, limitSeconds: 75 }),

  make({ id: 'q1', domain: 'quantitative', title: 'Doubling offset', prompt: 'What is the next number?', display: '3, 7, 15, 31, ?', choices: ['47', '55', '63', '65'], answer: '63', difficulty: 2, discrimination: 1.0, limitSeconds: 55 }),
  make({ id: 'q2', domain: 'quantitative', title: 'Increasing differences', prompt: 'What is the next number?', display: '2, 6, 12, 20, 30, ?', choices: ['40', '42', '44', '48'], answer: '42', difficulty: 2, discrimination: 1.0, limitSeconds: 55 }),
  make({ id: 'q3', domain: 'quantitative', title: 'Rate invariance', prompt: 'Five identical machines make five widgets in five minutes. At the same rate, how many widgets do 100 machines make in five minutes?', choices: ['20', '100', '125', '500'], answer: '100', difficulty: 1, discrimination: 0.9, limitSeconds: 55 }),
  make({ id: 'q4', domain: 'quantitative', title: 'Proportional scaling', prompt: 'A map scale is 1:25,000. A path measures 4 cm on the map. What is its real length?', choices: ['100 m', '250 m', '1 km', '10 km'], answer: '1 km', difficulty: 1, discrimination: 0.82, limitSeconds: 60 }),
  make({ id: 'q5', domain: 'quantitative', title: 'Shared work', prompt: 'Pipe A fills a tank in 6 hours and Pipe B fills it in 3 hours. Working together at constant rates, how long do they take?', choices: ['1 hour', '2 hours', '2.5 hours', '4.5 hours'], answer: '2 hours', difficulty: 3, discrimination: 1.15, limitSeconds: 90 }),
  make({ id: 'q6', domain: 'quantitative', title: 'Fractional structure', prompt: 'If x + 1/x = 5, what is x² + 1/x²?', choices: ['21', '23', '25', '27'], answer: '23', difficulty: 3, discrimination: 1.18, limitSeconds: 90 }),

  make({ id: 'v1', domain: 'verbal', title: 'Analogy', prompt: 'Taxonomy is to classification as chronology is to…', choices: ['time', 'language', 'distance', 'argument'], answer: 'time', difficulty: 1, discrimination: 0.8, limitSeconds: 45 }),
  make({ id: 'v2', domain: 'verbal', title: 'Opposition analogy', prompt: 'Laconic is to wordy as frugal is to…', choices: ['careful', 'wasteful', 'wealthy', 'humble'], answer: 'wasteful', difficulty: 2, discrimination: 0.96, limitSeconds: 55 }),
  make({ id: 'v3', domain: 'verbal', title: 'Meaning relation', prompt: 'Opaque is to light as impermeable is to…', choices: ['water', 'heat', 'motion', 'colour'], answer: 'water', difficulty: 2, discrimination: 0.94, limitSeconds: 55 }),
  make({ id: 'v4', domain: 'verbal', title: 'Concept hierarchy', prompt: 'Which word is the broadest category?', choices: ['copper', 'metal', 'alloy', 'bronze'], answer: 'metal', difficulty: 1, discrimination: 0.74, limitSeconds: 40 }),
  make({ id: 'v5', domain: 'verbal', title: 'Precise meaning', prompt: 'Which word most nearly means “briefly lasting”?', choices: ['ephemeral', 'enduring', 'cumulative', 'explicit'], answer: 'ephemeral', difficulty: 2, discrimination: 0.92, limitSeconds: 50 }),
  make({ id: 'v6', domain: 'verbal', title: 'Relational analogy', prompt: 'A premise supports an argument; evidence supports a…', choices: ['hypothesis', 'contradiction', 'metaphor', 'synonym'], answer: 'hypothesis', difficulty: 3, discrimination: 1.08, limitSeconds: 65 }),

  make({ id: 'd1', domain: 'deductive', title: 'Necessary conclusion', prompt: 'All glims are torps. No torps are veks. Which conclusion must be true?', choices: ['No glims are veks.', 'All veks are glims.', 'Some torps are glims.', 'All torps are glims.'], answer: 'No glims are veks.', difficulty: 1, discrimination: 0.9, limitSeconds: 60 }),
  make({ id: 'd2', domain: 'deductive', title: 'Conditional reasoning', prompt: 'If the alarm is armed, the light is on. The light is not on. What follows?', choices: ['The alarm is not armed.', 'The alarm is armed.', 'The alarm may or may not be armed.', 'The alarm was previously armed.'], answer: 'The alarm is not armed.', difficulty: 2, discrimination: 1.02, limitSeconds: 65 }),
  make({ id: 'd3', domain: 'deductive', title: 'Ordering', prompt: 'Mira finishes before Noah. Noah finishes before Priya. Which must be true?', choices: ['Mira finishes before Priya.', 'Priya finishes before Mira.', 'Noah finishes first.', 'Mira finishes last.'], answer: 'Mira finishes before Priya.', difficulty: 1, discrimination: 0.82, limitSeconds: 50 }),
  make({ id: 'd4', domain: 'deductive', title: 'Set relation', prompt: 'Some artists are pilots. All pilots are travellers. Which conclusion follows?', choices: ['Some artists are travellers.', 'All artists are travellers.', 'No travellers are artists.', 'Some travellers are not pilots.'], answer: 'Some artists are travellers.', difficulty: 2, discrimination: 1.0, limitSeconds: 70 }),
  make({ id: 'd5', domain: 'deductive', title: 'Exclusive condition', prompt: 'Exactly one of these statements is true: “A is selected” and “B is selected.” If A is selected, what follows?', choices: ['B is selected.', 'B is not selected.', 'A and B are selected.', 'Nothing follows.'], answer: 'B is not selected.', difficulty: 2, discrimination: 0.96, limitSeconds: 60 }),
  make({ id: 'd6', domain: 'deductive', title: 'Constraint reasoning', prompt: 'Four books J, K, L, M are arranged left to right. J is left of K. L is right of M. K is right of L. Which set must be left of K?', choices: ['J and L', 'J, L, and M', 'L and M', 'J and M'], answer: 'J, L, and M', difficulty: 3, discrimination: 1.12, limitSeconds: 90 }),

  make({ id: 's1', domain: 'spatial', title: 'Rotation', prompt: 'An arrow points ↑. Rotate it 90° clockwise. Which direction results?', choices: ['↑', '→', '↓', '←'], answer: '→', difficulty: 1, discrimination: 0.78, limitSeconds: 40 }),
  make({ id: 's2', domain: 'spatial', title: 'Rotation and reflection', prompt: 'An arrow points ↑. Rotate it 90° clockwise, then reflect it in a horizontal mirror. Which direction results?', choices: ['↑', '→', '↓', '←'], answer: '→', difficulty: 2, discrimination: 0.95, limitSeconds: 60 }),
  make({ id: 's3', domain: 'spatial', title: 'Coordinate rotation', prompt: 'Point P is at (2, 1). Rotate it 90° counterclockwise about the origin. Where is P?', choices: ['(1, -2)', '(-1, 2)', '(-2, -1)', '(2, -1)'], answer: '(-1, 2)', difficulty: 2, discrimination: 1.02, limitSeconds: 70 }),
  make({ id: 's4', domain: 'spatial', title: 'Path orientation', prompt: 'You face north. Turn right, then left, then left. Which direction do you face?', choices: ['north', 'east', 'south', 'west'], answer: 'west', difficulty: 1, discrimination: 0.78, limitSeconds: 45 }),
  make({ id: 's5', domain: 'spatial', title: 'Net reasoning', prompt: 'A cube net has a centre square, with one square attached to each of its four sides and one attached to the top square. Which face is opposite the centre face when folded?', choices: ['the square attached above the top square', 'the square attached left of centre', 'the square attached right of centre', 'the square attached below centre'], answer: 'the square attached above the top square', difficulty: 3, discrimination: 1.14, limitSeconds: 90 }),
  make({ id: 's6', domain: 'spatial', title: 'Symmetry', prompt: 'Which capital letter has rotational symmetry of 180° in a simple block font?', choices: ['F', 'N', 'P', 'R'], answer: 'N', difficulty: 2, discrimination: 0.9, limitSeconds: 50 }),

  make({ id: 'm1', domain: 'workingMemory', title: 'Reverse span', prompt: 'Memorise the digits. When they disappear, choose them in reverse order.', display: '4   9   2', choices: ['2 9 4', '4 2 9', '9 2 4', '2 4 9'], answer: '2 9 4', difficulty: 1, discrimination: 0.86, limitSeconds: 45, memoryExposureSeconds: 3 }),
  make({ id: 'm2', domain: 'workingMemory', title: 'Letter reordering', prompt: 'Memorise the letters. When they disappear, choose them in alphabetical order.', display: 'K   B   H   D', choices: ['B D H K', 'K H D B', 'B H D K', 'D B H K'], answer: 'B D H K', difficulty: 2, discrimination: 1.0, limitSeconds: 60, memoryExposureSeconds: 4 }),
  make({ id: 'm3', domain: 'workingMemory', title: 'Reverse span', prompt: 'Memorise the digits. When they disappear, choose them in reverse order.', display: '7   1   9   4   2', choices: ['2 4 9 1 7', '7 1 9 4 2', '2 4 1 9 7', '9 7 2 4 1'], answer: '2 4 9 1 7', difficulty: 3, discrimination: 1.16, limitSeconds: 75, memoryExposureSeconds: 5 }),
  make({ id: 'm4', domain: 'workingMemory', title: 'Running update', prompt: 'Memorise the sequence. When it disappears, choose the final three items in the original order.', display: '3   8   1   6   9', choices: ['1 6 9', '3 8 1', '9 6 1', '8 1 6'], answer: '1 6 9', difficulty: 1, discrimination: 0.78, limitSeconds: 50, memoryExposureSeconds: 4 }),
  make({ id: 'm5', domain: 'workingMemory', title: 'Mixed reordering', prompt: 'Memorise the digits. When they disappear, choose them from smallest to largest.', display: '6   2   8   3   5', choices: ['2 3 5 6 8', '8 6 5 3 2', '2 5 3 6 8', '3 2 5 6 8'], answer: '2 3 5 6 8', difficulty: 2, discrimination: 1.03, limitSeconds: 70, memoryExposureSeconds: 5 }),
  make({ id: 'm6', domain: 'workingMemory', title: 'Reverse span', prompt: 'Memorise the digits. When they disappear, choose them in reverse order.', display: '5   2   8   1   7   3', choices: ['3 7 1 8 2 5', '5 2 8 1 7 3', '3 7 8 1 2 5', '2 5 3 7 1 8'], answer: '3 7 1 8 2 5', difficulty: 3, discrimination: 1.18, limitSeconds: 90, memoryExposureSeconds: 6 }),
]
