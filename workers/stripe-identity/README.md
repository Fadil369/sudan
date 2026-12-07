# Stripe Identity Bridge (`workers/stripe-identity`)

Zero-dependency Cloudflare Worker connecting **The Virtuous State** (`https://fadil369.github.io/sudan/?view=library`) to **Stripe Identity** on **BRAINSAIT LTD** (`acct_1NU4x3HNiG2Z9ziC`, UK) for Sudan ID & Diaspora role verification under **OID `1.3.6.1.4.1.61026`**.

Verified holders receive an HMAC-SHA256 signed access pass unlocking **free, unlimited access** to the **BrainSAIT Bookstore** (`https://fadil369.github.io/books/` and BrainSAIT digital editions) and role-tailored **Business Projects** documentation (`citizen`, `entrepreneur`, `researcher`, `diaspora`).

## Security Properties

- **Zero client secrets**: API credentials live exclusively in encrypted Cloudflare Worker secret storage (`STRIPE_SECRET_KEY`, `ACCESS_PASS_SECRET`, `STRIPE_WEBHOOK_SECRET`).
- **Server-side verification (`GET /verify-session`)**: When `<meta name="vs-stripe-verify-url">` is configured in `index.html`, the frontend ignores URL status flags and verifies `session.status === 'verified'` directly against Stripe's `/v1/identity/verification_sessions/:id` endpoint before unlocking access.
- **No PII returned or logged**: The worker never expands or returns sensitive `verified_outputs` fields (name, date of birth, or document numbers) to the browser.
- **Strict Origin & Redirect Allowlist**: `Origin` and `return_url` are validated against `ALLOWED_ORIGINS` using structured `URL` origin checks, and outgoing session redirects are pinned to `https://verify.stripe.com`.
- **Document / OCR Guidance**: Stripe Identity requires Latin characters (such as ICAO machine-readable Sudanese Passports with Latin MRZ, or international/diaspora National IDs, Passports, and Driving Licenses). When Stripe reports `document_type_not_supported` or `document_unverified_other`, `ocr_latin_hint: true` prompts the user accordingly.

## Deploy

1. Create a **restricted Stripe API credential** in the Stripe Dashboard (`acct_1NU4x3HNiG2Z9ziC`) scoped **only** to **Identity → Verification Sessions and Reports (`Write`)**.

2. Set encrypted secrets and deploy from `workers/stripe-identity`:

   ```bash
   cd workers/stripe-identity
   npx wrangler secret put STRIPE_SECRET_KEY
   npx wrangler secret put ACCESS_PASS_SECRET      # optional 32+ char random secret
   npx wrangler secret put STRIPE_WEBHOOK_SECRET   # optional Stripe webhook signing secret
   npx wrangler deploy
   ```

3. Set the deployed Worker URL in `index.html`:

   ```html
   <meta name="vs-stripe-verify-url" content="https://vs-stripe-identity.<your-subdomain>.workers.dev">
   ```

   *(Alternative static-only mode)*: If you create a hosted Stripe Identity Verification Flow in `https://dashboard.stripe.com/identity/verification-flows` without deploying the Worker yet, set its `https://verify.stripe.com/v/...` link in `<meta name="vs-stripe-verify-flow" content="...">`. Note that static links record completions in the Stripe Dashboard / webhooks rather than redirecting back with a session ID; deploying this Worker gives full round-trip redirect verification and signed passes.

## Endpoints

| Method & Path | Purpose |
|---|---|
| `GET /health` | Non-secret readiness check (`account`, `oid`, `roles`, `configured`). |
| `POST /create-verification-session` (or `POST /`) | Creates a Stripe Identity `VerificationSession` (`id_card`, `passport`, `driving_license`, `metadata[oid]=1.3.6.1.4.1.61026`) and returns `{ id, url, status, livemode, role, oid }`. |
| `GET /verify-session?session_id=vs_...` | Verifies session status directly with Stripe and mints a 30-day HMAC-SHA256 `pass_token` when `status === "verified"`. |
| `GET /verify-pass?token=...` | Verifies a signed `pass_token` in constant time for BrainSAIT Bookstore / downstream services. |
| `POST /webhook` | Verifies `Stripe-Signature` (`t=...,v1=...`) via WebCrypto HMAC-SHA256 for `identity.verification_session.*` events. |
