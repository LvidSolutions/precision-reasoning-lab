import type { NormProfile } from './norming'

type BellCurveProps = {
  profile: NormProfile | null
}

export default function BellCurve({ profile }: BellCurveProps) {
  const points = Array.from({ length: 101 }, (_, index) => {
    const x = index / 100
    const z = (x - 0.5) / 0.16
    const y = 0.9 - 0.72 * Math.exp(-(z * z) / 2)
    return `${(x * 520).toFixed(1)},${(y * 200).toFixed(1)}`
  }).join(' ')
  const labels = ['70', '85', '100', '115', '130']
  return <section className="curve-card" aria-labelledby="curve-title">
    <div><p className="eyebrow">Norm distribution</p><h2 id="curve-title">The IQ-scale bell curve is locked.</h2><p>{profile ? `Active profile: ${profile.population}.` : 'This is a reference shape only; no participant marker or percentile is shown because no valid norm profile is installed.'}</p></div>
    <svg viewBox="0 0 520 230" role="img" aria-label="Illustrative normal distribution with reference labels 70, 85, 100, 115 and 130, but no individual score marker.">
      <line x1="0" y1="180" x2="520" y2="180" className="curve-axis" />
      {[0.125, 0.3125, 0.5, 0.6875, 0.875].map((position) => <line key={position} x1={position * 520} y1="45" x2={position * 520} y2="180" className={position === 0.5 ? 'curve-mean' : 'curve-tick'} />)}
      <polyline points={points} className="curve-line" />
      {labels.map((label, index) => <text key={label} x={[65, 162.5, 260, 357.5, 455][index]} y="210" textAnchor="middle">{label}</text>)}
    </svg>
    <small>Reference scale: mean 100, SD 15. The shape does not establish a norm; the actual reference distribution must be empirically estimated for the target population.</small>
  </section>
}
