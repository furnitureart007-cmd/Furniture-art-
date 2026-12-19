import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, Scale, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function FloatingUtilities() {
  const { compareIds, setCompareModalOpen, clearCompare, products } = useStore();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const comparedNames = compareIds
    .map((id) => products.find((p) => p.id === id)?.name)
    .filter(Boolean) as string[];

  return (
    <>
      {/* Back to top button */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll back to top"
            className="fixed bottom-24 right-5 z-40 w-11 h-11 bg-[#141210] text-[#D4B475] border border-[#3A2618] shadow-lg flex items-center justify-center hover:bg-[#3A2618] hover:text-[#FAF7F2] transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating Compare Tray across all pages */}
      <AnimatePresence>
        {compareIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 32 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-[#141210] text-[#FAF7F2] border border-[#B68D40]/60 shadow-2xl px-4 sm:px-5 py-3 flex items-center gap-4 max-w-[92vw]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Scale className="w-4 h-4 text-[#D4B475] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#FAF7F2]">
                  {compareIds.length} / 3 selected to compare
                </p>
                {comparedNames.length > 0 && (
                  <p className="text-[11px] text-[#C7BEB4] truncate max-w-[220px] sm:max-w-[320px]">
                    {comparedNames.join(' · ')}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCompareModalOpen(true)}
                className="px-3.5 py-2 bg-[#D4B475] text-[#141210] text-xs font-semibold hover:bg-[#FAF7F2] transition-colors cursor-pointer whitespace-nowrap"
              >
                Compare Now
              </button>
              <button
                type="button"
                onClick={clearCompare}
                aria-label="Clear comparison"
                className="w-8 h-8 flex items-center justify-center text-[#C7BEB4] hover:text-[#FAF7F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
