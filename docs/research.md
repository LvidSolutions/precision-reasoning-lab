# Research synthesis: building a defensible online cognitive-reasoning instrument

## Executive conclusion

Creating original reasoning problems is feasible. Creating a score that accurately estimates an individual’s IQ is a much larger psychometric programme. A defensible IQ/percentile claim requires a precisely defined construct and intended use, standardised administration, a representative reference population, empirical item calibration, reliability/precision evidence, validity evidence, fairness and accessibility evidence, score-interpretation rules, and ongoing monitoring. A polished website and a raw-score-to-IQ formula cannot replace those steps.

The present application is therefore an **instrument-development prototype**. It does useful things now: standardised self-administration, original multi-domain tasks, adaptive routing, response and timing capture, quality flags, and transparent reporting. It must not report IQ or a population percentile until the phases below are complete.

## 1. What “accurate” must mean

An IQ is a *norm-referenced, standardised score*, not a direct unit of intelligence. The APA definition of a standardised test requires empirically established validity and reliability plus norms from a large group representative of the target population. The usual deviation-IQ convention has mean 100 and standard deviation 15, but applying that scale without appropriate norms would produce an attractive but invalid number.

Accuracy has several independent dimensions:

| Requirement | Question | Evidence needed |
|---|---|---|
| Construct representation | Are we sampling the intended abilities rather than trivia, device fluency, or test-taking tricks? | Domain blueprint, expert review, cognitive interviews |
| Reliability / precision | Would comparable administrations give sufficiently similar estimates? | Internal consistency, IRT test information, conditional SEM, test–retest |
| Criterion / convergent validity | Does it relate to established supervised ability measures as theory predicts? | Preregistered comparison study with appropriate reference tests |
| Structural validity | Do item and domain relationships match the proposed factor structure? | CFA / multidimensional IRT, cross-validation |
| Norm validity | Does a percentile compare a person with the correct population? | Stratified norming sample, weighting, periodic renorming |
| Fairness | At equal ability, are items comparably difficult across relevant groups? | Expert fairness review, DIF / measurement-invariance analyses |
| Administration integrity | Did every candidate experience comparable conditions? | Device/environment studies, delivery logs, standardised procedures |

The AERA/APA/NCME *Standards for Educational and Psychological Testing* treats validity, reliability/precision, and fairness as foundational expectations. ETS makes the same point: validity is a coherent argument supporting the intended inference and is not established by a single correlation or statistic.

## 2. Construct model and domain coverage

The Cattell–Horn–Carroll (CHC) framework is a useful evidence-based starting point: a general factor (g) sits above broad and narrow cognitive abilities. A short web test cannot validly claim to exhaust intelligence. It can sample selected broad abilities and, after validation, may estimate a defined composite.

This project’s initial blueprint deliberately samples six domains:

| App domain | CHC link | Intended narrow processes | Why it matters |
|---|---|---|---|
| Abstract reasoning | Gf | induction, serial reasoning, rule detection | Central novel-problem component |
| Quantitative reasoning | Gq / Gf | number facility, quantitative induction | Captures structured numerical relations |
| Verbal knowledge | Gc | lexical knowledge, verbal relations | Captures language-mediated concept knowledge |
| Deductive logic | Gf/Gc | general sequential reasoning, inference | Separates necessary conclusion from pattern spotting |
| Visual–spatial processing | Gv | visualisation, spatial relations | Reduces exclusive dependence on language |
| Working memory | Gwm | memory span, mental control, reordering | Captures brief storage plus manipulation |

The resulting construct is best called **multi-domain cognitive reasoning**, not comprehensive intelligence. Processing speed, long-term retrieval/learning efficiency, auditory processing, and broad acquired knowledge are not yet adequately represented; each omission constrains score claims. Verbal items also make English proficiency a construct-relevant feature of that subscore and a potential construct-irrelevant influence on any broad composite for multilingual users.

### Content blueprint rules

