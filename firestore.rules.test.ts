/**
 * Security Rules Verification Suite (Dirty Dozen Invariants)
 * Verifies identity, integrity, PII isolation, and state-machine constraints
 * corresponding to firestore.rules and security_spec.md.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Product Mutation',
    path: '/products/walnut-sofa',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { name: 'Hacked Sofa', pricePkr: 1 },
  },
  {
    id: 2,
    name: 'Non-Admin Product Price Tampering',
    path: '/products/walnut-sofa',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { pricePkr: 1 },
  },
  {
    id: 3,
    name: 'Shadow Field Injection on User Profile',
    path: '/users/user_123',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'user_123', displayName: 'Attacker', email: 'a@b.com', wishlist: [], isAdmin: true },
  },
  {
    id: 4,
    name: 'Cross-User PII Read',
    path: '/users/customer_b',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Cross-User Order List Scrape',
    path: '/orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Order Status Shortcutting',
    path: '/orders/order_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'delivered' },
  },
  {
    id: 7,
    name: 'Order Total Tampering After Creation',
    path: '/orders/order_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { totalPkr: 0 },
  },
  {
    id: 8,
    name: 'Orphaned Order Item Injection',
    path: '/orders/nonexistent/items/item_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { orderId: 'nonexistent', productId: 'walnut-sofa', quantity: 1 },
  },
  {
    id: 9,
    name: 'Fake Timestamp Forgery',
    path: '/orders/order_2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 10,
    name: 'ID Poisoning',
    path: '/reviews/bad$id*with#symbols',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'bad$id*with#symbols' },
  },
  {
    id: 11,
    name: 'Unverified Email Spoofing',
    path: '/products/spoofed',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'spoofed', name: 'Spoofed' },
  },
  {
    id: 12,
    name: 'Privilege Escalation on Admins Collection',
    path: '/admins/user_123',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'user_123', role: 'admin' },
  },
];
