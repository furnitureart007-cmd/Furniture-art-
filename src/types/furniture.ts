export type CategoryName =
  | 'Living Room'
  | 'Bedroom'
  | 'Dining Room'
  | 'Office Furniture'
  | 'Sofas'
  | 'Beds'
  | 'Wardrobes'
  | 'Dressing Tables'
  | 'Dining Tables'
  | 'Chairs'
  | 'Coffee Tables'
  | 'TV Units'
  | 'Cabinets'
  | 'Custom Furniture';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'crafting'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cod' | 'bank_transfer';

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: CategoryName | string;
  collection: string;
  pricePkr: number;
  discountPercent: number;
  stock: number;
  material: string;
  dimensions: string;
  colors: string[];
  finishes: string[];
  images: string[];
  description: string;
  deliveryInfo: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  ratingAvg: number;
  reviewCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CategoryItem {
  id: string;
  name: CategoryName | string;
  slug: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  defaultCity?: string;
  defaultAddress?: string;
  defaultPostalCode?: string;
  wishlist: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavedAddress {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
  createdAt?: unknown;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  subtotalPkr: number;
  discountPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  status: OrderStatus;
  itemsCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderLineItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  unitPricePkr: number;
  quantity: number;
  selectedColor: string;
  selectedFinish: string;
  imageUrl: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTarget: string;
  imageUrl: string;
  placement: 'hero' | 'promo' | 'offer';
  isActive: boolean;
  updatedAt?: unknown;
}

export interface Inquiry {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'replied' | 'closed';
  createdAt?: unknown;
}

export interface ShowroomInfo {
  id: string;
  title: string;
  address: string;
  mapsQuery: string;
  phone: string;
  email: string;
  hours: string;
  caption: string;
  bankTitle?: string;
  bankName?: string;
  bankAccount?: string;
  updatedAt?: unknown;
}

export interface LookbookConfig {
  id: string;
  heading: string;
  subtitle: string;
  imageUrl: string;
  pin1Label: string;
  pin1ProductId: string;
  pin1X: number;
  pin1Y: number;
  pin2Label: string;
  pin2ProductId: string;
  pin2X: number;
  pin2Y: number;
  pin3Label: string;
  pin3ProductId: string;
  pin3X: number;
  pin3Y: number;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  selectedColor: string;
  selectedFinish: string;
}

export type AppPage =
  | 'home'
  | 'shop'
  | 'categories'
  | 'collections'
  | 'product'
  | 'checkout'
  | 'order-confirmation'
  | 'account'
  | 'admin'
  | 'about'
  | 'contact'
  | 'track-order'
  | 'faq'
  | 'privacy-policy'
  | 'terms'
  | 'return-policy'
  | 'shipping-policy';
