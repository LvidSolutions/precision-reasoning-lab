# Provisional scoring model

`prl-provisional-hierarchical-0.5` reports one mean-100, SD-15 IQ-scale estimate. It is a transparent provisional model, intended to be replaceable by empirical calibration.

1. Each domain uses a grid-based Bayesian maximum-a-posteriori estimate over a 3PL response model with editorial parameters.
2. Domain theta values are combined with explicit construct weights and inverse-uncertainty weighting. Verbal knowledge receives a lower weight than fluid, spatial, quantitative, deductive, and working-memory components.
3. `IQ = round(100 + 15 × theta)`.
4. Percentile is linearly interpolated from the same profile’s versioned normal-reference anchors.
5. Posterior error is combined with a 0.75-theta model-uncertainty allowance, then widened by rapid-response, timeout, focus-change, and incomplete-form indicators. The result page labels this a likely range rather than hiding model uncertainty.

Response time is never a bonus on unspeeded items. It is used only to flag rapid responses and widen session uncertainty. The profile ID and version are exported with every session.
