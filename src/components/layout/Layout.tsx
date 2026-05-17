import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header.tsx';
import { Footer } from './Footer.tsx';
import { Toast } from '../ui/Toast.tsx';
import { AudioControl } from '../ui/AudioControl.tsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export function Layout() {
  const location = useLocation();
  const isResultLike = location.pathname === '/' || location.pathname.startsWith('/result');
  const isSecondaryPage = location.pathname.startsWith('/museum') || location.pathname.startsWith('/about');

  return (
    <div className="theme-shell min-h-screen flex flex-col">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className={`ambient-ring ${isResultLike ? 'opacity-100' : 'opacity-70'}`} />
        <div
          className={`ambient-ring ${isSecondaryPage ? 'opacity-45' : 'opacity-65'}`}
          style={{ width: 'min(42vw, 28rem)', animationDelay: '1.5s' }}
        />
        <div className={`floating-orb left-[-6rem] top-[8rem] h-64 w-64 ${isResultLike ? 'opacity-70' : 'opacity-45'}`} />
        <div
          className={`floating-orb right-[-5rem] top-[18rem] h-72 w-72 ${isResultLike ? 'opacity-65' : 'opacity-40'}`}
          style={{ animationDelay: '1.8s' }}
        />
        <div
          className={`floating-orb bottom-[6rem] left-[22%] h-80 w-80 ${location.pathname.startsWith('/museum') ? 'opacity-35' : 'opacity-55'}`}
          style={{ animationDelay: '3.2s' }}
        />
        <div className="star-particle-field">
          {Array.from({ length: isResultLike ? 22 : 14 }).map((_, index) => (
            <span
              key={index}
              className="star-particle"
              style={{
                left: `${(index * 13) % 100}%`,
                top: `${(index * 19) % 100}%`,
                animationDelay: `${index * 0.42}s`,
                animationDuration: `${12 + (index % 5) * 2}s`,
                width: `${4 + (index % 4)}px`,
                height: `${4 + (index % 4)}px`,
              }}
            />
          ))}
        </div>
      </div>
      <ScrollToTop />
      <Header />
      <main className="relative flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -16, filter: 'blur(12px)' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <Toast />
      <AudioControl />
    </div>
  );
}
