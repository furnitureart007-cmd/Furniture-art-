import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr, getEffectivePricePkr } from '../lib/format';
import { ResilientImage } from './ResilientImage';

export function CompareModal() {
  const {
    compareIds,
    compareModalOpen,
    setCompareModalOpen,
    products,
    toggleCompare,
    clearCompare,
    buyNow,
  } = useStore();

  if (!compareModalOpen) return null;

  const items = products.filter((p) => compareIds.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#141210]/60 backdrop-blur-[2px]"
        onClick={() => setCompareModalOpen(false)}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Compare Furniture Pieces"
        className="relative z-10 max-w-5xl w-full bg-[#FAF7F2] border border-[#E5DDD0] shadow-2xl max-h-[88vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-[#E5DDD0] flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl text-[#141210]">Side-by-Side Comparison</h2>
            <p className="text-xs text-[#6E6459]">Compare materials, dimensions, and pricing in PKR.</p>
          </div>
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="text-xs text-[#756A5D] hover:text-[#141210] underline cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={() => setCompareModalOpen(false)}
              aria-label="Close comparison"
              className="w-9 h-9 flex items-center justify-center text-[#3A2618] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-auto p-6">
          {items.length === 0 ? (
            <p className="text-sm text-[#6E6459] text-center py-12">
              Select up to 3 furniture pieces from the shop to compare specifications.
            </p>
          ) : (
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-[#E5DDD0]">
                  <th className="py-3 pr-4 text-xs uppercase tracking-wider text-[#756A5D] w-40">
                    Specification
                  </th>
                  {items.map((item) => (
                    <th key={item.id} className="py-3 px-4 align-top">
                      <div className="space-y-2">
                        <div className="aspect-[4/3] bg-[#EFE8DD] overflow-hidden">
                          <ResilientImage
                            src={item.images[0]}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-display text-lg text-[#141210]">{item.name}</span>
                          <button
                            type="button"
                            onClick={() => toggleCompare(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="text-xs text-[#8A7E70] hover:text-[#8C2D19] cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8DD] text-sm">
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#3A2618]">Price</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 font-mono tabular-nums text-[#141210]">
                      {formatPkr(getEffectivePricePkr(item.pricePkr, item.discountPercent))}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#3A2618]">Category</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 text-[#5C5349]">{item.category}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#3A2618]">Materials</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 text-[#5C5349]">{item.material}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#3A2618]">Dimensions</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 font-mono text-xs text-[#5C5349]">{item.dimensions}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#3A2618]">Finishes</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 text-[#5C5349]">{item.finishes.join(', ')}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[#3A2618]">Availability</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 text-[#5C5349]">
                      {item.stock > 0 ? `${item.stock} ready in showroom` : 'Custom Order'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4" />
                  {items.map((item) => (
                    <td key={item.id} className="py-4 px-4">
                      <button
                        type="button"
                        onClick={() => {
                          buyNow(item, 1);
                          setCompareModalOpen(false);
                        }}
                        className="w-full py-2.5 bg-[#3A2618] text-[#FAF7F2] text-xs font-medium hover:bg-[#24170E] transition-colors cursor-pointer"
                      >
                        Buy Now
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
