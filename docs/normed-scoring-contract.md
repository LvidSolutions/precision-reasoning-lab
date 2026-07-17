# Normed scoring contract

## Purpose

This contract governs the bell curve and IQ-conversion code in `src/norming.ts`. The code is deliberately present but disabled: it makes the required math reviewable without allowing the product to manufacture a score from the prototype item bank.

## What the conversion means

For a calibrated latent-trait estimate `theta`, a qualified norm profile defines:

```text
z = (theta − meanTheta) / standardDeviationTheta
deviation IQ = 100 + 15 × z
IQ standard error = 15 × (theta standard error / standardDeviationTheta)
```

The product must report an interval, not just an integer. The associated percentile must be interpolated from an empirical, versioned percentile table from the same norm sample—it must not be manufactured from the visual reference bell curve. This is only a scale conversion. It does not make the underlying theta estimate valid.

## Hard activation requirements

`ACTIVE_NORM_PROFILE` may only be set when all requirements are true for the exact app, item bank, language, device policy, and target population:

1. Item parameters were estimated from an approved, documented calibration study—not authored as placeholders.
2. The score model and dimensionality were independently reviewed and fit acceptably.
3. The profile is based on a representative, documented target-population sample; this programme uses a minimum threshold of 1,000 only as a basic floor, not proof of tail precision.
4. Reliability, conditional SEM, item-parameter uncertainty, practice effects, and device/administration equivalence are documented.
5. DIF/measurement-invariance and accessibility/fairness reviews are documented for prespecified groups with adequate samples.
6. External validation against appropriate supervised reference assessments is documented.
7. The profile includes an immutable ID, score/calibration version, target-population statement, norming date, sample-size documentation, and a retirement/revision policy.
8. A qualified psychometric reviewer approves activation and the public technical manual is updated.

## Bell curve rules

- The curve shown without an active profile is an **illustration of the conventional IQ scale**, not a distribution of users and not evidence that scores are normal.
- It must have no participant marker, percentile, high-IQ threshold, or implicit ranking while the profile is inactive.
- Once active, the curve must name the exact population and norming version. A reference bell shape is not a substitute for an observed distribution; any score marker must include its confidence interval.
- No claim of being “better than Mensa” may be made without a preregistered, independent head-to-head study using the same target population, clear comparison endpoints, and appropriate supervision/security conditions.

## Profile lifecycle

1. Create an immutable candidate profile from the frozen calibration dataset.
2. Validate, review, and archive its technical report.
3. Activate through a documented release approval.
4. Monitor drift, leakage, fairness, platform effects, and norm obsolescence.
5. Retire the profile or link/re-norm the scale when content, delivery, or population changes materially.
