import { useEffect, useState } from 'react';
import { Banknote, Building2, CheckCircle2, Lock, Minus, Plus, Truck } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import { calculateDeliveryFeePkr, formatPkr, getEffectivePricePkr } from '../lib/format';
import { PaymentMethod } from '../types/furniture';

export function CheckoutPage() {
  const {
    cart,
    cartSubtotalPkr,
    updateCartQty,
    user,
    userProfile,
    savedAddresses,
    showroomInfo,
    loginWithGoogle,
    placeOrder,
    navigate,
    notify,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('Jhang');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (userProfile) {
      if (!customerName && userProfile.displayName) setCustomerName(userProfile.displayName);
      if (!customerEmail && userProfile.email) setCustomerEmail(userProfile.email);
      if (!customerPhone && userProfile.phone) setCustomerPhone(userProfile.phone);
      if (!deliveryAddress && userProfile.defaultAddress) setDeliveryAddress(userProfile.defaultAddress);
      if (userProfile.defaultCity) setCity(userProfile.defaultCity);
      if (!postalCode && userProfile.defaultPostalCode) setPostalCode(userProfile.defaultPostalCode);
    }
  }, [userProfile, customerName, customerEmail, customerPhone, deliveryAddress, postalCode]);

  const deliveryFeePkr = calculateDeliveryFeePkr(cartSubtotalPkr, city);
  const finalTotalPkr = Math.max(0, cartSubtotalPkr + deliveryFeePkr);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Please sign in first to confirm and track your order.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await placeOrder({
        customerName,
        customerEmail,
        customerPhone,
        deliveryAddress,
        city,
        postalCode,
        paymentMethod,
      });
      navigate('order-confirmation');
    } catch (err) {
      if (err instanceof Error) notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="bg-[#FAF7F2] min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E6DFD3] p-8 text-center space-y-4">
          <h1 className="font-display text-3xl text-[#141210]">No Furniture Piece Selected</h1>
          <p className="text-sm text-[#5C5349]">
            Choose a furniture piece from our showroom before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="px-6 py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] cursor-pointer"
          >
            Return to Showroom
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-[#E5DDD0] pb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
            Secure Showroom Checkout
          </p>
          <h1 className="font-display text-4xl text-[#141210] mt-1">Delivery & Payment</h1>
        </div>

        {!user && (
          <div className="bg-[#EFE8DD] border border-[#D8CEC0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#141210]">
                Sign in to place and track your Furniture Art order
              </p>
              <p className="text-xs text-[#5C5349]">
                Your account protects your delivery details and provides live crafting & shipping updates.
              </p>
            </div>
            <button
              type="button"
              onClick={loginWithGoogle}
              className="px-5 py-2.5 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In with Google
            </button>
          </div>
        )}

        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            {savedAddresses.length > 0 && (
              <div className="bg-white border border-[#E6DFD3] p-6 space-y-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#3A2618]">
                  Fill From Saved Address
                </h2>
                <div className="flex flex-wrap gap-2">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setCustomerName(addr.recipientName);
                        setCustomerPhone(addr.phone);
                        setDeliveryAddress(addr.addressLine);
                        setCity(addr.city);
                        setPostalCode(addr.postalCode);
                      }}
                      className="px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-xs text-[#3A2618] hover:border-[#3A2618] cursor-pointer"
                    >
                      {addr.label} · {addr.city}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white border border-[#E6DFD3] p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl text-[#141210]">1. Recipient & Delivery Details</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3A2618]">Full Name *</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ayesha Tariq"
                    className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#3A2618]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3A2618]">Mobile Number (Pakistan) *</label>
                  <input
                    type="tel"
                    required
                    minLength={5}
                    maxLength={40}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#3A2618]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#3A2618]">Email Address *</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#3A2618]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#3A2618]">Complete Delivery Address *</label>
                <input
                  type="text"
                  required
                  minLength={5}
                  maxLength={350}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House #, Street, Sector / DHA Phase / Society"
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#3A2618]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3A2618]">City *</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#3A2618]"
                  >
                    <option value="Jhang">Jhang</option>
                    <option value="Faisalabad">Faisalabad</option>
                    <option value="Lahore">Lahore</option>
                    <option value="Islamabad">Islamabad</option>
                    <option value="Rawalpindi">Rawalpindi</option>
                    <option value="Karachi">Karachi</option>
                    <option value="Multan">Multan</option>
                    <option value="Sialkot">Sialkot</option>
                    <option value="Peshawar">Peshawar</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#3A2618]">Postal Code *</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={20}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="35200"
                    className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#3A2618]"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white border border-[#E6DFD3] p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl text-[#141210]">2. Payment Method</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 border text-left space-y-1.5 cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#3A2618] bg-[#FAF7F2]'
                      : 'border-[#E6DFD3] bg-white hover:border-[#3A2618]/50'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm text-[#141210]">
                    <Banknote className="w-4 h-4 text-[#B68D40]" />
                    <span>Cash on Delivery (COD)</span>
                  </div>
                  <p className="text-xs text-[#6E6459]">
                    Pay in PKR upon inspection and placement at your residence.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`p-4 border text-left space-y-1.5 cursor-pointer transition-colors ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#3A2618] bg-[#FAF7F2]'
                      : 'border-[#E6DFD3] bg-white hover:border-[#3A2618]/50'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm text-[#141210]">
                    <Building2 className="w-4 h-4 text-[#B68D40]" />
                    <span>Direct Bank Transfer (IBFT)</span>
                  </div>
                  <p className="text-xs text-[#6E6459]">
                    Transfer via Meezan Bank / RAAST using your generated order number.
                  </p>
                </button>
              </div>

              {paymentMethod === 'bank_transfer' && (
                <div className="p-4 bg-[#EFE8DD] border border-[#D8CEC0] text-xs text-[#3A2618] space-y-1">
                  <p className="font-semibold">
                    {showroomInfo.bankTitle || 'Furniture Art (Pvt) Ltd'} — Bank Transfer Details
                  </p>
                  <p>
                    Bank: {showroomInfo.bankName || 'Meezan Bank Jhang Branch, Punjab'} · Account / IBAN:{' '}
                    <span className="font-mono font-medium">{showroomInfo.bankAccount || 'PK42MEZN0002140105589123'}</span>
                  </p>
                  <p className="text-[#6E6459]">
                    Your order number will be issued immediately after submission for reference.
                  </p>
                </div>
              )}

              <p className="text-[11px] text-[#756A5D]">
                Card / online gateway checkout is only enabled when merchant payment credentials are configured; Cash on Delivery and Direct Bank Transfer are fully active across Pakistan.
              </p>
            </div>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 bg-white border border-[#E6DFD3] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl text-[#141210] border-b border-[#EFE8DD] pb-4">
              Order Summary
            </h2>

            <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => {
                const unitPrice = getEffectivePricePkr(
                  item.product.pricePkr,
                  item.product.discountPercent,
                );
                return (
                  <div
                    key={`${item.productId}-${item.selectedColor}-${item.selectedFinish}`}
                    className="flex items-center gap-3"
                  >
                    <div className="w-16 h-14 bg-[#EFE8DD] shrink-0 overflow-hidden">
                      <ResilientImage
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#141210] truncate">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-[#6E6459]">
                        {item.selectedColor} · {item.selectedFinish}
                      </p>
                      <div className="inline-flex items-center border border-[#D8CEC0] mt-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(
                              item.productId,
                              item.selectedColor,
                              item.selectedFinish,
                              item.quantity - 1,
                            )
                          }
                          aria-label="Decrease quantity"
                          className="w-6 h-6 flex items-center justify-center text-[#3A2618] hover:bg-[#EFE8DD] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(
                              item.productId,
                              item.selectedColor,
                              item.selectedFinish,
                              item.quantity + 1,
                            )
                          }
                          aria-label="Increase quantity"
                          className="w-6 h-6 flex items-center justify-center text-[#3A2618] hover:bg-[#EFE8DD] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <p className="font-mono text-xs font-medium text-[#141210] tabular-nums">
                      {formatPkr(unitPrice * item.quantity)}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Totals */}
            <div className="pt-4 border-t border-[#EFE8DD] space-y-2.5 text-sm">
              <div className="flex justify-between text-[#5C5349]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatPkr(cartSubtotalPkr)}</span>
              </div>
              <div className="flex justify-between text-[#5C5349]">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#B68D40]" />
                  <span>Delivery ({city})</span>
                </span>
                <span className="font-mono tabular-nums">
                  {deliveryFeePkr === 0 ? 'Complimentary' : formatPkr(deliveryFeePkr)}
                </span>
              </div>
              <div className="pt-3 border-t border-[#E5DDD0] flex justify-between items-baseline">
                <span className="font-semibold text-[#141210]">Final Total</span>
                <span className="font-mono text-xl font-semibold text-[#141210] tabular-nums">
                  {formatPkr(finalTotalPkr)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !user}
              className="w-full py-3.5 bg-[#3A2618] text-[#FAF7F2] text-sm font-semibold hover:bg-[#24170E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-4 h-4 text-[#D4B475]" />
              <span>{submitting ? 'Confirming Order...' : 'Place Order'}</span>
            </button>
          </aside>
        </form>
      </div>
    </div>
  );
}

export function OrderConfirmationPage() {
  const { lastConfirmedOrder, showroomInfo, navigate } = useStore();

  if (!lastConfirmedOrder) {
    return (
      <div className="bg-[#FAF7F2] min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E6DFD3] p-8 text-center space-y-4">
          <h1 className="font-display text-3xl text-[#141210]">No Recent Order Selected</h1>
          <button
            type="button"
            onClick={() => navigate('account')}
            className="px-6 py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
          >
            View Order History in Account
          </button>
        </div>
      </div>
    );
  }

  const { order, items } = lastConfirmedOrder;

  return (
    <div className="bg-[#FAF7F2] min-h-screen py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="bg-white border border-[#E6DFD3] p-8 sm:p-12 space-y-8">
          <div className="text-center space-y-3 border-b border-[#EFE8DD] pb-8">
            <CheckCircle2 className="w-12 h-12 text-[#B68D40] mx-auto" />
            <p className="text-xs uppercase tracking-[0.22em] text-[#B68D40] font-medium">
              Order Confirmed
            </p>
            <h1 className="font-display text-4xl text-[#141210]">
              Thank You, {order.customerName}
            </h1>
            <p className="text-sm text-[#5C5349]">
              Your order <span className="font-mono font-semibold text-[#141210]">{order.orderNumber}</span> has been registered with our Jhang showroom concierge.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-[#756A5D]">Delivery Destination</p>
              <p className="font-medium text-[#141210]">{order.customerName}</p>
              <p className="text-[#5C5349]">{order.deliveryAddress}</p>
              <p className="text-[#5C5349]">
                {order.city}, {order.postalCode}
              </p>
              <p className="text-[#5C5349]">{order.customerPhone}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-[#756A5D]">Payment & Status</p>
              <p className="font-medium text-[#141210]">
                {order.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Direct Bank Transfer (IBFT)'}
              </p>
              <p className="text-[#5C5349]">Status: Pending Confirmation</p>
              {order.paymentMethod === 'bank_transfer' && (
                <p className="text-xs text-[#3A2618] bg-[#FAF7F2] border border-[#E5DDD0] p-2.5 mt-2">
                  Please reference <strong>{order.orderNumber}</strong> when transferring to{' '}
                  {showroomInfo.bankTitle || 'Furniture Art (Pvt) Ltd'} ({showroomInfo.bankName || 'Meezan Bank Jhang Branch'}) · IBAN / Account:{' '}
                  <span className="font-mono">{showroomInfo.bankAccount || 'PK42MEZN0002140105589123'}</span>.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3 border-t border-[#EFE8DD] pt-6">
            <h2 className="text-xs uppercase tracking-wider font-semibold text-[#3A2618]">
              Ordered Pieces
            </h2>
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm py-2 border-b border-[#F4EFE6]">
                <div>
                  <p className="font-medium text-[#141210]">{item.productName}</p>
                  <p className="text-xs text-[#6E6459]">
                    Qty {item.quantity} · {item.selectedColor} · {item.selectedFinish}
                  </p>
                </div>
                <p className="font-mono tabular-nums text-[#141210]">
                  {formatPkr(item.unitPricePkr * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm pt-2">
            <div className="flex justify-between text-[#5C5349]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatPkr(order.subtotalPkr)}</span>
            </div>
            {order.discountPkr > 0 && (
              <div className="flex justify-between text-[#245536]">
                <span>Discount</span>
                <span className="font-mono tabular-nums">-{formatPkr(order.discountPkr)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#5C5349]">
              <span>Delivery</span>
              <span className="font-mono tabular-nums">
                {order.deliveryFeePkr === 0 ? 'Complimentary' : formatPkr(order.deliveryFeePkr)}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-base text-[#141210] pt-2 border-t border-[#E5DDD0]">
              <span>Total Payable (PKR)</span>
              <span className="font-mono tabular-nums">{formatPkr(order.totalPkr)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate('account')}
              className="flex-1 py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] cursor-pointer"
            >
              Track Order in My Account
            </button>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="flex-1 py-3 border border-[#3A2618] text-[#3A2618] text-xs font-semibold hover:bg-[#EFE8DD] cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
