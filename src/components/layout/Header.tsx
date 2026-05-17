import { Link, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const navLinks = [
  { path: '/', label: '首页' },
  { path: '/museum', label: '我的博物馆' },
  { path: '/about', label: '关于' },
];

export function Header() {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-[60] border-b border-white/40 bg-white/40 backdrop-blur-2xl">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="hero-core flex h-10 w-10 items-center justify-center transition-shadow group-hover:shadow-primary-500/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold gradient-text">情绪博物馆</span>
          </Link>

          <nav className="flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors ${
                  location.pathname === link.path
                    ? 'text-primary-700'
                    : 'text-gray-600 hover:text-primary-600'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
