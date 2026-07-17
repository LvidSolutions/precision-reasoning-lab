# Research registry

| Source | Relevant method | Implementation implication | Limitation | Affected component |
| --- | --- | --- | --- | --- |
| [AERA/APA/NCME Standards](https://www.testingstandards.net/uploads/7/6/6/4/76643089/standards_2014edition.pdf), 2014 | Validity, precision, fairness, intended use | Explicit versioning, uncertainty, score provenance | Does not supply parameters for this bank | Profiles, reporting, documentation |
| [ICAR Project](https://icar-project.org/types/index.html) | Public-domain matrix, rotation, series, and verbal item types | Original task families follow reusable cognitive formats without copying protected material | ICAR materials have their own access/usage conditions; no items are copied here | Item blueprint and future generators |
| [ICAR technical paper](https://www.icar-project.org/papers/ICAR2014.pdf) | Open cognitive-resource design and psychometric reporting | Keep item content, parameters, and evidence separately versioned | Published evidence is not a calibration of this app | Item-bank and scoring provenance |
| [CAT calibration-uncertainty study](https://pmc.ncbi.nlm.nih.gov/articles/PMC11947018/) | Calibration error can understate CAT uncertainty, especially in tails | Conservative provisional model-uncertainty term; reserve a replaceable empirical profile | Simulated/app-specific findings cannot estimate this bank’s error | `provisionalProfile.ts`, interval |
| [MIRT/CAT recommendations](https://pmc.ncbi.nlm.nih.gov/articles/PMC5874279/) | Content balance, information targeting, and bank targeting matter in MIRT | Fixed domain minimums plus within-domain information selection and family spacing | Current item parameters are editorial, not calibrated | `assessment.ts`, test modes |
| [Working-memory assessment study](https://pmc.ncbi.nlm.nih.gov/articles/PMC7152980/) | Reliability and retest behavior need empirical checking | Masked stimuli, rule-key verification, future alternate forms | Does not establish reliability here | `memory.ts`, future forms |
| [Practice-effect study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6201832/) | Repeated cognitive testing can change scores | Retest guidance and form-spacing roadmap | Population/task differs from this app | UI and roadmap |

All sources are used for methodological synthesis only. No commercial, leaked, recalled, or protected assessment items, manuals, or answer keys are reproduced.
