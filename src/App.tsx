import { useEffect, useMemo, useRef, useState } from 'react'
import { DOMAIN_LABELS, ITEM_BANK } from './itemBank'
import { calculateResults, downloadJson } from './scoring'
import { DOMAIN_ORDER, type Domain, type Item, type Response } from './types'

const ITEMS_PER_DOMAIN = 4
type Screen = 'intro' | 'test' | 'result'

function shuffled<T>(values: T[]) {
  const copy = [...values]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function chooseNextItem(domain: Domain, usedIds: string[], responses: Response[]): Item {
  const candidates = ITEM_BANK.filter((item) => item.domain === domain && !usedIds.includes(item.id))
  const domainResponses = responses.filter((response) => response.domain === domain)
  if (domainResponses.length === 0) {
    return candidates.find((item) => item.difficulty === 2) ?? candidates[0]
  }
  const last = domainResponses.at(-1)!
  const allCorrect = domainResponses.every((response) => response.correct)
  const target = last.correct ? Math.min(3, last.difficulty + (allCorrect ? 1 : 0)) : Math.max(1, last.difficulty - 1)
  const closest = [...candidates].sort((a, b) => Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target))
  return closest[0]
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [accepted, setAccepted] = useState(false)
  const [currentDomainIndex, setCurrentDomainIndex] = useState(0)
  const [currentItem, setCurrentItem] = useState<Item | null>(null)
  const [responses, setResponses] = useState<Response[]>([])
  const [usedIds, setUsedIds] = useState<string[]>([])
  const [choiceOrder, setChoiceOrder] = useState<string[]>([])
  const [selected, setSelected] = useState<string | undefined>()
  const [remainingSeconds, setRemainingSeconds] = useState(0)
  const [memoryVisible, setMemoryVisible] = useState(false)
  const [focusFlags, setFocusFlags] = useState(0)
  const startedAt = useRef(0)

  const currentDomain = DOMAIN_ORDER[currentDomainIndex]
  const progress = responses.length
  const totalQuestions = DOMAIN_ORDER.length * ITEMS_PER_DOMAIN
  const results = useMemo(() => calculateResults(responses), [responses])

  function loadItem(item: Item) {
    setCurrentItem(item)
    setUsedIds((ids) => [...ids, item.id])
    setChoiceOrder(shuffled(item.choices))
    setSelected(undefined)
    setRemainingSeconds(item.limitSeconds)
    setMemoryVisible(Boolean(item.memoryExposureSeconds))
    startedAt.current = Date.now()
  }

  function startTest() {
    const first = chooseNextItem(DOMAIN_ORDER[0], [], [])
    setResponses([])
    setUsedIds([])
    setCurrentDomainIndex(0)
    setFocusFlags(0)
    setScreen('test')
    loadItem(first)
  }

  function submitAnswer(answer = selected, timedOut = false) {
    if (!currentItem) return
    const elapsed = Math.min(currentItem.limitSeconds, Math.max(0, Math.round((Date.now() - startedAt.current) / 1000)))
    const response: Response = {
      itemId: currentItem.id,
      domain: currentItem.domain,
      selected: answer,
      correct: answer === currentItem.answer,
      elapsedSeconds: elapsed,
      difficulty: currentItem.difficulty,
      discrimination: currentItem.discrimination,
      timedOut,
    }
    const nextResponses = [...responses, response]
    setResponses(nextResponses)
    const domainAnswered = nextResponses.filter((entry) => entry.domain === currentDomain).length
    if (domainAnswered < ITEMS_PER_DOMAIN) {
      loadItem(chooseNextItem(currentDomain, [...usedIds, currentItem.id], nextResponses))
      return
    }
    const nextDomainIndex = currentDomainIndex + 1
    if (nextDomainIndex >= DOMAIN_ORDER.length) {
      setCurrentItem(null)
      setScreen('result')
      return
    }
    setCurrentDomainIndex(nextDomainIndex)
    loadItem(chooseNextItem(DOMAIN_ORDER[nextDomainIndex], [...usedIds, currentItem.id], nextResponses))
  }

  useEffect(() => {
    if (screen !== 'test' || !currentItem || memoryVisible) return
    const ticker = window.setInterval(() => {
      setRemainingSeconds((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(ticker)
          submitAnswer(undefined, true)
          return 0
        }
        return seconds - 1
      })
    }, 1000)
    return () => window.clearInterval(ticker)
  }, [screen, currentItem?.id, memoryVisible])

  useEffect(() => {
    if (screen !== 'test' || !currentItem?.memoryExposureSeconds || !memoryVisible) return
    const hideMemory = window.setTimeout(() => setMemoryVisible(false), currentItem.memoryExposureSeconds * 1000)
    return () => window.clearTimeout(hideMemory)
  }, [screen, currentItem?.id, currentItem?.memoryExposureSeconds, memoryVisible])

  useEffect(() => {
    const onVisibilityChange = () => {
      if (screen === 'test' && document.visibilityState !== 'visible') setFocusFlags((flags) => flags + 1)
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [screen])

  if (screen === 'intro') {
    return <main className="shell">
      <header className="hero"><p className="eyebrow">Precision Reasoning Lab · prototype</p><h1>Measure reasoning carefully.<br /><em>Report uncertainty honestly.</em></h1><p className="lede">A local-only, original, multi-domain cognitive-reasoning pilot. It is designed for psychometric development—not diagnosis, selection, Mensa qualification, or an IQ claim.</p></header>
      <section className="card setup-grid">
        <div><h2>What this session does</h2><p>It adaptively selects 4 items in each of 6 domains. It records correctness and response time locally in your browser; nothing is transmitted.</p><div className="domain-chips">{DOMAIN_ORDER.map((domain) => <span key={domain}>{DOMAIN_LABELS[domain].code} · {DOMAIN_LABELS[domain].label}</span>)}</div></div>
        <div className="conditions"><h2>Standardise your conditions</h2><ul><li>Use a desktop or laptop, a quiet room, and a stable display.</li><li>Do not use notes, calculators, searches, or assistance.</li><li>Complete in one sitting; each item is timed.</li><li>Do not retake the same form—practice effects distort scores.</li></ul></div>
      </section>
      <section className="warning"><strong>Important:</strong> The app intentionally withholds IQ and percentile estimates. Those require a validated item calibration, representative norms, reliability evidence, and fairness analysis. The score you receive is only an unnormed pilot index.</section>
      <label className="consent"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} /> I understand this is an unvalidated research prototype, not an IQ test or clinical assessment.</label>
      <button className="primary" disabled={!accepted} onClick={startTest}>Begin 24-item session <span>→</span></button>
      <footer>Original content · local storage is not used · session export is optional</footer>
    </main>
  }

  if (screen === 'test' && currentItem) {
    const domainNumber = currentDomainIndex + 1
    return <main className="shell test-shell">
      <header className="test-header"><div><p className="eyebrow">Domain {domainNumber} / {DOMAIN_ORDER.length}</p><h1>{DOMAIN_LABELS[currentDomain].label}</h1></div><div className="timer" aria-live="polite">{formatTime(remainingSeconds)}</div></header>
      <div className="progress" aria-label={`Question ${progress + 1} of ${totalQuestions}`}><span style={{ width: `${(progress / totalQuestions) * 100}%` }} /></div>
      <section className="item-card">
        <div className="item-meta"><span>{currentItem.title}</span><span>Item {progress + 1} of {totalQuestions}</span></div>
        {memoryVisible ? <div className="memory-stage"><p>MEMORISE</p><pre>{currentItem.display}</pre><small>This will disappear shortly.</small></div> : <>
          <h2>{currentItem.prompt}</h2>
          {currentItem.display && <pre className="pattern">{currentItem.display}</pre>}
          <div className="choices" role="radiogroup" aria-label="Answer choices">{choiceOrder.map((choice, index) => <button key={choice} className={selected === choice ? 'choice chosen' : 'choice'} role="radio" aria-checked={selected === choice} onClick={() => setSelected(choice)}><kbd>{index + 1}</kbd><span>{choice}</span></button>)}</div>
          <button className="primary submit" disabled={!selected} onClick={() => submitAnswer()}>Submit answer <span>→</span></button>
        </>}
      </section>
      <p className="test-note">Focus changes recorded: {focusFlags}. Timing is recorded for later research but is not included in the pilot index.</p>
    </main>
  }

  return <main className="shell result-shell">
    <header className="hero"><p className="eyebrow">Session complete</p><h1>Result: <em>not yet normed.</em></h1><p className="lede">Your score is deliberately reported as an unnormed prototype result. An IQ number here would look precise, but would not be scientifically defensible.</p></header>
    <section className="score-card"><div><span>Provisional reasoning index</span><strong>{results.provisionalReasoningIndex}<small>/100</small></strong><p>Difficulty- and discrimination-weighted accuracy. These are design weights, not calibrated IRT parameters.</p></div><div className="score-details"><p><b>{results.rawCorrect}/{results.totalItems}</b> items correct</p><p><b>{formatTime(results.elapsedSeconds)}</b> active item time</p><p><b>{focusFlags}</b> focus-change flags</p></div></section>
    <section className="domain-results">{results.byDomain.map((entry) => { const percent = entry.weightedPossible ? Math.round((entry.weightedCorrect / entry.weightedPossible) * 100) : 0; return <article key={entry.domain}><div><span>{DOMAIN_LABELS[entry.domain].code}</span><h2>{DOMAIN_LABELS[entry.domain].label}</h2><p>{DOMAIN_LABELS[entry.domain].description}</p></div><strong>{percent}<small>%</small></strong><div className="bar"><span style={{ width: `${percent}%` }} /></div><small>{entry.correct}/{entry.answered} items correct</small></article> })}</section>
    <section className="warning"><strong>No IQ or percentile:</strong> this item bank has not been calibrated against a representative reference population, independently validated against an established cognitive battery, or tested for measurement invariance. Retaking it will also create practice effects.</section>
    <section className="next"><h2>What would make a future score defensible?</h2><ol><li>Pilot a much larger item bank on a stratified, consented sample.</li><li>Remove weak or biased items; estimate item parameters using an appropriate IRT model.</li><li>Cross-validate against established supervised measures and publish reliability, SEM, and uncertainty intervals.</li><li>Only then create age/language/region-specific norms, with an explicit revision date and margin of error.</li></ol></section>
    <div className="actions"><button className="primary" onClick={() => downloadJson({ instrument: 'Precision Reasoning Lab v0.1.0', completedAt: new Date().toISOString(), focusFlags, responses, results })}>Export anonymous session JSON</button><button className="secondary" onClick={() => window.location.reload()}>Return to start</button></div>
  </main>
}
