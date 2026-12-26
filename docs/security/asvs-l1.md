# OWASP ASVS Level 1 Tailoring — Browser 3D Action-Adventure

**Standard**: OWASP Application Security Verification Standard (ASVS) 5.0.0
**Level**: L1 (opportunistic / baseline verification)
**Status**: Ratified — maintainer review completed 2026-12-26
**Last reviewed**: 2026-12-26
**Governing principle**: Constitution principle "Web Security Standard (OWASP ASVS Level 1)" (`/.specify/memory/constitution.md`)
**Source**: [OWASP/ASVS v5.0.0_release](https://github.com/OWASP/ASVS/tree/v5.0.0_release)

## 1. Purpose

This document tailors ASVS 5.0.0 Level 1 to this project: it records which
L1 requirements apply, which are conditional, and which are not applicable,
with rationale. It is the reference used for the per-feature ASVS checkpoint
(plan.md Constitution Check) and the pre-release checklist (section 7).
Requirement IDs (e.g. `3.4.1`) refer to ASVS 5.0.0 numbering.

This document is reviewed whenever a conditional trigger in section 4 occurs,
and at least once per released version.

## 2. Project Security Context

Facts that drive the tailoring, each verified against its authoritative
source per the constitution's Single Source of Truth principle:

- Frontend-only static web game, **no backend, no API** — source: plan.md
  `Project Type` (authoritative home; a backend is considered possible
  later — see section 4). Stack (TypeScript, three.js `WebGPURenderer`,
  Vite) — source: plan.md Technical Context / research.md R1–R3; current
  versions per `README.md` at the repository root (authoritative home for
  tooling versions).
- All third-party libraries **bundled at build time via Vite/npm**; no
  runtime CDN loads — source: research.md R3 (no-build/CDN alternative
  rejected).
- **Self-hosted static server** at release: full control over TLS and
  security headers — authoritative record: this document (decision
  2026-12-25; no other home yet).
- Single-player only; **no accounts, no cookies, no sessions** — source:
  spec FR-010 and spec assumptions.
- **No user-generated content, ever**: no mods, shared levels, replays, or
  name entry — authoritative record: this document (interview decision
  2026-12-25).
- Telemetry is **local-only** (debug overlay + manual evidence notes);
  nothing is transmitted — source: contracts/telemetry.md.
- `localStorage` settings (deadzone, volume) are **possible later** —
  source: plan.md Storage / research.md R9.
- Dependency vulnerability scanning is **automated** (Dependabot / npm
  audit) — authoritative record: section 6 of this document (policy defined
  here).

## 3. Applicable L1 Requirements

### 3.1 Development-time (verified per feature)

| ID | Requirement (abridged) | How this project satisfies it |
|----|------------------------|-------------------------------|
| 1.2.1 | Output encoding matches the target context (HTML/attribute/JS/HTTP) | All DOM updates use safe APIs (`textContent`, `createElement`); no HTML string concatenation for UI/overlay text |
| 1.2.2 | Dynamic URL building encodes untrusted data; only safe protocols | No dynamic URL construction from untrusted input; any future URL building must allowlist protocols (no `javascript:`, `data:`) |
| 1.2.3 | Dynamic JS/JSON construction avoids injection | No dynamic code construction; JSON only via `JSON.parse`/`JSON.stringify`; no `eval` (see 1.3.2) |
| 1.3.2 | Avoid `eval()` and dynamic code execution | Game code must not use `eval`/`new Function`; verified by code review and lint rule |
| 2.1.1 | Documentation defines input validation rules | Input contracts documented in `specs/*/contracts/input-mapping.md` (actions, buttons/axes, deadzone) |
| 2.2.1 | Input validated against allowlist/patterns/ranges | Gamepad/keyboard input validated against the mapping tables; unknown buttons/axes ignored |
| 3.2.2 | Text content rendered with safe functions (`textContent`) | All UI and debug-overlay text via `textContent`; no `innerHTML` with dynamic data |
| 15.1.1 | Documented remediation timeframes for vulnerable 3rd-party components | Section 6 dependency policy |
| 15.2.1 | Components within documented remediation timeframes | Dependabot + `npm audit` in CI/workflow; see section 6 |

### 3.2 Deployment-time (verified at pre-release, self-hosted server)

| ID | Requirement (abridged) | How this project satisfies it |
|----|------------------------|-------------------------------|
| 3.2.1 | Prevent browsers rendering content in the wrong context | Server serves only the game's own static assets with correct `Content-Type`; no user-uploaded or externally supplied content exists |
| 3.4.1 | `Strict-Transport-Security` on all responses (max-age ≥ 1 year) | Server config: HSTS header, max-age 31536000 |
| 3.4.2 | CORS `Access-Control-Allow-Origin` fixed or allowlisted | Game makes no cross-origin requests; server emits **no** CORS headers (no `Access-Control-Allow-Origin: *`) |
| 12.1.1 | Only recommended TLS versions (1.2/1.3), latest preferred | Server TLS config: TLS 1.2+ only, TLS 1.3 preferred (Mozilla intermediate guidance) |
| 12.2.1 | TLS for all client connectivity, no insecure fallback | HTTPS-only server; HTTP redirects to HTTPS |
| 12.2.2 | Publicly trusted TLS certificates | Certificate from a public CA (e.g. Let's Encrypt) |
| 13.4.1 | No source-control metadata (`.git` etc.) deployed or accessible | Deployment copies build output only; `.git` excluded and verified in checklist |

## 4. Conditionally Applicable Requirements

These requirements are **not in force today** but activate when their trigger
occurs. When a trigger occurs, this document MUST be updated and the newly
applicable requirements verified before the triggering feature ships.

| Trigger | Requirements that activate |
|---------|-----------------------------|
| Backend or any server communication added | V4 (API and Web Service); 2.2.2 (trusted-service-layer validation); 2.3.1 (sequential flows); 3.5.1–3.5.3 (CSRF); 14.2.1 (no sensitive data in URLs); re-tailor V13 |
| Accounts / authentication added | V6 (Authentication), V7 (Session Management), V8 (Authorization), V9/V10 as relevant; 3.3.x (cookies); 14.3.1 (client storage cleared on logout) |
| Browser-stored settings (`localStorage`) added | Review V14 (Data Protection); 14.3.3 (no sensitive data in browser storage) is L2 — adopt as recommended practice; classify stored data per 14.1 (L2, recommended) |
| Any cryptographic functionality introduced | V11 L1 items: 11.3.1, 11.3.2 (approved ciphers/modes), 11.4.1 (approved hash functions) |
| Telemetry or any data transmission added | V14 review + privacy assessment; update plan.md `Project Type` and this document if scope changes |
| File/mod/UGC support proposed | V5 L1 items (5.2.1, 5.2.2, 5.3.1, 5.3.2); requires updating this document's authoritative record (section 2) and the spec first — UGC is currently excluded |

## 5. Not Applicable (with rationale)

| Chapter / item | Rationale |
|----------------|-----------|
| V4 API and Web Service | No API exists (conditional: section 4) |
| V5 File Handling (5.2.1, 5.2.2, 5.3.1, 5.3.2) | No file uploads or untrusted file acceptance; game loads only its own bundled assets |
| V6–V10 (AuthN, Sessions, AuthZ, Tokens, OAuth/OIDC) | No accounts or sessions (conditional: section 4) |
| V11 Cryptography (11.3.1, 11.3.2, 11.4.1) | No cryptographic operations in game code (conditional: section 4) |
| V16 Security Logging and Error Handling | ASVS 5.0.0 assigns **no L1 requirements** to V16 (all items are L2/L3). L2 error-handling practices (16.5.1: generic error messages, no stack traces to users) are adopted as recommended practice for the platform-gate message |
| V17 WebRTC | Not used |
| 1.2.4, 1.2.5 (SQL / OS command injection) | No database, no OS command execution from the game |
| 1.3.1 (WYSIWYG sanitization), 1.5.1 (XML/XXE) | No HTML input, no XML parsing |
| 2.2.2, 2.3.1 | No trusted service layer or multi-step transactions; single-player local game makes no security decisions from input (conditional: section 4) |
| 3.3.1 (cookie attributes) | No cookies used |
| 3.5.1–3.5.3 (CSRF) | No state-changing requests exist (conditional: section 4) |
| 14.2.1, 14.3.1 | No sensitive data sent to a server; no authenticated data in client storage (conditional: section 4) |
| 15.3.1 (field subset on return) | No API returning data objects |

## 6. Dependency Policy (satisfies 15.1.1 / 15.2.1)

- **Scanning**: Dependabot alerts + `npm audit` run on every push and
  weekly; results reviewed by the maintainer.
- **Remediation timeframes** (confirmed by maintainer 2026-12-26; rationale:
  low risk profile — frontend-only static game, no backend, no accounts, no
  user-generated content, all dependencies bundled at build time):

| Severity | Remediate within |
|----------|------------------|
| Critical | 30 days |
| High | 30 days |
| Moderate | 90 days |
| Low | Not enforced (no timeframe) |

- Dependencies must come from the npm registry (no dependency-confusion
  risk: private packages are not used).
- All dependencies are bundled at build time; no runtime CDN loads, so
  ASVS 3.6.1 (SRI for externally hosted assets, L3) is not applicable.

## 7. Pre-Release Checklist

Run against the deployed build on the self-hosted server before any public
release. All boxes must be checked; failures block the release.

Development-time items (verified per feature plan, re-confirmed here):

- [ ] 1.2.1/3.2.2 — no `innerHTML`/HTML concatenation with dynamic data; UI text via `textContent`
- [ ] 1.2.2/1.2.3 — no dynamic URL or code construction from untrusted input
- [ ] 1.3.2 — no `eval`/`new Function` in game code (lint + review)
- [ ] 2.1.1/2.2.1 — input contracts documented; input validated against mapping tables
- [ ] 15.1.1/15.2.1 — dependency scan clean or within remediation timeframes

Deployment-time items:

- [ ] 3.2.1 — correct `Content-Type` on all responses; only game assets served
- [ ] 3.4.1 — `Strict-Transport-Security` present, max-age ≥ 31536000
- [ ] 3.4.2 — no `Access-Control-Allow-Origin: *`; no CORS headers emitted
- [ ] 12.1.1 — TLS 1.2/1.3 only (verify with an external scan, e.g. SSL Labs)
- [ ] 12.2.1 — HTTP redirects to HTTPS; no insecure fallback
- [ ] 12.2.2 — publicly trusted certificate installed
- [ ] 13.4.1 — no `.git` or source metadata in the deployment directory

Conditional review:

- [ ] No section-4 trigger has occurred since the last review of this document
      (if one has, this document was updated and the new requirements verified)

## 8. Verification Workflow

1. **Per feature**: the plan.md Constitution Check includes an ASVS L1
   checkpoint listing the section-3.1 requirement IDs relevant to that
   feature's scope; implementation tasks verify them.
2. **Pre-release**: the full section-7 checklist runs against the deployed
   build; results recorded in the release notes.
3. **Continuous**: dependency scanning per section 6.
4. **Re-tailoring**: when a section-4 trigger occurs, this document is
   updated in the same change as the triggering feature; changes to the
   governing principle follow constitution governance (semver bump).
