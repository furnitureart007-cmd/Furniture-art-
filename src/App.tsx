import { AnimatePresence, motion } from 'motion/react';
import { CompareModal } from './components/CompareModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingUtilities } from './components/FloatingUtilities';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { QuickViewModal } from './components/QuickViewModal';
import { ToastContainer } from './components/ToastContainer';
import { StoreProvider, useStore } from './context/StoreContext';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CheckoutPage, OrderConfirmationPage } from './pages/CheckoutPages';
import { CategoriesPage, CollectionsPage } from './pages/DirectoryPages';
import { HomePage } from './pages/HomePage';
import { AboutPage, ContactPage, FaqPage, PolicyPage, TrackOrderPage } from './pages/InfoPages';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';

function AppShell() {
  const { page } = useStore();

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage />;
      case 'shop':
        return <ShopPage />;
      case 'categories':
        return <CategoriesPage />;
      case 'collections':
        return <CollectionsPage />;
      case 'product':
        return <ProductDetailPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'order-confirmation':
        return <OrderConfirmationPage />;
      case 'account':
        return <AccountPage />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'track-order':
        return <TrackOrderPage />;
      case 'faq':
        return <FaqPage />;
      case 'privacy-policy':
        return <PolicyPage kind="privacy" />;
      case 'terms':
        return <PolicyPage kind="terms" />;
      case 'return-policy':
        return <PolicyPage kind="returns" />;
      case 'shipping-policy':
        return <PolicyPage kind="shipping" />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#141210]">
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <QuickViewModal />
      <CompareModal />
      <FloatingUtilities />
      <FloatingWhatsApp />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
