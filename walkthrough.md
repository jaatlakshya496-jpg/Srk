# Security Summary

SRKDOST Barber Studio was audited end-to-end across Express backend routes, Firebase configuration, Firestore/Storage security rules, admin authentication, booking integrity, Gemini AI proxying, and contact email notifications.

### Protections Implemented
- **Admin Passcode & Session Hardening**:
  - Replaced single-round SHA-256 verification with `bcryptjs` (cost 12) password hashing and `scrypt` / constant-time verification, supporting `ADMIN_PASSCODE_HASH`, `ADMIN_PASSCODE`, persistent runtime storage, and optional Firestore `admin_security/passcode` storage when Firebase Admin service account credentials are provided.
  - Added per-IP sliding-window rate limiting (`12` attempts per `15` minutes) and progressive lockout cooldowns (`5s` after 3 failures, `60s` after 5 failures, `15m` after 8 failures) with `Retry-After` headers.
  - Issued `HttpOnly` signed session cookies (`Secure; SameSite=None; Partitioned` over HTTPS) alongside signed Bearer tokens with `jti` revocation via `POST /api/admin/logout` and persistent session restoration across browser reloads via `POST /api/admin/verify-session`.
  - Added authenticated passcode rotation (`POST /api/admin/rotate-passcode`) requiring active session validation, current passcode verification, and server-verified Firebase Admin ID token (`verifyIdToken`).
- **CSRF, Origin & HTTP Security Headers**:
  - Enabled `trust proxy` and verified same-origin `Origin` headers against `Host` / `X-Forwarded-Host` / `APP_URL` on state-changing admin routes.
  - Added `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-DNS-Prefetch-Control: off`, `Permissions-Policy`, and `Cache-Control: no-store` on `/api/admin/*` without breaking iframe preview rendering.
- **Database & Storage Isolation (`firestore.rules`, `storage.rules`)**:
  - Enforced strict PII isolation on `bookings` and `contact_messages` (verified admin read/list only) and single-code lookup on `booking_status`.
  - Enforced atomic double-booking prevention across `bookings`, `booked_slots`, and `booking_status`, plus database-level validation of `blockedDates`, `requireAdminApproval`, and `allowCustomerReschedule`.
  - Locked `admin_security/{docId}` (`allow read, write: if false`) against all client SDK access and added `storage.rules` restricting `/haircuts/*` uploads to verified admins (`<= 2 MB`, JPG/PNG/WebP).
- **Booking, AI & Contact Endpoint Hardening**:
  - Added IP rate limiting on `/api/bookings/validate-slot` (`30 / 10 min`), `/api/assistant/chat` (`15 / 5 min`), and `/api/contact/notify` (`8 / 10 min`).
  - Re-verified live studio hours, working days, blocked dates, barber availability, and active service/haircut status inside `createAtomicBooking` prior to the Firestore transaction.
  - Kept `GEMINI_API_KEY`, SMTP/Resend credentials, `ADMIN_PASSCODE`, and `ADMIN_SESSION_SECRET` strictly on the server.

## PoC Verification

All verification checks below were executed directly against the running Express/Vite server (`http://localhost:3000`) and rules linter after final edits:

1. **Cross-Origin CSRF Rejection**:
   - Request: `POST /api/admin/login` with header `Origin: https://evil.example`.
   - Observed: `HTTP 403 {"error":"Cross-origin request rejected."}`.
2. **Brute-Force Rate Limiting & Progressive Lockout**:
   - Request: 5 consecutive failed `POST /api/admin/login` attempts with synthetic `X-Forwarded-For: 198.51.100.42`.
   - Observed: Tries 1–2 returned `401`; Try 3 triggered `Retry-After: 5` (`"Login paused for 5 seconds."`); Tries 4–5 returned `429` (`Retry-After: 5`) blocking further guesses until cooldown expires.
3. **Unauthenticated Session Check & Cache Headers**:
   - Request: `POST /api/admin/verify-session` without cookie or Bearer token; `GET /api/admin/passcode-status`.
   - Observed: `verify-session` returned `401 {"valid":false}` with `Cache-Control: no-store, no-cache, must-revalidate, private`, `X-Content-Type-Options: nosniff`, and no `X-Frame-Options` conflict.
4. **Booking Validation & Path-Traversal/Past-Date Rejection**:
   - Request: `POST /api/bookings/validate-slot` with valid future slot -> `HTTP 200 {"valid":true}`.
   - Request: Past date `2020-01-01` -> `HTTP 400 {"valid":false,"error":"Appointments cannot be booked in the past."}`.
   - Request: Invalid `serviceId: "../bad/id"` -> `HTTP 400 {"valid":false,"error":"Selected service identifier is invalid."}`.
5. **Gemini AI Server Proxy & Validation**:
   - Request: `POST /api/assistant/chat` with whitespace-only prompt -> `HTTP 400`.
   - Request: `POST /api/assistant/chat` with `"Recommend a low maintenance fade"` -> `HTTP 200` returning grounded style guidance with zero phone number or API key leakage.
6. **Firestore Security Rules Linting & Live Deployment**:
   - Executed `npx eslint firestore.rules` (`0` errors/warnings) and deployed `firestore.rules` to project `skilled-airfoil-9klwk` (`ai-studio-90fff4d6-69c9-4bc3-bd98-ea2d7070653e`).
