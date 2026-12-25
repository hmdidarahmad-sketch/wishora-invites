import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppRoute, LanguageCode } from '../../types/wishora';
import { TRANSLATIONS } from '../../config/i18n';
import { useAuth } from '../../hooks/useAuth';

interface NavbarProps {
  route: AppRoute;
  lang: LanguageCode;
  onNavigate: (route: AppRoute) => void;
  onStartCreate: () => void;
}

export function Navbar({ route, lang, onNavigate, onStartCreate }: NavbarProps) {
  const t = TRANSLATIONS[lang];
  const { user, isAdmin, signInWithGoogle } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: AppRoute; label: string }[] = [
    { id: 'templates', label: t.nav.templates },
    { id: 'layers', label: t.nav.layers },
    { id: 'dashboard', label: t.nav.dashboard },
    ...(isAdmin ? [{ id: 'admin' as AppRoute, label: t.nav.admin }] : []),
    { id: 'pricing', label: 'Pricing' },
  ];

  const handleNav = (id: AppRoute) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F2EA]/92 backdrop-blur-md border-b border-[#E3D9C7]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          onClick={() => handleNav('home')}
          className="font-display text-[22px] tracking-[0.16em] text-[#123B32] whitespace-nowrap shrink-0 cursor-pointer"
        >
          WISHORA
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#47413C]">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                route === item.id
                  ? 'text-[#123B32] border-b border-[#123B32]'
                  : 'hover:text-[#123B32]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center shrink-0">
          {user ? (
            <button
              onClick={onStartCreate}
              className="px-5 py-2 text-xs font-medium tracking-[0.06em] bg-[#123B32] text-[#F7F2EA] hover:bg-[#0D2A24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.createCard}
            </button>
          ) : (
            <button
              onClick={() => void signInWithGoogle()}
              className="px-5 py-2 text-xs font-medium tracking-[0.06em] bg-[#123B32] text-[#F7F2EA] hover:bg-[#0D2A24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.signIn}
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="md:hidden p-2 text-[#123B32] cursor-pointer"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[#E3D9C7] px-6 py-4 space-y-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`block w-full text-left py-2 text-sm font-medium ${
                route === item.id ? 'text-[#123B32]' : 'text-[#47413C]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#EFE8DC]">
            {user ? (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onStartCreate();
                }}
                className="w-full py-2.5 bg-[#123B32] text-[#F7F2EA] text-xs font-medium tracking-wider"
              >
                {t.nav.createCard}
              </button>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  void signInWithGoogle();
                }}
                className="w-full py-2.5 bg-[#123B32] text-[#F7F2EA] text-xs font-medium tracking-wider"
              >
                {t.nav.signIn}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
