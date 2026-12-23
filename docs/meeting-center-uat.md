# TITAN Meeting Center V1.0 — UAT

Date: 2026-12-23. Production baseline: a21da789196efaa85972c88beeb32bd494177fa7. Candidate source commit: 66907d77efefb456d29113ddaaed14a3cbe2d046.

Static checks: three JavaScript blocks parsed successfully after stripping module imports; branch comparison before this document: six ahead, zero behind, two changed files. No browser or authenticated transaction test has been executed.

Use an isolated HTTPS staging origin and preferably a separate test database. Do not enter production credentials into third-party preview services. If using the production backend, obtain explicit approval for test records and cleanup. Do not change production Pages settings for staging.

## Acceptance checklist (all pending runtime)
- Four cards in one desktop row; two tablet columns and one mobile column; no overflow; reduced motion and fallback rendering.
- Existing three portals, login/logout, expired session, administrator console and homepage links remain functional.
- Anonymous and non-admin requests denied for all five tables and private storage; active administrator permitted.
- Create test agenda, reload, verify calendar, save and edit MoM, attendance status, action status, archive persistence.
- Upload supported file <=10 MB, download identical bytes; reject unsupported or oversized file; test interrupted upload and metadata recovery. Known gap: metadata may exist without object after failed upload; resolve before release.
- Print MoM to PDF; verify no unrelated private content and no approval/signature fields.
- Verify no confidential data or tokens in public repository, logs or URLs.
- Review rollback procedure; verify non-destructive recovery in test environment.

Release gate: no production merge until runtime acceptance and owner approval. Record evidence and actual outcomes; do not mark unexecuted tests passed.
