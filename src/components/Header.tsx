import { useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import {
  Heart,
  Menu,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AppPage } from '../types/furniture';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS: { label: string; target: AppPage }[] = [
  { label: 'Home', target: 'home' },
  { label: 'Shop', target: 'shop' },
  { label: 'Categories', target: 'categories' },
  { label: 'Collections', target: 'collections' },
  { label: 'About Us', target: 'about' },
  { label: 'Contact', target: 'contact' },
];

export function Header() {
  const {
    page,
    navigate,
    user,
    isAdmin,
    userProfile,
    searchQuery,
    setSearchQuery,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const wishlistCount = userProfile?.wishlist?.length || 0;

  const handleNav = (target: AppPage) => {
    setMobileMenuOpen(false);
    if (target === 'shop') {
      navigate('shop', { category: 'All', collection: 'All' });
    } else {
      navigate(target);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate('shop');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E5DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Emblem & Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="FURNITURE ART Home"
          className="whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68D40] py-1"
        >
          <BrandLogo variant="header" />
        </button>

        {/* Zone 2: Clean Typography Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = page === item.target;
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b ${
                  active
                    ? 'text-[#3A2618] border-[#B68D40]'
                    : 'text-[#5C5349] border-transparent hover:text-[#141210] hover:border-[#3A2618]/40'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact Store Actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search furniture"
            className="w-10 h-10 flex items-center justify-center text-[#141210] hover:text-[#B68D40] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.6]" />
          </button>

          <button
            type="button"
            onClick={() => navigate('account')}
            aria-label="Wishlist"
            className="relative w-10 h-10 hidden sm:flex items-center justify-center text-[#141210] hover:text-[#B68D40] transition-colors cursor-pointer"
          >
            <Heart className="w-[18px] h-[18px] stroke-[1.6]" />
            {wishlistCount > 0 && (
              <span className="absolute top-1.5 right-1 text-[10px] font-mono tabular-nums font-medium text-[#3A2618]">
                {wishlistCount}
              </span>
            )}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FAF7F2] bg-[#3A2618] hover:bg-[#24170E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#D4B475]" />
              <span>Admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('account')}
            aria-label="Customer account"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#141210] border border-[#D8CEC0] hover:border-[#3A2618] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="w-3.5 h-3.5" />
            <span>{user ? (userProfile?.displayName?.split(' ')[0] || 'Account') : 'Sign In'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle mobile menu"
            className="lg:hidden w-11 h-11 flex items-center justify-center text-[#141210] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E5DDD0] bg-[#FAF7F2]">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3"
          >
            <Search className="w-4 h-4 text-[#756A5D] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search walnut sofas, travertine dining tables, king beds..."
              autoFocus
              className="flex-1 bg-transparent text-sm text-[#141210] placeholder:text-[#8A7E70] focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#3A2618] text-[#FAF7F2] text-xs font-medium hover:bg-[#24170E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-1.5 text-[#756A5D] hover:text-[#141210] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5DDD0] bg-[#FAF7F2] px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleNav(item.target)}
              className={`w-full text-left px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                page === item.target
                  ? 'bg-[#EFE8DD] text-[#3A2618]'
                  : 'text-[#3A2618]/80 hover:bg-[#EFE8DD]/60'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E5DDD0] flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleNav('account')}
              className="flex-1 px-4 py-2.5 border border-[#D8CEC0] text-sm font-medium text-[#141210] text-center cursor-pointer"
            >
              {user ? 'My Account & Wishlist' : 'Sign In / Register'}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="flex-1 px-4 py-2.5 bg-[#3A2618] text-[#FAF7F2] text-sm font-medium text-center cursor-pointer"
              >
                Admin Dashboard
              </button>
            )}
          </div>
        </div>
      )}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="h-[2px] origin-left bg-gradient-to-r from-[#3A2618] via-[#B68D40] to-[#D4B475]"
      />
    </header>
  );
}
