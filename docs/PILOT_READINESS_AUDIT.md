# SubmitReel: pre-pilot audit (29 November 2026)

**Verdict:** the product is ready for a hand-held pilot with one friendly agency, **once three things are done**:
1. Terms, Privacy Policy and creator consent/age confirmation in the app.
2. Finish the move to US East, or decide to pilot on Mumbai and move later.
3. Make the GitHub repo private.

There's no technical blocker in the product itself.

## What was checked

| Area | How | Result |
|---|---|---|
| Automated tests | 7 suites against the latest build | **97 checks, 0 failures** (creator 36, agency 26, R2 upload 9, R2 review 8, sign-up 7, password reset 3, two-step login 8) |
| Agency data isolation | Every account (8) tried to read every agency table (19) as itself, plus creator-vs-creator checks, in a rolled-back transaction | **0 leaks** in 167 checks (1 false positive traced to a test notification on the owner's own account) |
| Database functions | All 50 functions signed-in users can call, scanned for a permission check | 47 check permissions; the other 3 only work with a secret invite link or are internal (now locked) |
| Live production | Real sign-ins as agency owner, creator and signed-out visitor against submitreel.com's backend | Link import, transcripts and AI on; R2 download links work for agency and creator; creator blocked from agency data; signed-out visitor gets nothing |
| Website | Live response and headers | Both domains up; security headers now live |
| Background jobs | Last runs of schedules, reminders and email sender | All succeeding; email queue empty (10 sent, 0 failed) |
| Secrets in code | Full git history scanned for API keys, tokens and passwords | None found |
| Dependencies | `npm audit` | Fixed the Supabase sign-in library advisory. 2 left: see below |

## Fixed during this audit
- **Link import was silently off on the live site.** The function that tells agencies whether link import is available rejected every signed-in user (a newer Supabase library behaves differently). Fixed and verified live.
- **Two temporary helpers were reachable on the live project.** A storage self-test that anyone could trigger (cost risk), and the password-protected data export used for the US move. Both switched off.
- **Browser security headers** added: no framing (clickjacking), no MIME sniffing, HTTPS-only, referrer and camera/mic permissions policy.
- **Open-redirect hardening:** `?next=` after sign-in now only accepts paths inside the app.
- **Supabase sign-in library** upgraded (security advisory). The two-step login tests were updated to match how the real server behaves.
- **Database advisor items:** an internal trigger function is no longer callable through the API, and the reminder trigger has a pinned search path.

## Open items, ranked

### Before the first real agency
1. ~~No Terms of Service, Privacy Policy or creator consent/age confirmation.~~ **Built 29 Nov:** /terms and /privacy, acceptance screen with 18+ for creators, consent recorded per agency, all enforced server-side. **Still needed:** a lawyer's review of the wording, the company's legal name and US state in `src/lib/legal.ts`, and a working support@submitreel.com inbox. Original note: For agencies managing adult creators this is the biggest gap. Creators should confirm they're 18+ and consent to the agency receiving their content, and that acceptance should be recorded with a timestamp. I can build the mechanism; the legal text needs a lawyer.
2. **Server region decision.** The live app runs from Mumbai. The US East copy is verified identical but waiting on dashboard settings and 8 secrets. Moving after a real agency joins means a second data move, so finish it first or consciously decide to move later.
3. **Public GitHub repo.** No secrets are in it, but the full source and security design are visible. Make it private (Cloudflare deploys keep working once the GitHub app has access).
4. **Cloudflare's acceptable use terms** for adult material on R2: read before real OF content goes in. Not verified by me.
5. **Try two-step login once with a real authenticator app.** Everything else in that flow is tested, but only against a simulated server.

### Fine for a pilot, needed before scaling
- **Email limit:** Resend free plan (~100 emails a day). Upgrade (~$20/month) with the first paying agency.
- **Load testing:** nothing has been tested with more than one user at a time. Don't claim capacity numbers yet.
- **Retention:** auto-delete after 90 days and Google Drive backup aren't built, so storage cost grows until they are.
- **Device coverage:** Android not tested. On iPhone, only the main flows have been tested on a real device.
- **Dependencies:** `sharp` (high) is a server-side image library pulled in by the speech-to-text package and never runs in the browser, so it isn't exploitable here. `react-router` (moderate) is an open redirect, now mitigated in app code. Both need major-version upgrades, which are better done after the pilot.
- **Content Security Policy:** not set, because a wrong policy could break the camera, embeds or in-browser transcription. Add with careful testing.
- **Demo accounts:** the password was shared in chat. Reset before showing an agency.

## Reproduce
- Tests: `e2e/*.py` against `npx vite preview --port 4173`.
- Isolation test and advisor scan: the SQL in this audit's session, run inside `begin … rollback`.
