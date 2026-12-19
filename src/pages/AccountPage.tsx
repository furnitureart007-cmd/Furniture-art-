import { useEffect, useState } from 'react';
import { Heart, LogOut, MapPin, Package, Plus, ShieldCheck, Trash2, User as UserIcon } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { formatFirestoreDate, formatPkr } from '../lib/format';
import { OrderLineItem, OrderStatus } from '../types/furniture';

const ORDER_STEPS: OrderStatus[] = ['pending', 'confirmed', 'crafting', 'shipped', 'delivered'];

function extractErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!(err instanceof Error)) return fallback;
  try {
    const parsed = JSON.parse(err.message) as { error?: string };
    if (parsed && typeof parsed.error === 'string') return parsed.error;
  } catch {
    // plain message
  }
  return err.message || fallback;
}

export function AccountPage() {
  const {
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
    fetchOrderItems,
    cancelOwnOrder,
    products,
    navigate,
    notify,
  } = useStore();

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [verifyingAction, setVerifyingAction] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'addresses' | 'wishlist'>('orders');

  // Profile form state
  const [pName, setPName] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [pCity, setPCity] = useState('Jhang');
  const [pAddress, setPAddress] = useState('');
  const [pPostal, setPPostal] = useState('');

  // New Address state
  const [addrLabel, setAddrLabel] = useState('');
  const [addrRecipient, setAddrRecipient] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPostal, setAddrPostal] = useState('');

  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<Record<string, OrderLineItem[]>>({});

  useEffect(() => {
    if (userProfile) {
      setPName(userProfile.displayName || '');
      setPPhone(userProfile.phone || '');
      setPCity(userProfile.defaultCity || 'Jhang');
      setPAddress(userProfile.defaultAddress || '');
      setPPostal(userProfile.defaultPostalCode || '');
    }
  }, [userProfile]);

  const wishlistProducts = products.filter((p) => userProfile?.wishlist?.includes(p.id));

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      if (authMode === 'login') {
        await loginWithEmail(email, password);
      } else if (authMode === 'register') {
        await registerWithEmail(fullName, email, password);
      } else {
        await resetPassword(email);
        setAuthMode('login');
      }
    } catch (err) {
      setAuthError(extractErrorMessage(err, 'Unable to complete request.'));
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setAuthError(extractErrorMessage(err, 'Unable to sign in with Google.'));
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleToggleOrderItems = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    if (!expandedItems[orderId]) {
      try {
        const items = await fetchOrderItems(orderId);
        setExpandedItems((prev) => ({ ...prev, [orderId]: items }));
      } catch (err) {
        if (err instanceof Error) notify(err.message, 'error');
      }
    }
  };

  if (!user) {
    return (
      <div className="bg-[#FAF7F2] min-h-[82vh] py-16 px-4">
        <div className="max-w-md mx-auto bg-white border border-[#E6DFD3] p-8 sm:p-10 space-y-6">
          <div className="space-y-2 text-center">
            <BrandLogo variant="full" className="w-[156px] mb-1" />
            <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
              Client Portal
            </p>
            <h1 className="font-display text-3xl text-[#141210]">
              {authMode === 'login'
                ? 'Welcome Back'
                : authMode === 'register'
                  ? 'Create Client Account'
                  : 'Reset Password'}
            </h1>
            <p className="text-xs text-[#6E6459]">
              Manage saved addresses, wishlist pieces, and track nationwide furniture deliveries.
            </p>
          </div>

          <button
            type="button"
            disabled={authSubmitting}
            onClick={handleGoogleLogin}
            className="w-full py-3 px-4 border border-[#3A2618] bg-[#FAF7F2] text-sm font-semibold text-[#141210] hover:bg-[#3A2618] hover:text-[#FAF7F2] transition-colors cursor-pointer disabled:opacity-50"
          >
            Continue with Google
          </button>

          {authError && (
            <div className="p-3.5 bg-[#FDF3F2] border border-[#E6B8B3] text-xs text-[#8C2D19] leading-relaxed">
              {authError}
            </div>
          )}

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#E6DFD3]" />
            <span className="px-3 text-[11px] uppercase tracking-wider text-[#8A7E70]">or</span>
            <div className="flex-grow border-t border-[#E6DFD3]" />
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#3A2618]">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                />
              </div>
            )}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#3A2618]">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
              />
            </div>
            {authMode !== 'reset' && (
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#3A2618]">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] transition-colors cursor-pointer disabled:opacity-50"
            >
              {authSubmitting
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Sign In'
                  : authMode === 'register'
                    ? 'Create Account'
                    : 'Send Password Reset Link'}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-[#6E6459] pt-2 border-t border-[#EFE8DD]">
            {authMode === 'login' ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAuthMode('register');
                  }}
                  className="hover:text-[#141210] underline cursor-pointer"
                >
                  Create an account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAuthMode('reset');
                  }}
                  className="hover:text-[#141210] underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setAuthMode('login');
                }}
                className="hover:text-[#141210] underline cursor-pointer"
              >
                Back to Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Account Header */}
        <div className="bg-white border border-[#E6DFD3] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
              Client Sanctuary
            </p>
            <h1 className="font-display text-3xl text-[#141210]">
              {userProfile?.displayName || user.displayName || 'Valued Client'}
            </h1>
            <p className="text-xs text-[#6E6459]">
              {user.email} · {user.emailVerified ? 'Verified Account' : 'Verification Pending'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="px-4 py-2.5 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#D4B475]" />
                <span>Open Admin Dashboard</span>
              </button>
            )}
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2.5 border border-[#D8CEC0] text-xs font-medium text-[#3A2618] hover:border-[#3A2618] inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {!user.emailVerified && (
          <div className="bg-[#FFF9ED] border border-[#E5C995] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#3A2618]">
                Email Verification Required
              </p>
              <p className="text-xs text-[#6E6459]">
                Please click the verification link sent to <span className="font-medium text-[#141210]">{user.email}</span> before saving your profile, delivery addresses, or placing orders.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                disabled={verifyingAction}
                onClick={async () => {
                  setVerifyingAction(true);
                  try {
                    await resendVerificationEmail();
                  } catch {
                    // toast shown
                  } finally {
                    setVerifyingAction(false);
                  }
                }}
                className="px-4 py-2 border border-[#3A2618] bg-white text-xs font-medium text-[#3A2618] hover:bg-[#FAF7F2] cursor-pointer disabled:opacity-50"
              >
                Resend Email
              </button>
              <button
                type="button"
                disabled={verifyingAction}
                onClick={async () => {
                  setVerifyingAction(true);
                  try {
                    await refreshAuthUser();
                  } finally {
                    setVerifyingAction(false);
                  }
                }}
                className="px-4 py-2 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] cursor-pointer disabled:opacity-50"
              >
                I Verified — Refresh
              </button>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E5DDD0] pb-3">
          {[
            { id: 'orders' as const, label: `Orders & Tracking (${userOrders.length})`, icon: Package },
            { id: 'wishlist' as const, label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
            { id: 'addresses' as const, label: `Saved Addresses (${savedAddresses.length})`, icon: MapPin },
            { id: 'profile' as const, label: 'Profile Settings', icon: UserIcon },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#3A2618] text-[#FAF7F2] border-[#3A2618]'
                  : 'bg-white text-[#5C5349] border-[#E5DDD0] hover:border-[#3A2618]'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {userOrders.length === 0 ? (
              <div className="bg-white border border-[#E6DFD3] p-10 text-center space-y-3">
                <p className="font-display text-2xl text-[#141210]">No Orders Placed Yet</p>
                <p className="text-sm text-[#6E6459]">
                  Once you place an order, track its crafting and delivery milestones here.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="px-6 py-2.5 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              userOrders.map((ord) => {
                const stepIndex = ORDER_STEPS.indexOf(ord.status);
                const isExpanded = expandedOrderId === ord.id;
                const items = expandedItems[ord.id] || [];
                return (
                  <div key={ord.id} className="bg-white border border-[#E6DFD3] p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFE8DD] pb-4">
                      <div className="space-y-1">
                        <p className="font-mono text-sm font-semibold text-[#141210]">
                          {ord.orderNumber}
                        </p>
                        <p className="text-xs text-[#6E6459]">
                          {formatFirestoreDate(ord.createdAt)} · {ord.city} · {ord.paymentMethod.toUpperCase()}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#3A2618] bg-[#EFE8DD] px-3 py-1">
                          {ord.status}
                        </span>
                        <span className="font-mono text-sm font-semibold text-[#141210] tabular-nums">
                          {formatPkr(ord.totalPkr)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleOrderItems(ord.id)}
                          className="text-xs underline text-[#3A2618] cursor-pointer"
                        >
                          {isExpanded ? 'Hide Details' : 'View Items'}
                        </button>
                        {ord.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => cancelOwnOrder(ord.id)}
                            className="text-xs text-[#8C2D19] underline cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Tracking Stepper */}
                    {ord.status !== 'cancelled' && (
                      <div className="grid grid-cols-5 gap-2 text-center">
                        {ORDER_STEPS.map((st, idx) => {
                          const reached = stepIndex >= idx;
                          return (
                            <div key={st} className="space-y-1.5">
                              <div
                                className={`h-1.5 w-full ${
                                  reached ? 'bg-[#B68D40]' : 'bg-[#EFE8DD]'
                                }`}
                              />
                              <p
                                className={`text-[11px] capitalize ${
                                  reached ? 'text-[#141210] font-semibold' : 'text-[#8A7E70]'
                                }`}
                              >
                                {st}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {isExpanded && (
                      <div className="pt-2 space-y-2 border-t border-[#EFE8DD]">
                        {items.map((item) => (
                          <div key={item.id} className="flex justify-between text-xs py-1.5">
                            <span className="text-[#141210]">
                              {item.quantity} × {item.productName} ({item.selectedColor}, {item.selectedFinish})
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatPkr(item.unitPricePkr * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div>
            {wishlistProducts.length === 0 ? (
              <div className="bg-white border border-[#E6DFD3] p-10 text-center space-y-3">
                <p className="font-display text-2xl text-[#141210]">Your Wishlist is Empty</p>
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="px-6 py-2.5 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
                >
                  Browse Furniture
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                {wishlistProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'addresses' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              {savedAddresses.length === 0 ? (
                <p className="bg-white border border-[#E6DFD3] p-8 text-sm text-[#6E6459]">
                  No saved delivery addresses yet. Add one on the right for faster checkout.
                </p>
              ) : (
                savedAddresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="bg-white border border-[#E6DFD3] p-6 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1 text-sm">
                      <p className="font-semibold text-[#141210]">
                        {addr.label} · {addr.recipientName}
                      </p>
                      <p className="text-[#5C5349]">{addr.addressLine}</p>
                      <p className="text-[#5C5349]">
                        {addr.city}, {addr.postalCode} · {addr.phone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteSavedAddress(addr.id)}
                      aria-label="Delete address"
                      className="text-[#8A7E70] hover:text-[#8C2D19] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await addSavedAddress({
                    label: addrLabel,
                    recipientName: addrRecipient,
                    phone: addrPhone,
                    addressLine: addrLine,
                    city: addrCity,
                    postalCode: addrPostal,
                    isDefault: savedAddresses.length === 0,
                  });
                  setAddrLabel('');
                  setAddrRecipient('');
                  setAddrPhone('');
                  setAddrLine('');
                  setAddrCity('');
                  setAddrPostal('');
                } catch (err) {
                  notify(extractErrorMessage(err, 'Could not save delivery address.'), 'error');
                }
              }}
              className="lg:col-span-5 bg-white border border-[#E6DFD3] p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-2xl text-[#141210] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#B68D40]" />
                <span>Add Delivery Address</span>
              </h2>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Address Label *
                </label>
                <input
                  type="text"
                  required
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder="e.g. Home or Office"
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Recipient Name *
                </label>
                <input
                  type="text"
                  required
                  value={addrRecipient}
                  onChange={(e) => setAddrRecipient(e.target.value)}
                  placeholder="e.g. Ayesha Tariq"
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="e.g. +92 300 1234567"
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Complete Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={addrLine}
                  onChange={(e) => setAddrLine(e.target.value)}
                  placeholder="e.g. House 14, Street 6, Satellite Town"
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="e.g. Jhang"
                    className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                    Postal Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={addrPostal}
                    onChange={(e) => setAddrPostal(e.target.value)}
                    placeholder="e.g. 35200"
                    className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] cursor-pointer"
              >
                Save Address
              </button>
            </form>
          </div>
        )}

        {activeTab === 'profile' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await updateUserProfile({
                  displayName: pName,
                  phone: pPhone,
                  defaultCity: pCity,
                  defaultAddress: pAddress,
                  defaultPostalCode: pPostal,
                });
              } catch (err) {
                notify(extractErrorMessage(err, 'Could not save profile changes.'), 'error');
              }
            }}
            className="max-w-2xl bg-white border border-[#E6DFD3] p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-2xl text-[#141210]">Profile Management</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#3A2618]">Display Name</label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#3A2618]">Phone</label>
                <input
                  type="tel"
                  value={pPhone}
                  onChange={(e) => setPPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3A2618]">Default Address</label>
              <input
                type="text"
                value={pAddress}
                onChange={(e) => setPAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#3A2618]">Default City</label>
                <input
                  type="text"
                  value={pCity}
                  onChange={(e) => setPCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#3A2618]">Postal Code</label>
                <input
                  type="text"
                  value={pPostal}
                  onChange={(e) => setPPostal(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] cursor-pointer"
            >
              Save Profile Changes
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
