import { useEffect, useMemo, useRef, useState } from 'react'
import { DOMAIN_LABELS, ITEM_BANK } from './itemBank'
import { MAX_ITEMS_PER_DOMAIN, MIN_ITEMS_PER_DOMAIN, chooseResearchItem, shouldAdvanceDomain } from './assessment'
import { calculateResults, downloadJson } from './scoring'
import BellCurve from './BellCurve'
import { ACTIVE_NORM_PROFILE, normingReadiness } from './norming'
import { DOMAIN_ORDER, type Domain, type Item, type Response, type RoutingDecision } from './types'

type Screen = 'intro' | 'test' | 'result'

function shuffled<T>(values: T[]) {
  const copy = [...values]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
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
  const [routing, setRouting] = useState<RoutingDecision[]>([])
  const [choiceOrder, setChoiceOrder] = useState<string[]>([])
  const [selected, setSelected] = useState<string | undefined>()
  const [remainingSeconds, setRemainingSeconds] = useState(0)
  const [memoryVisible, setMemoryVisible] = useState(false)
  const [focusFlags, setFocusFlags] = useState(0)
  const responseStartedAt = useRef(0)
  const sessionStartedAt = useRef('')

  const currentDomain = DOMAIN_ORDER[currentDomainIndex]
  const progress = responses.length
  const maxQuestions = DOMAIN_ORDER.length * MAX_ITEMS_PER_DOMAIN
  const results = useMemo(() => calculateResults(responses), [responses])
  const scoringReadiness = normingReadiness(ACTIVE_NORM_PROFILE)
  const pilotReadyItems = ITEM_BANK.filter((item) => item.status === 'pilot-ready').length

  function loadItem(item: Item) {
    setCurrentItem(item)
    setUsedIds((ids) => [...ids, item.id])
    setChoiceOrder(shuffled(item.choices))
    setSelected(undefined)
    setRemainingSeconds(item.limitSeconds)
    setMemoryVisible(Boolean(item.memoryExposureSeconds))
    responseStartedAt.current = item.memoryExposureSeconds ? 0 : Date.now()
  }

  function loadResearchItem(domain: Domain, ids: string[], nextResponses: Response[]) {
    const selection = chooseResearchItem(domain, ids, nextResponses)
    setRouting((previous) => [...previous, selection.routing])
    loadItem(selection.item)
  }

  function startTest() {
    setResponses([])
    setUsedIds([])
    setRouting([])
    setCurrentDomainIndex(0)
    setFocusFlags(0)
    sessionStartedAt.current = new Date().toISOString()
    setScreen('test')
    loadResearchItem(DOMAIN_ORDER[0], [], [])
  }

  function submitAnswer(answer = selected, timedOut = false) {
    if (!currentItem) return
    const elapsed = responseStartedAt.current === 0 ? 0 : Math.min(currentItem.limitSeconds, Math.max(0, Math.round((Date.now() - responseStartedAt.current) / 1000)))
    const response: Response = {
      itemId: currentItem.id,
      domain: currentItem.domain,
      selected: answer,
      correct: answer === currentItem.answer,
      elapsedSeconds: elapsed,
      difficulty: currentItem.difficulty,
      discrimination: currentItem.discrimination,
      timedOut,
      optionOrder: choiceOrder,
      responseStartedAt: responseStartedAt.current === 0 ? '' : new Date(responseStartedAt.current).toISOString(),
    }
    const nextResponses = [...responses, response]
    setResponses(nextResponses)
    const nextIds = [...new Set([...usedIds, currentItem.id])]
    if (!shouldAdvanceDomain(currentDomain, nextResponses)) {
      loadResearchItem(currentDomain, nextIds, nextResponses)
      return
    }
    const nextDomainIndex = currentDomainIndex + 1
    if (nextDomainIndex >= DOMAIN_ORDER.length) {
      setCurrentItem(null)
      setScreen('result')
      return
    }
    setCurrentDomainIndex(nextDomainIndex)
    loadResearchItem(DOMAIN_ORDER[nextDomainIndex], nextIds, nextResponses)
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
    const hideMemory = window.setTimeout(() => {
      responseStartedAt.current = Date.now()
      setMemoryVisible(false)
    }, currentItem.memoryExposureSeconds * 1000)
    return () => window.clearTimeout(hideMemory)
  }, [screen, currentItem?.id, currentItem?.memoryExposureSeconds, memoryVisible])

  useEffect(() => {
    const onVisibilityChange = () => {
      if (screen === 'test' && document.visibilityState !== 'visible') setFocusFlags((flags) => flags + 1)
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [screen])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (screen !== 'test' || memoryVisible || !currentItem) return
      const index = Number(event.key) - 1
      if (index >= 0 && index < choiceOrder.length) {
        event.preventDefault()
        setSelected(choiceOrder[index])
      }
      if (event.key === 'Enter' && selected) {
        event.preventDefault()
        submitAnswer()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [screen, memoryVisible, currentItem?.id, choiceOrder, selected])

  if (screen === 'intro') {
    return <main className="shell">
      <header className="hero"><p className="eyebrow">Precision Reasoning Lab · prototype</p><h1>Measure reasoning carefully.<br /><em>Report uncertainty honestly.</em></h1><p className="lede">A local-only, original, multi-domain cognitive-reasoning pilot. It is designed for psychometric development—not diagnosis, selection, Mensa qualification, or an IQ claim.</p></header>
      <section className="card setup-grid">
        <div><h2>What this session does</h2><p>It uses research routing to select 4–5 items in each of 6 domains from {pilotReadyItems} pilot-ready items. The versioned source bank contains {ITEM_BANK.length} items; items still awaiting independent review are excluded. It records correctness and response time locally in your browser; nothing is transmitted.</p><div className="domain-chips">{DOMAIN_ORDER.map((domain) => <span key={domain}>{DOMAIN_LABELS[domain].code} · {DOMAIN_LABELS[domain].label}</span>)}</div></div>
        <div className="conditions"><h2>Standardise your conditions</h2><ul><li>Use a desktop or laptop, a quiet room, and a stable display.</li><li>Do not use notes, calculators, searches, or assistance.</li><li>Complete in one sitting; each item is timed.</li><li>Do not retake the same form—practice effects distort scores.</li></ul></div>
      </section>
      <section className="warning"><strong>Important:</strong> The app intentionally withholds IQ and percentile estimates. Those require a validated item calibration, representative norms, reliability evidence, and fairness analysis. This session reports descriptive research data only—never an individual ability score.</section>
      <label className="consent"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} /> I understand this is an unvalidated research prototype, not an IQ test or clinical assessment.</label>
      <button className="primary" disabled={!accepted} onClick={startTest}>Begin research session <span>→</span></button>
      <footer>Original content · local storage is not used · session export is optional</footer>
    </main>
  }

  if (screen === 'test' && currentItem) {
    const domainNumber = currentDomainIndex + 1
    return <main className="shell test-shell">
      <header className="test-header"><div><p className="eyebrow">Domain {domainNumber} / {DOMAIN_ORDER.length}</p><h1>{DOMAIN_LABELS[currentDomain].label}</h1></div><div className="timer" aria-live="polite">{formatTime(remainingSeconds)}</div></header>
      <div className="progress" aria-label={`Question ${progress + 1}; up to ${maxQuestions} questions`}><span style={{ width: `${(progress / maxQuestions) * 100}%` }} /></div>
      <section className="item-card">
        <div className="item-meta"><span>{currentItem.title}</span><span>Item {progress + 1} · minimum {DOMAIN_ORDER.length * MIN_ITEMS_PER_DOMAIN}, maximum {maxQuestions}</span></div>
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
    <header className="hero"><p className="eyebrow">Session complete</p><h1>Result: <em>research-only.</em></h1><p className="lede">No individual ability score is shown. This record is designed to support later calibration, not to imitate precision before the evidence exists.</p></header>
    <section className="score-card"><div><span>Protocol completion</span><strong>{results.rawCorrect}<small> / {results.totalItems} correct</small></strong><p>Descriptive item performance only. It is not an IQ, percentile, ability estimate, or stable domain profile.</p></div><div className="score-details"><p><b>{formatTime(results.elapsedSeconds)}</b> response time after stimuli appeared</p><p><b>{focusFlags}</b> focus-change flags</p><p><b>{routing.length}</b> recorded route decisions</p></div></section>
    <section className="domain-results">{results.byDomain.map((entry) => { const proportion = entry.answered ? Math.round((entry.correct / entry.answered) * 100) : 0; return <article key={entry.domain}><div><span>{DOMAIN_LABELS[entry.domain].code}</span><h2>{DOMAIN_LABELS[entry.domain].label}</h2><p>{DOMAIN_LABELS[entry.domain].description}</p></div><strong>{entry.correct}<small> / {entry.answered}</small></strong><div className="bar"><span style={{ width: `${proportion}%` }} /></div><small>Descriptive item proportion; not a domain score.</small></article> })}</section>
    <BellCurve profile={ACTIVE_NORM_PROFILE} />
    <section className="norm-status"><p className="eyebrow">IQ scoring gate</p><h2>{scoringReadiness.ready ? 'Validated norm profile active' : 'IQ and percentile calculation disabled'}</h2><p>{scoringReadiness.ready ? 'A versioned validated profile is active. Any result must still be reported with its uncertainty interval.' : 'The software contains a tested deviation-IQ conversion engine, but it cannot run until all evidence requirements are met.'}</p>{!scoringReadiness.ready && <ul>{scoringReadiness.missing.map((reason) => <li key={reason}>{reason}</li>)}</ul>}</section>
    <section className="warning"><strong>No IQ or percentile:</strong> this item bank has not been calibrated against a representative reference population, independently validated against an established cognitive battery, or tested for measurement invariance. Retaking it will also create practice effects.</section>
    <section className="next"><h2>What would make a future score defensible?</h2><ol><li>Pilot a much larger item bank on a stratified, consented sample.</li><li>Remove weak or biased items; estimate item parameters using an appropriate IRT model.</li><li>Cross-validate against established supervised measures and publish reliability, SEM, and uncertainty intervals.</li><li>Only then create age/language/region-specific norms, with an explicit revision date and margin of error.</li></ol></section>
    <div className="actions"><button className="primary" onClick={() => downloadJson({ instrument: 'Precision Reasoning Lab', instrumentVersion: '0.4.0-research', calibrationState: 'editorial-placeholder', sessionStartedAt: sessionStartedAt.current, completedAt: new Date().toISOString(), focusFlags, responses, routing, results })}>Export research-session JSON</button><button className="secondary" onClick={() => window.location.reload()}>Return to start</button></div>
  </main>
}
