import { useEffect, useMemo, useRef, useState } from 'react'
import { chooseResearchItem, shouldAdvanceDomain } from './assessment'
import BellCurve from './BellCurve'
import { DOMAIN_LABELS, ITEM_BANK } from './itemBank'
import { calculateProvisionalIQ, calculateResults, downloadJson } from './scoring'
import { TEST_MODES, testModeList } from './testModes'
import { DOMAIN_ORDER, type Domain, type Item, type Response, type RoutingDecision, type TestMode } from './types'

type Screen = 'intro' | 'test' | 'result'

function shuffled<T>(values: T[]) {
  const copy = [...values]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function formatTime(totalSeconds: number) {
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [accepted, setAccepted] = useState(false)
  const [mode, setMode] = useState<TestMode>('extended')
  const [currentDomainIndex, setCurrentDomainIndex] = useState(0)
  const [currentItem, setCurrentItem] = useState<Item | null>(null)
  const [responses, setResponses] = useState<Response[]>([])
  const [usedIds, setUsedIds] = useState<string[]>([])
  const [routing, setRouting] = useState<RoutingDecision[]>([])
  const [choiceOrder, setChoiceOrder] = useState<string[]>([])
  const [selected, setSelected] = useState<string>()
  const [remainingSeconds, setRemainingSeconds] = useState(0)
  const [memoryVisible, setMemoryVisible] = useState(false)
  const [focusFlags, setFocusFlags] = useState(0)
  const responseStartedAt = useRef(0)
  const sessionStartedAt = useRef('')

  const currentDomain = DOMAIN_ORDER[currentDomainIndex]
  const maxQuestions = DOMAIN_ORDER.length * TEST_MODES[mode].itemsPerDomain
  const results = useMemo(() => calculateResults(responses), [responses])
  const iqReport = useMemo(() => calculateProvisionalIQ(responses, focusFlags, mode), [responses, focusFlags, mode])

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
    setResponses([]); setUsedIds([]); setRouting([]); setCurrentDomainIndex(0); setFocusFlags(0)
    sessionStartedAt.current = new Date().toISOString()
    setScreen('test')
    loadResearchItem(DOMAIN_ORDER[0], [], [])
  }

  function submitAnswer(answer = selected, timedOut = false) {
    if (!currentItem) return
    const elapsed = responseStartedAt.current === 0 ? 0 : Math.min(currentItem.limitSeconds, Math.max(0, Math.round((Date.now() - responseStartedAt.current) / 1000)))
    const response: Response = { itemId: currentItem.id, domain: currentItem.domain, selected: answer, correct: answer === currentItem.answer, elapsedSeconds: elapsed, difficulty: currentItem.difficulty, discrimination: currentItem.discrimination, timedOut, optionOrder: choiceOrder, responseStartedAt: responseStartedAt.current === 0 ? '' : new Date(responseStartedAt.current).toISOString() }
    const nextResponses = [...responses, response]
    setResponses(nextResponses)
    const nextIds = [...new Set([...usedIds, currentItem.id])]
    if (!shouldAdvanceDomain(currentDomain, nextResponses, mode)) { loadResearchItem(currentDomain, nextIds, nextResponses); return }
    const nextDomainIndex = currentDomainIndex + 1
    if (nextDomainIndex >= DOMAIN_ORDER.length) { setCurrentItem(null); setScreen('result'); return }
    setCurrentDomainIndex(nextDomainIndex)
    loadResearchItem(DOMAIN_ORDER[nextDomainIndex], nextIds, nextResponses)
  }

  useEffect(() => {
    if (screen !== 'test' || !currentItem || memoryVisible) return
    const ticker = window.setInterval(() => setRemainingSeconds((seconds) => {
      if (seconds <= 1) { window.clearInterval(ticker); submitAnswer(undefined, true); return 0 }
      return seconds - 1
    }), 1000)
    return () => window.clearInterval(ticker)
  }, [screen, currentItem?.id, memoryVisible])

  useEffect(() => {
    if (screen !== 'test' || !currentItem?.memoryExposureSeconds || !memoryVisible) return
    const hideMemory = window.setTimeout(() => { responseStartedAt.current = Date.now(); setMemoryVisible(false) }, currentItem.memoryExposureSeconds * 1000)
    return () => window.clearTimeout(hideMemory)
  }, [screen, currentItem?.id, currentItem?.memoryExposureSeconds, memoryVisible])

  useEffect(() => {
    const onVisibilityChange = () => { if (screen === 'test' && document.visibilityState !== 'visible') setFocusFlags((flags) => flags + 1) }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [screen])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (screen !== 'test' || memoryVisible || !currentItem) return
      const index = Number(event.key) - 1
      if (index >= 0 && index < choiceOrder.length) { event.preventDefault(); setSelected(choiceOrder[index]) }
      if (event.key === 'Enter' && selected) { event.preventDefault(); submitAnswer() }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [screen, memoryVisible, currentItem?.id, choiceOrder, selected])

  if (screen === 'intro') return <main className="shell">
    <header className="hero"><p className="eyebrow">Precision Reasoning Lab · provisional assessment</p><h1>Measure reasoning carefully.<br /><em>Report uncertainty honestly.</em></h1><p className="lede">An original, local-first, multi-domain cognitive assessment with information-based routing and a transparent provisional IQ-scale model.</p></header>
    <section className="card setup-grid"><div><h2>Assessment design</h2><p>Original items are selected from {ITEM_BANK.filter((item) => item.status === 'pilot-ready').length} eligible items across six domains. Difficulty is targeted from provisional item parameters; response time affects session-quality indicators, not unspeeded-item points.</p><div className="domain-chips">{DOMAIN_ORDER.map((domain) => <span key={domain}>{DOMAIN_LABELS[domain].code} · {DOMAIN_LABELS[domain].label}</span>)}</div></div><div className="conditions"><h2>Standardise your conditions</h2><ul><li>Use a desktop or laptop in a quiet room.</li><li>Do not use notes, calculators, searches, or assistance.</li><li>Complete in one sitting; each item is timed.</li><li>Do not retake the same form immediately.</li></ul></div></section>
    <section className="mode-picker" aria-label="Select test length">{testModeList.map((candidate) => <button type="button" key={candidate.id} className={mode === candidate.id ? 'mode-option selected' : 'mode-option'} onClick={() => setMode(candidate.id)}><b>{candidate.label}{candidate.recommended ? ' · Recommended' : ''}</b><span>{candidate.itemsPerDomain * DOMAIN_ORDER.length} items · {candidate.targetMinutes}</span><small>{candidate.description}</small></button>)}</section>
    <section className="warning"><strong>Methodology note:</strong> the displayed IQ estimate uses a documented provisional reference profile (mean 100, SD 15), not population calibration. Its interval is intentionally widened for model uncertainty.</section>
    <label className="consent"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} /> I will complete this in one sitting without notes, calculator, searches, or assistance.</label>
    <button className="primary" disabled={!accepted} onClick={startTest}>Begin {TEST_MODES[mode].label.toLowerCase()} assessment <span>→</span></button><footer>Original content · local storage is not used · session export is optional</footer>
  </main>

  if (screen === 'test' && currentItem) return <main className="shell test-shell">
    <header className="test-header"><div><p className="eyebrow">Domain {currentDomainIndex + 1} / {DOMAIN_ORDER.length}</p><h1>{DOMAIN_LABELS[currentDomain].label}</h1></div><div className="timer" aria-live="polite">{formatTime(remainingSeconds)}</div></header>
    <div className="progress" aria-label={`Question ${responses.length + 1}; ${maxQuestions} total questions`}><span style={{ width: `${(responses.length / maxQuestions) * 100}%` }} /></div>
    <section className="item-card"><div className="item-meta"><span>{currentItem.title}</span><span>Item {responses.length + 1} · {maxQuestions} scored items</span></div>{memoryVisible ? <div className="memory-stage"><p>MEMORISE</p><pre>{currentItem.display}</pre><small>This will disappear shortly.</small></div> : <><h2>{currentItem.prompt}</h2>{currentItem.display && <pre className="pattern">{currentItem.display}</pre>}<div className="choices" role="radiogroup" aria-label="Answer choices">{choiceOrder.map((choice, index) => <button key={choice} className={selected === choice ? 'choice chosen' : 'choice'} role="radio" aria-checked={selected === choice} onClick={() => setSelected(choice)}><kbd>{index + 1}</kbd><span>{choice}</span></button>)}</div><button className="primary submit" disabled={!selected} onClick={() => submitAnswer()}>Submit answer <span>→</span></button></>}</section>
    <p className="test-note">Focus changes recorded: {focusFlags}. Response time informs session-quality indicators only.</p>
  </main>

  return <main className="shell result-shell">
    <header className="hero"><p className="eyebrow">{TEST_MODES[mode].label} assessment complete</p><h1>Your IQ estimate: <em>{iqReport.iq}</em></h1><p className="lede">Provisional hierarchical estimate from six information-weighted domains. The displayed interval includes a model-uncertainty allowance.</p></header>
    <section className="score-card"><div><span>Likely range</span><strong>{iqReport.low95}–{iqReport.high95}</strong><p>{iqReport.percentile.toFixed(1)}th percentile on the same provisional reference profile · standard error {iqReport.standardError} IQ points</p></div><div className="score-details"><p><b>{iqReport.quality.label}</b> session confidence</p><p><b>{iqReport.profileConsistency}</b> profile consistency</p><p><b>{results.totalItems}</b> scored items · {formatTime(results.elapsedSeconds)}</p><p><b>{focusFlags}</b> focus-change flags</p></div></section>
    <section className="domain-results">{iqReport.domains.map((entry) => <article key={entry.domain}><div><span>{DOMAIN_LABELS[entry.domain].code}</span><h2>{DOMAIN_LABELS[entry.domain].label}</h2><p>{DOMAIN_LABELS[entry.domain].description}</p></div><strong>{entry.iq}</strong><div className="bar"><span style={{ width: `${Math.max(2, Math.min(100, entry.information * 24))}%` }} /></div><small>Provisional domain estimate · likely range {entry.low95}–{entry.high95}</small></article>)}</section>
    <BellCurve exploratoryScore={{ iq: iqReport.iq, low95: iqReport.low95, high95: iqReport.high95 }} />
    <section className="norm-status"><p className="eyebrow">Scoring provenance</p><h2>{iqReport.profileId}</h2><p>Scoring version {iqReport.profileVersion}. The estimate combines domain theta values using explicit information and construct weights; percentile and IQ transformation use the same profile. {iqReport.quality.notes.join(' ') || 'No response-quality flags were raised.'}</p></section>
    <section className="next"><h2>Interpretation</h2><p>{iqReport.profileConsistency === 'meaningful domain scatter' ? 'Your domain estimates vary enough that the overall figure should be read alongside the domain profile.' : 'Your domain estimates are relatively consistent within this provisional model.'} Retaking the same item families can change performance through practice effects.</p></section>
    <div className="actions"><button className="primary" onClick={() => downloadJson({ instrument: 'Precision Reasoning Lab', instrumentVersion: '0.5.0-provisional', scoringProfile: { id: iqReport.profileId, version: iqReport.profileVersion }, mode, sessionStartedAt: sessionStartedAt.current, completedAt: new Date().toISOString(), focusFlags, responses, routing, results, iqReport })}>Export session JSON</button><button className="secondary" onClick={() => window.location.reload()}>Return to start</button></div>
  </main>
}
