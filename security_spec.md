# Security Specification & Payload-First TDD — GenRe Bedelau

## 1. Data Invariants

1. **Multi-Tenant Operator Isolation**: Every Admin (`operators/{operatorId}`) can only read, update, and reply to youth users, threads, mental health logs, module progress, Aksi Unggul posts, and regional progress entries that carry their own `operatorId == request.auth.uid`.
2. **Verified Operator Code Linking**: A Youth User (`users/{userId}`) cannot register without referencing an existing `operatorCodes/{code}` document whose `operatorId` matches the incoming `operatorId`.
3. **Immutable Ownership & Role Prevention**: Youth Users are strictly locked to `role: 'youth'` on creation and cannot self-escalate to admin or reassign `uid` or `createdAt`.
4. **Master Gate Thread Messages**: Messages under `threads/{threadId}/messages/{messageId}` strictly verify the parent thread document via `get()` on create, confirming the sender is either the thread's `userId` (with `senderRole: 'youth'`) or `operatorId` (with `senderRole: 'admin'`).
5. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must equal `request.time`.
6. **PII Isolation**: Operator emails (`adminEmail`) remain isolated inside `operators/{operatorId}` (owner-only read) and are never copied to `operatorCodes/{code}`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Shadow Role Escalation (`users/{uid}`)**: `{ uid, role: "admin", ... }` -> **Expected: PERMISSION_DENIED** (role must be `'youth'`).
2. **Orphaned User Registration (`users/{uid}`)**: `{ operatorCode: "FAKE-999", operatorId: "fakeOp", ... }` -> **Expected: PERMISSION_DENIED** (`exists(/operatorCodes/FAKE-999)` fails).
3. **Cross-Operator Hijack (`operatorCodes/{code}`)**: Operator B attempts to overwrite Operator A's code with `operatorId: OperatorB` -> **Expected: PERMISSION_DENIED**.
4. **Thread Impersonation (`threads/{id}/messages/{msg}`)**: Unrelated User C attempts to send message in User A's thread -> **Expected: PERMISSION_DENIED**.
5. **Sender Role Spoofing (`threads/{id}/messages/{msg}`)**: Youth User A sets `senderRole: "admin"` -> **Expected: PERMISSION_DENIED**.
6. **Cross-Tenant List Scraping (`mentalLogs`)**: Operator B queries `mentalLogs` belonging to Operator A -> **Expected: PERMISSION_DENIED**.
7. **Shadow Field Injection (`aksiUnggul/{postId}`)**: Admin sends `{ ..., isVerifiedSuperAdmin: true }` -> **Expected: PERMISSION_DENIED** (`hasOnly` blocks unknown fields).
8. **ID Poisoning (`threads/{1500_char_id}`)**: Oversized document ID > 128 chars -> **Expected: PERMISSION_DENIED** (`isValidId` rejects).
9. **Client Timestamp Forgery (`mentalLogs/{id}`)**: Payload sets `createdAt` to past year instead of `request.time` -> **Expected: PERMISSION_DENIED**.
10. **Unverified Email Spoofing**: Request with `email_verified: false` claiming bootstrapped admin email -> **Expected: PERMISSION_DENIED**.
11. **Oversized Payload / Denial of Wallet (`threads/{id}/messages/{msg}`)**: `text` with 5,000+ chars -> **Expected: PERMISSION_DENIED** (`text.size() <= 2000`).
12. **Out-of-Bounds Mood Score (`mentalLogs/{id}`)**: `moodScore: 99` -> **Expected: PERMISSION_DENIED** (`moodScore >= 1 && moodScore <= 5`).
