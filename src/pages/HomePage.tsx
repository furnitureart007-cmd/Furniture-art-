import { useState } from 'react';
import { ArrowRight, Award, Compass, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import {
  COLLECTIONS_META,
  IMG_BED,
  IMG_CHAIR,
  IMG_DINING,
  IMG_HERO,
  IMG_SOFA,
  IMG_WORKSHOP,
  TESTIMONIALS,
} from '../data/catalogSeed';

export function HomePage() {
  const {
    products,
    categories,
    banners,
    navigate,
    subscribeNewsletter,
    user,
    loginWithGoogle,
    notify,
  } = useStore();

  const [newsletterEmail, setNewsletterEmail] = useState(user?.email || '');
  const [subscribing, setSubscribing] = useState(false);

  const heroBanner = banners.find((b) => b.placement === 'hero' && b.isActive);
  const offerBanner = banners.find((b) => b.placement === 'offer' && b.isActive);

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 3);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 3);
  const featuredCategories = categories.slice(0, 6);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = newsletterEmail.trim() || user?.email || '';
    if (!target || !target.includes('@')) {
      notify('Please enter a valid email address.', 'error');
      return;
    }
    setSubscribing(true);
    try {
      if (!user) {
        await loginWithGoogle();
      }
      await subscribeNewsletter(target);
      setNewsletterEmail('');
    } catch (err) {
      if (err instanceof Error) notify(err.message, 'error');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2]">
      {/* 1. Luxury Hero Banner */}
      <section className="relative min-h-[78vh] flex items-end lg:items-center overflow-hidden bg-[#141210]">
        <ResilientImage
          src={heroBanner?.imageUrl || IMG_HERO}
          alt="Furniture Art Luxury Pakistani Living Room"
          eager
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#141210]/85 via-[#141210]/55 to-[#141210]/20"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs uppercase tracking-[0.26em] text-[#D4B475] font-medium">
              Where Comfort Meets Art · Jhang & Nationwide
            </p>
            <h1
              className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#FAF7F2] font-semibold leading-[1.08] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {heroBanner?.title || 'Transform Your Home with Timeless Elegance.'}
            </h1>
            <p className="text-base sm:text-lg text-[#E6DFD3] leading-relaxed max-w-xl">
              {heroBanner?.subtitle ||
                'Discover beautiful furniture designed for comfort, quality and style.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('shop', { category: 'All', collection: 'All' })}
                className="px-7 py-3.5 bg-[#FAF7F2] text-[#141210] text-sm font-semibold hover:bg-[#D4B475] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{heroBanner?.ctaLabel || 'Shop Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('collections')}
                className="px-7 py-3.5 border border-[#FAF7F2]/60 text-[#FAF7F2] text-sm font-medium hover:bg-[#FAF7F2]/10 transition-colors cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E5DDD0]">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
              Curated Rooms & Silhouettes
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#141210]">
              Featured Categories
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('categories')}
            className="text-sm font-medium text-[#3A2618] hover:text-[#B68D40] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <span>View All 14 Categories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-8">
          {featuredCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('shop', { category: cat.name })}
              className="group relative aspect-[4/3] overflow-hidden bg-[#EFE8DD] text-left cursor-pointer border border-[#E6DFD3]"
            >
              <ResilientImage
                src={cat.imageUrl}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#141210]/85 via-[#141210]/25 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl text-[#FAF7F2] font-semibold">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#E5DDD0] line-clamp-1 mt-1">{cat.description}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#D4B475] shrink-0 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Best-Selling Furniture */}
      <section className="bg-[#F4EFE6] border-y border-[#E5DDD0] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E0D6C6]">
            <div className="space-y-1.5">
              <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
                Signature Commissions
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#141210]">
                Best-Selling Furniture
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="text-sm font-medium text-[#3A2618] hover:text-[#B68D40] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <span>Browse Complete Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 pt-8">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E5DDD0]">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
              Fresh From Our Jhang Atelier
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#141210]">
              New Arrivals
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="text-sm font-medium text-[#3A2618] hover:text-[#B68D40] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <span>Shop New Releases</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 pt-8">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 5. Exclusive Collections & Special Offer */}
      <section className="bg-[#141210] text-[#FAF7F2] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#1E1A17] border border-[#2F2924]">
            <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-5">
              <p className="text-xs uppercase tracking-[0.22em] text-[#D4B475] font-medium">
                Seasonal Privilege
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#FAF7F2] leading-tight">
                {offerBanner?.title || 'Complimentary White-Glove Delivery Nationwide'}
              </h2>
              <p className="text-sm text-[#C7BEB4] leading-relaxed">
                {offerBanner?.subtitle ||
                  'Enjoy complimentary white-glove delivery and scheduled room installation in Jhang & across Pakistan on orders above PKR 150,000.'}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="px-6 py-3 bg-[#FAF7F2] text-[#141210] text-xs font-semibold hover:bg-[#D4B475] transition-colors cursor-pointer"
                >
                  Explore Showroom
                </button>
              </div>
            </div>
            <div className="lg:col-span-6 min-h-[280px]">
              <ResilientImage
                src={offerBanner?.imageUrl || IMG_DINING}
                alt="Furniture Art Seasonal Offer Dining Room"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#2E2722]">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#D4B475]">
                  Architectural Lines
                </p>
                <h2 className="font-display text-3xl text-[#FAF7F2] mt-1">
                  Exclusive Collections
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('collections')}
                className="text-xs font-medium text-[#D4B475] hover:text-[#FAF7F2] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Explore Collections</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-7">
              {COLLECTIONS_META.map((col) => (
                <button
                  key={col.name}
                  type="button"
                  onClick={() => navigate('shop', { collection: col.name, category: 'All' })}
                  className="group text-left bg-[#1C1815] border border-[#2F2924] overflow-hidden hover:border-[#B68D40] transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <ResilientImage
                      src={col.imageUrl}
                      alt={col.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 space-y-1.5">
                    <h3 className="font-display text-xl text-[#FAF7F2]">{col.name}</h3>
                    <p className="text-xs text-[#B8AFA4] line-clamp-2">{col.tagline}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Why Choose Furniture Art & Brand Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#EFE8DD] overflow-hidden border border-[#E6DFD3]">
            <ResilientImage
              src={IMG_WORKSHOP}
              alt="Master artisan handcrafting walnut joinery at Furniture Art Jhang"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
                Our Heritage & Craftsmanship
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#141210] leading-tight">
                Handcrafted in Pakistan to Endure Generations
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#5C5349] leading-relaxed">
              Rooted in Jhang, Punjab, FURNITURE ART brings together third-generation Pakistani woodworkers and contemporary spatial designers. Every timber beam is kiln-dried to 8–10% moisture content so our solid Sheesham and American walnut frames resist seasonal shifts across Punjab, Islamabad, and coastal Karachi.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              {[
                {
                  icon: Award,
                  title: 'Seasoned Hardwood',
                  desc: 'Kiln-dried solid Sheesham, American walnut, and authentic travertine.',
                },
                {
                  icon: ShieldCheck,
                  title: '5-Year Structural Warranty',
                  desc: 'Guaranteed mortise-and-tenon joinery and high-resilience cushioning.',
                },
                {
                  icon: Truck,
                  title: 'White-Glove Installation',
                  desc: 'Room-of-choice placement and assembly by trained specialists.',
                },
                {
                  icon: Compass,
                  title: 'Bespoke Sizing',
                  desc: 'Custom dimensions and fabric upholstery tailored to your home.',
                },
              ].map((item) => (
                <div key={item.title} className="space-y-1.5 border-t border-[#E5DDD0] pt-3">
                  <div className="flex items-center gap-2 text-[#3A2618]">
                    <item.icon className="w-4 h-4 text-[#B68D40]" />
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                  </div>
                  <p className="text-xs text-[#6E6459] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="px-6 py-3 border border-[#3A2618] text-[#3A2618] text-xs font-semibold hover:bg-[#3A2618] hover:text-[#FAF7F2] transition-colors cursor-pointer"
              >
                Read Our Brand Story
              </button>
            </div>
          </div>
        </div>

        {/* 7. Customer Testimonials (Claim-to-Proof Adjacency) */}
        <div className="border-t border-[#E5DDD0] pt-14 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
                Client Residences
              </p>
              <h2 className="font-display text-3xl text-[#141210] mt-1">
                Trusted by Homeowners & Architects
              </h2>
            </div>
            <p className="text-xs text-[#6E6459]">
              4.9 / 5.0 average rating across 1,400+ delivered residences in Pakistan
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="bg-white border border-[#E6DFD3] p-7 flex flex-col justify-between gap-5"
              >
                <p className="text-sm text-[#3A2618] leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="pt-4 border-t border-[#EFE8DD]">
                  <p className="text-sm font-semibold text-[#141210]">{t.name}</p>
                  <p className="text-xs text-[#756A5D] mt-0.5">{t.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Curated Instagram Lookbook Gallery & Newsletter */}
      <section className="bg-[#EFE8DD] border-t border-[#E0D6C6] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
                @furnitureart.pk
              </p>
              <h2 className="font-display text-3xl text-[#141210] mt-1">
                In-Home Lookbook Gallery
              </h2>
            </div>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-[#3A2618] hover:text-[#B68D40] inline-flex items-center gap-1"
            >
              <span>Follow on Instagram</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { img: IMG_HERO, label: 'Signature Living Suite', slug: 'zamzama-living-room-ensemble' },
              { img: IMG_SOFA, label: 'Curved Walnut Sofa', slug: 'gulberg-curved-walnut-sofa' },
              { img: IMG_BED, label: 'Margalla King Bed', slug: 'margalla-tufted-king-bed' },
              { img: IMG_DINING, label: 'Clifton Dining Room', slug: 'clifton-travertine-dining-set' },
              { img: IMG_CHAIR, label: 'Noor Bouclé Chair', slug: 'noor-sculpted-lounge-chair' },
              { img: IMG_WORKSHOP, label: 'Jhang Joinery Bench', slug: 'atelier-bespoke-commission' },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate('product', { productSlug: item.slug })}
                className="group relative aspect-square overflow-hidden bg-[#E5DDD0] cursor-pointer"
              >
                <ResilientImage
                  src={item.img}
                  alt={item.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-[#141210]/0 group-hover:bg-[#141210]/45 transition-colors flex items-end p-3">
                  <span className="text-[11px] font-medium text-[#FAF7F2] opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.label}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Newsletter Bar */}
          <div className="bg-white border border-[#E0D6C6] p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-1.5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Private Showroom Invitations</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl text-[#141210]">
                Join the Furniture Art Collector List
              </h3>
              <p className="text-sm text-[#6E6459]">
                Receive first access to limited walnut editions, timber care guides, and seasonal showroom privileges.
              </p>
            </div>
            <form
              onSubmit={handleNewsletterSubmit}
              className="lg:col-span-5 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 border border-[#D8CEC0] bg-[#FAF7F2] text-sm text-[#141210] focus:outline-none focus:border-[#3A2618]"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="px-6 py-3 bg-[#3A2618] text-[#FAF7F2] text-sm font-medium hover:bg-[#24170E] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                {subscribing ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