- Define each subdomain before writing items; every item must identify its target process and a plausible distractor rationale.
- Include difficulty coverage at low, middle, high, and very high ability—not merely more hard puzzles. High-range measurement demands items that are discriminating *and calibrated* at the upper tail.
- Use multiple item families per ability. One memorable puzzle format causes format-specific variance and large practice effects.
- Avoid hidden school-curriculum, cultural, gendered, regional, or socioeconomic knowledge unless it is explicitly part of the construct.
- Use independent content writers, psychometric review, and fairness review. Do not copy secure, proprietary, or copyrighted Mensa/WAIS/Stanford–Binet items.

## 3. Item engineering

Each operational item needs a permanent ID, version, domain/narrow-ability tag, response format, intended difficulty band, intended time band, keyed answer, distractor rationale, author/reviewer record, language version, accessibility notes, exposure count, and calibration status.

The prototype has 36 original items, six in each domain. It presents four per domain. Its `difficulty` and `discrimination` values are **editorial placeholders**, useful only for routing while collecting evidence. In a calibrated instrument, those values must be estimated from data rather than chosen by the author.

### Review before pilot

1. **Technical review:** independently solve each item; verify one and only one defensible answer, wording, computations, timing, and distractors.
2. **Cognitive labs:** ask diverse participants to think aloud; inspect whether they use the intended process, misunderstand language, or find unintended shortcuts.
3. **Accessibility review:** keyboard-only operation, visible focus, adequate contrast, screen-reader semantics, non-colour cues, responsive layouts, and accommodations policy. An accommodation must be studied before score comparability is asserted.
4. **Security review:** never expose the full operational bank in client code once scores are consequential. Rotate forms and track item exposure.

## 4. Standardised internet administration

Online testing has additional sources of error: display size, input latency, distracting environments, connectivity, browser zoom, assistive technology, interruptions, cheating, and device familiarity. Studies of at-home computerised cognitive assessment show that location can affect performance; other research finds practice effects even with digital randomisation. Therefore timing and device signals are not automatically ability measures.

Minimum delivery specification:

- Supported-browser/device rules; a desktop/laptop recommendation for spatial and timed work.
- A fixed instruction script and short non-scored practice for each novel interaction.
- Full-screen and focus/device event logs; treat them as review flags, not proof of misconduct.
- Per-item time limits derived from pilot timing distributions; avoid timing components until their device invariance is demonstrated.
- No pause/resume for a standard form; make a separate accommodated form rather than silently changing conditions.
- A session token, server timestamping, encrypted transit/storage, rate limiting, and tamper detection once data collection begins.
- Alternate equivalent forms and a retest policy. Repeated exposure inflates scores through item memory and procedural learning.

This prototype records focus-change flags and time, but deliberately does not include time in the score. It is local-only so no data leaves the browser. The future research form should collect the minimum necessary data, with consent, retention/deletion rules, access controls, and an ethics/IRB review where applicable.

## 5. Adaptivity and IRT

Computerised adaptive testing (CAT) can improve efficiency by selecting items informative near an examinee’s current estimated ability. It does **not** create accuracy from an uncalibrated item bank. CAT needs a sufficiently large, secure bank with stable item parameters, exposure controls, content balancing, stopping rules, and an uncertainty calculation.

Recommended model sequence:

1. Start with exploratory item analysis: missingness, timing distributions, item p-values, discrimination proxies, distractor choices, local dependence, and reliability.
2. Fit domain-level one- and two-parameter logistic (1PL/2PL) IRT models for dichotomous items. Consider a three-parameter model only where guessing is substantively plausible and the sample supports stable estimation.
3. Test dimensionality with CFA / exploratory structural equation modelling and assess whether a bifactor or multidimensional IRT model is warranted. Do not assume a single g score merely because a total score is convenient.
4. Use Bayesian/EAP or maximum-likelihood theta estimation with posterior/conditional standard errors. The reported result must include an interval or precision band.
5. Implement CAT only after parameters are stable: begin near theta 0, select the next content-balanced item with high Fisher information near current theta, cap exposure, and stop only when the conditional SE target is met *and* minimum domain coverage is satisfied.
6. Maintain form equivalence / linking when items change. A score scale must remain interpretable across versions.

