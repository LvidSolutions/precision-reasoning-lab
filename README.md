# Precision Reasoning Lab

An original, local-first cognitive-reasoning assessment. It delivers information-targeted Quick (36), Standard (72), and Extended (108) fixed-coverage forms across abstract, quantitative, verbal, deductive, spatial, and working-memory tasks.

The application reports one IQ-scale estimate (mean 100, SD 15) from a versioned provisional profile, with a deliberately wide likely range, percentile from the same profile, domain estimates, and session-quality evidence. It is not a clinical instrument, employment/education selection tool, or Mensa qualifying test. The profile is explicit and replaceable; its editorial parameters are not population calibration.

## Run locally

```powershell
npm.cmd install
npm.cmd run dev
```

## Verification

```powershell
npm.cmd run lint
npm.cmd run test
npm.cmd run build
npm.cmd run validate:items
npm.cmd run simulate
npm.cmd run analyze:scoring
```

## What is implemented

- A versioned 108-item original bank (18 items per domain) feeding 36-, 72-, and 108-item balanced forms
- Six CHC-informed domains: Gf, Gq, Gc, deductive reasoning, Gv, and Gwm
- Bayesian-grid 3PL provisional domain estimation, information-targeted item ordering, family spacing, and fixed domain coverage
- A six-domain, information-weighted provisional hierarchical composite: IQ, likely range, percentile, domain estimates, profile consistency, session confidence, and scoring version
- Standardised instructions, per-item time limits, shuffled options, memory-display masking, focus-change flags, and rapid-response/timeout quality indicators
- Local-only operation and auditable JSON export with profile, route, timing, response, and result data
- Deterministic synthetic score-recovery regression tests plus item/memory invariant tests

Item parameters are explicitly marked `editorial-placeholder`, not empirical IRT estimates. Every working-memory item has a machine-readable transformation rule and a test that recomputes its keyed answer from the masked stimulus.

## Documentation

Read [the v0.5 audit](docs/v0.5-audit.md), [research registry](docs/research-registry.md), [scoring specification](docs/scoring.md), [research synthesis](docs/research.md), and [v0.4 evidence roadmap](docs/v0.4-future-plan.md) for assumptions, sources, and future empirical work.

The app includes an IQ-scale reference curve with the current estimate and likely range. See the [normed scoring contract](docs/normed-scoring-contract.md) for the separate conditions under which an empirical norm profile can replace the provisional profile.

## Design principles

1. Never hide precision assumptions. Every score profile, interval allowance, and percentile anchor is versioned and exported.
2. Treat fairness, accessibility, test security, privacy, and reproducibility as measurement quality.
3. Keep raw responses and scoring versions auditable.
4. Publish technical evidence before replacing a provisional profile with empirical calibration.
