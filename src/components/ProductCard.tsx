import { ArrowRight, Eye, Heart, Scale } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr, getEffectivePricePkr } from '../lib/format';
import { Product } from '../types/furniture';
import { ResilientImage } from './ResilientImage';
import { Tilt3DCard } from './Tilt3DCard';

interface ProductCardProps {
  product: Product;
}

function getSwatchColor(label: string): string {
  const s = label.toLowerCase();
  if (s.includes('ivory') || s.includes('cream') || s.includes('pearl') || s.includes('white')) return '#EFECE4';
  if (s.includes('sand') || s.includes('beige') || s.includes('linen') || s.includes('oat') || s.includes('travertine')) return '#D7C7AE';
  if (s.includes('walnut') || s.includes('chocolate') || s.includes('espresso') || s.includes('mocha')) return '#4A3122';
  if (s.includes('tan') || s.includes('camel') || s.includes('cognac') || s.includes('oak') || s.includes('amber')) return '#9C6B3B';
  if (s.includes('charcoal') || s.includes('obsidian') || s.includes('black') || s.includes('slate')) return '#2A2725';
  if (s.includes('emerald') || s.includes('olive') || s.includes('sage') || s.includes('green')) return '#3E5544';
  if (s.includes('navy') || s.includes('indigo') || s.includes('blue')) return '#2F3D4E';
  if (s.includes('terracotta') || s.includes('rust') || s.includes('burgundy') || s.includes('maroon')) return '#7C3E2F';
  if (s.includes('gold') || s.includes('brass')) return '#B68D40';
  return '#B8AA96';
}

export function ProductCard({ product }: ProductCardProps) {
  const {
    navigate,
    buyNow,
    setQuickViewProduct,
    userProfile,
    toggleWishlist,
    compareIds,
    toggleCompare,
    recordRecentlyViewed,
  } = useStore();

  const effectivePrice = getEffectivePricePkr(product.pricePkr, product.discountPercent);
  const isWishlisted = userProfile?.wishlist?.includes(product.id) || false;
  const isCompared = compareIds.includes(product.id);

  const openDetail = () => {
    recordRecentlyViewed(product.id);
    navigate('product', { productSlug: product.slug });
  };

  return (
    <Tilt3DCard maxTilt={7} glareOpacity={0.2} liftPx={6} className="group">
      <article className="h-full bg-white border border-[#E6DFD3] group-hover:border-[#C5A059]/70 flex flex-col transition-all duration-300 shadow-[0_2px_10px_rgba(20,18,16,0.03)] group-hover:shadow-[0_22px_45px_rgba(36,23,14,0.14)] preserve-3d">
        {/* Product Media */}
        <div className="relative aspect-[4/3] bg-[#EFE8DD] overflow-hidden sheen-hover">
          <button
            type="button"
            onClick={openDetail}
            className="w-full h-full block cursor-pointer focus-visible:outline-none"
            aria-label={`View ${product.name}`}
          >
            <ResilientImage
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
            />
          </button>

          {/* Subtle bottom vignette on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#141210]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />

          {/* Floating 3D Depth Action Controls */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10 depth-layer-md">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`w-9 h-9 flex items-center justify-center bg-white/95 backdrop-blur-sm border border-[#E6DFD3] shadow-sm transition-all duration-200 hover:scale-105 cursor-pointer ${
                isWishlisted ? 'text-[#8C2D19]' : 'text-[#3A2618] hover:text-[#B68D40]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setQuickViewProduct(product)}
              aria-label={`Quick view ${product.name}`}
              className="w-9 h-9 flex items-center justify-center bg-white/95 backdrop-blur-sm border border-[#E6DFD3] shadow-sm text-[#3A2618] hover:text-[#B68D40] transition-all duration-200 hover:scale-105 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product.id)}
              aria-label={isCompared ? 'Remove from comparison' : 'Compare product'}
              className={`w-9 h-9 flex items-center justify-center border shadow-sm transition-all duration-200 hover:scale-105 cursor-pointer ${
                isCompared
                  ? 'bg-[#3A2618] text-[#FAF7F2] border-[#3A2618]'
                  : 'bg-white/95 backdrop-blur-sm text-[#3A2618] border-[#E6DFD3] hover:text-[#B68D40]'
              }`}
            >
              <Scale className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-5 flex-1 flex flex-col justify-between gap-4 depth-layer-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#756A5D]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.collection}</span>
              {product.discountPercent > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#8C5A1E] font-medium">Save {product.discountPercent}%</span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={openDetail}
              className="text-left block w-full cursor-pointer"
            >
              <h3 className="font-display text-xl font-semibold text-[#141210] leading-snug group-hover:text-[#3A2618] transition-colors line-clamp-2">
                {product.name}
              </h3>
            </button>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-[#6E6459]">
                ★ {product.ratingAvg.toFixed(1)} ({product.reviewCount}) ·{' '}
                {product.stock > 0 ? 'In Stock' : 'Made to Order'}
              </p>
              {product.colors.length > 0 && (
                <div className="flex items-center gap-1" title={`Tones: ${product.colors.join(', ')}`}>
                  {product.colors.slice(0, 4).map((tone) => (
                    <span
                      key={tone}
                      className="w-3 h-3 rounded-full border border-[#C9BFAF] shrink-0"
                      style={{ backgroundColor: getSwatchColor(tone) }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-[#EFE8DD] flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-sm font-medium text-[#141210] tabular-nums">
                {formatPkr(effectivePrice)}
              </p>
              {product.discountPercent > 0 && (
                <p className="font-mono text-xs text-[#8A7E70] line-through tabular-nums">
                  {formatPkr(product.pricePkr)}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => (product.stock > 0 ? buyNow(product, 1) : openDetail())}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#3A2618] text-[#FAF7F2] text-xs font-medium hover:bg-[#24170E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{product.stock > 0 ? 'Buy Now' : 'View Details'}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </article>
    </Tilt3DCard>
  );
}