Short tests are intrinsically less precise, especially at the tails. IRT research further cautions that standard errors can be understated when uncertainty in the item-calibration stage is ignored. Upper-tail IQ claims must therefore be particularly conservative.

## 6. Sampling and norming

Norms must represent the population to which results will be compared. “People who found an online puzzle website” is a self-selected convenience sample and cannot support a general-population percentile.

### Development samples

| Stage | Goal | Sample strategy |
|---|---|---|
| Cognitive labs | Diagnose misunderstanding and usability | 20–50 diverse volunteers, iterative |
| Pilot / item calibration | Estimate item characteristics and remove weak items | Large, diverse sample; typically many hundreds to thousands depending on model/bank size |
| Cross-validation | Test model and CAT rules on untouched data | Independent holdout sample |
| Norming | Estimate reference distributions | Stratified probability-like sample, population weighting |
| External validation | Compare to supervised criteria | New, preregistered sample; blinded/reference administration |
| Ongoing monitoring | Detect drift, bias, exposure and norm obsolescence | Continuous quality programme |

The exact N must be set with a psychometrician based on the model, target precision, subgroup comparisons, and desired tail inference. Very high percentiles require much larger samples than the middle of the distribution. A 98th percentile means estimating a tail that contains about 1 in 50 people; credible tail scores and uncertainty intervals cannot be derived from a few hundred convenience participants.

Collect demographics only when justified and consented: age band, country/region, primary test language, education, disability/accommodation context, device, and optionally gender/ethnicity where legal/ethical and needed for fairness studies. Never silently use protected attributes to change a person's score. Their main function is to evaluate representativeness and potential bias.

Norm conversion should be based on the final, frozen, linked scale. Report the norm group, norming date, score version, and interval. If an age-adjusted score is claimed, each age band must have enough data or use a validated continuous regression norm model.

## 7. Reliability and uncertainty

Report multiple forms of score quality, not just a global alpha:

- Internal consistency / model-based reliability for each score.
- Conditional reliability and conditional SEM across the ability continuum; the upper tail needs its own evidence.
- Test–retest reliability with adequate spacing and alternate forms where possible.
- Practice-effect estimates and a transparent retest policy.
- Scoring reproducibility and platform equivalence (desktop, approved browsers, language versions).
- For each individual estimate: theta/scale score, standard error or confidence/credible interval, items administered, and any invalidity flags.

Avoid telling a person that a score is “accurate to one point.” The measurement interval must be large enough to be psychologically and statistically honest. A score near a decision threshold should never trigger a high-stakes decision without a confirmed supervised assessment or additional evidence.

## 8. Validity programme

Validity is evidence for an **interpretation and use**, not a permanent property a test gets once. The following claims require separate evidence:

| Proposed claim | Evidence |
|---|---|
| “Measures abstract reasoning” | Domain expert review, think-alouds, internal structure, convergence with appropriate reasoning measures |
| “Broad reasoning composite” | Replicated factor structure; justified weighting; relationship to a supervised general-ability composite |
| “Comparable across groups” | Invariance and DIF analysis plus accessibility/delivery evidence |
| “IQ estimate” | Representative norms on a linked scale; supervised criterion study; published uncertainty |
| “Mensa-like / top 2%” | Much stronger high-tail calibration, security, supervision and explicit external acceptance—not implied by puzzle difficulty |

External validation should compare a preregistered score with established, legally/administered reference assessments given under proper supervision. Use correlations, regression/calibration plots, residual analyses, agreement/limits of agreement, and subgroup analyses. A high correlation alone does not validate interchangeability or a cut-score.

## 9. Fairness, accessibility, and language

Fairness is a core validity issue. Differential item functioning (DIF) asks whether groups with the same estimated ability have different probabilities of answering an item correctly. Flagged items require substantive investigation; do not use a significance test as an automatic delete button. Analyse language, country/region, age, disability/accommodation, gender, and other justified groups only where sufficient sample and ethical/legal governance exist.

Practical safeguards:

