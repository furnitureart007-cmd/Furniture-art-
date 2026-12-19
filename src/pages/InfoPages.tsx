import { useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import { FAQS, IMG_HERO, IMG_WORKSHOP } from '../data/catalogSeed';
import { buildWhatsAppUrl } from '../lib/format';

export function AboutPage() {
  const { navigate } = useStore();

  return (
    <div className="bg-[#FAF7F2] min-h-screen">
      <section className="bg-[#EFE8DD] border-b border-[#E0D6C6] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B68D40] font-medium">
              About FURNITURE ART
            </p>
            <h1 className="font-display text-4xl sm:text-5xl text-[#141210] leading-tight">
              Where Pakistani Timber Heritage Meets Architectural Restraint
            </h1>
            <p className="text-sm sm:text-base text-[#5C5349] leading-relaxed">
              Based in Jhang, Punjab, FURNITURE ART exists to elevate how homes across Pakistan experience solid wood craftsmanship. Every sofa, bed, and dining table is sculpted in small batches using kiln-dried Sheesham, imported American walnut, and hand-honed travertine.
            </p>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="px-6 py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] cursor-pointer"
            >
              Explore Our Showroom
            </button>
          </div>
          <div className="lg:col-span-6 aspect-[16/10] bg-[#E5DDD0] overflow-hidden border border-[#D8CEC0]">
            <ResilientImage
              src={IMG_WORKSHOP}
              alt="Furniture Art Master Craftsman Atelier"
              eager
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            title: '01. Kiln-Dried Material Integrity',
            body: 'We season our Sheesham and American walnut timber to controlled moisture ratios so joinery remains tight and true across humid summers and dry winters.',
          },
          {
            title: '02. Tactile Global Textiles',
            body: 'We pair architectural wooden frames with stain-resistant Belgian bouclé, breathable heavyweight oatmeal linens, and full-grain Pakistani saddle leather.',
          },
          {
            title: '03. Lifetime Client Care',
            body: 'From bespoke floorplan consultations to white-glove room installation in Jhang, Faisalabad, Lahore, Islamabad, and Karachi, every piece is backed by a 5-year structural warranty.',
          },
        ].map((pillar) => (
          <div key={pillar.title} className="bg-white border border-[#E6DFD3] p-8 space-y-3">
            <h2 className="font-display text-2xl text-[#141210]">{pillar.title}</h2>
            <p className="text-sm text-[#5C5349] leading-relaxed">{pillar.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export function ContactPage() {
  const { submitInquiry, user, isAdmin, showroomInfo, loginWithGoogle, navigate, notify } = useStore();
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Custom Furniture / Showroom Appointment');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(showroomInfo.mapsQuery || showroomInfo.address)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      if (!user) {
        await loginWithGoogle();
      }
      await submitInquiry({ name, email, phone, subject, message });
      setMessage('');
    } catch (err) {
      if (err instanceof Error) notify(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="border-b border-[#E5DDD0] pb-6 space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
            Private Consultations & Showrooms
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#141210]">Contact Furniture Art</h1>
          <p className="text-sm text-[#5C5349] max-w-2xl">
            Visit our flagship showroom near Jamia Mahmoodia in Jhang, Punjab, or reach our design concierge for custom dimensions, upholstery swatches, and nationwide delivery schedules.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Showroom Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E6DFD3] p-7 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-2xl text-[#141210]">{showroomInfo.title}</h2>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className="text-xs font-medium text-[#8B6A2B] hover:text-[#3A2618] underline shrink-0 cursor-pointer"
                  >
                    Edit in Admin
                  </button>
                )}
              </div>
              <div className="space-y-4 text-sm text-[#5C5349]">
                <p className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#B68D40] shrink-0 mt-1" />
                  <span>
                    <strong className="block text-[#141210]">Showroom Address</strong>
                    {showroomInfo.address}
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#B68D40] shrink-0 mt-1" />
                  <span>
                    <strong className="block text-[#141210]">Showroom Telephone</strong>
                    {showroomInfo.phone}
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#B68D40] shrink-0 mt-1" />
                  <span>
                    <strong className="block text-[#141210]">Concierge Email</strong>
                    {showroomInfo.email}
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#B68D40] shrink-0 mt-1" />
                  <span>
                    <strong className="block text-[#141210]">Business Hours</strong>
                    {showroomInfo.hours}
                  </span>
                </p>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={buildWhatsAppUrl(
                    'Assalam-o-Alaikum, I would like to visit the Furniture Art showroom.',
                    showroomInfo.phone,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-[#1E3F2B] text-[#FAF7F2] text-xs font-semibold inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message on WhatsApp</span>
                </a>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 border border-[#3A2618] text-[#3A2618] text-xs font-semibold hover:bg-[#EFE8DD]"
                >
                  Open Showroom Directions
                </a>
              </div>
            </div>

            <div className="aspect-[16/9] bg-[#EFE8DD] border border-[#E6DFD3] overflow-hidden relative">
              <ResilientImage
                src={IMG_HERO}
                alt="Furniture Art Flagship Showroom Interior"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#141210]/85 to-transparent text-[#FAF7F2]">
                <p className="text-xs font-medium">{showroomInfo.caption}</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white border border-[#E6DFD3] p-7 sm:p-10 space-y-5 h-fit"
          >
            <div className="space-y-1">
              <h2 className="font-display text-3xl text-[#141210]">Send an Inquiry</h2>
              <p className="text-xs text-[#6E6459]">
                Request custom dimensions, trade architect pricing, or order assistance.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#3A2618]">Your Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#3A2618]">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 ..."
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#3A2618]">Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#3A2618]">Subject *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-medium text-[#3A2618]">
                  Message / Room Dimensions *
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setMessage(
                      'Assalam-o-Alaikum, I would like a custom 3-seater walnut sofa for my living room (14 ft × 12 ft) in ivory bouclé upholstery. Please share pricing and delivery timeline.',
                    )
                  }
                  className="text-[11px] text-[#8B6A2B] hover:text-[#3A2618] underline cursor-pointer"
                >
                  Use sample message
                </button>
              </div>
              <textarea
                rows={5}
                required
                minLength={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. Looking for a 3-seater walnut sofa for a 14 ft × 12 ft living room in ivory bouclé. Please share pricing and delivery timeline."
                className="w-full p-3.5 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="px-8 py-3.5 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] cursor-pointer disabled:opacity-50"
            >
              {sending ? 'Dispatching...' : user ? 'Submit Inquiry' : 'Sign In & Submit Inquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function TrackOrderPage() {
  const { user, userOrders, loginWithGoogle, navigate } = useStore();
  const [queryNum, setQueryNum] = useState('');

  const matched = queryNum.trim()
    ? userOrders.filter((o) => o.orderNumber.toLowerCase().includes(queryNum.trim().toLowerCase()))
    : userOrders;

  return (
    <div className="bg-[#FAF7F2] min-h-[75vh] py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40]">Live Fulfillment</p>
          <h1 className="font-display text-4xl text-[#141210]">Track Your Order</h1>
        </div>
        {!user ? (
          <div className="bg-white border border-[#E6DFD3] p-8 space-y-4">
            <p className="text-sm text-[#5C5349]">
              Please sign in with the account used during checkout to inspect your private order status and delivery schedule.
            </p>
            <button
              type="button"
              onClick={loginWithGoogle}
              className="px-6 py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
            >
              Sign In to Track Orders
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <input
              type="text"
              value={queryNum}
              onChange={(e) => setQueryNum(e.target.value)}
              placeholder="Filter by Order Number (e.g. FA-2026-...)"
              className="w-full px-4 py-3 bg-white border border-[#D8CEC0] text-sm font-mono"
            />
            {matched.length === 0 ? (
              <p className="bg-white border border-[#E6DFD3] p-6 text-sm text-[#6E6459]">
                No matching orders found.
              </p>
            ) : (
              matched.map((ord) => (
                <div key={ord.id} className="bg-white border border-[#E6DFD3] p-6 flex items-center justify-between">
                  <div>
                    <p className="font-mono font-semibold text-sm text-[#141210]">{ord.orderNumber}</p>
                    <p className="text-xs text-[#6E6459]">
                      Destination: {ord.city} · Status: <strong className="uppercase">{ord.status}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('account')}
                    className="px-4 py-2 border border-[#3A2618] text-xs font-medium text-[#3A2618] cursor-pointer"
                  >
                    Open Full Timeline
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function FaqPage() {
  return (
    <div className="bg-[#FAF7F2] min-h-screen py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="border-b border-[#E5DDD0] pb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40]">Client Guide</p>
          <h1 className="font-display text-4xl text-[#141210] mt-1">Frequently Asked Questions</h1>
        </div>
        <div className="space-y-4">
          {FAQS.map((item) => (
            <div key={item.q} className="bg-white border border-[#E6DFD3] p-6 space-y-2">
              <h2 className="font-display text-2xl text-[#141210]">{item.q}</h2>
              <p className="text-sm text-[#5C5349] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PolicyPage({ kind }: { kind: 'privacy' | 'terms' | 'returns' | 'shipping' }) {
  const content = {
    privacy: {
      title: 'Privacy Policy',
      paragraphs: [
        'FURNITURE ART respects the privacy of every homeowner, architect, and collector. Personal details including name, contact telephone, email, and delivery addresses are stored securely in encrypted client profiles solely for order fulfillment, warranty registration, and concierge communication.',
        'We never sell or lease client contact details to third-party advertisers. You may update or delete saved addresses at any time from your Customer Account.',
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      paragraphs: [
        'All prices are listed in Pakistani Rupees (PKR). Natural solid timber (Sheesham, Walnut) and honed travertine stone display subtle organic variations in grain and veining, making every commissioned piece uniquely one of one.',
        'Orders paid via Cash on Delivery or Direct Bank Transfer are verified prior to dispatch. Bespoke custom-dimension orders enter atelier production upon confirmation.',
      ],
    },
    returns: {
      title: 'Return & Refund Policy',
      paragraphs: [
        'Ready-stock showroom pieces may be returned or exchanged within 7 days of delivery in unused original condition. If any transit damage is noted during white-glove installation, our Jhang craft team immediately repairs or replaces the affected piece at zero cost.',
        'Refunds for approved returns are processed via IBFT bank transfer within 5–7 business days.',
      ],
    },
    shipping: {
      title: 'Shipping & White-Glove Delivery Policy',
      paragraphs: [
        'Orders above PKR 150,000 qualify for complimentary white-glove delivery across Pakistan. Standard delivery rates are PKR 2,500 in Jhang, PKR 3,500 in Lahore & Faisalabad, PKR 5,500 in Islamabad/Rawalpindi, and PKR 6,500 for Karachi and other cities.',
        'Ready-stock items arrive within 3–10 business days; custom bespoke commissions require 3–5 weeks of atelier crafting.',
      ],
    },
  }[kind];

  return (
    <div className="bg-[#FAF7F2] min-h-[70vh] py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 bg-white border border-[#E6DFD3] p-8 sm:p-12 space-y-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40]">FURNITURE ART Policies</p>
        <h1 className="font-display text-4xl text-[#141210]">{content.title}</h1>
        <div className="space-y-4 text-sm text-[#5C5349] leading-relaxed">
          {content.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
