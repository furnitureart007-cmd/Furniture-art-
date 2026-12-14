import { useMemo, useState } from 'react';
import { Scale, Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { ALL_CATEGORIES } from '../data/catalogSeed';
import { formatPkr, getEffectivePricePkr } from '../lib/format';

type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'newest';

export function ShopPage() {
  const {
    products,
    activeCategoryFilter,
    setActiveCategoryFilter,
    activeCollectionFilter,
    setActiveCollectionFilter,
    searchQuery,
    setSearchQuery,
    compareIds,
    setCompareModalOpen,
    recentlyViewedIds,
  } = useStore();

  const [maxPricePkr, setMaxPricePkr] = useState<number>(600000);
  const [selectedMaterial, setSelectedMaterial] = useState<string>('All');
  const [selectedColor, setSelectedColor] = useState<string>('All');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [filtersOpen, setFiltersOpen] = useState<boolean>(false);

  const materials = useMemo(() => {
    const set = new Set<string>(['Walnut', 'Sheesham', 'Travertine', 'Bouclé', 'Leather', 'Linen']);
    return ['All', ...Array.from(set)];
  }, []);

  const collections = useMemo(() => {
    const set = new Set(products.map((p) => p.collection));
    return ['All', ...Array.from(set)];
  }, [products]);

  const colors = useMemo(() => {
    const set = new Set<string>(['Ivory', 'Beige', 'Walnut', 'Sand', 'Tan', 'Charcoal']);
    return ['All', ...Array.from(set)];
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (activeCategoryFilter !== 'All' && p.category !== activeCategoryFilter) return false;
      if (activeCollectionFilter !== 'All' && p.collection !== activeCollectionFilter) return false;
      const effective = getEffectivePricePkr(p.pricePkr, p.discountPercent);
      if (effective > maxPricePkr) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (selectedMaterial !== 'All' && !p.material.toLowerCase().includes(selectedMaterial.toLowerCase())) {
        return false;
      }
      if (
        selectedColor !== 'All' &&
        !p.colors.some((c) => c.toLowerCase().includes(selectedColor.toLowerCase()))
      ) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.category} ${p.collection} ${p.material} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') {
        return (
          getEffectivePricePkr(a.pricePkr, a.discountPercent) -
          getEffectivePricePkr(b.pricePkr, b.discountPercent)
        );
      }
      if (sortBy === 'price-desc') {
        return (
          getEffectivePricePkr(b.pricePkr, b.discountPercent) -
          getEffectivePricePkr(a.pricePkr, a.discountPercent)
        );
      }
      if (sortBy === 'newest') {
        return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
      }
      return b.reviewCount - a.reviewCount;
    });
  }, [
    products,
    activeCategoryFilter,
    activeCollectionFilter,
    maxPricePkr,
    inStockOnly,
    selectedMaterial,
    selectedColor,
    searchQuery,
    sortBy,
  ]);

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 3),
    [products, recentlyViewedIds],
  );

  const resetFilters = () => {
    setActiveCategoryFilter('All');
    setActiveCollectionFilter('All');
    setSearchQuery('');
    setMaxPricePkr(600000);
    setSelectedMaterial('All');
    setSelectedColor('All');
    setInStockOnly(false);
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen">
      {/* Header Band */}
      <section className="bg-[#EFE8DD] border-b border-[#E0D6C6] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
            Showroom Catalog · PKR
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#141210]">
            {activeCategoryFilter !== 'All'
              ? activeCategoryFilter
              : activeCollectionFilter !== 'All'
                ? activeCollectionFilter
                : 'Shop All Furniture'}
          </h1>
          <p className="text-sm text-[#5C5349] max-w-2xl">
            Explore handcrafted Pakistani luxury pieces across all 14 showroom categories. Every item includes transparent PKR pricing and nationwide delivery options.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Search & Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E5DDD0]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#756A5D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sofas, walnut, travertine, beds..."
              className="w-full pl-10 pr-9 py-2.5 bg-white border border-[#D8CEC0] text-sm text-[#141210] focus:outline-none focus:border-[#3A2618]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A7E70] hover:text-[#141210] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#D8CEC0] text-xs font-medium text-[#141210] hover:border-[#3A2618] cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{filtersOpen ? 'Hide Filters' : 'Filters'}</span>
            </button>

            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#3A2618] text-[#FAF7F2] text-xs font-medium hover:bg-[#24170E] cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5 text-[#D4B475]" />
                <span>Compare ({compareIds.length})</span>
              </button>
            )}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="px-3.5 py-2.5 bg-white border border-[#D8CEC0] text-xs font-medium text-[#141210] focus:outline-none focus:border-[#3A2618] cursor-pointer"
            >
              <option value="popular">Sort: Most Popular</option>
              <option value="newest">Sort: New Arrivals</option>
              <option value="price-asc">Sort: Price Low to High</option>
              <option value="price-desc">Sort: Price High to Low</option>
            </select>
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {['All', ...ALL_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategoryFilter(cat)}
              className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                activeCategoryFilter === cat
                  ? 'bg-[#3A2618] text-[#FAF7F2] border-[#3A2618]'
                  : 'bg-white text-[#5C5349] border-[#E5DDD0] hover:border-[#3A2618] hover:text-[#141210]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Expandable Filter Panel */}
        {filtersOpen && (
          <div className="bg-white border border-[#E5DDD0] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3A2618]">
                Collection
              </label>
              <select
                value={activeCollectionFilter}
                onChange={(e) => setActiveCollectionFilter(e.target.value)}
                className="w-full px-3 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
              >
                {collections.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3A2618]">
                Material
              </label>
              <select
                value={selectedMaterial}
                onChange={(e) => setSelectedMaterial(e.target.value)}
                className="w-full px-3 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
              >
                {materials.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3A2618]">
                Color Palette
              </label>
              <select
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                className="w-full px-3 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
              >
                {colors.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3A2618]">
                Max Price ({formatPkr(maxPricePkr)})
              </label>
              <input
                type="range"
                min={50000}
                max={600000}
                step={25000}
                value={maxPricePkr}
                onChange={(e) => setMaxPricePkr(Number(e.target.value))}
                className="w-full accent-[#3A2618]"
              />
            </div>

            <div className="flex flex-col justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-sm text-[#141210] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#3A2618] w-4 h-4"
                />
                <span>In Stock Only</span>
              </label>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 border border-[#D8CEC0] text-xs font-medium text-[#3A2618] hover:border-[#3A2618] cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        )}

        {/* Result Count */}
        <p className="text-xs text-[#6E6459]">
          Showing <span className="font-mono font-medium text-[#141210] tabular-nums">{filteredProducts.length}</span> handcrafted pieces
        </p>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#E5DDD0] p-12 text-center space-y-3">
            <p className="font-display text-2xl text-[#141210]">No furniture pieces match your current filters</p>
            <p className="text-sm text-[#6E6459]">
              Try adjusting your price ceiling, material filter, or category selection.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-6 py-2.5 bg-[#3A2618] text-[#FAF7F2] text-xs font-medium hover:bg-[#24170E] cursor-pointer"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        {/* Recently Viewed Products */}
        {recentlyViewedProducts.length > 0 && (
          <section className="pt-12 border-t border-[#E5DDD0] space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40]">Your Browsing History</p>
              <h2 className="font-display text-3xl text-[#141210] mt-1">Recently Viewed Pieces</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {recentlyViewedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