- Reduce unnecessary language in non-verbal domains.
- Do not translate by word substitution. Use forward translation, independent back translation, reconciliation, cultural review, and separate invariance/equating studies.
- Never use visual colour alone to encode an answer; support keyboard input and assistive technologies.
- Test mobile separately rather than assuming responsive layout yields comparable measurement.
- Publish limitations for users whose language, device, access needs, or environment fall outside the validation sample.

## 10. Scoring and reporting policy

Until validation: report raw correct, domain-level descriptive statistics, session conditions, and an explicit “unnormed / research-only” label. Do not show an IQ-shaped 100±15 value. This app’s 0–100 pilot index is only difficulty/discrimination-weighted accuracy with author-assigned weights.

After validation: report the score scale, norm group, estimate date, standard error/interval, domain profile with appropriate reliability, test version, and a short interpretation in plain language. Avoid deterministic labels (“genius”, “low intelligence”, “Mensa eligible”) and avoid employment, admissions, diagnostic, or medical use unless the entire relevant governance and evidence standard has been met.

## 11. Security, governance, and reproducibility

Operational items should be server-delivered and protected from bulk harvesting. Publicly shipping all items in JavaScript is appropriate only for this non-consequential prototype. For an operational programme, separate authoring, review, staging, and operational banks; retain version history; conduct access audits; rotate exposed items; and preregister major scoring changes.

Store a tamper-evident record of form/version, selected items, response sequence, timestamps, device metadata, accommodation status, and score-engine version. Collect no unnecessary personal data. Obtain informed consent and define deletion, retention, access, breach response, research governance, and participant-contact procedures before any data collection.

## Primary sources consulted

1. [APA Dictionary: standardised test](https://dictionary.apa.org/standardized-test) — definition requiring empirical validity/reliability and representative norms.
2. [APA Dictionary: intelligence test](https://dictionary.apa.org/intelligence-test) — standardised, graded cognitive tasks and representative standardisation.
3. [AERA/APA/NCME Standards for Educational and Psychological Testing](https://www.testingstandards.net/open-access-files.html) — foundational validity, reliability/precision and fairness framework.
4. [ETS Standards for Quality and Fairness](https://praxis.ets.org/on/demandware.static/-/Library-Sites-ets-praxisLibrary/default/pdfs/standards-quality-fairness.pdf) — purpose, intended population, validity argument, development and fairness standards.
5. [CHC model review](https://pmc.ncbi.nlm.nih.gov/articles/PMC11631947/) and [meta-analytic evidence](https://pmc.ncbi.nlm.nih.gov/articles/PMC7089912/) — hierarchical cognitive-ability model and broad domains.
6. [IRT and CAT review](https://pmc.ncbi.nlm.nih.gov/articles/PMC6745011/) — adaptive measurement, reliability, SEM and DIF considerations.
7. [IRT scale-score uncertainty](https://pmc.ncbi.nlm.nih.gov/articles/PMC3462470/) — calibration uncertainty can understate SEM.
8. [Short-test standard errors in IRT](https://pmc.ncbi.nlm.nih.gov/articles/PMC7221492/) — short tests require careful precision estimation.
9. [DIF methods and fairness](https://pmc.ncbi.nlm.nih.gov/articles/PMC11268249/) and [routine DIF rationale](https://pmc.ncbi.nlm.nih.gov/articles/PMC5459266/) — measurement invariance and item bias analysis.
10. [Computerised cognitive assessment and practice effects](https://pmc.ncbi.nlm.nih.gov/articles/PMC11735254/) and [home vs clinic administration](https://pmc.ncbi.nlm.nih.gov/articles/PMC7105353/) — retest and environment effects.
11. [Mensa International testing FAQ](https://www.mensa.org/getting-your-iq-tested-faqs/) and [Mensa UK online test overview](https://mensa.org.uk/mensa-online-iq-test/) — supervised qualification versus practice and use of adaptive verbal/non-verbal components.

## Scope boundary

This document is a development framework, not a clinical/diagnostic protocol. An operational IQ assessment needs qualified psychometric, legal/privacy, accessibility, security, and research-ethics oversight before recruiting participants or making individual ability claims.
