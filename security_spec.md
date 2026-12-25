# Wishora Security Specification

## 1. Data Invariants
- Every user profile at `/users/{userId}` can only be read or written by the matching authenticated owner (`request.auth.uid == userId`) or a verified admin.
- Users cannot self-assign `plan: "premium"` or `plan: "pro"` on creation or update; plan changes are restricted to admins/backend.
- Every card at `/cards/{cardId}` is strictly owned by `ownerId == request.auth.uid`; `ownerId` and `createdAt` are immutable after creation.
- Draft cards at `/cards/{cardId}` are never publicly readable or listable by other users.
- Published cards exposed via `/publicCards/{slug}` allow single-document `get` by exact slug so guests can view invitations without signing in, while blocking collection `list` scraping by non-owners.
- Guest RSVPs at `/publicCards/{slug}/rsvps/{rsvpId}` allow creation only when the parent `/publicCards/{slug}` exists, and restrict reading/listing/deleting strictly to the card owner or verified admin.
- Subscriptions, transactions, categories, templates, platformSettings, and adminLogs cannot be modified by standard users.

## 2. Adversarial Test Cases (Dirty Dozen)
1. Unauthenticated read of `/users/alice` -> Denied.
2. Authenticated user Bob reading `/users/alice` (PII email exposure) -> Denied.
3. User creating `/users/alice` with `plan: "pro"` (self-elevation) -> Denied.
4. User updating `/users/alice` with extra ghost field `isAdmin: true` -> Denied.
5. User spoofing admin email with `email_verified: false` -> Denied.
6. User creating `/cards/card1` with `ownerId: "victim"` -> Denied.
7. Non-owner updating or deleting `/cards/card1` -> Denied.
8. User injecting a 2,000-character document ID on `/cards/{cardId}` -> Denied.
9. User mutating `createdAt` or `ownerId` on `/cards/card1` update -> Denied.
10. Anonymous client running collection `list` on `/publicCards` to scrape private links -> Denied.
11. Anonymous client reading guest RSVP names/messages on `/publicCards/slug/rsvps` -> Denied.
12. Standard user writing directly to `/subscriptions/alice` or `/transactions/tx1` -> Denied.
