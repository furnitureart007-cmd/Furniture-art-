import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr, getEffectivePricePkr } from '../lib/format';
import { ResilientImage } from './ResilientImage';
import { Tilt3DCard } from './Tilt3DCard';

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    buyNow,
    navigate,
    recordRecentlyViewed,
  } = useStore();

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedFinish, setSelectedFinish] = useState('');

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedColor(quickViewProduct.colors[0] || 'Signature');
      setSelectedFinish(quickViewProduct.finishes[0] || 'Standard');
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const effectivePrice = getEffectivePricePkr(
    quickViewProduct.pricePkr,
    quickViewProduct.discountPercent,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 bg-[#141210]/65 backdrop-blur-[3px]"
        onClick={() => setQuickViewProduct(null)}
        aria-hidden="true"
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={quickViewProduct.name}
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-3xl w-full bg-[#FAF7F2] border border-[#E5DDD0] shadow-2xl grid grid-cols-1 md:grid-cols-2 overflow-hidden"
      >
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-20 w-9 h-9 bg-white/90 border border-[#E5DDD0] flex items-center justify-center text-[#141210] hover:text-[#B68D40] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="aspect-[4/3] md:aspect-auto md:h-full bg-[#EFE8DD] overflow-hidden">
          <Tilt3DCard maxTilt={6} glareOpacity={0.2} liftPx={0}>
            <ResilientImage
              src={quickViewProduct.images[0]}
              alt={quickViewProduct.name}
              className="w-full h-full object-cover"
            />
          </Tilt3DCard>
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <p className="text-xs text-[#756A5D]">
              {quickViewProduct.category} · {quickViewProduct.collection}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#141210] leading-tight">
              {quickViewProduct.name}
            </h2>
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-lg font-semibold text-[#141210] tabular-nums">
                {formatPkr(effectivePrice)}
              </span>
              {quickViewProduct.discountPercent > 0 && (
                <span className="font-mono text-sm text-[#8A7E70] line-through tabular-nums">
                  {formatPkr(quickViewProduct.pricePkr)}
                </span>
              )}
            </div>
            <p className="text-sm text-[#5C5349] leading-relaxed line-clamp-3">
              {quickViewProduct.description}
            </p>

            {/* Color Options */}
            <div className="pt-2 space-y-1.5">
              <p className="text-xs font-medium text-[#3A2618]">Upholstery / Stone Tone</p>
              <div className="flex flex-wrap gap-2">
                {quickViewProduct.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                      selectedColor === c
                        ? 'bg-[#3A2618] text-[#FAF7F2] border-[#3A2618]'
                        : 'bg-white text-[#3A2618] border-[#D8CEC0] hover:border-[#3A2618]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Finish Options */}
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#3A2618]">Timber Finish</p>
              <div className="flex flex-wrap gap-2">
                {quickViewProduct.finishes.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setSelectedFinish(f)}
                    className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                      selectedFinish === f
                        ? 'bg-[#3A2618] text-[#FAF7F2] border-[#3A2618]'
                        : 'bg-white text-[#3A2618] border-[#D8CEC0] hover:border-[#3A2618]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                buyNow(quickViewProduct, 1, selectedColor, selectedFinish);
                setQuickViewProduct(null);
              }}
              className="w-full py-3 bg-[#3A2618] text-[#FAF7F2] text-sm font-medium hover:bg-[#24170E] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Buy Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                const slug = quickViewProduct.slug;
                recordRecentlyViewed(quickViewProduct.id);
                setQuickViewProduct(null);
                navigate('product', { productSlug: slug });
              }}
              className="w-full py-2.5 border border-[#D8CEC0] text-[#3A2618] text-xs font-medium hover:border-[#3A2618] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>View Full Specifications & Zoom</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
