# Precision Reasoning Lab

An original, local-first cognitive-reasoning **research prototype**. It delivers a 24-item adaptive pilot across abstract, quantitative, verbal, deductive, spatial, and working-memory tasks.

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

- 36 original items, with 24 selected through a simple within-domain adaptive route
- Six CHC-informed domains: Gf, Gq, Gc, deductive reasoning, Gv, and Gwm
- Standardised instructions, per-item time limits, shuffled options, memory-display masking, and focus-change flags
- Local-only operation; no account, analytics, storage, or network submission
- Transparent unnormed score report with profile by domain
- Anonymous JSON export to support a future, consented calibration pipeline

The `difficulty` and `discrimination` fields are editorial placeholders—not IRT estimates. They are only used for prototype item routing and a clearly labelled weighted-accuracy index.

## Scientific roadmap

Read [the research synthesis](docs/research.md) for the full rationale and [the implementation plan](docs/implementation-plan.md) for the required work before any score can be described as an IQ estimate.

## Repository design principles

1. Never manufacture precision. No normal-distribution conversion without valid norms.
2. Treat fairness, accessibility, test security, privacy, and reproducibility as measurement quality—not optional UI polish.
3. Keep raw responses and scoring versions auditable.
4. Publish technical evidence before strengthening score claims.
