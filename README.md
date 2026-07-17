# Precision Reasoning Lab

An original, local-first cognitive-reasoning **research prototype**. It delivers a 24–30 item adaptive pilot across abstract, quantitative, verbal, deductive, spatial, and working-memory tasks.

It is **not** an IQ test, clinical instrument, employment/education selection tool, or Mensa qualifying test. The app intentionally does not show IQ or percentile claims: it lacks item calibration, representative norms, reliability evidence, external validation, and fairness analyses.

## Run locally

```powershell
npm.cmd install
npm.cmd run dev
```

For a production check:

```powershell
npm.cmd run build
```

## What is implemented

- 36 original pilot items, with a 24–30 item information-based research route
- Six CHC-informed domains: Gf, Gq, Gc, deductive reasoning, Gv, and Gwm
- Standardised instructions, per-item time limits, shuffled options, memory-display masking, and focus-change flags
- Local-only operation; no account, analytics, storage, or network submission
- Transparent unnormed completion report; it deliberately withholds individual ability, IQ, and percentile claims
- Auditable JSON export with item version, route decisions, answer order, response onset, calibration state, and focus flags
- Unit-tested item-quality gates and research-routing behaviour

The item parameters are explicitly marked `editorial-placeholder`, not IRT estimates. They are used only for research routing and are never shown as an ability estimate.

## Scientific roadmap

Read [the research synthesis](docs/research.md), [the original validation plan](docs/implementation-plan.md), and the [v0.2 execution plan](docs/v0.2-implementation-plan.md) for the work required before any score can be described as an IQ estimate.

The app includes a visible bell-curve explainer and a tested, but deliberately locked, deviation-IQ conversion engine. See the [normed scoring contract](docs/normed-scoring-contract.md): it specifies the evidence required before a real norm profile can activate scoring.

## Repository design principles

1. Never manufacture precision. No normal-distribution conversion without valid norms.
2. Treat fairness, accessibility, test security, privacy, and reproducibility as measurement quality—not optional UI polish.
3. Keep raw responses and scoring versions auditable.
4. Publish technical evidence before strengthening score claims.
