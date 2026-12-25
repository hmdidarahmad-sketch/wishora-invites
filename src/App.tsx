import { useEffect, useState } from 'react';
import {
  AppRoute,
  CardDocument,
  Category,
  LanguageCode,
  TemplateItem,
} from './types/wishora';
import { INITIAL_CATEGORIES, INITIAL_TEMPLATES } from './config/catalog';
import { AuthProvider } from './hooks/useAuth';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { Navbar } from './components/layout/Navbar';
import { HomeView } from './components/features/HomeView';
import { MarketplaceView } from './components/features/MarketplaceView';
import { CustomizerView } from './components/features/CustomizerView';
import { DashboardView } from './components/features/DashboardView';
import { AdminPanel } from './components/features/AdminPanel';
import { PublicCardView } from './components/features/PublicCardView';
import { InfoPage, PricingPage } from './components/features/StaticPages';
import { EditableLayersStudio } from './engines/layer-studio/EditableLayersStudio';
import { loadRemoteCategories, loadRemoteTemplates } from './services/firebase/db';

function parseCardSlugFromHash(): string | null {
  const hash = window.location.hash || '';
  const match = hash.match(/^#card\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

function WishoraApp() {
  const [lang, setLang] = useState<LanguageCode>('en');
  const [route, setRoute] = useState<AppRoute>(() =>
    parseCardSlugFromHash() ? 'public-card' : 'home'
  );
  const [publicSlug, setPublicSlug] = useState<string | null>(() =>
    parseCardSlugFromHash()
  );

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [templates, setTemplates] = useState<TemplateItem[]>(INITIAL_TEMPLATES);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const [activeTemplate, setActiveTemplate] = useState<TemplateItem>(INITIAL_TEMPLATES[0]);
  const [editingCard, setEditingCard] = useState<CardDocument | null>(null);
  const [overrideNames, setOverrideNames] = useState<{ primary: string; secondary: string } | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const onHashChange = () => {
      const slug = parseCardSlugFromHash();
      if (slug) {
        setPublicSlug(slug);
        setRoute('public-card');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    const syncRemote = async () => {
      const [remoteCats, remoteTpls] = await Promise.all([
        loadRemoteCategories(),
        loadRemoteTemplates(),
      ]);
      if (!active) return;
      if (remoteCats.length > 0) setCategories(remoteCats);
      if (remoteTpls.length > 0) {
        setTemplates((prev) => {
          const merged = prev.map((local) => {
            const match = remoteTpls.find((r) => r.id === local.id);
            return match
              ? { ...local, ...match, defaultCustomData: local.defaultCustomData }
              : local;
          });
          const localIds = new Set(prev.map((l) => l.id));
          const added = remoteTpls
            .filter((r) => !localIds.has(r.id))
            .map((r) => ({
              ...INITIAL_TEMPLATES[0],
              ...r,
              defaultCustomData: INITIAL_TEMPLATES[0].defaultCustomData,
            }));
          return [...added, ...merged];
        });
      }
    };
    void syncRemote();
    return () => {
      active = false;
    };
  }, []);

  const navigate = (next: AppRoute) => {
    if (next !== 'public-card' && window.location.hash.startsWith('#card/')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTemplateCustomizer = (
    tpl: TemplateItem,
    names?: { primary: string; secondary: string }
  ) => {
    setActiveTemplate(tpl);
    setEditingCard(null);
    setOverrideNames(names || null);
    navigate('customizer');
  };

  const openPublicCard = (slug: string) => {
    setPublicSlug(slug);
    window.location.hash = `#card/${slug}`;
    setRoute('public-card');
    window.scrollTo({ top: 0 });
  };

  if (route === 'public-card' && publicSlug) {
    return (
      <PublicCardView
        slug={publicSlug}
        templates={templates}
        lang={lang}
        onBackHome={() => navigate('home')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F2EA] text-[#17151A]">
      <Navbar
        route={route}
        lang={lang}
        onNavigate={navigate}
        onStartCreate={() => openTemplateCustomizer(templates[0])}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomeView
            lang={lang}
            categories={categories}
            templates={templates}
            onNavigate={navigate}
            onSelectTemplate={openTemplateCustomizer}
            onSelectCategory={(catId) => {
              setSelectedCategory(catId);
              navigate('templates');
            }}
          />
        )}

        {route === 'templates' && (
          <MarketplaceView
            lang={lang}
            categories={categories}
            templates={templates}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onCustomizeTemplate={(tpl) => openTemplateCustomizer(tpl)}
          />
        )}

        {route === 'customizer' && (
          <CustomizerView
            lang={lang}
            template={activeTemplate}
            initialCard={editingCard}
            initialNames={overrideNames}
            onBack={() => navigate('templates')}
            onSaved={(saved) => setEditingCard(saved)}
            onOpenPublic={openPublicCard}
          />
        )}

        {route === 'layers' && <EditableLayersStudio />}

        {route === 'dashboard' && (
          <DashboardView
            lang={lang}
            templates={templates}
            onChangeLang={setLang}
            onEditCard={(card) => {
              const tpl = templates.find((t) => t.id === card.templateId) || templates[0];
              setActiveTemplate(tpl);
              setEditingCard(card);
              setOverrideNames(null);
              navigate('customizer');
            }}
            onCreateNew={() => navigate('templates')}
            onOpenPublic={openPublicCard}
            onSelectTemplate={(tpl) => openTemplateCustomizer(tpl)}
          />
        )}

        {route === 'admin' && (
          <AdminPanel
            categories={categories}
            templates={templates}
            onCategoriesChange={setCategories}
            onTemplatesChange={setTemplates}
          />
        )}

        {route === 'pricing' && (
          <PricingPage lang={lang} onStart={() => navigate('templates')} />
        )}

        {route === 'about' && (
          <InfoPage
            title="About Wishora"
            body={[
              'Wishora is a digital invitation and celebration experience platform created for Bangladesh and international families, couples, organizers, and businesses.',
              'Every Moment Deserves a Beautiful Wish. Our mission is to transform traditional static cards into warm, personalized animated invitations in English, Bengali, and Arabic.',
            ]}
          />
        )}

        {route === 'contact' && (
          <InfoPage
            title="Contact"
            body={[
              'For partnership inquiries, event organizer plans, or support requests regarding your Wishora invitations, reach out via your registered account contact channel.',
              'Dedicated cloud database: wishora-ced99.',
            ]}
          />
        )}

        {route === 'legal' && (
          <InfoPage
            title="Privacy & Terms"
            body={[
              'Wishora stores your invitation drafts, published card snapshots, favorites, and guest RSVP responses inside your dedicated Firebase Firestore project with owner-only privacy rules.',
              'Private user emails and guest RSVP records are never exposed publicly. Online payment processing is not active during Phase 1.',
            ]}
          />
        )}
      </main>

      {/* Quiet Footer with Multilingual Switcher */}
      <footer className="border-t border-[#E2D8C7] bg-[#F7F2EA] py-12 mt-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <p className="font-display text-xl tracking-[0.14em] text-[#123B32]">WISHORA</p>
            <p className="text-xs text-[#6E675F] mt-1">
              Every Moment Deserves a Beautiful Wish.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#57524C]">
            <button onClick={() => navigate('templates')} className="hover:text-[#123B32] cursor-pointer">Templates</button>
            <button onClick={() => navigate('layers')} className="hover:text-[#123B32] cursor-pointer">Layer Studio</button>
            <button onClick={() => navigate('pricing')} className="hover:text-[#123B32] cursor-pointer">Pricing</button>
            <button onClick={() => navigate('about')} className="hover:text-[#123B32] cursor-pointer">About</button>
            <button onClick={() => navigate('contact')} className="hover:text-[#123B32] cursor-pointer">Contact</button>
            <button onClick={() => navigate('legal')} className="hover:text-[#123B32] cursor-pointer">Privacy & Terms</button>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center border border-[#D8CEBC] bg-white p-0.5">
            {(
              [
                { code: 'en', label: 'EN' },
                { code: 'bn', label: 'বাংলা' },
                { code: 'ar', label: 'العربية' },
              ] as const
            ).map((item) => (
              <button
                key={item.code}
                onClick={() => setLang(item.code)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  lang === item.code
                    ? 'bg-[#123B32] text-[#F7F2EA]'
                    : 'text-[#57524C] hover:text-[#123B32]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-8 pt-6 border-t border-[#E5DAC8] text-[11px] text-[#8A8278] flex flex-wrap justify-between gap-2">
          <span>© {new Date().getFullYear()} Wishora. All rights reserved.</span>
          <span>English · বাংলা · العربية</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider preferredLang="en">
        <WishoraApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
