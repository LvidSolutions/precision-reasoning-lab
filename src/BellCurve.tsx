import type { NormProfile } from './norming'

type BellCurveProps = {
  profile?: NormProfile | null
  exploratoryScore?: { iq: number; low95: number; high95: number }
}

export default function BellCurve({ profile = null, exploratoryScore }: BellCurveProps) {
  const points = Array.from({ length: 101 }, (_, index) => {
    const x = index / 100
    const z = (x - 0.5) / 0.16
    const y = 0.9 - 0.72 * Math.exp(-(z * z) / 2)
    return `${(x * 520).toFixed(1)},${(y * 200).toFixed(1)}`
  }).join(' ')
  const labels = ['70', '85', '100', '115', '130']
  const xForIQ = (iq: number) => Math.max(12, Math.min(508, ((iq - 60) / 80) * 520))
  const scoreX = exploratoryScore ? xForIQ(exploratoryScore.iq) : 0
  const lowX = exploratoryScore ? xForIQ(exploratoryScore.low95) : 0
  const highX = exploratoryScore ? xForIQ(exploratoryScore.high95) : 0
  return <section className="curve-card" aria-labelledby="curve-title">
    <div><p className="eyebrow">Reference distribution</p><h2 id="curve-title">IQ-scale reference view</h2><p>{profile ? `Active profile: ${profile.population}.` : 'The marker and interval use the session’s provisional profile. The curve is a mean-100, SD-15 reference shape, not an observed population histogram.'}</p></div>
    <svg viewBox="0 0 520 230" role="img" aria-label="Illustrative IQ-scale reference distribution with the current provisional estimate and likely range.">
      <line x1="0" y1="180" x2="520" y2="180" className="curve-axis" />
      {[0.125, 0.3125, 0.5, 0.6875, 0.875].map((position) => <line key={position} x1={position * 520} y1="45" x2={position * 520} y2="180" className={position === 0.5 ? 'curve-mean' : 'curve-tick'} />)}
      <polyline points={points} className="curve-line" />
      {exploratoryScore && <><line x1={lowX} x2={highX} y1="157" y2="157" className="curve-range" /><line x1={lowX} x2={lowX} y1="150" y2="164" className="curve-range" /><line x1={highX} x2={highX} y1="150" y2="164" className="curve-range" /><line x1={scoreX} x2={scoreX} y1="54" y2="180" className="curve-score" /><circle cx={scoreX} cy="70" r="6" className="curve-dot" /><text x={scoreX} y="42" textAnchor="middle">{exploratoryScore.iq}</text></>}
      {labels.map((label, index) => <text key={label} x={[65, 162.5, 260, 357.5, 455][index]} y="210" textAnchor="middle">{label}</text>)}
    </svg>
    <small>Reference scale: mean 100, SD 15. The horizontal marker shows the session’s likely range; it does not establish a population norm.</small>
  </section>
}
