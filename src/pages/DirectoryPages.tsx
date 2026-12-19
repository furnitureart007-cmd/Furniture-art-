import { ArrowRight } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useStore } from '../context/StoreContext';
import { COLLECTIONS_META } from '../data/catalogSeed';

export function CategoriesPage() {
  const { categories, products, navigate } = useStore();

  return (
    <div className="bg-[#FAF7F2] min-h-screen">
      <section className="bg-[#EFE8DD] border-b border-[#E0D6C6] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
            Showroom Directory
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#141210]">
            All 14 Furniture Categories
          </h1>
          <p className="text-sm text-[#5C5349] max-w-2xl">
            Browse every room and piece type crafted at Furniture Art — from sculptural walnut sofas and king beds to bespoke architectural commissions.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {categories.map((cat, idx) => {
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <ScrollReveal key={cat.id} delay={(idx % 3) * 0.06}>
                <Tilt3DCard maxTilt={7} glareOpacity={0.18} liftPx={6} className="group">
                  <button
                    type="button"
                    onClick={() => navigate('shop', { category: cat.name, collection: 'All' })}
                    className="w-full h-full bg-white border border-[#E6DFD3] group-hover:border-[#C5A059]/70 text-left overflow-hidden flex flex-col shadow-[0_2px_10px_rgba(20,18,16,0.03)] group-hover:shadow-[0_22px_45px_rgba(36,23,14,0.14)] transition-all duration-300 cursor-pointer"
                  >
                    <div className="aspect-[4/3] bg-[#EFE8DD] overflow-hidden sheen-hover">
                      <ResilientImage
                        src={cat.imageUrl}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.07]"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <p className="text-xs text-[#756A5D]">
                          {count} {count === 1 ? 'Piece' : 'Pieces'} Available
                        </p>
                        <h2 className="font-display text-2xl text-[#141210] group-hover:text-[#3A2618]">
                          {cat.name}
                        </h2>
                        <p className="text-sm text-[#5C5349] leading-relaxed">{cat.description}</p>
                      </div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3A2618] group-hover:text-[#B68D40]">
                        <span>Explore {cat.name}</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </button>
                </Tilt3DCard>
              </ScrollReveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function CollectionsPage() {
  const { products, navigate } = useStore();

  return (
    <div className="bg-[#FAF7F2] min-h-screen">
      <section className="bg-[#141210] text-[#FAF7F2] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D4B475] font-medium">
            Signature Design Languages
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#FAF7F2]">
            Exclusive Furniture Art Collections
          </h1>
          <p className="text-sm text-[#C7BEB4] max-w-2xl">
            Cohesive material narratives uniting solid Pakistani hardwood, hand-rubbed walnut, natural Italian travertine, and brushed brass.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {COLLECTIONS_META.map((col, idx) => {
          const count = products.filter((p) => p.collection === col.name).length;
          return (
            <ScrollReveal key={col.name} delay={0.05}>
              <div className="group grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E6DFD3] hover:border-[#C5A059]/70 items-stretch overflow-hidden transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(36,23,14,0.1)]">
                <div className={`lg:col-span-6 aspect-[4/3] lg:aspect-auto overflow-hidden sheen-hover ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <ResilientImage
                    src={col.imageUrl}
                    alt={col.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
                    0{idx + 1}. Collection · {count} Pieces
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl text-[#141210]">{col.name}</h2>
                  <p className="text-sm font-medium text-[#3A2618]">{col.tagline}</p>
                  <p className="text-sm text-[#5C5349] leading-relaxed">{col.description}</p>
                  <div>
                    <button
                      type="button"
                      onClick={() => navigate('shop', { collection: col.name, category: 'All' })}
                      className="px-6 py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] transition-colors inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Shop {col.name}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          );
        })}
      </section>
    </div>
  );
}
