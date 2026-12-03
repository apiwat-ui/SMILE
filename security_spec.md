# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
- `/users/{userId}` documents contain verified Gmail PII (`email`) and user-owned app settings (`displayName`, `avatarColor`, `lightingMode`, `labelMode`, `musicEnabled`, `lastSpotX/Y/Z/Yaw`).
- Only an authenticated user with `request.auth.token.email_verified == true` and `request.auth.uid == userId` may `get`, `list`, `create`, or `update` their own `/users/{userId}` document.
- Cross-user reads (`get` or `list`) on `/users` are unconditionally denied to guarantee zero PII leakage.
- Every document write MUST pass `isValidUserProfile(incoming())`, enforcing strict key allowlisting (`hasAll` + `hasOnly`), string length bounds, numeric bounds, valid `enum` allowlists, path-UID identity binding (`uid == userId == request.auth.uid`), email binding (`email == request.auth.token.email`), immutable `uid`, `email`, and `createdAt` on updates, and server-verified timestamps (`request.time`).
- All non-declared paths are caught by the default-deny rule `match /{document=**} { allow read, write: if false; }`.

## 2. Adversarial "Dirty Dozen" Payloads (All MUST Return PERMISSION_DENIED)
1. Unauthenticated read or write on `/users/userA`.
2. Unverified email claim (`request.auth.token.email_verified == false`) trying to create or update `/users/userA`.
3. Cross-user read: `userB` attempting `getDoc(/users/userA)` or `getDocs(collection(db, 'users'))`.
4. Identity spoofing on create: `userA` writing `/users/userB` or setting `uid: "userB"` inside `/users/userA`.
5. Email spoofing on create: `userA` setting `email: "victim@gmail.com"` instead of `request.auth.token.email`.
6. Ghost / shadow field injection: `userA` adding `isAdmin: true` or `role: "superadmin"` on create or update.
7. Oversized `displayName` (> 32 chars) or empty `displayName` (`""`).
8. Invalid `avatarColor` integer not present in `PLAYER_ACCENT_PALETTE`.
9. Invalid `lightingMode` (`"apocalypse"`) or `labelMode` (`"debug"`).
10. Out-of-bounds world coordinates (`lastSpotX: 99999` or `lastSpotY: -500`).
11. Client-forged `createdAt` or `updatedAt` timestamp not equal to `request.time`.
12. Mutating immutable `createdAt`, `uid`, or `email` during an update.
