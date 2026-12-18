# Wedding RSVP Security Specification

## 1. Data Invariants
1. **Strict Public-Write / Host-Read Isolation**: Anyone may submit an RSVP (`create`), but guest PII (`email`, `fullName`, `notes`) can only be read (`get`, `list`), updated, or deleted by an authenticated host whose email is verified (`request.auth.token.email_verified == true`) and matches the bootstrapped host email or exists in `/admins/{uid}`.
2. **Closed Schema Enforcement**: Every `/rsvps/{rsvpId}` document must contain strictly the 6 declared fields (`fullName`, `email`, `attending`, `guestCount`, `notes`, `submittedAt`) with zero shadow/extra keys.
3. **Attendance Count Coupling**: If `attending == "yes"`, `guestCount` must be an integer between `1` and `6`. If `attending == "no"`, `guestCount` must be `0`.
4. **Temporal Integrity**: `submittedAt` must equal Firestore `request.time` on creation and is immutable on update.
5. **Path Hardening**: All document IDs (`rsvpId`, `userId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters long.
6. **Zero Self-Assigned Privileges**: Clients can never write to `/admins/{userId}`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection**: `{ fullName: "A", email: "a@b.co", attending: "yes", guestCount: 1, notes: "", submittedAt: serverTimestamp, isAdmin: true }` → DENIED (`hasOnly`).
2. **Unverified Host Spoof**: Auth token with `email: "khantlynn2012@gmail.com"`, `email_verified: false` reading `/rsvps` → DENIED (`email_verified == true`).
3. **Public PII Enumeration**: Unauthenticated or non-host signed-in user calling `list` or `get` on `/rsvps` → DENIED (`isHost()`).
4. **Negative / Over-Limit Guest Count**: `{ attending: "yes", guestCount: 99 }` or `{ attending: "yes", guestCount: 0 }` → DENIED (`1..6`).
5. **Declined With Guests**: `{ attending: "no", guestCount: 2 }` → DENIED (`guestCount == 0`).
6. **Forged Client Timestamp**: `{ submittedAt: "2020-01-01T00:00:00Z" }` → DENIED (`== request.time`).
7. **Oversized Name / Notes Bomb**: `fullName.size() == 500` or `notes.size() == 5000` → DENIED (size limits `<= 100`, `<= 300`).
8. **Malformed Email**: `{ email: "not-an-email" }` → DENIED (email regex).
9. **Path ID Poisoning**: Document ID containing spaces, slashes, or 200+ characters → DENIED (`isValidId`).
10. **Host Self-Registration**: Authenticated non-host calling `setDoc('/admins/{uid}', { email, role: 'host' })` → DENIED (`allow write: if false`).
11. **Value Poisoning on Update**: Host updating `guestCount` to `"two"` or `attending` to `"maybe"` → DENIED (`isValidRsvp(incoming())`).
12. **Immutable Timestamp Tampering**: Host modifying `submittedAt` during `update` → DENIED (`incoming().submittedAt == existing().submittedAt` & `affectedKeys().hasOnly`).
