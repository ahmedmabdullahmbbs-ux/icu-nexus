# ICU NEXUS V20

**Project type:** Early-stage web prototype for ICU workflow organization  
**Release:** V20 prototype  
**Owner:** Dr. Ahmed Al-Qahtani  
**Repository recommendation:** Private

## Overview

ICU NEXUS is a multi-page HTML/JavaScript prototype intended to explore a unified workflow for intensive-care documentation. The prototype includes patient identity, daily ICU follow-up, investigations, doctors' orders, pharmacy status, clinical summaries, analytics, and a calculator interface.

It is a prototype for demonstration, technical review, and further development. It is **not a validated clinical decision-support system** and must not be used to make patient-care decisions.

## Included modules

- `index.html` — dashboard and navigation
- `PatientIdentity.html` — patient identity form
- `ICUFollowup.html` — daily ICU follow-up
- `DailyInvestigations.html` — investigations timeline
- `investigation.html` — investigation workflow
- `DoctorsOrders.html` — doctors' orders
- `pharmacy.html` — pharmacy status
- `Summary.html` — clinical summary
- `Analytics.html` — analytics view
- `calculator.html` — calculator interface
- `APACHE_II.html` — report/page variant (not a validated APACHE II implementation)
- `ICUStorage.js` — browser storage helper

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. For more reliable browser behavior, serve the folder using a local static HTTP server rather than opening files directly.
4. Use synthetic demonstration information only.

The prototype uses browser `localStorage`; data are tied to the browser profile and origin. Clearing browser data, changing origin, or using another device may make stored data unavailable.

## Important safety and validation notice

This code has undergone a preliminary static review, not clinical validation, a penetration test, or regulatory review. Known limitations include:

- Demo patient data may be automatically seeded by the dashboard.
- Browser `localStorage` is not secure storage for identifiable patient information.
- The prototype has no production authentication, role-based access control, encrypted database, server backup, or reliable audit trail.
- Missing clinical values and defaults need careful review; do not assume displayed values are measured values.
- `APACHE_II.html` is a report-page variant, not a dedicated validated APACHE II calculator.
- Some score/calculator implementations are simplified or incomplete, including SOFA-related logic.
- Some calculator outputs may be unsuitable for clinical decisions.
- External assets are loaded from CDNs, so this is not a fully offline application.
- No actual machine-learning training or inference engine was identified in the reviewed source.

**Do not enter real patient identifiers, protected health information, or confidential hospital data. Do not deploy for clinical use.** Any future clinical release requires engineering remediation, clinical verification, privacy/security review, institutional approval, and appropriate regulatory assessment.

See [`docs/SAFETY_AUDIT.md`](docs/SAFETY_AUDIT.md) for the preliminary review summary.

## Intellectual property

Copyright (c) 2026 Dr. Ahmed Al-Qahtani. All rights reserved.

This repository is provided for private technical evaluation and review only. No permission is granted to copy, modify, redistribute, sublicense, or commercially exploit the source code without prior written permission from the rights holder. See [`LICENSE`](LICENSE).

## Contributions

Please contact the project owner before submitting changes or redistributing any part of this project.
