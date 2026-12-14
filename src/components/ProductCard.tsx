import { ArrowRight, Eye, Heart, Scale } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr, getEffectivePricePkr } from '../lib/format';
import { Product } from '../types/furniture';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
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
    <article className="group bg-white border border-[#E6DFD3] flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(36,23,14,0.08)]">
      {/* Product Media */}
      <div className="relative aspect-[4/3] bg-[#EFE8DD] overflow-hidden">
        <button
          type="button"
          onClick={openDetail}
          className="w-full h-full block cursor-pointer focus-visible:outline-none"
          aria-label={`View ${product.name}`}
        >
          <ResilientImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </button>

        {/* Action Controls (Hover + Accessible) */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`w-9 h-9 flex items-center justify-center bg-white/95 border border-[#E6DFD3] transition-colors cursor-pointer ${
              isWishlisted ? 'text-[#8C2D19]' : 'text-[#3A2618] hover:text-[#B68D40]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 flex items-center justify-center bg-white/95 border border-[#E6DFD3] text-[#3A2618] hover:text-[#B68D40] transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label={isCompared ? 'Remove from comparison' : 'Compare product'}
            className={`w-9 h-9 flex items-center justify-center bg-white/95 border border-[#E6DFD3] transition-colors cursor-pointer ${
              isCompared ? 'bg-[#3A2618] text-[#FAF7F2] border-[#3A2618]' : 'text-[#3A2618] hover:text-[#B68D40]'
            }`}
          >
            <Scale className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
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
            <h3 className="font-display text-xl font-semibold text-[#141210] leading-snug group-hover:text-[#3A2618] line-clamp-2">
              {product.name}
            </h3>
          </button>
          <p className="text-xs text-[#6E6459]">
            ★ {product.ratingAvg.toFixed(1)} ({product.reviewCount}) · {product.stock > 0 ? 'In Stock' : 'Made to Order'}
          </p>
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
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
