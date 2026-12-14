# KSG DI DON Studio Admin — Firestore Security Specification

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any path outside explicitly declared collections is denied (`allow read, write: if false`).
2. **Verified Admin Identity**: Admin privileges require `request.auth != null && request.auth.token.email_verified == true` AND either bootstrapped email (`chumanidolweni@gmail.com`) or membership in `/admins/{uid}`. Unverified emails can never gain admin access.
3. **Zero Privilege Escalation**: Non-admin users can never write to `/admins/{uid}` or mutate public catalog collections (`/tracks`, `/shows`, `/merch`, `/articles`).
4. **Strict PII Isolation**: Collections storing visitor emails or personal details (`/bookings`, `/ticketOrders`, `/merchOrders`, `/subscribers`) forbid ALL public `get`, `list`, `update`, and `delete` operations. Only verified admins may read, triage, or delete PII records.
5. **Public Submission Hardening**: Public visitors may `create` documents in `/bookings`, `/ticketOrders`, `/merchOrders`, `/subscribers`, and `/articles/{articleId}/comments` ONLY when every field matches strict schema types, maxLength limits, email regex, initial status locks (`new` / `confirmed` / `reserved`), `hasOnly` key allowlists (no shadow fields), and server timestamp equality (`request.time`).
6. **Master Gate & Parent Integrity**: Comments in `/articles/{articleId}/comments/{commentId}` require the parent `/articles/{articleId}` document to exist via `exists(...)`.
7. **Immortal Fields & Terminal States**: `createdAt` is immutable on updates. Terminal statuses (`archived`, `cancelled`) cannot be overwritten by non-admins; verified admins retain an explicit override to correct mistakes.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Admin Email Spoof**: Auth token has `email: "chumanidolweni@gmail.com"` with `email_verified: false` attempting `list` on `/bookings` -> **DENIED**.
2. **Self-Assigned Admin Escalation**: Regular authenticated user attempting `create` on `/admins/{uid}` -> **DENIED**.
3. **PII Read Leak on Bookings**: Authenticated non-admin attempting `get` or `list` on `/bookings` -> **DENIED**.
4. **PII Read Leak on Ticket Orders**: Unauthenticated or non-admin user attempting `list` on `/ticketOrders` -> **DENIED**.
5. **PII Read Leak on Merch Orders**: Non-admin attempting `get` on `/merchOrders/{id}` -> **DENIED**.
6. **PII Read Leak on Subscribers**: Non-admin attempting `list` on `/subscribers` -> **DENIED**.
7. **Shadow Field Injection on Booking Create**: Public visitor submits valid booking payload plus ghost field `isVip: true` -> **DENIED** by `hasOnly`.
8. **Status Shortcutting on Booking Create**: Public visitor submits booking with `status: "confirmed"` instead of `"new"` -> **DENIED**.
9. **Forged Timestamp on Subscriber Create**: Public visitor submits subscriber with client-backdated `createdAt` (`!= request.time`) -> **DENIED**.
10. **ID Poisoning Attack**: Attacker submits a 200-character or invalid-symbol document ID (`/bookings/../../evil$id`) -> **DENIED** by `isValidId`.
11. **Value Poisoning / Denial-of-Wallet**: Public visitor sends a 10KB string into `bookings.message` (limit 2000) or negative `quantity: -5` in `ticketOrders` -> **DENIED** by `isValid*` size/range checks.
12. **Orphaned Comment Write**: Visitor attempts to create a comment under `/articles/nonexistent-id/comments/c1` -> **DENIED** by parent `exists()` Master Gate.
