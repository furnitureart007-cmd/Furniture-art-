import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  IMG_HERO,
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from '../data/catalogSeed';
import {
  AppPage,
  Banner,
  CartItem,
  CategoryItem,
  Inquiry,
  LookbookConfig,
  Order,
  OrderLineItem,
  OrderStatus,
  PaymentMethod,
  Product,
  Review,
  SavedAddress,
  ShowroomInfo,
  UserProfile,
} from '../types/furniture';
import { calculateDeliveryFeePkr, getEffectivePricePkr, sanitizeId } from '../lib/format';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface CheckoutInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
}

interface StoreContextValue {
  page: AppPage;
  navigate: (page: AppPage, options?: { productSlug?: string; category?: string; collection?: string; orderNumber?: string }) => void;
  selectedProductSlug: string | null;
  activeCategoryFilter: string;
  activeCollectionFilter: string;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  setActiveCategoryFilter: (c: string) => void;
  setActiveCollectionFilter: (c: string) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  compareModalOpen: boolean;
  setCompareModalOpen: (open: boolean) => void;
  compareIds: string[];
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  recentlyViewedIds: string[];
  recordRecentlyViewed: (productId: string) => void;

  // Data
  products: Product[];
  categories: CategoryItem[];
  banners: Banner[];
  reviews: Review[];
  catalogLoading: boolean;

