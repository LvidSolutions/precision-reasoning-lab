# Implementation plan: from prototype to validated instrument

## Current state (v0.1.0)

The repository provides a transparent, locally runnable **prototype**:

- 36 original multiple-choice items across six CHC-informed domains.
- Four adaptively routed items per domain (24 items per session).
- Standardised on-screen instructions; time limits; random answer-option ordering; working-memory masking; focus-change count.
- An unnormed weighted-accuracy index and domain profile only.
- A voluntary, local JSON export format for research collection after informed consent is added externally.

The current app intentionally has no login, remote database, analytics, cookie, percentile, IQ conversion, ranking, selection decision, or claim of diagnostic validity.

## Phase 0 — Governance and claim freeze

**Owner:** project lead plus psychometrician, privacy/legal, accessibility, and security reviewers.

1. Write the intended-use statement: age range, countries/languages, delivery devices, low-stakes research use only.
2. Freeze prohibited claims: no diagnosis, admissions/employment, Mensa eligibility, “gifted” label, or IQ score.
3. Establish consent, data-minimisation, retention, deletion, incident response, and participant-support policy.
4. Seek ethics/IRB approval where the study and jurisdiction require it.
5. Define a public technical-report template and preregistration protocol.

**Exit criterion:** signed intended-use and governance documents; named accountable reviewers.

## Phase 1 — Expand and review the item bank

**Goal:** obtain enough secure, high-quality items for broad coverage, pilot attrition, CAT exposure control, alternate forms, and revision.

1. Produce 8–15 original item families per narrow process, then generate multiple isomorphic items per family.
2. Add stable visual item rendering (Canvas/SVG with accessible text alternative) for matrices, rotations, and spatial relations; avoid text-only proxies in the final bank.
3. Create an item-authoring schema: ID, version, domain, narrow skill, item family, prompt asset, keyed answer, distractor rationale, expected time, accessibility notes, language, exposure status, reviewers, and pilot status.
4. Run independent double-keying, content review, fairness review, and cognitive interviews.
5. Remove ambiguous, culturally loaded, memorisable, or trivially searchable items.

**Exit criterion:** audited item bank with at least twice the expected operational item count per targeted domain and documented review history.

## Phase 2 — Build the research delivery platform

1. Replace client-bundled operational items with server-side, signed form assembly.
2. Add randomised practice examples, browser/device eligibility check, display calibration check, response/timestamp logging, focus/full-screen flags, and recovery rules.
3. Add versioned form IDs and scoring-engine IDs to every session record.
4. Build secure researcher tooling for item exposure, missingness, response-time distributions, version drift, and participant withdrawal/deletion.
5. Conduct usability/accessibility testing across supported browsers, zoom levels, screen sizes, keyboard-only navigation, and assistive tech.
6. Treat mobile as a separate equivalence study—not an automatic supported mode.

**Exit criterion:** security review passed, data-protection assessment complete, supported-platform behaviour documented.

## Phase 3 — Pilot, calibrate, and revise

1. Recruit a consented, diverse development sample using a documented sampling plan.
2. Analyse data quality: missingness, item timing, response patterns, inattentive/rapid responses, device effects, and item exposure.
3. Apply classical item analysis: p-values, point-biserial/item-total relationships, distractor functioning, local dependence, and domain reliabilities.
4. Fit 1PL/2PL IRT models per suitable dimension; compare dimensional models; only fit 3PL where justified and sufficiently powered.
5. Estimate conditional test information/SEM and identify domains or ability regions lacking information.
6. Perform DIF and measurement-invariance analyses across prespecified, adequately sampled groups. Investigate, revise, or remove items with evidence of bias.
7. Collect an independent retest/alternate-form sample to estimate reliability and practice effects.
8. Repeat item development and pilot cycles until parameter stability, coverage, and precision targets are met.

**Exit criterion:** preregistered technical report documenting item decisions, model fit, reliability/SEM, fairness analyses, and limitations.

## Phase 4 — External validation and norms

1. Run a new, preregistered study with properly supervised established cognitive assessments administered by qualified professionals.
2. Evaluate convergence, calibration, residual bias, subgroup performance, and agreement—not correlation alone.
3. Recruit a fresh, stratified norming sample matching the exact intended population. Apply defensible weights and document all exclusions.
4. Link final IRT theta/composite scores to the published norm scale; only here may an IQ-style scale be contemplated.
5. Determine score intervals, appropriate reporting language, and a mandatory retest policy.
6. Have an independent psychometric reviewer audit the evidence before release.

**Exit criterion:** a publicly available manual with norms, validity, reliability, conditional SEM, fairness evidence, administration rules, version/linking rules, and limitations.

## Phase 5 — Calibrated CAT and ongoing monitoring

1. Replace placeholder routing with content-balanced CAT: a midrange start, information-based selection, exposure controls, minimum domain quotas, and conditional-SE stopping.
2. Keep alternate forms and unused items in a secure bank. Monitor item leakage and retire compromised items.
3. Recheck model fit, score drift, DIF, device effects, and norm obsolescence on a fixed schedule.
4. Recalibrate/link forms when content changes; do not silently change the meaning of the score.
5. Publish versioned technical updates and give participants their test version and norming date.

## Non-negotiable release gate for any IQ score

Do not expose an IQ number, percentile, high-IQ threshold, or eligibility statement unless every required validation, norming, precision, fairness, governance, and release-review artefact above exists for the exact app version and target population. Until then, the correct output is the current prototype’s transparent unnormed result.
