# SRKDOST Barber Studio — Firestore Security Specification

## 1. Data Invariants
1. **PII Isolation**: Customer names, mobile numbers, notes (`bookings/{bookingCode}`), and contact inquiries (`contact_messages/{messageId}`) are readable and listable **only** by verified administrators (`isAdmin()`).
2. **Atomic Double-Booking Prevention**: Every booking write MUST atomically create `bookings/{bookingCode}`, `booked_slots/{slotKey}`, and `booking_status/{bookingCode}` in a single batch/transaction enforced by `existsAfter()` and `!exists()` checks.
3. **Server Timestamp Integrity**: `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
4. **Admin Verification**: `isAdmin()` strictly requires `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped owner email (`maliklakshya30@gmail.com`) or a matching `admins/{uid}` record.
5. **No Blanket List on Sensitive Collections**: `bookings`, `contact_messages`, and `booking_status` reject unauthenticated `list` queries.
6. **Terminal Status Locking**: Non-admin customer reschedule/cancel requests on `booking_status/{bookingCode}` are rejected once status reaches `Completed`, `Cancelled`, or `Rejected`.

## 2. Adversarial Test Vectors ("Dirty Dozen")
1. Unauthenticated `list` on `/bookings` -> PERMISSION_DENIED.
2. Unauthenticated `get` on `/bookings/SRK-123456` -> PERMISSION_DENIED.
3. Unauthenticated `list` on `/contact_messages` -> PERMISSION_DENIED.
4. Unauthenticated `list` on `/booking_status` -> PERMISSION_DENIED.
5. Creating a booking with spoofed `status: "Completed"` -> PERMISSION_DENIED.
6. Creating a booking without an atomic `booked_slots/{slotKey}` write -> PERMISSION_DENIED.
7. Creating a booking with client-forged `createdAt` timestamp -> PERMISSION_DENIED.
8. Injecting a shadow field (`isAdmin: true`) onto `/bookings` or `/contact_messages` -> PERMISSION_DENIED.
9. Non-admin updating `/haircuts/{id}` or `/services/{id}` -> PERMISSION_DENIED.
10. Unverified email claim spoofing admin email (`email_verified: false`) -> PERMISSION_DENIED.
11. Customer trying to modify `date` or `status` directly on `/booking_status/{code}` -> PERMISSION_DENIED.
12. Oversized 1MB payload or invalid ID format (`../etc/passwd`) -> PERMISSION_DENIED.
