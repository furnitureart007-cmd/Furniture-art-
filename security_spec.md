# Security Specification — Furniture Art

## 1. Data Invariants
1. **Catalog Integrity**: Only verified administrators (`isAdmin()`) may create, update, or delete `/products`, `/categories`, `/banners`, and `/coupons`.
2. **PII Isolation**: `/users/{userId}` and `/users/{userId}/addresses/{addressId}` contain customer PII and are strictly readable/writable only by the owning verified user (`request.auth.uid == userId && request.auth.token.email_verified == true`) or an admin.
3. **Order Ownership & Atomicity**: An order in `/orders/{orderId}` can only be created by a verified user with `userId == request.auth.uid`, initial `status == 'pending'`, and server timestamp `createdAt == request.time`. Line items in `/orders/{orderId}/items/{itemId}` enforce the Master Gate by verifying the parent order's `userId` matches `request.auth.uid` (or `existsAfter`/`getAfter` for atomic batched creation).
4. **Terminal State Locking**: Once an order reaches a terminal status (`delivered` or `cancelled`), customers cannot modify it; only an admin can transition order statuses.
5. **No Self-Assigned Roles**: Users cannot write to `/admins/{uid}` or inject admin claims into `/users/{userId}`.
6. **Review Authenticity**: Reviews in `/reviews/{reviewId}` require `userId == request.auth.uid` and valid referenced `exists(/databases/$(database)/documents/products/$(incoming().productId))`.
7. **Secure List Queries**: `allow list` on `/orders`, `/inquiries`, and `/newsletter` strictly checks `resource.data.userId == request.auth.uid || isAdmin()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Product Mutation**: Anonymous write to `/products/walnut-sofa` -> `PERMISSION_DENIED`.
2. **Non-Admin Product Price Tampering**: Signed-in customer updates `pricePkr: 1` on `/products/walnut-sofa` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on User Profile**: Customer includes `isAdmin: true` in `/users/{uid}` create/update -> `PERMISSION_DENIED` (blocked by `keys().hasOnly(...)`).
4. **Cross-User PII Read**: Customer A calls `getDoc('/users/customerB')` -> `PERMISSION_DENIED`.
5. **Cross-User Order List Scrape**: Customer A runs `getDocs(collection(db, 'orders'))` without owner filter -> `PERMISSION_DENIED`.
6. **Order Status Shortcutting**: Customer creates `/orders/order1` with `status: 'delivered'` instead of `'pending'` -> `PERMISSION_DENIED`.
7. **Order Total / Status Tampering After Creation**: Customer updates `/orders/order1` with `totalPkr: 0` or `status: 'confirmed'` -> `PERMISSION_DENIED`.
8. **Orphaned Order Item Injection**: Customer writes `/orders/nonExistentOrder/items/item1` -> `PERMISSION_DENIED`.
9. **Fake Timestamp Forgery**: Customer creates `/orders/order1` with backdated `createdAt` (`!== request.time`) -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Client attempts to create `/reviews/bad$id*with#symbols` or 1.5KB ID -> `PERMISSION_DENIED` (`isValidId` guard).
11. **Unverified Email Spoofing**: User with `email: 'furnitureart007@gmail.com'` and `email_verified: false` attempts admin write -> `PERMISSION_DENIED`.
12. **Privilege Escalation on Admins Collection**: Non-admin user attempts `setDoc('/admins/{uid}', { role: 'admin' })` -> `PERMISSION_DENIED`.
