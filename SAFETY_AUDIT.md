# Preliminary safety and engineering review

**Scope:** static review of the supplied ICU NEXUS HTML/JavaScript prototype.  
**Status:** preliminary engineering review only; not clinical validation, penetration testing, or regulatory assessment.

## Main findings

1. The dashboard can automatically create a fictional demo patient and sample orders when the patient list is empty.
2. Data are stored in browser `localStorage`, without production authentication, encryption, server backup, role-based access control, or a reliable audit trail.
3. Some missing clinical values may be replaced with defaults; valid zero values may also be mishandled in some save/calculation paths.
4. `APACHE_II.html` is a report-page variant and is not a dedicated APACHE II calculator.
5. The displayed “APACHE II (Estimated)” logic is incomplete and must not be treated as an APACHE II score or mortality estimate.
6. SOFA-related calculations are simplified/incomplete in parts of the prototype.
7. Some calculator outputs and recommendations are not sufficiently supported for clinical use.
8. External fonts, icons, and PDF assets are loaded from CDNs; the prototype is not fully offline.
9. Data synchronization across pages is fragile because multiple pages access shared browser storage independently.
10. No actual machine-learning training or inference engine was identified in the reviewed source.

## Required before any clinical use

- Remove automatic demo-data seeding from any production mode; isolate demo data behind an explicit demo action.
- Correct missing-data handling and validate units/ranges.
- Rebuild and independently validate each clinical score against authoritative specifications and reference cases.
- Remove unvalidated mortality estimates and prescriptive recommendations.
- Implement authentication, role-based authorization, encrypted storage/transport, audit logging, backups, and a secure backend.
- Complete privacy, security, usability, clinical governance, and regulatory reviews.

## Safe demonstration guidance

Use synthetic data only. Clearly label all demo patients and outputs as fictional. Do not upload real patient records, screenshots, identifiers, or hospital data to this repository.