  // Auth & User
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  savedAddresses: SavedAddress[];
  userOrders: Order[];
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthUser: () => Promise<boolean>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
  addSavedAddress: (addr: Omit<SavedAddress, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  deleteSavedAddress: (id: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;

  // Direct Order & Checkout
  cart: CartItem[];
  cartSubtotalPkr: number;
  buyNow: (product: Product, quantity?: number, selectedColor?: string, selectedFinish?: string) => void;
  updateCartQty: (productId: string, selectedColor: string, selectedFinish: string, qty: number) => void;
  removeFromCart: (productId: string, selectedColor: string, selectedFinish: string) => void;
  clearCart: () => void;
  placeOrder: (input: CheckoutInput) => Promise<{ order: Order; items: OrderLineItem[] }>;
  lastConfirmedOrder: { order: Order; items: OrderLineItem[] } | null;
  fetchOrderItems: (orderId: string) => Promise<OrderLineItem[]>;
  cancelOwnOrder: (orderId: string) => Promise<void>;

  // Customer Interactions
  submitReview: (productId: string, rating: number, comment: string) => Promise<void>;
  submitInquiry: (input: { name: string; email: string; phone: string; subject: string; message: string }) => Promise<void>;
  subscribeNewsletter: (email: string) => Promise<void>;

  // Admin
  adminOrders: Order[];
  adminCustomers: UserProfile[];
  adminInquiries: Inquiry[];
  loadAdminData: () => Promise<void>;
  seedCatalogToFirestore: () => Promise<void>;
  upsertProduct: (product: Omit<Product, 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  upsertCategory: (cat: CategoryItem) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  upsertBanner: (banner: Banner) => Promise<void>;
  deleteBanner: (id: string) => Promise<void>;
  moderateReview: (reviewId: string, isApproved: boolean) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  updateInquiryStatus: (id: string, status: 'new' | 'replied' | 'closed') => Promise<void>;
  showroomInfo: ShowroomInfo;
  upsertShowroomInfo: (info: Omit<ShowroomInfo, 'id' | 'updatedAt'>) => Promise<void>;
  lookbookConfig: LookbookConfig;
  upsertLookbookConfig: (cfg: Omit<LookbookConfig, 'id' | 'updatedAt'>) => Promise<void>;

  // Notifications
  toasts: ToastMessage[];
  notify: (text: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LS_CART = 'fa_cart_v1';
const LS_WISHLIST = 'fa_wishlist_v1';
const LS_RECENT = 'fa_recent_v1';
const LS_COMPARE = 'fa_compare_v1';

const DEFAULT_SHOWROOM_INFO: ShowroomInfo = {
  id: 'showroom',
  title: 'Jhang Furniture Art',
  address: 'Near Jamia Mahmoodia, Jhang, Punjab, Pakistan · 31°15\'38.3"N 72°20\'30.1"E',
  mapsQuery: '31°15\'38.3"N 72°20\'30.1"E',
  phone: '+92 300 8459210',
  email: 'concierge@furnitureart.pk',
  hours: 'Monday – Saturday: 11:00 AM – 9:00 PM · Sunday: 1:00 PM – 8:00 PM',
  caption: 'Near Jamia Mahmoodia, Jhang, Punjab · Private Showroom Consultations Available',
  bankTitle: 'Furniture Art (Pvt) Ltd',
  bankName: 'Meezan Bank Jhang Branch, Punjab',
  bankAccount: 'PK42MEZN0002140105589123',
};

const DEFAULT_LOOKBOOK_CONFIG: LookbookConfig = {
  id: 'main',
  heading: 'Shop the Living Sanctuary',
  subtitle: 'Click any numbered pin to inspect the furniture piece and price',
  imageUrl: IMG_HERO,
  pin1Label: 'Signature Sofa',
  pin1ProductId: 'gulberg-curved-walnut-sofa',
  pin1X: 60,
  pin1Y: 72,
  pin2Label: 'Accent Lounge Chair',
  pin2ProductId: 'noor-sculpted-lounge-chair',
  pin2X: 18,
  pin2Y: 76,
  pin3Label: 'Travertine Table',
  pin3ProductId: 'shalimar-travertine-coffee-table',
  pin3X: 43,
  pin3Y: 86,
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [page, setPage] = useState<AppPage>('home');
  const [selectedProductSlug, setSelectedProductSlug] = useState<string | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('All');
  const [activeCollectionFilter, setActiveCollectionFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [compareModalOpen, setCompareModalOpen] = useState<boolean>(false);

  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(SEED_CATEGORIES);
  const [banners, setBanners] = useState<Banner[]>(SEED_BANNERS);
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  const [showroomInfo, setShowroomInfo] = useState<ShowroomInfo>(DEFAULT_SHOWROOM_INFO);
  const [lookbookConfig, setLookbookConfig] = useState<LookbookConfig>(DEFAULT_LOOKBOOK_CONFIG);
  const [catalogLoading, setCatalogLoading] = useState<boolean>(true);

  const [authReady, setAuthReady] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<{ order: Order; items: OrderLineItem[] } | null>(null);

  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [adminCustomers, setAdminCustomers] = useState<UserProfile[]>([]);
  const [adminInquiries, setAdminInquiries] = useState<Inquiry[]>([]);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(LS_CART);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [localWishlist, setLocalWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LS_WISHLIST);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LS_RECENT);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LS_COMPARE);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const notify = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_CART, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_RECENT, JSON.stringify(recentlyViewedIds));
    } catch {
      // ignore
    }
  }, [recentlyViewedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_COMPARE, JSON.stringify(compareIds));
    } catch {
      // ignore
    }
  }, [compareIds]);

  const navigate = useCallback(
    (
      nextPage: AppPage,
      options?: { productSlug?: string; category?: string; collection?: string; orderNumber?: string },
    ) => {
      if (options?.productSlug) {
        setSelectedProductSlug(options.productSlug);
      }
      if (options?.category !== undefined) {
        setActiveCategoryFilter(options.category);
      }
      if (options?.collection !== undefined) {
        setActiveCollectionFilter(options.collection);
      }
      setPage(nextPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const loadPublicCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [prodSnap, catSnap, banSnap, revSnap, showroomSnap, lookbookSnap] = await Promise.all([
        getDocs(query(collection(db, 'products'), where('pricePkr', '>=', 0), limit(60))),
        getDocs(query(collection(db, 'categories'), where('isActive', '==', true), limit(30))),
        getDocs(query(collection(db, 'banners'), where('isActive', '==', true), limit(20))),
        getDocs(query(collection(db, 'reviews'), where('isApproved', '==', true), limit(50))),
        getDoc(doc(db, 'settings', 'showroom')).catch(() => null),
        getDoc(doc(db, 'lookbook', 'main')).catch(() => null),
      ]);

      if (!prodSnap.empty) {
        const dbProds = prodSnap.docs.map((d) => d.data() as Product);
        // Merge Firestore items first, plus any unseeded baseline items for seamless navigation
        const dbIds = new Set(dbProds.map((p) => p.id));
        const merged = [...dbProds, ...SEED_PRODUCTS.filter((p) => !dbIds.has(p.id))];
        setProducts(merged);
      }

      if (!catSnap.empty) {
        const dbCats = catSnap.docs.map((d) => d.data() as CategoryItem).sort((a, b) => a.displayOrder - b.displayOrder);
        const catIds = new Set(dbCats.map((c) => c.id));
        setCategories([...dbCats, ...SEED_CATEGORIES.filter((c) => !catIds.has(c.id))]);
      }

      if (!banSnap.empty) {
        setBanners(banSnap.docs.map((d) => d.data() as Banner));
      }

      if (!revSnap.empty) {
        const dbRevs = revSnap.docs.map((d) => d.data() as Review);
        const revIds = new Set(dbRevs.map((r) => r.id));
        setReviews([...dbRevs, ...SEED_REVIEWS.filter((r) => !revIds.has(r.id))]);
      }

      if (showroomSnap && showroomSnap.exists()) {
        setShowroomInfo({ ...DEFAULT_SHOWROOM_INFO, ...(showroomSnap.data() as ShowroomInfo) });
      }

      if (lookbookSnap && lookbookSnap.exists()) {
        setLookbookConfig({ ...DEFAULT_LOOKBOOK_CONFIG, ...(lookbookSnap.data() as LookbookConfig) });
      }
    } catch (error) {
      console.warn('Public catalog sync fell back to curated local showroom data:', error);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicCatalog();
  }, [loadPublicCatalog]);

  // Auth State & Profile Sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAdmin(false);
        setUserProfile({
          uid: 'guest',
          displayName: 'Guest',
          email: '',
          wishlist: localWishlist,
        });
        setSavedAddresses([]);
        setUserOrders([]);
        setAuthReady(true);
        return;
      }

      try {
        let adminFlag = currentUser.email === ADMIN_EMAIL && currentUser.emailVerified;
        if (!adminFlag) {
          const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
          if (adminDoc.exists() && currentUser.emailVerified) {
            adminFlag = true;
          }
        }
        setIsAdmin(adminFlag);

        // Load or create user profile when email is verified
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const prof = userSnap.data() as UserProfile;
          setUserProfile(prof);
        } else if (currentUser.emailVerified) {
          const newProfile: UserProfile = {
            uid: currentUser.uid,
            displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Valued Client',
            email: currentUser.email || '',
            wishlist: localWishlist.slice(0, 50),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          setUserProfile(newProfile);
        }

        // Load saved addresses & orders
        const [addrSnap, ordSnap] = await Promise.all([
          getDocs(query(collection(db, `users/${currentUser.uid}/addresses`), limit(20))),
          getDocs(
            query(
              collection(db, 'orders'),
              where('userId', '==', currentUser.uid),
              orderBy('createdAt', 'desc'),
              limit(30),
            ),
          ).catch(async () => {
            // Fallback without orderBy if composite index isn't built yet
            return getDocs(query(collection(db, 'orders'), where('userId', '==', currentUser.uid), limit(30)));
          }),
        ]);

        setSavedAddresses(addrSnap.docs.map((d) => d.data() as SavedAddress));
        setUserOrders(ordSnap.docs.map((d) => d.data() as Order));
      } catch (err) {
        console.warn('Error hydrating user session:', err);
      } finally {
        setAuthReady(true);
      }
    });

    return unsub;
  }, [localWishlist]);

  const loginWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify('Welcome to Furniture Art.', 'success');
    } catch (error) {
      const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code?: unknown }).code) : '';
      let msg = error instanceof Error ? error.message : 'Unable to sign in with Google.';
      if (code === 'auth/unauthorized-domain' || msg.includes('unauthorized-domain')) {
        msg = 'This website domain is not yet authorized in Firebase Console (Authentication → Settings → Authorized domains).';
      } else if (code === 'auth/popup-blocked' || msg.includes('popup-blocked')) {
        msg = 'Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.';
      } else if (code === 'auth/popup-closed-by-user' || msg.includes('popup-closed-by-user')) {
        msg = 'Google Sign-In window was closed before completing login.';
      }
      notify(msg, 'error');
      throw new Error(msg);
    }
  }, [notify]);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      try {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        notify('Signed in successfully.', 'success');
      } catch (error) {
        const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code?: unknown }).code) : '';
        let msg = error instanceof Error ? error.message : 'Login failed.';
        if (code === 'auth/operation-not-allowed' || msg.includes('operation-not-allowed')) {
          msg = 'Email/Password sign-in is not enabled in Firebase Console yet. Please use "Continue with Google" instead.';
        } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
          msg = 'Incorrect email or password. Please check and try again.';
        }
        notify(msg, 'error');
        throw new Error(msg);
      }
    },
    [notify],
  );

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: name.trim() || 'Valued Client' });
        await sendEmailVerification(cred.user);
        notify('Account created! Please check your inbox to verify your email before saving your profile or placing orders.', 'success');
      } catch (error) {
        const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code?: unknown }).code) : '';
        let msg = error instanceof Error ? error.message : 'Registration failed.';
        if (code === 'auth/operation-not-allowed' || msg.includes('operation-not-allowed')) {
          msg = 'Email/Password sign-up is not enabled in Firebase Console yet. Please click "Continue with Google" above to create your profile instantly.';
        } else if (code === 'auth/email-already-in-use' || msg.includes('email-already-in-use')) {
          msg = 'An account with this email already exists. Please switch to Sign In.';
        } else if (code === 'auth/weak-password' || msg.includes('weak-password')) {
          msg = 'Please choose a password with at least 6 characters.';
        } else if (code === 'auth/invalid-email' || msg.includes('invalid-email')) {
          msg = 'Please enter a valid email address.';
        }
        notify(msg, 'error');
        throw new Error(msg);
      }
    },
    [notify],
  );

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Please sign in first.');
    try {
      await sendEmailVerification(auth.currentUser);
      notify('Verification email sent! Please check your inbox and spam folder.', 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to send verification email right now.';
      notify(msg, 'error');
      throw new Error(msg);
    }
  }, [notify]);

  const refreshAuthUser = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    const refreshed = auth.currentUser;
    if (refreshed.emailVerified) {
      const userRef = doc(db, 'users', refreshed.uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        const newProfile: UserProfile = {
          uid: refreshed.uid,
          displayName: (refreshed.displayName || refreshed.email?.split('@')[0] || 'Valued Client').slice(0, 100),
          email: (refreshed.email || '').slice(0, 160),
          wishlist: localWishlist.slice(0, 50),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
        setUserProfile(newProfile);
      } else {
        setUserProfile(userSnap.data() as UserProfile);
      }
      setUser({ ...refreshed } as User);
      notify('Email verified! Your profile is now active.', 'success');
      return true;
    }
    notify('Email is not verified yet. Please click the link in your inbox first.', 'info');
    return false;
  }, [localWishlist, notify]);

  const resetPassword = useCallback(
    async (email: string) => {
      try {
        await sendPasswordResetEmail(auth, email.trim());
        notify('Password reset email dispatched.', 'success');
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Could not send reset email.';
        notify(msg, 'error');
        throw new Error(msg);
      }
    },
    [notify],
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    notify('You have been signed out.', 'info');
    if (page === 'admin') {
      navigate('home');
    }
  }, [navigate, notify, page]);

  const updateUserProfile = useCallback(
    async (data: Partial<UserProfile>) => {
      if (!user) throw new Error('Authentication required.');
      if (!user.emailVerified) {
        throw new Error('Please verify your email link in your inbox first, then click "I Verified — Refresh" to save your profile.');
      }
      const path = `users/${user.uid}`;
      try {
        const safeName = (
          data.displayName ??
          userProfile?.displayName ??
          user.displayName ??
          'Valued Client'
        )
          .trim()
          .slice(0, 100) || 'Valued Client';
        const safeEmail = (userProfile?.email || user.email || '').trim().slice(0, 160);
        const payload = {
          uid: user.uid,
          displayName: safeName,
          email: safeEmail,
          phone: (data.phone ?? userProfile?.phone ?? '').trim().slice(0, 40),
          defaultCity: (data.defaultCity ?? userProfile?.defaultCity ?? '').trim().slice(0, 80),
          defaultAddress: (data.defaultAddress ?? userProfile?.defaultAddress ?? '').trim().slice(0, 300),
          defaultPostalCode: (data.defaultPostalCode ?? userProfile?.defaultPostalCode ?? '').trim().slice(0, 20),
          wishlist: (userProfile?.wishlist ?? localWishlist).slice(0, 50),
          createdAt: userProfile?.createdAt ?? serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        const ref = doc(db, 'users', user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, {
            displayName: payload.displayName,
            phone: payload.phone,
            defaultCity: payload.defaultCity,
            defaultAddress: payload.defaultAddress,
            defaultPostalCode: payload.defaultPostalCode,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, payload);
        }
        setUserProfile(payload);
        notify('Profile updated.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [localWishlist, notify, user, userProfile],
  );

  const addSavedAddress = useCallback(
    async (addr: Omit<SavedAddress, 'id' | 'userId' | 'createdAt'>) => {
      if (!user) throw new Error('Sign in to save delivery addresses.');
      if (!user.emailVerified) {
        throw new Error('Please verify your email link in your inbox first before saving a delivery address.');
      }
      const id = `addr-${Date.now()}`;
      const path = `users/${user.uid}/addresses/${id}`;
      try {
        // Ensure parent user doc exists
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid: user.uid,
            displayName: (user.displayName || 'Valued Client').trim().slice(0, 100),
            email: (user.email || '').trim().slice(0, 160),
            wishlist: localWishlist.slice(0, 50),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const record: SavedAddress = {
          ...addr,
          label: addr.label.trim().slice(0, 40),
          recipientName: addr.recipientName.trim().slice(0, 100),
          phone: addr.phone.trim().slice(0, 40),
          addressLine: addr.addressLine.trim().slice(0, 300),
          city: addr.city.trim().slice(0, 80),
          postalCode: addr.postalCode.trim().slice(0, 20),
          id,
          userId: user.uid,
          createdAt: serverTimestamp(),
        };
        await setDoc(doc(db, `users/${user.uid}/addresses`, id), record);
        setSavedAddresses((prev) => [record, ...prev]);
        notify('Delivery address saved.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [localWishlist, notify, user],
  );

  const deleteSavedAddress = useCallback(
    async (id: string) => {
      if (!user) return;
      const path = `users/${user.uid}/addresses/${id}`;
      try {
        await deleteDoc(doc(db, `users/${user.uid}/addresses`, id));
        setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
        notify('Address removed.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [notify, user],
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const current = user && userProfile ? userProfile.wishlist : localWishlist;
      const exists = current.includes(productId);
      const next = exists ? current.filter((id) => id !== productId) : [productId, ...current].slice(0, 50);

      setLocalWishlist(next);
      try {
        localStorage.setItem(LS_WISHLIST, JSON.stringify(next));
      } catch {
        // ignore
      }

      if (user && user.emailVerified) {
        const path = `users/${user.uid}`;
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            wishlist: next,
            updatedAt: serverTimestamp(),
          });
          setUserProfile((prev) => (prev ? { ...prev, wishlist: next } : prev));
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        setUserProfile((prev) => (prev ? { ...prev, wishlist: next } : prev));
      }

      notify(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'success');
    },
    [localWishlist, notify, user, userProfile],
  );

  const recordRecentlyViewed = useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  }, []);

  const toggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 3) {
          notify('Compare up to 3 furniture pieces at a time.', 'info');
          return prev;
        }
        return [...prev, productId];
      });
    },
    [notify],
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const buyNow = useCallback(
    (product: Product, quantity = 1, selectedColor?: string, selectedFinish?: string) => {
      const color = selectedColor || product.colors[0] || 'Signature';
      const finish = selectedFinish || product.finishes[0] || 'Standard';
      const clampedQty = Math.max(1, Math.min(25, quantity));
      setCart([{ productId: product.id, product, quantity: clampedQty, selectedColor: color, selectedFinish: finish }]);
      navigate('checkout');
    },
    [navigate],
  );

  const updateCartQty = useCallback(
    (productId: string, selectedColor: string, selectedFinish: string, qty: number) => {
      if (qty <= 0) {
        setCart((prev) =>
          prev.filter(
            (i) => !(i.productId === productId && i.selectedColor === selectedColor && i.selectedFinish === selectedFinish),
          ),
        );
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.selectedColor === selectedColor && i.selectedFinish === selectedFinish
            ? { ...i, quantity: Math.min(25, qty) }
            : i,
        ),
      );
    },
    [],
  );

  const removeFromCart = useCallback((productId: string, selectedColor: string, selectedFinish: string) => {
    setCart((prev) =>
      prev.filter(
        (i) => !(i.productId === productId && i.selectedColor === selectedColor && i.selectedFinish === selectedFinish),
      ),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartSubtotalPkr = useMemo(
    () =>
      cart.reduce(
        (acc, item) =>
          acc + getEffectivePricePkr(item.product.pricePkr, item.product.discountPercent) * item.quantity,
        0,
      ),
    [cart],
  );

  const placeOrder = useCallback(
    async (input: CheckoutInput): Promise<{ order: Order; items: OrderLineItem[] }> => {
      if (!user) {
        throw new Error('Please sign in with Google or your customer account to place an order.');
      }
      if (!user.emailVerified) {
        throw new Error('Please verify your email address before placing an order.');
      }
      if (cart.length === 0) {
        throw new Error('Please select a furniture piece before placing an order.');
      }

      const subtotalPkr = cartSubtotalPkr;
      const discountPkr = 0;
      const deliveryFeePkr = calculateDeliveryFeePkr(subtotalPkr, input.city);
      const totalPkr = Math.max(0, subtotalPkr + deliveryFeePkr);
      const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const orderNumber = `FA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const orderDoc: Order = {
        id: orderId,
        orderNumber,
        userId: user.uid,
        customerName: input.customerName.trim().slice(0, 100),
        customerEmail: input.customerEmail.trim().slice(0, 160),
        customerPhone: input.customerPhone.trim().slice(0, 40),
        deliveryAddress: input.deliveryAddress.trim().slice(0, 350),
        city: input.city.trim().slice(0, 80),
        postalCode: input.postalCode.trim().slice(0, 20),
        paymentMethod: input.paymentMethod,
        subtotalPkr,
        discountPkr,
        deliveryFeePkr,
        totalPkr,
        status: 'pending',
        itemsCount: cart.reduce((acc, i) => acc + i.quantity, 0),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const lineItems: OrderLineItem[] = cart.map((c, idx) => ({
        id: `item-${idx + 1}`,
        orderId,
        productId: c.product.id,
        productName: c.product.name.slice(0, 140),
        unitPricePkr: getEffectivePricePkr(c.product.pricePkr, c.product.discountPercent),
        quantity: c.quantity,
        selectedColor: c.selectedColor.slice(0, 60),
        selectedFinish: c.selectedFinish.slice(0, 60),
        imageUrl: (c.product.images[0] || '').slice(0, 500),
      }));

      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'orders', orderId), orderDoc);
        for (const item of lineItems) {
          batch.set(doc(db, `orders/${orderId}/items`, item.id), item);
        }
        await batch.commit();

        setUserOrders((prev) => [orderDoc, ...prev]);
        setLastConfirmedOrder({ order: orderDoc, items: lineItems });
        clearCart();
        notify(`Order ${orderNumber} confirmed!`, 'success');
        return { order: orderDoc, items: lineItems };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
      }
    },
    [cart, cartSubtotalPkr, clearCart, notify, user],
  );

  const fetchOrderItems = useCallback(async (orderId: string): Promise<OrderLineItem[]> => {
    const path = `orders/${orderId}/items`;
    try {
      const snap = await getDocs(query(collection(db, path), limit(50)));
      return snap.docs.map((d) => d.data() as OrderLineItem);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }, []);

  const cancelOwnOrder = useCallback(
    async (orderId: string) => {
      const path = `orders/${orderId}`;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
        setUserOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o)));
        notify('Order cancelled.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [notify],
  );

  const submitReview = useCallback(
    async (productId: string, rating: number, comment: string) => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in with a verified account to submit a review.');
      }
      const id = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const path = `reviews/${id}`;
      try {
        // Ensure referenced product exists in Firestore (or inform gracefully)
        const prodSnap = await getDoc(doc(db, 'products', productId));
        if (!prodSnap.exists()) {
          throw new Error('Product is not yet published to the live catalog by an administrator.');
        }

        const review: Review = {
          id,
          productId,
          userId: user.uid,
          authorName: (userProfile?.displayName || user.displayName || 'Verified Client').slice(0, 80),
          rating: Math.max(1, Math.min(5, rating)),
          comment: comment.trim().slice(0, 1200),
          isApproved: true,
          createdAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'reviews', id), review);
        setReviews((prev) => [review, ...prev]);
        notify('Thank you for your review!', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [notify, user, userProfile?.displayName],
  );

  const submitInquiry = useCallback(
    async (input: { name: string; email: string; phone: string; subject: string; message: string }) => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in with Google to submit a verified inquiry, or reach us directly via WhatsApp.');
      }
      const id = `inq-${Date.now()}`;
      const path = `inquiries/${id}`;
      try {
        const record: Inquiry = {
          id,
          userId: user.uid,
          name: input.name.trim().slice(0, 100),
          email: input.email.trim().slice(0, 160),
          phone: input.phone.trim().slice(0, 40),
          subject: input.subject.trim().slice(0, 160),
          message: input.message.trim().slice(0, 2000),
          status: 'new',
          createdAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'inquiries', id), record);
        notify('Your inquiry has been received by our Jhang showroom concierge.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [notify, user],
  );

  const subscribeNewsletter = useCallback(
    async (email: string) => {
      if (!user || !user.emailVerified) {
        throw new Error('Please sign in first to register your email in our private client list.');
      }
      const id = `sub-${user.uid}`;
      const path = `newsletter/${id}`;
      try {
        await setDoc(doc(db, 'newsletter', id), {
          id,
          email: email.trim().slice(0, 160),
          userId: user.uid,
          createdAt: serverTimestamp(),
        });
        notify('Welcome to the Furniture Art Private Journal.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [notify, user],
  );

  // Admin Operations
  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    const fetchCol = async (colPath: string, q: ReturnType<typeof query>) => {
      try {
        return await getDocs(q);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, colPath);
      }
    };
    const [ordSnap, usrSnap, inqSnap, revSnap, prodSnap, catSnap, banSnap] = await Promise.all([
      fetchCol('orders', query(collection(db, 'orders'), limit(100))),
      fetchCol('users', query(collection(db, 'users'), limit(100))),
      fetchCol('inquiries', query(collection(db, 'inquiries'), limit(50))),
      fetchCol('reviews', query(collection(db, 'reviews'), limit(100))),
      fetchCol('products', query(collection(db, 'products'), limit(100))),
      fetchCol('categories', query(collection(db, 'categories'), limit(50))),
      fetchCol('banners', query(collection(db, 'banners'), limit(30))),
    ]);

    setAdminOrders(ordSnap.docs.map((d) => d.data() as Order));
    setAdminCustomers(usrSnap.docs.map((d) => d.data() as UserProfile));
    setAdminInquiries(inqSnap.docs.map((d) => d.data() as Inquiry));
    if (!revSnap.empty) setReviews(revSnap.docs.map((d) => d.data() as Review));
    if (!prodSnap.empty) setProducts(prodSnap.docs.map((d) => d.data() as Product));
    if (!catSnap.empty) setCategories(catSnap.docs.map((d) => d.data() as CategoryItem).sort((a, b) => a.displayOrder - b.displayOrder));
    if (!banSnap.empty) setBanners(banSnap.docs.map((d) => d.data() as Banner));
  }, [isAdmin]);

  const seedCatalogToFirestore = useCallback(async () => {
    if (!isAdmin) throw new Error('Administrator access required.');
    try {
      const batch = writeBatch(db);
      for (const cat of SEED_CATEGORIES) {
        batch.set(doc(db, 'categories', cat.id), { ...cat, updatedAt: serverTimestamp() });
      }
      for (const prod of SEED_PRODUCTS) {
        batch.set(doc(db, 'products', prod.id), { ...prod, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
      for (const ban of SEED_BANNERS) {
        batch.set(doc(db, 'banners', ban.id), { ...ban, updatedAt: serverTimestamp() });
      }
      await batch.commit();
      await loadPublicCatalog();
      await loadAdminData();
      notify('Showroom catalog, categories & banners synced to Firestore.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seed-catalog');
    }
  }, [isAdmin, loadAdminData, loadPublicCatalog, notify]);

  const upsertProduct = useCallback(
    async (prodInput: Omit<Product, 'createdAt' | 'updatedAt'>) => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const id = sanitizeId(prodInput.id || prodInput.name);
      const path = `products/${id}`;
      try {
        const ref = doc(db, 'products', id);
        const snap = await getDoc(ref);
        const payload = {
          ...prodInput,
          id,
          slug: sanitizeId(prodInput.slug || prodInput.name),
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(ref, payload);
        setProducts((prev) => {
          const exists = prev.some((p) => p.id === id);
          return exists ? prev.map((p) => (p.id === id ? (payload as Product) : p)) : [payload as Product, ...prev];
        });
        notify(`Saved ${prodInput.name}.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, notify],
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const path = `products/${id}`;
      try {
        await deleteDoc(doc(db, 'products', id));
        setProducts((prev) => prev.filter((p) => p.id !== id));
        notify('Product deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [isAdmin, notify],
  );

  const upsertCategory = useCallback(
    async (cat: CategoryItem) => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const id = sanitizeId(cat.id || cat.name);
      const path = `categories/${id}`;
      try {
        const payload = { ...cat, id, slug: sanitizeId(cat.slug || cat.name), updatedAt: serverTimestamp() };
        await setDoc(doc(db, 'categories', id), payload);
        setCategories((prev) => {
          const exists = prev.some((c) => c.id === id);
          const next = exists ? prev.map((c) => (c.id === id ? payload : c)) : [...prev, payload];
          return next.sort((a, b) => a.displayOrder - b.displayOrder);
        });
        notify(`Category "${cat.name}" saved.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, notify],
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const path = `categories/${id}`;
      try {
        await deleteDoc(doc(db, 'categories', id));
        setCategories((prev) => prev.filter((c) => c.id !== id));
        notify('Category deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [isAdmin, notify],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const path = `orders/${orderId}`;
      try {
        await updateDoc(doc(db, 'orders', orderId), { status, updatedAt: serverTimestamp() });
        setAdminOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
        setUserOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
        notify(`Order updated to ${status}.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin, notify],
  );

  const upsertBanner = useCallback(
    async (banner: Banner) => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const id = sanitizeId(banner.id || banner.title);
      const path = `banners/${id}`;
      try {
        const payload = { ...banner, id, updatedAt: serverTimestamp() };
        await setDoc(doc(db, 'banners', id), payload);
        setBanners((prev) => {
          const exists = prev.some((b) => b.id === id);
          return exists ? prev.map((b) => (b.id === id ? payload : b)) : [payload, ...prev];
        });
        notify('Banner updated.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, notify],
  );

  const deleteBanner = useCallback(
    async (id: string) => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const path = `banners/${id}`;
      try {
        await deleteDoc(doc(db, 'banners', id));
        setBanners((prev) => prev.filter((b) => b.id !== id));
        notify('Banner removed.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [isAdmin, notify],
  );

  const moderateReview = useCallback(
    async (reviewId: string, isApproved: boolean) => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const path = `reviews/${reviewId}`;
      try {
        await updateDoc(doc(db, 'reviews', reviewId), { isApproved });
        setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, isApproved } : r)));
        notify(isApproved ? 'Review approved.' : 'Review hidden.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin, notify],
  );

  const deleteReview = useCallback(
    async (reviewId: string) => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const path = `reviews/${reviewId}`;
      try {
        await deleteDoc(doc(db, 'reviews', reviewId));
        setReviews((prev) => prev.filter((r) => r.id !== reviewId));
        notify('Review deleted.', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [isAdmin, notify],
  );

  const updateInquiryStatus = useCallback(
    async (id: string, status: 'new' | 'replied' | 'closed') => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const path = `inquiries/${id}`;
      try {
        await updateDoc(doc(db, 'inquiries', id), { status });
        setAdminInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
        notify(`Inquiry marked ${status}.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin, notify],
  );

  const upsertShowroomInfo = useCallback(
    async (info: Omit<ShowroomInfo, 'id' | 'updatedAt'>) => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const path = 'settings/showroom';
      try {
        const payload: ShowroomInfo = {
          id: 'showroom',
          title: info.title.trim().slice(0, 120),
          address: info.address.trim().slice(0, 300),
          mapsQuery: info.mapsQuery.trim().slice(0, 300),
          phone: info.phone.trim().slice(0, 40),
          email: info.email.trim().slice(0, 160),
          hours: info.hours.trim().slice(0, 200),
          caption: info.caption.trim().slice(0, 200),
          bankTitle: (info.bankTitle || '').trim().slice(0, 120),
          bankName: (info.bankName || '').trim().slice(0, 140),
          bankAccount: (info.bankAccount || '').trim().slice(0, 80),
          updatedAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'settings', 'showroom'), payload);
        setShowroomInfo(payload);
        notify('Showroom contact & bank details updated.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, notify],
  );

  const upsertLookbookConfig = useCallback(
    async (cfg: Omit<LookbookConfig, 'id' | 'updatedAt'>) => {
      if (!isAdmin) throw new Error('Administrator access required.');
      const path = 'lookbook/main';
      const clampPct = (val: number, fallback: number) => {
        const num = Number.isFinite(val) ? val : fallback;
        return Math.round(Math.max(0, Math.min(100, num)) * 10) / 10;
      };
      try {
        const payload: LookbookConfig = {
          id: 'main',
          heading: (cfg.heading.trim() || DEFAULT_LOOKBOOK_CONFIG.heading).slice(0, 120),
          subtitle: cfg.subtitle.trim().slice(0, 200),
          imageUrl: (cfg.imageUrl.trim() || IMG_HERO).slice(0, 500),
          pin1Label: cfg.pin1Label.trim().slice(0, 60),
          pin1ProductId: cfg.pin1ProductId.trim().slice(0, 128),
          pin1X: clampPct(cfg.pin1X, DEFAULT_LOOKBOOK_CONFIG.pin1X),
          pin1Y: clampPct(cfg.pin1Y, DEFAULT_LOOKBOOK_CONFIG.pin1Y),
          pin2Label: cfg.pin2Label.trim().slice(0, 60),
          pin2ProductId: cfg.pin2ProductId.trim().slice(0, 128),
          pin2X: clampPct(cfg.pin2X, DEFAULT_LOOKBOOK_CONFIG.pin2X),
          pin2Y: clampPct(cfg.pin2Y, DEFAULT_LOOKBOOK_CONFIG.pin2Y),
          pin3Label: cfg.pin3Label.trim().slice(0, 60),
          pin3ProductId: cfg.pin3ProductId.trim().slice(0, 128),
          pin3X: clampPct(cfg.pin3X, DEFAULT_LOOKBOOK_CONFIG.pin3X),
          pin3Y: clampPct(cfg.pin3Y, DEFAULT_LOOKBOOK_CONFIG.pin3Y),
          updatedAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'lookbook', 'main'), payload);
        setLookbookConfig(payload);
        notify('Room Lookbook updated.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, notify],
  );

  const value: StoreContextValue = {
    page,
    navigate,
    selectedProductSlug,
    activeCategoryFilter,
    activeCollectionFilter,
    searchQuery,
    setSearchQuery,
    setActiveCategoryFilter,
    setActiveCollectionFilter,
    quickViewProduct,
    setQuickViewProduct,
    compareModalOpen,
    setCompareModalOpen,
    compareIds,
    toggleCompare,
    clearCompare,
    recentlyViewedIds,
    recordRecentlyViewed,
    products,
    categories,
    banners,
    reviews,
    catalogLoading,
    authReady,
    user,
    isAdmin,
    userProfile,
    savedAddresses,
    userOrders,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    resendVerificationEmail,
    refreshAuthUser,
    resetPassword,
    logout,
    updateUserProfile,
    addSavedAddress,
    deleteSavedAddress,
    toggleWishlist,
    cart,
    cartSubtotalPkr,
    buyNow,
    updateCartQty,
    removeFromCart,
    clearCart,
    placeOrder,
    lastConfirmedOrder,
    fetchOrderItems,
    cancelOwnOrder,
    submitReview,
    submitInquiry,
    subscribeNewsletter,
    adminOrders,
    adminCustomers,
    adminInquiries,
    loadAdminData,
    seedCatalogToFirestore,
    upsertProduct,
    deleteProduct,
    upsertCategory,
    deleteCategory,
    updateOrderStatus,
    upsertBanner,
    deleteBanner,
    moderateReview,
    deleteReview,
    updateInquiryStatus,
    showroomInfo,
    upsertShowroomInfo,
    lookbookConfig,
    upsertLookbookConfig,
    toasts,
    notify,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
