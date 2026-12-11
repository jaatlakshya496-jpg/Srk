import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { StudioProvider } from './context/StudioContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { HomePage } from './pages/HomePage';

const HaircutsPage = lazy(() =>
  import('./pages/HaircutsPage').then((m) => ({ default: m.HaircutsPage }))
);
const BookingPage = lazy(() =>
  import('./pages/BookingPage').then((m) => ({ default: m.BookingPage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const FaqPage = lazy(() =>
  import('./pages/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AdminPortalPage = lazy(() =>
  import('./pages/AdminPortalPage').then((m) => ({ default: m.AdminPortalPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const AiAssistantWidget = lazy(() =>
  import('./components/AiAssistantWidget').then((m) => ({ default: m.AiAssistantWidget }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const RouteFallback = () => (
  <main className="flex min-h-[70vh] items-center justify-center bg-[#0C0B0A] text-sm text-[#A89F91]">
    Loading studio page...
  </main>
);

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <StudioProvider>
          <BrowserRouter>
            <ScrollToTop />
            <div className="flex min-h-screen flex-col bg-[#0C0B0A] text-[#F5F1EA]">
              <Navbar />
              <div className="flex-1">
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/haircuts" element={<HaircutsPage />} />
                    <Route path="/haircuts/:styleId" element={<HaircutsPage />} />
                    <Route path="/book" element={<BookingPage />} />
                    <Route path="/services" element={<ServicesPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/faq" element={<FaqPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/admin" element={<AdminPortalPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
              </div>
              <Footer />
              <Suspense fallback={null}>
                <AiAssistantWidget />
              </Suspense>
              <WhatsAppButton />
            </div>
          </BrowserRouter>
        </StudioProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
