import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  Crosshair,
  Database,
  FolderTree,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import { ALL_CATEGORIES, IMG_BED, IMG_CHAIR, IMG_DINING, IMG_HERO, IMG_SOFA, IMG_WORKSHOP } from '../data/catalogSeed';
import { formatFirestoreDate, formatPkr, sanitizeId } from '../lib/format';
import { Banner, CategoryItem, OrderStatus, Product } from '../types/furniture';

type AdminTab = 'analytics' | 'products' | 'categories' | 'orders' | 'customers' | 'banners' | 'lookbook' | 'contact' | 'reviews';

const STUDIO_IMAGES = [
  { label: 'Living Room Hero', url: IMG_HERO },
  { label: 'Walnut Sofa', url: IMG_SOFA },
  { label: 'Royal King Bed', url: IMG_BED },
  { label: 'Travertine Dining', url: IMG_DINING },
  { label: 'Bouclé Armchair', url: IMG_CHAIR },
  { label: 'Artisan Workshop', url: IMG_WORKSHOP },
];

export function AdminDashboardPage() {
  const {
    isAdmin,
    user,
    loginWithGoogle,
    products,
    categories,
    banners,
    reviews,
    adminOrders,
    adminCustomers,
    adminInquiries,
    loadAdminData,
    seedCatalogToFirestore,
    upsertProduct,
    deleteProduct,
    upsertCategory,
    deleteCategory,
    updateOrderStatus,
    upsertBanner,
    deleteBanner,
    moderateReview,
    deleteReview,
    updateInquiryStatus,
    showroomInfo,
    upsertShowroomInfo,
    lookbookConfig,
    upsertLookbookConfig,
    notify,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [seeding, setSeeding] = useState(false);

  // Product Form State
  const [editingProdId, setEditingProdId] = useState<string>('');
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<string>('Sofas');
  const [pCollection, setPCollection] = useState('');
  const [pPrice, setPPrice] = useState<string>('');
  const [pDiscount, setPDiscount] = useState<string>('');
  const [pStock, setPStock] = useState<string>('');
  const [pMaterial, setPMaterial] = useState('');
  const [pDimensions, setPDimensions] = useState('');
  const [pColors, setPColors] = useState('');
  const [pFinishes, setPFinishes] = useState('');
  const [pImageUrl, setPImageUrl] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pFeatured, setPFeatured] = useState(true);
  const [pBestSeller, setPBestSeller] = useState(false);
  const [pNewArrival, setPNewArrival] = useState(true);

  // Category Form
  const [cName, setCName] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cImage, setCImage] = useState(IMG_HERO);
  const [cOrder, setCOrder] = useState('');

  // Banner Form
  const [bId, setBId] = useState('');
  const [bTitle, setBTitle] = useState('');
  const [bSubtitle, setBSubtitle] = useState('');
  const [bCtaLabel, setBCtaLabel] = useState('');
  const [bImage, setBImage] = useState(IMG_HERO);
  const [bPlacement, setBPlacement] = useState<'hero' | 'promo' | 'offer'>('hero');

  // Showroom Contact Form
  const [sTitle, setSTitle] = useState(showroomInfo.title);
  const [sAddress, setSAddress] = useState(showroomInfo.address);
  const [sMapsQuery, setSMapsQuery] = useState(showroomInfo.mapsQuery);
  const [sPhone, setSPhone] = useState(showroomInfo.phone);
  const [sEmail, setSEmail] = useState(showroomInfo.email);
  const [sHours, setSHours] = useState(showroomInfo.hours);
  const [sCaption, setSCaption] = useState(showroomInfo.caption);
  const [sBankTitle, setSBankTitle] = useState(showroomInfo.bankTitle || '');
  const [sBankName, setSBankName] = useState(showroomInfo.bankName || '');
  const [sBankAccount, setSBankAccount] = useState(showroomInfo.bankAccount || '');

  useEffect(() => {
    setSTitle(showroomInfo.title);
    setSAddress(showroomInfo.address);
    setSMapsQuery(showroomInfo.mapsQuery);
    setSPhone(showroomInfo.phone);
    setSEmail(showroomInfo.email);
    setSHours(showroomInfo.hours);
    setSCaption(showroomInfo.caption);
    setSBankTitle(showroomInfo.bankTitle || '');
    setSBankName(showroomInfo.bankName || '');
    setSBankAccount(showroomInfo.bankAccount || '');
  }, [showroomInfo]);

  // Room Lookbook Form State
  const [lbHeading, setLbHeading] = useState(lookbookConfig.heading);
  const [lbSubtitle, setLbSubtitle] = useState(lookbookConfig.subtitle);
  const [lbImageUrl, setLbImageUrl] = useState(lookbookConfig.imageUrl);
  const [lbPin1Label, setLbPin1Label] = useState(lookbookConfig.pin1Label);
  const [lbPin1ProductId, setLbPin1ProductId] = useState(lookbookConfig.pin1ProductId);
  const [lbPin1X, setLbPin1X] = useState(lookbookConfig.pin1X);
  const [lbPin1Y, setLbPin1Y] = useState(lookbookConfig.pin1Y);
  const [lbPin2Label, setLbPin2Label] = useState(lookbookConfig.pin2Label);
  const [lbPin2ProductId, setLbPin2ProductId] = useState(lookbookConfig.pin2ProductId);
  const [lbPin2X, setLbPin2X] = useState(lookbookConfig.pin2X);
  const [lbPin2Y, setLbPin2Y] = useState(lookbookConfig.pin2Y);
  const [lbPin3Label, setLbPin3Label] = useState(lookbookConfig.pin3Label);
  const [lbPin3ProductId, setLbPin3ProductId] = useState(lookbookConfig.pin3ProductId);
  const [lbPin3X, setLbPin3X] = useState(lookbookConfig.pin3X);
  const [lbPin3Y, setLbPin3Y] = useState(lookbookConfig.pin3Y);
  const [activeEditPin, setActiveEditPin] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    setLbHeading(lookbookConfig.heading);
    setLbSubtitle(lookbookConfig.subtitle);
    setLbImageUrl(lookbookConfig.imageUrl);
    setLbPin1Label(lookbookConfig.pin1Label);
    setLbPin1ProductId(lookbookConfig.pin1ProductId);
    setLbPin1X(lookbookConfig.pin1X);
    setLbPin1Y(lookbookConfig.pin1Y);
    setLbPin2Label(lookbookConfig.pin2Label);
    setLbPin2ProductId(lookbookConfig.pin2ProductId);
    setLbPin2X(lookbookConfig.pin2X);
    setLbPin2Y(lookbookConfig.pin2Y);
    setLbPin3Label(lookbookConfig.pin3Label);
    setLbPin3ProductId(lookbookConfig.pin3ProductId);
    setLbPin3X(lookbookConfig.pin3X);
    setLbPin3Y(lookbookConfig.pin3Y);
  }, [lookbookConfig]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const metrics = useMemo(() => {
    const totalRevenue = adminOrders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalPkr, 0);
    const totalOrders = adminOrders.length;
    const totalCustomers = adminCustomers.length;
    const lowStockCount = products.filter((p) => p.stock <= 4).length;

    const statusCounts: Record<string, number> = {
      pending: 0,
      confirmed: 0,
      crafting: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    adminOrders.forEach((o) => {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    });

    return { totalRevenue, totalOrders, totalCustomers, lowStockCount, statusCounts };
  }, [adminOrders, adminCustomers, products]);

  if (!user || !isAdmin) {
    return (
      <div className="bg-[#FAF7F2] min-h-[75vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E6DFD3] p-8 text-center space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8C2D19] font-medium">
            Protected Executive Panel
          </p>
          <h1 className="font-display text-3xl text-[#141210]">Administrator Access Required</h1>
          <p className="text-sm text-[#5C5349]">
            Only authorized FURNITURE ART administrators can access showroom analytics, inventory, and order fulfillment.
          </p>
          {!user ? (
            <button
              type="button"
              onClick={loginWithGoogle}
              className="px-6 py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
            >
              Sign In as Administrator
            </button>
          ) : (
            <p className="text-xs text-[#756A5D]">
              Signed in as {user.email}. Contact the store owner to grant admin privileges.
            </p>
          )}
        </div>
      </div>
    );
  }

  const resetProductForm = () => {
    setEditingProdId('');
    setPName('');
    setPCategory('Sofas');
    setPCollection('');
    setPPrice('');
    setPDiscount('');
    setPStock('');
    setPMaterial('');
    setPDimensions('');
    setPColors('');
    setPFinishes('');
    setPImageUrl('');
    setPDesc('');
    setPFeatured(true);
    setPBestSeller(false);
    setPNewArrival(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const id = editingProdId || sanitizeId(pName);
      const prod: Omit<Product, 'createdAt' | 'updatedAt'> = {
        id,
        name: pName.trim(),
        slug: sanitizeId(pName),
        category: pCategory,
        collection: pCollection.trim() || 'Heritage Walnut',
        pricePkr: Number(pPrice) || 0,
        discountPercent: Number(pDiscount) || 0,
        stock: Number(pStock) || 0,
        material: pMaterial.trim(),
        dimensions: pDimensions.trim(),
        colors: pColors.split(',').map((s) => s.trim()).filter(Boolean),
        finishes: pFinishes.split(',').map((s) => s.trim()).filter(Boolean),
        images: [pImageUrl.trim() || IMG_SOFA],
        description: pDesc.trim(),
        deliveryInfo: 'White-glove delivery in Jhang & across Pakistan.',
        isFeatured: pFeatured,
        isBestSeller: pBestSeller,
        isNewArrival: pNewArrival,
        ratingAvg: 4.9,
        reviewCount: 1,
      };
      await upsertProduct(prod);
      resetProductForm();
    } catch (err) {
      if (err instanceof Error) notify(err.message, 'error');
    }
  };

  const loadProdToEdit = (p: Product) => {
    setEditingProdId(p.id);
    setPName(p.name);
    setPCategory(p.category);
    setPCollection(p.collection);
    setPPrice(String(p.pricePkr));
    setPDiscount(String(p.discountPercent));
    setPStock(String(p.stock));
    setPMaterial(p.material);
    setPDimensions(p.dimensions);
    setPColors(p.colors.join(', '));
    setPFinishes(p.finishes.join(', '));
    setPImageUrl(p.images[0] || IMG_SOFA);
    setPDesc(p.description);
    setPFeatured(p.isFeatured);
    setPBestSeller(p.isBestSeller);
    setPNewArrival(p.isNewArrival);
  };

  return (
    <div className="bg-[#FAF7F2] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Admin Header */}
        <div className="bg-[#141210] text-[#FAF7F2] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#D4B475]">
              FURNITURE ART Executive Console
            </p>
            <h1 className="font-display text-3xl sm:text-4xl mt-1">Showroom Operations & Analytics</h1>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={async () => {
              setSeeding(true);
              try {
                await seedCatalogToFirestore();
              } finally {
                setSeeding(false);
              }
            }}
            className="px-5 py-2.5 bg-[#B68D40] text-[#141210] text-xs font-semibold hover:bg-[#D4B475] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 self-start md:self-auto"
          >
            <Database className="w-4 h-4" />
            <span>{seeding ? 'Syncing Catalog...' : 'Sync Default Catalog to Firestore'}</span>
          </button>
        </div>

        {/* Admin Navigation */}
        <div className="flex flex-wrap gap-2 border-b border-[#E5DDD0] pb-3">
          {[
            { id: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
            { id: 'products' as const, label: `Products (${products.length})`, icon: Package },
            { id: 'categories' as const, label: `Categories (${categories.length})`, icon: FolderTree },
            { id: 'orders' as const, label: `Orders (${adminOrders.length})`, icon: ShoppingCart },
            { id: 'customers' as const, label: `Customers (${adminCustomers.length})`, icon: Users },
            { id: 'banners' as const, label: `Banners (${banners.length})`, icon: ImageIcon },
            { id: 'lookbook' as const, label: 'Room Lookbook', icon: Crosshair },
            { id: 'contact' as const, label: 'Showroom Contact', icon: MapPin },
            { id: 'reviews' as const, label: 'Reviews & Inquiries', icon: MessageSquare },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#3A2618] text-[#FAF7F2] border-[#3A2618]'
                  : 'bg-white text-[#5C5349] border-[#E5DDD0] hover:border-[#3A2618]'
              }`}
            >
              <item.icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* 1. Analytics */}
        {tab === 'analytics' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Total Revenue (PKR)', value: formatPkr(metrics.totalRevenue) },
                { label: 'Total Orders', value: String(metrics.totalOrders) },
                { label: 'Registered Customers', value: String(metrics.totalCustomers) },
                { label: 'Low Stock Items (≤4)', value: String(metrics.lowStockCount) },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-[#E6DFD3] p-6 space-y-2">
                  <p className="text-xs uppercase tracking-wider text-[#756A5D]">{kpi.label}</p>
                  <p className="font-mono text-2xl font-semibold text-[#141210] tabular-nums">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E6DFD3] p-6 space-y-4">
                <h2 className="font-display text-2xl text-[#141210]">Order Pipeline Breakdown</h2>
                <div className="space-y-3">
                  {Object.entries(metrics.statusCounts).map(([status, count]) => {
                    const pct = metrics.totalOrders > 0 ? Math.round((count / metrics.totalOrders) * 100) : 0;
                    return (
                      <div key={status} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="capitalize font-medium text-[#3A2618]">{status}</span>
                          <span className="font-mono tabular-nums text-[#6E6459]">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 bg-[#EFE8DD] overflow-hidden">
                          <div className="h-full bg-[#3A2618]" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-[#E6DFD3] p-6 space-y-4">
                <h2 className="font-display text-2xl text-[#141210]">Catalog Value by Category</h2>
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {ALL_CATEGORIES.map((cat) => {
                    const items = products.filter((p) => p.category === cat);
                    const stockUnits = items.reduce((s, p) => s + p.stock, 0);
                    return (
                      <div
                        key={cat}
                        className="flex items-center justify-between text-xs py-1.5 border-b border-[#F4EFE6]"
                      >
                        <span className="text-[#141210] font-medium">{cat}</span>
                        <span className="font-mono tabular-nums text-[#6E6459]">
                          {items.length} SKUs · {stockUnits} units
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. Products CRUD */}
        {tab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleProductSubmit}
              className="lg:col-span-5 bg-white border border-[#E6DFD3] p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl text-[#141210]">
                  {editingProdId ? 'Edit Product' : 'Add New Furniture Piece'}
                </h2>
                {editingProdId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="text-xs text-[#6E6459] hover:text-[#141210] underline cursor-pointer"
                  >
                    New Item
                  </button>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="e.g. Royal Curved Walnut 3-Seater Sofa"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                    Category *
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                  >
                    {ALL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                    Collection *
                  </label>
                  <input
                    type="text"
                    required
                    value={pCollection}
                    onChange={(e) => setPCollection(e.target.value)}
                    placeholder="e.g. Heritage Walnut"
                    className="w-full px-3 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                    Price (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="125000"
                    className="w-full px-3 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm font-mono placeholder:text-[#9A8E80]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                    Discount %
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={pDiscount}
                    onChange={(e) => setPDiscount(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm font-mono placeholder:text-[#9A8E80]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                    Stock Qty *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    placeholder="10"
                    className="w-full px-3 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm font-mono placeholder:text-[#9A8E80]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Materials *
                </label>
                <input
                  type="text"
                  required
                  value={pMaterial}
                  onChange={(e) => setPMaterial(e.target.value)}
                  placeholder="e.g. Solid American Walnut & Belgian Bouclé"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Dimensions *
                </label>
                <input
                  type="text"
                  required
                  value={pDimensions}
                  onChange={(e) => setPDimensions(e.target.value)}
                  placeholder="e.g. 200 cm W × 90 cm D × 78 cm H"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Colors / Upholstery Options (comma separated) *
                </label>
                <input
                  type="text"
                  required
                  value={pColors}
                  onChange={(e) => setPColors(e.target.value)}
                  placeholder="e.g. Ivory Cream, Warm Sand, Espresso"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Wood Finishes (comma separated) *
                </label>
                <input
                  type="text"
                  required
                  value={pFinishes}
                  onChange={(e) => setPFinishes(e.target.value)}
                  placeholder="e.g. Hand-Rubbed Matte Walnut, Satin Oil"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-[#6E6459]">
                  Product Image URL or Choose Studio Photo *
                </label>
                <input
                  type="text"
                  required
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  placeholder="Paste image URL or select a studio photo below"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-xs font-mono placeholder:text-[#9A8E80]"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {STUDIO_IMAGES.map((img) => (
                    <button
                      key={img.label}
                      type="button"
                      onClick={() => setPImageUrl(img.url)}
                      className={`px-2 py-1 text-[10px] border cursor-pointer transition-colors ${
                        pImageUrl === img.url
                          ? 'bg-[#3A2618] text-[#FAF7F2] border-[#3A2618]'
                          : 'border-[#D8CEC0] bg-[#FAF7F2] hover:border-[#3A2618]'
                      }`}
                    >
                      {img.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Product Description *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="Describe craftsmanship, wood grade, upholstery comfort, and design highlights..."
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-[#3A2618]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} />
                  <span>Featured</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={pBestSeller} onChange={(e) => setPBestSeller(e.target.checked)} />
                  <span>Best Seller</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={pNewArrival} onChange={(e) => setPNewArrival(e.target.checked)} />
                  <span>New Arrival</span>
                </label>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] cursor-pointer"
                >
                  {editingProdId ? 'Update Product' : 'Publish Product'}
                </button>
                {editingProdId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="px-4 py-3 border border-[#D8CEC0] text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-[#E6DFD3] p-4 flex items-center gap-4"
                >
                  <div className="w-20 h-16 bg-[#EFE8DD] shrink-0 overflow-hidden">
                    <ResilientImage src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-[#141210] truncate">{p.name}</p>
                    <p className="text-xs text-[#6E6459]">
                      {p.category} · Stock: <span className="font-mono">{p.stock}</span> ·{' '}
                      <span className="font-mono">{formatPkr(p.pricePkr)}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => loadProdToEdit(p)}
                      className="px-3 py-1.5 border border-[#D8CEC0] text-xs hover:border-[#3A2618] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      aria-label={`Delete ${p.name}`}
                      className="p-1.5 text-[#8A7E70] hover:text-[#8C2D19] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Categories Manager */}
        {tab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const cat: CategoryItem = {
                  id: sanitizeId(cName),
                  name: cName.trim(),
                  slug: sanitizeId(cName),
                  description: cDesc.trim() || 'Curated luxury furniture category.',
                  imageUrl: cImage,
                  displayOrder: Number(cOrder) || 15,
                  isActive: true,
                };
                await upsertCategory(cat);
                setCName('');
                setCDesc('');
                setCOrder('');
              }}
              className="lg:col-span-4 bg-white border border-[#E6DFD3] p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-2xl text-[#141210] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#B68D40]" />
                <span>Add / Update Category</span>
              </h2>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  placeholder="e.g. Accent Consoles"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Category Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={cDesc}
                  onChange={(e) => setCDesc(e.target.value)}
                  placeholder="Short editorial description"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  value={cOrder}
                  onChange={(e) => setCOrder(e.target.value)}
                  placeholder="15"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Category Cover Image
                </label>
                <select
                  value={cImage}
                  onChange={(e) => setCImage(e.target.value)}
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                >
                  {STUDIO_IMAGES.map((i) => (
                    <option key={i.label} value={i.url}>{i.label}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold cursor-pointer"
              >
                Save Category
              </button>
            </form>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map((c) => (
                <div key={c.id} className="bg-white border border-[#E6DFD3] p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-[#141210]">{c.name}</p>
                    <p className="text-xs text-[#6E6459] line-clamp-1">{c.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCategory(c.id)}
                    aria-label={`Delete ${c.name}`}
                    className="p-1.5 text-[#8A7E70] hover:text-[#8C2D19] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Orders Manager */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {adminOrders.length === 0 ? (
              <p className="bg-white border border-[#E6DFD3] p-8 text-sm text-[#6E6459]">
                No customer orders found in Firestore yet.
              </p>
            ) : (
              adminOrders.map((ord) => (
                <div key={ord.id} className="bg-white border border-[#E6DFD3] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-mono text-sm font-semibold text-[#141210]">
                      {ord.orderNumber} · {ord.customerName}
                    </p>
                    <p className="text-xs text-[#6E6459]">
                      {ord.city} ({ord.customerPhone}) · {ord.paymentMethod.toUpperCase()} · {formatFirestoreDate(ord.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm font-semibold text-[#141210] tabular-nums">
                      {formatPkr(ord.totalPkr)}
                    </span>
                    <select
                      value={ord.status}
                      onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                      className="px-3 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-xs font-medium cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="crafting">Crafting</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 5. Customers */}
        {tab === 'customers' && (
          <div className="bg-white border border-[#E6DFD3] overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-[#FAF7F2] border-b border-[#E5DDD0] text-xs uppercase tracking-wider text-[#756A5D]">
                <tr>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">City</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4">Wishlist</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8DD]">
                {adminCustomers.map((c) => (
                  <tr key={c.uid}>
                    <td className="py-3.5 px-4 font-medium text-[#141210]">{c.displayName}</td>
                    <td className="py-3.5 px-4 text-[#5C5349]">{c.email}</td>
                    <td className="py-3.5 px-4 text-[#5C5349]">{c.defaultCity || '—'}</td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#5C5349]">{c.phone || '—'}</td>
                    <td className="py-3.5 px-4 font-mono text-xs tabular-nums">{c.wishlist?.length || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 6. Banners */}
        {tab === 'banners' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const b: Banner = {
                  id: sanitizeId(bId),
                  title: bTitle,
                  subtitle: bSubtitle,
                  ctaLabel: bCtaLabel,
                  ctaTarget: 'shop',
                  imageUrl: bImage,
                  placement: bPlacement,
                  isActive: true,
                };
                await upsertBanner(b);
              }}
              className="lg:col-span-5 bg-white border border-[#E6DFD3] p-6 space-y-4"
            >
              <h2 className="font-display text-2xl text-[#141210]">Update Website Banner</h2>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Banner ID *
                </label>
                <input
                  type="text"
                  required
                  value={bId}
                  onChange={(e) => setBId(e.target.value)}
                  placeholder="hero-main or offer-seasonal"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm font-mono placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Placement *
                </label>
                <select
                  value={bPlacement}
                  onChange={(e) => setBPlacement(e.target.value as Banner['placement'])}
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                >
                  <option value="hero">Hero Banner</option>
                  <option value="offer">Seasonal Offer Banner</option>
                  <option value="promo">Promo Strip</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Headline Title *
                </label>
                <input
                  type="text"
                  required
                  value={bTitle}
                  onChange={(e) => setBTitle(e.target.value)}
                  placeholder="e.g. Transform Your Home with Timeless Elegance."
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Subtitle Text *
                </label>
                <textarea
                  rows={2}
                  required
                  value={bSubtitle}
                  onChange={(e) => setBSubtitle(e.target.value)}
                  placeholder="e.g. Discover beautiful furniture designed for comfort, quality and style."
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Button Label *
                </label>
                <input
                  type="text"
                  required
                  value={bCtaLabel}
                  onChange={(e) => setBCtaLabel(e.target.value)}
                  placeholder="e.g. Shop Now"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Banner Image *
                </label>
                <select
                  value={bImage}
                  onChange={(e) => setBImage(e.target.value)}
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm"
                >
                  {STUDIO_IMAGES.map((i) => (
                    <option key={i.label} value={i.url}>{i.label}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="w-full py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold cursor-pointer">
                Publish Banner
              </button>
            </form>
            <div className="lg:col-span-7 space-y-4">
              {banners.map((b) => (
                <div key={b.id} className="bg-white border border-[#E6DFD3] p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-wider text-[#B68D40]">
                      {b.placement} · {b.id}
                    </p>
                    <p className="font-display text-xl text-[#141210]">{b.title}</p>
                    <p className="text-xs text-[#6E6459] line-clamp-1">{b.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBanner(b.id)}
                    aria-label={`Delete ${b.id}`}
                    className="p-1.5 text-[#8A7E70] hover:text-[#8C2D19] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. Room Lookbook Editor */}
        {tab === 'lookbook' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await upsertLookbookConfig({
                    heading: lbHeading,
                    subtitle: lbSubtitle,
                    imageUrl: lbImageUrl,
                    pin1Label: lbPin1Label,
                    pin1ProductId: lbPin1ProductId,
                    pin1X: lbPin1X,
                    pin1Y: lbPin1Y,
                    pin2Label: lbPin2Label,
                    pin2ProductId: lbPin2ProductId,
                    pin2X: lbPin2X,
                    pin2Y: lbPin2Y,
                    pin3Label: lbPin3Label,
                    pin3ProductId: lbPin3ProductId,
                    pin3X: lbPin3X,
                    pin3Y: lbPin3Y,
                  });
                } catch (err) {
                  if (err instanceof Error) notify(err.message, 'error');
                }
              }}
              className="lg:col-span-6 bg-white border border-[#E6DFD3] p-6 space-y-4"
            >
              <div>
                <h2 className="font-display text-2xl text-[#141210]">Interactive Room Lookbook</h2>
                <p className="text-xs text-[#6E6459] mt-1">
                  Customize the home page room photo, heading, and which furniture piece opens when customers click Pin 01, Pin 02, or Pin 03.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Section Heading *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={lbHeading}
                  onChange={(e) => setLbHeading(e.target.value)}
                  placeholder="e.g. Shop the Living Sanctuary"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Subtitle / Helper Text
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={lbSubtitle}
                  onChange={(e) => setLbSubtitle(e.target.value)}
                  placeholder="e.g. Click any numbered pin to inspect the furniture piece and price"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-[#6E6459]">
                  Room Photo URL or Choose Studio Photo *
                </label>
                <input
                  type="text"
                  required
                  maxLength={500}
                  value={lbImageUrl}
                  onChange={(e) => setLbImageUrl(e.target.value)}
                  placeholder="Paste room image URL or pick a studio photo below"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-xs font-mono placeholder:text-[#9A8E80]"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {STUDIO_IMAGES.map((img) => (
                    <button
                      key={img.label}
                      type="button"
                      onClick={() => setLbImageUrl(img.url)}
                      className={`px-2 py-1 text-[10px] border cursor-pointer transition-colors ${
                        lbImageUrl === img.url
                          ? 'bg-[#3A2618] text-[#FAF7F2] border-[#3A2618]'
                          : 'border-[#D8CEC0] bg-[#FAF7F2] hover:border-[#3A2618]'
                      }`}
                    >
                      {img.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#EFE8DD] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#3A2618]">
                    Select Pin to Edit
                  </p>
                  <div className="flex gap-1.5">
                    {([1, 2, 3] as const).map((pinNum) => (
                      <button
                        key={pinNum}
                        type="button"
                        onClick={() => setActiveEditPin(pinNum)}
                        className={`px-3 py-1.5 text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                          activeEditPin === pinNum
                            ? 'bg-[#3A2618] text-[#D4B475] border-[#3A2618]'
                            : 'bg-[#FAF7F2] text-[#5C5349] border-[#D8CEC0] hover:border-[#3A2618]'
                        }`}
                      >
                        Pin 0{pinNum}
                      </button>
                    ))}
                  </div>
                </div>

                {activeEditPin === 1 && (
                  <div className="space-y-3 bg-[#FAF7F2] border border-[#E6DFD3] p-4">
                    <div>
                      <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                        Pin 01 Label
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={lbPin1Label}
                        onChange={(e) => setLbPin1Label(e.target.value)}
                        placeholder="e.g. Signature Sofa"
                        className="w-full px-3 py-2 border border-[#D8CEC0] bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                        Pin 01 Linked Product
                      </label>
                      <select
                        value={lbPin1ProductId}
                        onChange={(e) => setLbPin1ProductId(e.target.value)}
                        className="w-full px-3 py-2 border border-[#D8CEC0] bg-white text-sm"
                      >
                        <option value="">Auto-match by category</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatPkr(p.pricePkr)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-white border border-[#E6DFD3] px-3 py-2">
                        <span className="block text-[10px] uppercase tracking-wider text-[#756A5D]">Horizontal (X %)</span>
                        <span className="font-mono font-semibold text-[#141210]">{lbPin1X}%</span>
                      </div>
                      <div className="bg-white border border-[#E6DFD3] px-3 py-2">
                        <span className="block text-[10px] uppercase tracking-wider text-[#756A5D]">Vertical (Y %)</span>
                        <span className="font-mono font-semibold text-[#141210]">{lbPin1Y}%</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeEditPin === 2 && (
                  <div className="space-y-3 bg-[#FAF7F2] border border-[#E6DFD3] p-4">
                    <div>
                      <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                        Pin 02 Label
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={lbPin2Label}
                        onChange={(e) => setLbPin2Label(e.target.value)}
                        placeholder="e.g. Accent Lounge Chair"
                        className="w-full px-3 py-2 border border-[#D8CEC0] bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                        Pin 02 Linked Product
                      </label>
                      <select
                        value={lbPin2ProductId}
                        onChange={(e) => setLbPin2ProductId(e.target.value)}
                        className="w-full px-3 py-2 border border-[#D8CEC0] bg-white text-sm"
                      >
                        <option value="">Auto-match by category</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatPkr(p.pricePkr)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-white border border-[#E6DFD3] px-3 py-2">
                        <span className="block text-[10px] uppercase tracking-wider text-[#756A5D]">Horizontal (X %)</span>
                        <span className="font-mono font-semibold text-[#141210]">{lbPin2X}%</span>
                      </div>
                      <div className="bg-white border border-[#E6DFD3] px-3 py-2">
                        <span className="block text-[10px] uppercase tracking-wider text-[#756A5D]">Vertical (Y %)</span>
                        <span className="font-mono font-semibold text-[#141210]">{lbPin2Y}%</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeEditPin === 3 && (
                  <div className="space-y-3 bg-[#FAF7F2] border border-[#E6DFD3] p-4">
                    <div>
                      <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                        Pin 03 Label
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={lbPin3Label}
                        onChange={(e) => setLbPin3Label(e.target.value)}
                        placeholder="e.g. Travertine Table"
                        className="w-full px-3 py-2 border border-[#D8CEC0] bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                        Pin 03 Linked Product
                      </label>
                      <select
                        value={lbPin3ProductId}
                        onChange={(e) => setLbPin3ProductId(e.target.value)}
                        className="w-full px-3 py-2 border border-[#D8CEC0] bg-white text-sm"
                      >
                        <option value="">Auto-match by category</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatPkr(p.pricePkr)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-white border border-[#E6DFD3] px-3 py-2">
                        <span className="block text-[10px] uppercase tracking-wider text-[#756A5D]">Horizontal (X %)</span>
                        <span className="font-mono font-semibold text-[#141210]">{lbPin3X}%</span>
                      </div>
                      <div className="bg-white border border-[#E6DFD3] px-3 py-2">
                        <span className="block text-[10px] uppercase tracking-wider text-[#756A5D]">Vertical (Y %)</span>
                        <span className="font-mono font-semibold text-[#141210]">{lbPin3Y}%</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] cursor-pointer"
              >
                Save Room Lookbook
              </button>
            </form>

            <div className="lg:col-span-6 bg-white border border-[#E6DFD3] p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#B68D40] font-medium">
                    Click Photo to Position Pin 0{activeEditPin}
                  </p>
                  <p className="text-xs text-[#6E6459] mt-0.5">
                    Click directly on any sofa, chair, or table in the photo to move the selected pin there.
                  </p>
                </div>
              </div>

              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.round(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)) * 10) / 10;
                  const y = Math.round(Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)) * 10) / 10;
                  if (activeEditPin === 1) {
                    setLbPin1X(x);
                    setLbPin1Y(y);
                  } else if (activeEditPin === 2) {
                    setLbPin2X(x);
                    setLbPin2Y(y);
                  } else {
                    setLbPin3X(x);
                    setLbPin3Y(y);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Click to place Pin 0${activeEditPin} on room photo`}
                className="relative w-full h-[320px] sm:h-[380px] bg-[#141210] overflow-hidden border border-[#E6DFD3] cursor-crosshair select-none"
              >
                <ResilientImage
                  src={lbImageUrl || IMG_HERO}
                  alt={lbHeading || 'Room lookbook preview'}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#141210]/35 via-transparent to-transparent pointer-events-none"
                  aria-hidden="true"
                />

                {[
                  { num: 1 as const, label: lbPin1Label, x: lbPin1X, y: lbPin1Y },
                  { num: 2 as const, label: lbPin2Label, x: lbPin2X, y: lbPin2Y },
                  { num: 3 as const, label: lbPin3Label, x: lbPin3X, y: lbPin3Y },
                ].map((pin) => {
                  const isSelected = activeEditPin === pin.num;
                  return (
                    <button
                      key={pin.num}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveEditPin(pin.num);
                      }}
                      style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                      aria-label={`Select Pin 0${pin.num}: ${pin.label}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center border font-mono text-xs font-semibold shadow-lg transition-transform cursor-pointer ${
                        isSelected
                          ? 'bg-[#3A2618] border-[#D4B475] text-[#D4B475] scale-115 ring-4 ring-[#D4B475]/40 z-20'
                          : 'bg-white/95 border-[#D8CEC0] text-[#141210] hover:scale-105 z-10'
                      }`}
                    >
                      0{pin.num}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {[
                  { num: 1 as const, label: lbPin1Label, prodId: lbPin1ProductId, x: lbPin1X, y: lbPin1Y },
                  { num: 2 as const, label: lbPin2Label, prodId: lbPin2ProductId, x: lbPin2X, y: lbPin2Y },
                  { num: 3 as const, label: lbPin3Label, prodId: lbPin3ProductId, x: lbPin3X, y: lbPin3Y },
                ].map((pin) => {
                  const matchedProd = products.find((p) => p.id === pin.prodId);
                  return (
                    <button
                      key={pin.num}
                      type="button"
                      onClick={() => setActiveEditPin(pin.num)}
                      className={`text-left p-3 border transition-colors cursor-pointer ${
                        activeEditPin === pin.num
                          ? 'bg-[#FAF7F2] border-[#3A2618]'
                          : 'bg-white border-[#E6DFD3] hover:border-[#B68D40]'
                      }`}
                    >
                      <p className="font-mono text-[10px] text-[#B68D40] font-semibold">
                        PIN 0{pin.num} · {pin.x}%, {pin.y}%
                      </p>
                      <p className="font-medium text-[#141210] truncate mt-0.5">
                        {pin.label || `Pin 0${pin.num}`}
                      </p>
                      <p className="text-[11px] text-[#6E6459] truncate">
                        {matchedProd ? matchedProd.name : 'Auto-matched'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 8. Showroom Contact Editor */}
        {tab === 'contact' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await upsertShowroomInfo({
                    title: sTitle,
                    address: sAddress,
                    mapsQuery: sMapsQuery || sAddress,
                    phone: sPhone,
                    email: sEmail,
                    hours: sHours,
                    caption: sCaption,
                    bankTitle: sBankTitle,
                    bankName: sBankName,
                    bankAccount: sBankAccount,
                  });
                } catch (err) {
                  if (err instanceof Error) notify(err.message, 'error');
                }
              }}
              className="lg:col-span-7 bg-white border border-[#E6DFD3] p-6 sm:p-8 space-y-4"
            >
              <h2 className="font-display text-2xl text-[#141210]">Edit Showroom Location & Contact</h2>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Showroom Title *
                </label>
                <input
                  type="text"
                  required
                  value={sTitle}
                  onChange={(e) => setSTitle(e.target.value)}
                  placeholder="e.g. Jhang Flagship Showroom"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Showroom Address or Coordinates *
                </label>
                <input
                  type="text"
                  required
                  value={sAddress}
                  onChange={(e) => setSAddress(e.target.value)}
                  placeholder='e.g. Near Jamia Mahmoodia, Jhang, Punjab · 31°15&apos;38.3"N 72°20&apos;30.1"E'
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Google Maps Query / Pin Coordinates (for Open Directions button)
                </label>
                <input
                  type="text"
                  value={sMapsQuery}
                  onChange={(e) => setSMapsQuery(e.target.value)}
                  placeholder='e.g. 31°15&apos;38.3"N 72°20&apos;30.1"E'
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm font-mono placeholder:text-[#9A8E80]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                    Showroom Telephone *
                  </label>
                  <input
                    type="text"
                    required
                    value={sPhone}
                    onChange={(e) => setSPhone(e.target.value)}
                    placeholder="e.g. +92 300 8459210"
                    className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                    Concierge Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={sEmail}
                    onChange={(e) => setSEmail(e.target.value)}
                    placeholder="e.g. concierge@furnitureart.pk"
                    className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Business Hours *
                </label>
                <input
                  type="text"
                  required
                  value={sHours}
                  onChange={(e) => setSHours(e.target.value)}
                  placeholder="e.g. Monday – Saturday: 11:00 AM – 9:00 PM"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                  Showroom Photo Caption
                </label>
                <input
                  type="text"
                  value={sCaption}
                  onChange={(e) => setSCaption(e.target.value)}
                  placeholder="e.g. FURNITURE ART Flagship Showroom · Private Consultations Available"
                  className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                />
              </div>
              <div className="pt-3 border-t border-[#EFE8DD] space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#3A2618]">
                  Showroom Bank Transfer Details (Shown at Checkout)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                      Account Title
                    </label>
                    <input
                      type="text"
                      value={sBankTitle}
                      onChange={(e) => setSBankTitle(e.target.value)}
                      placeholder="e.g. Furniture Art (Pvt) Ltd"
                      className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                      Bank & Branch Name
                    </label>
                    <input
                      type="text"
                      value={sBankName}
                      onChange={(e) => setSBankName(e.target.value)}
                      placeholder="e.g. Meezan Bank Jhang Branch"
                      className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm placeholder:text-[#9A8E80]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6459] mb-1">
                    Account Number / IBAN
                  </label>
                  <input
                    type="text"
                    value={sBankAccount}
                    onChange={(e) => setSBankAccount(e.target.value)}
                    placeholder="e.g. PK42MEZN0002140105589123"
                    className="w-full px-3.5 py-2 border border-[#D8CEC0] bg-[#FAF7F2] text-sm font-mono placeholder:text-[#9A8E80]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#3A2618] text-[#FAF7F2] text-xs font-semibold hover:bg-[#24170E] cursor-pointer"
              >
                Save Showroom Contact & Bank Info
              </button>
            </form>

            <div className="lg:col-span-5 bg-white border border-[#E6DFD3] p-6 space-y-3">
              <p className="text-xs uppercase tracking-wider text-[#B68D40] font-medium">Live Preview</p>
              <h3 className="font-display text-2xl text-[#141210]">{sTitle || showroomInfo.title}</h3>
              <p className="text-xs text-[#5C5349]">
                <strong className="text-[#141210]">Address:</strong> {sAddress || showroomInfo.address}
              </p>
              <p className="text-xs text-[#5C5349]">
                <strong className="text-[#141210]">Telephone:</strong> {sPhone || showroomInfo.phone}
              </p>
              <p className="text-xs text-[#5C5349]">
                <strong className="text-[#141210]">Email:</strong> {sEmail || showroomInfo.email}
              </p>
              <p className="text-xs text-[#5C5349]">
                <strong className="text-[#141210]">Hours:</strong> {sHours || showroomInfo.hours}
              </p>
              <div className="pt-3 border-t border-[#EFE8DD] space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-[#B68D40] font-medium">Bank Transfer Preview</p>
                <p className="text-xs text-[#5C5349]">
                  <strong className="text-[#141210]">Account Title:</strong> {sBankTitle || showroomInfo.bankTitle || 'Not set'}
                </p>
                <p className="text-xs text-[#5C5349]">
                  <strong className="text-[#141210]">Bank:</strong> {sBankName || showroomInfo.bankName || 'Not set'}
                </p>
                <p className="text-xs text-[#5C5349] font-mono">
                  <strong className="text-[#141210] font-sans">IBAN / A/C:</strong> {sBankAccount || showroomInfo.bankAccount || 'Not set'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 9. Reviews & Inquiries */}
        {tab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h2 className="font-display text-2xl text-[#141210]">Customer Reviews ({reviews.length})</h2>
              {reviews.map((r) => (
                <div key={r.id} className="bg-white border border-[#E6DFD3] p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#141210]">{r.authorName}</span>
                    <span className="font-mono text-xs text-[#B68D40]">{'★'.repeat(r.rating)}</span>
                  </div>
                  <p className="text-xs text-[#5C5349]">{r.comment}</p>
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => moderateReview(r.id, !r.isApproved)}
                      className="text-xs underline text-[#3A2618] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{r.isApproved ? 'Hide Review' : 'Approve Review'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteReview(r.id)}
                      className="text-xs underline text-[#8C2D19] cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-2xl text-[#141210]">Showroom Inquiries ({adminInquiries.length})</h2>
              {adminInquiries.length === 0 ? (
                <p className="bg-white border border-[#E6DFD3] p-6 text-sm text-[#6E6459]">
                  No contact inquiries submitted yet.
                </p>
              ) : (
                adminInquiries.map((inq) => (
                  <div key={inq.id} className="bg-white border border-[#E6DFD3] p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#141210]">{inq.subject}</span>
                      <select
                        value={inq.status}
                        onChange={(e) => updateInquiryStatus(inq.id, e.target.value as 'new' | 'replied' | 'closed')}
                        className="px-2 py-1 border border-[#D8CEC0] bg-[#FAF7F2] text-xs"
                      >
                        <option value="new">New</option>
                        <option value="replied">Replied</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                    <p className="text-xs text-[#5C5349]">{inq.message}</p>
                    <p className="text-[11px] text-[#8A7E70]">
                      {inq.name} · {inq.email} · {inq.phone}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
