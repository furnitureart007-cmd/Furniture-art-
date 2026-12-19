import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMG_HERO } from '../data/catalogSeed';
import { formatPkr, getEffectivePricePkr } from '../lib/format';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface HotspotDef {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  matchKeywords: string[];
  fallbackIndex: number;
}

const HOTSPOTS: HotspotDef[] = [
  {
    id: 'sofa',
    label: 'Signature Sofa',
    xPercent: 48,
    yPercent: 60,
    matchKeywords: ['sofa', 'curved', 'walnut'],
    fallbackIndex: 0,
  },
  {
    id: 'chair',
    label: 'Accent Lounge Chair',
    xPercent: 25,
    yPercent: 65,
    matchKeywords: ['chair', 'armchair', 'bouclé', 'noor'],
    fallbackIndex: 3,
  },
  {
    id: 'dining',
    label: 'Travertine Table',
    xPercent: 72,
    yPercent: 56,
    matchKeywords: ['table', 'dining', 'travertine', 'coffee'],
    fallbackIndex: 2,
  },
];

export function InteractiveShowroom() {
  const { products, navigate, buyNow, recordRecentlyViewed } = useStore();
  const [activeId, setActiveId] = useState<string>(HOTSPOTS[0].id);

  if (products.length === 0) return null;

  const resolveProduct = (spot: HotspotDef) => {
    const found = products.find((p) => {
      const hay = `${p.name} ${p.category} ${p.material}`.toLowerCase();
      return spot.matchKeywords.some((kw) => hay.includes(kw));
    });
    return found || products[spot.fallbackIndex % products.length];
  };

  const activeSpot = HOTSPOTS.find((h) => h.id === activeId) || HOTSPOTS[0];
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
              Shop the Living Sanctuary
            </h2>
          </div>
          <p className="text-xs text-[#6E6459]">
            Click any numbered pin to inspect the furniture piece and price
          </p>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-stretch">
        {/* Interactive Photo Stage */}
        <div className="lg:col-span-8 relative aspect-[16/10] bg-[#141210] overflow-hidden border border-[#E6DFD3]">
          <ResilientImage
            src={IMG_HERO}
            alt="Interactive living room furniture showroom"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#141210]/45 via-transparent to-[#141210]/10 pointer-events-none"
            aria-hidden="true"
          />

          {HOTSPOTS.map((spot, idx) => {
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
        <div className="lg:col-span-4 bg-white border border-[#E6DFD3] flex flex-col justify-between overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProduct.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col h-full justify-between"
            >
              <div>
                <div className="aspect-[4/3] bg-[#EFE8DD] overflow-hidden sheen-hover">
                  <ResilientImage
                    src={activeProduct.images[0]}
                    alt={activeProduct.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-2.5">
                  <p className="text-xs text-[#756A5D]">
                    {activeProduct.category} · {activeProduct.collection}
                  </p>
                  <h3 className="font-display text-2xl text-[#141210] leading-snug">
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

              <div className="px-6 pb-6 pt-3 border-t border-[#EFE8DD] space-y-2.5">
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
                  Full Specifications & 3D View
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
