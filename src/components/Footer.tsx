import { useState } from 'react';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { navigate, subscribeNewsletter, user, showroomInfo, loginWithGoogle, notify } = useStore();
  const [email, setEmail] = useState(user?.email || '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmail = email.trim() || user?.email || '';
    if (!targetEmail || !targetEmail.includes('@')) {
      notify('Please enter a valid email address.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      if (!user) {
        await loginWithGoogle();
      }
      await subscribeNewsletter(targetEmail);
      setEmail('');
    } catch (err) {
      if (err instanceof Error) notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#141210] text-[#FAF7F2] border-t border-[#2E2722]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#2B2520]">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => navigate('home')}
                aria-label="FURNITURE ART Home"
                className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B475]"
              >
                <BrandLogo variant="footer" />
              </button>
              <p className="text-xs tracking-[0.18em] uppercase text-[#D4B475]">
                Where Comfort Meets Art.
              </p>
            </div>
            <p className="text-sm text-[#B8AFA4] leading-relaxed max-w-sm">
              Handcrafted luxury furniture designed in Pakistan from seasoned Sheesham, American walnut, and honed travertine for timeless living spaces.
            </p>
            <div className="space-y-2 text-xs text-[#C7BEB4] pt-2">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#D4B475] shrink-0 mt-0.5" />
                <span>{showroomInfo.title}: {showroomInfo.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#D4B475] shrink-0" />
                <span>{showroomInfo.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D4B475] shrink-0" />
                <span>{showroomInfo.email}</span>
              </p>
            </div>
          </div>

          {/* Showroom Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4B475]">
              Showroom
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C7BEB4]">
              {[
                { label: 'All Furniture', action: () => navigate('shop', { category: 'All' }) },
                { label: 'Living Room', action: () => navigate('shop', { category: 'Living Room' }) },
                { label: 'Bedroom Suites', action: () => navigate('shop', { category: 'Bedroom' }) },
                { label: 'Dining Room', action: () => navigate('shop', { category: 'Dining Room' }) },
                { label: 'Custom Commissions', action: () => navigate('shop', { category: 'Custom Furniture' }) },
                { label: 'Collections', action: () => navigate('collections') },
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={link.action}
                    className="hover:text-[#FAF7F2] transition-colors cursor-pointer text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Client Care & Policies */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4B475]">
              Client Care & Policies
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C7BEB4]">
              {[
                { label: 'Track Your Order', page: 'track-order' as const },
                { label: 'Frequently Asked Questions', page: 'faq' as const },
                { label: 'Shipping & White-Glove Policy', page: 'shipping-policy' as const },
                { label: 'Return & Refund Policy', page: 'return-policy' as const },
                { label: 'Privacy Policy', page: 'privacy-policy' as const },
                { label: 'Terms & Conditions', page: 'terms' as const },
              ].map((link) => (
                <li key={link.page}>
                  <button
                    type="button"
                    onClick={() => navigate(link.page)}
                    className="hover:text-[#FAF7F2] transition-colors cursor-pointer text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4B475]">
              Private Journal
            </h3>
            <p className="text-sm text-[#B8AFA4] leading-relaxed">
              Receive seasonal collection previews, timber care notes, and private showroom invitations.
            </p>
            <form onSubmit={handleSubscribe} className="flex items-stretch pt-1">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 min-w-0 bg-[#1F1B18] border border-[#362F29] px-3 py-2.5 text-sm text-[#FAF7F2] placeholder:text-[#8A7E70] focus:outline-none focus:border-[#D4B475]"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe to newsletter"
                className="px-4 bg-[#B68D40] text-[#141210] hover:bg-[#D4B475] transition-colors flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-60"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            <div className="flex items-center gap-4 pt-3 text-xs text-[#C7BEB4]">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D4B475] transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D4B475] transition-colors"
              >
                Facebook
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={buildWhatsAppUrl(
                  'Assalam-o-Alaikum, I would like to consult with Furniture Art.',
                  showroomInfo.phone,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D4B475] transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8F867B]">
          <p>© {new Date().getFullYear()} FURNITURE ART Pakistan. All rights reserved.</p>
          <p>Handcrafted in Jhang, Punjab · Nationwide White-Glove Delivery in PKR</p>
        </div>
      </div>
    </footer>
  );
}
