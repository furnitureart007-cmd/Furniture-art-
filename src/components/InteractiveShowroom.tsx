import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr, getEffectivePricePkr } from '../lib/format';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface HotspotDef {
  id: string;
  label: string;
  productId: string;
  xPercent: number;
  yPercent: number;
  matchKeywords: string[];
  fallbackIndex: number;
}

export function InteractiveShowroom() {
  const { products, lookbookConfig, navigate, buyNow, recordRecentlyViewed } = useStore();
  const [activeId, setActiveId] = useState<string>('pin1');

  if (products.length === 0) return null;

  const hotspots: HotspotDef[] = [
    {
      id: 'pin1',
      label: lookbookConfig.pin1Label || 'Pin 01',
      productId: lookbookConfig.pin1ProductId,
      xPercent: lookbookConfig.pin1X,
      yPercent: lookbookConfig.pin1Y,
      matchKeywords: ['sofa', 'curved', 'walnut'],
      fallbackIndex: 0,
    },
    {
      id: 'pin2',
      label: lookbookConfig.pin2Label || 'Pin 02',
      productId: lookbookConfig.pin2ProductId,
      xPercent: lookbookConfig.pin2X,
      yPercent: lookbookConfig.pin2Y,
      matchKeywords: ['chair', 'armchair', 'bouclé', 'noor'],
      fallbackIndex: 3,
    },
    {
      id: 'pin3',
      label: lookbookConfig.pin3Label || 'Pin 03',
      productId: lookbookConfig.pin3ProductId,
      xPercent: lookbookConfig.pin3X,
      yPercent: lookbookConfig.pin3Y,
      matchKeywords: ['coffee', 'table', 'travertine', 'dining'],
      fallbackIndex: 4,
    },
  ];

  const resolveProduct = (spot: HotspotDef) => {
    if (spot.productId) {
      const exact = products.find((p) => p.id === spot.productId);
      if (exact) return exact;
    }
    const found = products.find((p) => {
      const hay = `${p.name} ${p.category} ${p.material}`.toLowerCase();
      return spot.matchKeywords.some((kw) => hay.includes(kw));
    });
    return found || products[spot.fallbackIndex % products.length];
  };

  const activeSpot = hotspots.find((h) => h.id === activeId) || hotspots[0];
  const activeProduct = resolveProduct(activeSpot);
  const effectivePrice = getEffectivePricePkr(activeProduct.pricePkr, activeProduct.discountPercent);

  const handleOpenProduct = () => {
    recordRecentlyViewed(activeProduct.id);
    navigate('product', { productSlug: activeProduct.slug });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
      <ScrollReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E5DDD0]">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
              Interactive Room Experience
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#141210]">
              {lookbookConfig.heading}
            </h2>
          </div>
          {lookbookConfig.subtitle && (
            <p className="text-xs text-[#6E6459]">
              {lookbookConfig.subtitle}
            </p>
          )}
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
        {/* Interactive Photo Stage */}
        <div className="lg:col-span-8 min-w-0 relative w-full h-[360px] sm:h-[440px] lg:h-[520px] bg-[#141210] overflow-hidden border border-[#E6DFD3]">
          <ResilientImage
            src={lookbookConfig.imageUrl}
            alt={lookbookConfig.heading}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#141210]/45 via-transparent to-[#141210]/10 pointer-events-none"
            aria-hidden="true"
          />

          {hotspots.map((spot, idx) => {
            const isActive = spot.id === activeId;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => setActiveId(spot.id)}
                aria-label={`Inspect ${spot.label}`}
                style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer focus-visible:outline-none"
              >
                <span
                  className={`absolute inset-0 rounded-full transition-transform duration-500 ${
                    isActive
                      ? 'bg-[#D4B475]/45 scale-[1.85]'
                      : 'bg-white/30 scale-100 group-hover:scale-150'
                  }`}
                />
                <span
                  className={`relative w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-300 shadow-lg ${
                    isActive
                      ? 'bg-[#3A2618] border-[#D4B475] text-[#D4B475] scale-110'
                      : 'bg-white/95 border-[#E5DDD0] text-[#141210] hover:bg-[#3A2618] hover:text-[#FAF7F2]'
                  }`}
                >
                  {isActive ? (
                    <span className="font-mono text-xs font-semibold">0{idx + 1}</span>
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Spotlight Card */}
        <div className="lg:col-span-4 min-w-0 w-full lg:h-[520px] bg-white border border-[#E6DFD3] flex flex-col justify-between overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProduct.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col h-full justify-between"
            >
              <div className="min-w-0">
                <div className="relative w-full h-[210px] bg-[#EFE8DD] overflow-hidden shrink-0">
                  <ResilientImage
                    src={activeProduct.images[0]}
                    alt={activeProduct.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <p className="text-xs text-[#756A5D] truncate">
                    {activeProduct.category} · {activeProduct.collection}
                  </p>
                  <h3 className="font-display text-2xl text-[#141210] leading-snug line-clamp-2">
                    {activeProduct.name}
                  </h3>
                  <p className="font-mono text-lg font-semibold text-[#141210] tabular-nums">
                    {formatPkr(effectivePrice)}
                  </p>
                  <p className="text-xs text-[#5C5349] leading-relaxed line-clamp-2">
                    {activeProduct.material} · {activeProduct.dimensions}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-[#EFE8DD] space-y-2 shrink-0">
                <button
                  type="button"
                  onClick={() => (activeProduct.stock > 0 ? buyNow(activeProduct, 1) : handleOpenProduct())}
                  className="w-full py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{activeProduct.stock > 0 ? 'Buy Now' : 'View Details'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleOpenProduct}
                  className="w-full py-2.5 border border-[#D8CEC0] text-xs font-medium text-[#3A2618] hover:border-[#3A2618] transition-colors cursor-pointer"
                >
                  Full Specifications & Zoom
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
