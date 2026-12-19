import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatFirestoreDate, formatPkr, getEffectivePricePkr } from '../lib/format';

export function ProductDetailPage() {
  const {
    products,
    selectedProductSlug,
    navigate,
    buyNow,
    userProfile,
    toggleWishlist,
    reviews,
    submitReview,
    user,
    showroomInfo,
    loginWithGoogle,
    notify,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === selectedProductSlug) || products[0],
    [products, selectedProductSlug],
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [galleryMode, setGalleryMode] = useState<'3d' | 'zoom'>('3d');
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedFinish, setSelectedFinish] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (product) {
      setActiveImageIdx(0);
      setSelectedColor(product.colors[0] || 'Signature');
      setSelectedFinish(product.finishes[0] || 'Standard');
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const effectivePrice = getEffectivePricePkr(product.pricePkr, product.discountPercent);
  const isWishlisted = userProfile?.wishlist?.includes(product.id) || false;
  const productReviews = reviews.filter((r) => r.productId === product.id && r.isApproved);
  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.collection === product.collection))
    .slice(0, 3);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewComment.trim().length < 5) {
      notify('Please write at least 5 characters for your review.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      if (!user) {
        await loginWithGoogle();
      }
      await submitReview(product.id, reviewRating, reviewComment);
      setReviewComment('');
    } catch (err) {
      if (err instanceof Error) notify(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
        {/* Breadcrumb */}
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#5C5349] hover:text-[#141210] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Showroom</span>
        </button>

        {/* Contiguous Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Sticky Gallery with 3D Showcase & Zoom Modes */}
          <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center bg-[#EFE8DD] border border-[#DFD5C5] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setGalleryMode('3d');
                    setZoomActive(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    galleryMode === '3d'
                      ? 'bg-[#3A2618] text-[#FAF7F2]'
                      : 'text-[#5C5349] hover:text-[#141210]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>3D Tilt View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryMode('zoom')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    galleryMode === 'zoom'
                      ? 'bg-[#3A2618] text-[#FAF7F2]'
                      : 'text-[#5C5349] hover:text-[#141210]'
                  }`}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Inspect Zoom</span>
                </button>
              </div>
              <p className="text-[11px] text-[#6E6459]">
                {galleryMode === '3d'
                  ? 'Move cursor over furniture to tilt in 3D'
                  : 'Click image to toggle detail zoom'}
              </p>
            </div>

            {galleryMode === '3d' ? (
              <Tilt3DCard maxTilt={9} glareOpacity={0.28} liftPx={4}>
                <div className="relative aspect-[4/3] bg-[#EFE8DD] border border-[#E6DFD3] overflow-hidden shadow-[0_24px_55px_rgba(36,23,14,0.14)] sheen-hover">
                  <ResilientImage
                    src={product.images[activeImageIdx] || product.images[0]}
                    alt={`${product.name} 3D view ${activeImageIdx + 1}`}
                    eager
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-3 right-3 px-3 py-1.5 bg-[#141210]/80 backdrop-blur-sm border border-[#D4B475]/50 text-[11px] font-medium text-[#FAF7F2] inline-flex items-center gap-1.5 pointer-events-none">
                    <Box className="w-3.5 h-3.5 text-[#D4B475]" />
                    <span>Interactive 3D Studio Light</span>
                  </span>
                </div>
              </Tilt3DCard>
            ) : (
              <div
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setZoomActive(false)}
                onClick={() => setZoomActive((z) => !z)}
                className="relative aspect-[4/3] bg-[#EFE8DD] border border-[#E6DFD3] overflow-hidden cursor-zoom-in"
              >
                <div
                  className="w-full h-full transition-transform duration-200"
                  style={{
                    transform: zoomActive ? 'scale(1.85)' : 'scale(1)',
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  }}
                >
                  <ResilientImage
                    src={product.images[activeImageIdx] || product.images[0]}
                    alt={`${product.name} view ${activeImageIdx + 1}`}
                    eager
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="absolute bottom-3 right-3 px-3 py-1.5 bg-white/90 border border-[#E5DDD0] text-[11px] font-medium text-[#3A2618] inline-flex items-center gap-1.5 pointer-events-none">
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>{zoomActive ? 'Click to reset zoom' : 'Click to zoom'}</span>
                </span>
              </div>
            )}

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-[4/3] bg-[#EFE8DD] overflow-hidden border transition-colors cursor-pointer ${
                      activeImageIdx === idx ? 'border-[#3A2618] ring-1 ring-[#3A2618]' : 'border-[#E6DFD3]'
                    }`}
                  >
                    <ResilientImage
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Purchase Details */}
          <div className="lg:col-span-5 bg-white border border-[#E6DFD3] p-6 sm:p-8 space-y-6">
            <div className="space-y-2 border-b border-[#EFE8DD] pb-5">
              <p className="text-xs text-[#756A5D]">
                {product.category} · {product.collection}
                {product.discountPercent > 0 ? ` · Save ${product.discountPercent}%` : ''}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl text-[#141210] leading-tight">
                {product.name}
              </h1>
              <div className="flex items-baseline gap-3 pt-1">
                <span className="font-mono text-2xl font-semibold text-[#141210] tabular-nums">
                  {formatPkr(effectivePrice)}
                </span>
                {product.discountPercent > 0 && (
                  <span className="font-mono text-sm text-[#8A7E70] line-through tabular-nums">
                    {formatPkr(product.pricePkr)}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5C5349]">
                ★ {product.ratingAvg.toFixed(1)} ({product.reviewCount} reviews) ·{' '}
                <span className={product.stock > 0 ? 'text-[#245536] font-medium' : 'text-[#8C2D19] font-medium'}>
                  {product.stock > 0 ? `In Stock (${product.stock} ready)` : 'Currently Made to Order'}
                </span>
              </p>
            </div>

            <p className="text-sm text-[#5C5349] leading-relaxed">{product.description}</p>

            {/* Variants */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#3A2618]">
                  Upholstery / Stone Option: <span className="font-normal text-[#5C5349]">{selectedColor}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`px-3.5 py-2 text-xs border transition-colors cursor-pointer ${
                        selectedColor === c
                          ? 'bg-[#3A2618] text-[#FAF7F2] border-[#3A2618]'
                          : 'bg-[#FAF7F2] text-[#3A2618] border-[#D8CEC0] hover:border-[#3A2618]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#3A2618]">
                  Timber Finish: <span className="font-normal text-[#5C5349]">{selectedFinish}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.finishes.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSelectedFinish(f)}
                      className={`px-3.5 py-2 text-xs border transition-colors cursor-pointer ${
                        selectedFinish === f
                          ? 'bg-[#3A2618] text-[#FAF7F2] border-[#3A2618]'
                          : 'bg-[#FAF7F2] text-[#3A2618] border-[#D8CEC0] hover:border-[#3A2618]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity + Wishlist */}
              <div className="flex items-center gap-3 pt-1">
                <div className="inline-flex items-center border border-[#D8CEC0] bg-[#FAF7F2]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-11 flex items-center justify-center text-[#3A2618] hover:bg-[#EFE8DD] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-11 flex items-center justify-center text-[#3A2618] hover:bg-[#EFE8DD] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="flex-1 h-11 px-4 border border-[#D8CEC0] text-xs font-medium text-[#3A2618] hover:border-[#3A2618] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#8C2D19] text-[#8C2D19]' : ''}`} />
                  <span>{isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
                </button>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => buyNow(product, quantity, selectedColor, selectedFinish)}
                disabled={product.stock <= 0}
                className="w-full py-3.5 px-5 bg-[#3A2618] text-[#FAF7F2] text-sm font-semibold hover:bg-[#24170E] transition-colors cursor-pointer disabled:opacity-50"
              >
                {product.stock > 0 ? 'Buy Now' : 'Currently Made to Order'}
              </button>

              <a
                href={buildWhatsAppUrl(
                  `Assalam-o-Alaikum Furniture Art, I would like to inquire about "${product.name}" (${selectedColor}, ${selectedFinish}, ${formatPkr(effectivePrice)}).`,
                  showroomInfo.phone,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 border border-[#1E3F2B] text-[#1E3F2B] text-xs font-semibold hover:bg-[#1E3F2B] hover:text-[#FAF7F2] transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Inquiry & Custom Sizing</span>
              </a>
            </div>

            {/* Specs & Delivery */}
            <div className="pt-4 border-t border-[#EFE8DD] space-y-3 text-xs text-[#5C5349]">
              <div className="flex justify-between gap-4">
                <span className="font-semibold text-[#3A2618]">Materials</span>
                <span className="text-right">{product.material}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="font-semibold text-[#3A2618]">Dimensions</span>
                <span className="text-right font-mono">{product.dimensions}</span>
              </div>
              <div className="p-3 bg-[#FAF7F2] border border-[#E5DDD0] flex items-start gap-2.5 text-[#3A2618]">
                <Ruler className="w-4 h-4 text-[#B68D40] shrink-0 mt-0.5" />
                <span>
                  Custom sizes and room layouts are available on request from our Jhang workshop — share your room measurements via WhatsApp before ordering.
                </span>
              </div>
              <div className="flex items-start gap-2 pt-2 text-[#3A2618]">
                <Truck className="w-4 h-4 text-[#B68D40] shrink-0 mt-0.5" />
                <span>{product.deliveryInfo}</span>
              </div>
              <div className="flex items-start gap-2 text-[#3A2618]">
                <ShieldCheck className="w-4 h-4 text-[#B68D40] shrink-0 mt-0.5" />
                <span>5-Year Solid Timber Joinery Warranty · COD & Bank Transfer Supported</span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <section className="border-t border-[#E5DDD0] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40]">Verified Feedback</p>
              <h2 className="font-display text-3xl text-[#141210] mt-1">
                Customer Reviews ({productReviews.length})
              </h2>
            </div>

            {productReviews.length === 0 ? (
              <p className="text-sm text-[#6E6459] bg-white border border-[#E6DFD3] p-6">
                Be the first homeowner to share a review for {product.name}.
              </p>
            ) : (
              <div className="space-y-4">
                {productReviews.map((rev) => (
                  <div key={rev.id} className="bg-white border border-[#E6DFD3] p-6 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#141210]">{rev.authorName}</span>
                      <span className="text-xs text-[#B68D40] font-mono">
                        {'★'.repeat(rev.rating)}
                      </span>
                    </div>
                    <p className="text-sm text-[#5C5349] leading-relaxed">{rev.comment}</p>
                    <p className="text-[11px] text-[#8A7E70]">{formatFirestoreDate(rev.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E6DFD3] p-6 sm:p-8 space-y-4 h-fit">
            <h3 className="font-display text-2xl text-[#141210]">Write a Review</h3>
            <p className="text-xs text-[#6E6459]">
              Share your experience with craftsmanship, upholstery, and delivery.
            </p>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#3A2618]">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className={`px-3 py-1.5 text-xs border cursor-pointer ${
                        reviewRating >= star
                          ? 'bg-[#3A2618] text-[#D4B475] border-[#3A2618]'
                          : 'bg-[#FAF7F2] text-[#756A5D] border-[#D8CEC0]'
                      }`}
                    >
                      {star} ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#3A2618]">Your Review</label>
                <textarea
                  rows={4}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Describe the wood finish, comfort, and installation..."
                  className="w-full p-3 border border-[#D8CEC0] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#3A2618]"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] transition-colors cursor-pointer disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : user ? 'Publish Review' : 'Sign In & Publish Review'}
              </button>
            </form>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="border-t border-[#E5DDD0] pt-12 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40]">Pair With</p>
              <h2 className="font-display text-3xl text-[#141210] mt-1">Related Furniture</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
