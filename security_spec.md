# Security Specification — Portal RISET STIKES Andalusia

## 1. Data Invariants
1. **Owner Isolation (Single-Lecturer PII & Records)**: Every `users/{userId}` document and every record in `proposals`, `books`, `publications`, `recognitions`, `reviews`, and `tickets` must carry `ownerId == request.auth.uid` on creation and cannot change `ownerId` on update.
2. **Email Verification Gate**: All authenticated writes require `request.auth.token.email_verified == true`.
3. **Immutable Timestamps & Keys**: `createdAt` must equal `request.time` on create and remain unchanged on update. `updatedAt` must equal `request.time` on create and update.
4. **Master Gate on Subcollections**: `/tickets/{ticketId}/messages/{messageId}` always checks the parent `/tickets/{ticketId}` document via `get()` to confirm ownership or admin access before allowing read or create.
5. **Bounded Schema & Anti-Shadow-Fields**: Every create enforces exact `keys().hasAll(...)` and `keys().hasOnly(...)`. Every update enforces `isValid[Entity](incoming())` and `incoming().diff(existing()).affectedKeys().hasOnly(...)`.
6. **ID Poisoning Prevention**: Single-document operations validate document path IDs with `isValidId(id)` (`^[a-zA-Z0-9_\\-]+$`, length `<= 128`).
7. **Admin Privilege Protection**: No client can write to `/admins/{userId}` or elevate `role` on `/users/{userId}`. Admin checks verify `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or verified bootstrap email.
8. **Secure List Queries**: Every `allow list` rule enforces `resource.data.ownerId == request.auth.uid || isAdmin()`. Never rely on client filters alone.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Identity Spoofing on Proposal Create**: `{ "ownerId": "other_uid", "kind": "penelitian", ... }`
2. **Shadow Field Injection**: `{ "ownerId": "<uid>", "isAdmin": true, "extraFlag": 1, ... }`
3. **Unverified Email Write**: Auth token with `email_verified: false` creating `/proposals/p1`.
4. **Client Timestamp Forgery**: `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()`.
5. **ID Poisoning**: Document path `/proposals/` + 500-char string with spaces or slashes.
6. **Cross-Tenant List Query**: Querying `collection('proposals')` without `where('ownerId', '==', uid)`.
7. **PII Read Leak**: User B calling `get('/users/<userA_uid>')`.
8. **Owner Reassignment Update**: Updating `/books/b1` with `{ "ownerId": "attacker_uid" }`.
9. **Value Poisoning on Update**: Updating `/publications/pub1` setting `judul` to a 5,000-char string or boolean.
10. **Role Self-Escalation**: Creating or updating `/users/<uid>` with `role: "SuperAdmin"`.
11. **Orphaned / Cross-User Ticket Message**: User B writing to `/tickets/<userA_ticketId>/messages/m1`.
12. **Terminal State Overwrite on Completed Review**: Updating `/reviews/r1` when `existing().status == 'selesai'` as non-admin.
