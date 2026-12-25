import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Eye,
  Heart,
  Monitor,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import { Category, LanguageCode, TemplateItem } from '../../types/wishora';
import { getCategoryName, getTemplateTitle } from '../../config/catalog';
import { TRANSLATIONS } from '../../config/i18n';
import { useAuth } from '../../hooks/useAuth';
import { toggleFavoriteTemplate } from '../../services/firebase/db';
import { CinematicCardPlayer } from '../../engines/animation-engine/CinematicCardPlayer';
import { CardArtworkFrame, resolveArtworkMotif } from '../../engines/animation-engine/CardArtworkFrame';
import { PetalShowerCanvas } from '../../engines/animation-engine/PetalShowerCanvas';

interface MarketplaceViewProps {
  lang: LanguageCode;
  categories: Category[];
  templates: TemplateItem[];
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
  onCustomizeTemplate: (tpl: TemplateItem) => void;
}

type CollectionTab = 'all' | 'trending' | 'featured' | 'free' | 'premium';
type SortOption = 'featured' | 'title' | 'free-first' | 'reveal';

export function MarketplaceView({
  lang,
  categories,
  templates,
  selectedCategory,
  onSelectCategory,
  onCustomizeTemplate,
}: MarketplaceViewProps) {
  const t = TRANSLATIONS[lang];
  const { user, favorites, refreshFavorites, signInWithGoogle } = useAuth();
  const [search, setSearch] = useState('');
  const [collectionTab, setCollectionTab] = useState<CollectionTab>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [previewTpl, setPreviewTpl] = useState<TemplateItem | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive !== false),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = templates.filter((tpl) => {
      if (tpl.isActive === false) return false;
      if (selectedCategory !== 'all' && tpl.categoryId !== selectedCategory) return false;
      if (collectionTab === 'trending' && !tpl.isTrending) return false;
      if (collectionTab === 'featured' && !tpl.isFeatured) return false;
      if (collectionTab === 'free' && tpl.tier !== 'free') return false;
      if (collectionTab === 'premium' && tpl.tier !== 'premium' && tpl.tier !== 'pro') return false;
      if (!q) return true;
      const catName = getCategoryName(
        categories.find((c) => c.id === tpl.categoryId),
        lang
      ).toLowerCase();
      return (
        tpl.titleEn.toLowerCase().includes(q) ||
        tpl.titleBn.toLowerCase().includes(q) ||
        tpl.titleAr.toLowerCase().includes(q) ||
        (tpl.descriptionEn || '').toLowerCase().includes(q) ||
        catName.includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.titleEn.localeCompare(b.titleEn);
      if (sortBy === 'free-first') {
        const order = { free: 0, premium: 1, pro: 2 };
        return order[a.tier] - order[b.tier];
      }
      if (sortBy === 'reveal') return a.revealStyle.localeCompare(b.revealStyle);
      const score = (x: TemplateItem) => (x.isFeatured ? 2 : 0) + (x.isTrending ? 1 : 0);
      return score(b) - score(a);
    });
  }, [templates, selectedCategory, collectionTab, sortBy, search, categories, lang]);

  const handleFavorite = async (e: React.MouseEvent, tplId: string) => {
    e.stopPropagation();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    const isFav = favorites.includes(tplId);
    await toggleFavoriteTemplate(user.uid, tplId, isFav);
    await refreshFavorites();
  };

  const resetFilters = () => {
    setSearch('');
    onSelectCategory('all');
    setCollectionTab('all');
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 lg:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E2D8C7]">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#6B1F3A] mb-2">
            Template Marketplace
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#123B32]">
            Reusable Digital Invitation Designs
          </h1>
          <p className="text-sm text-[#57524C] mt-2 max-w-2xl leading-relaxed">
            Filter by collection or occasion, preview the live animated reveal on mobile or desktop frames, then customize names, photos, and Arabic or Bengali typography.
          </p>
        </div>
        <p className="text-xs text-[#7B746C] tabular-nums whitespace-nowrap shrink-0">
          {filtered.length} design{filtered.length === 1 ? '' : 's'} shown
        </p>
      </div>

      {/* Collection Tabs & Search/Sort Toolbar */}
      <div className="py-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center bg-[#EFE8DC] p-1 gap-0.5">
            {(
              [
                { id: 'all', label: 'All Designs' },
                { id: 'trending', label: 'Trending' },
                { id: 'featured', label: 'Featured' },
                { id: 'free', label: t.common.free },
                { id: 'premium', label: t.common.premium },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => setCollectionTab(item.id)}
                className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  collectionTab === item.id
                    ? 'bg-white text-[#123B32] shadow-xs'
                    : 'text-[#57524C] hover:text-[#17151A]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="tpl-sort" className="text-xs text-[#7B746C] whitespace-nowrap">
              Sort by
            </label>
            <select
              id="tpl-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 text-xs bg-white border border-[#D8CEBC] text-[#17151A] focus:outline-none focus:border-[#123B32]"
            >
              <option value="featured">Featured &amp; Trending</option>
              <option value="title">Title (A–Z)</option>
              <option value="free-first">Free First</option>
              <option value="reveal">Reveal Style</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#7B746C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.common.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D8CEBC] focus:outline-none focus:border-[#123B32]"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => onSelectCategory(e.target.value)}
            className="px-3.5 py-2.5 text-xs bg-white border border-[#D8CEBC] text-[#17151A] focus:outline-none focus:border-[#123B32] sm:max-w-[240px]"
          >
            <option value="all">{t.common.allCategories}</option>
            {activeCategories.map((c) => {
              const parent = c.parentId
                ? activeCategories.find((p) => p.id === c.parentId)
                : undefined;
              return (
                <option key={c.id} value={c.id}>
                  {parent ? `${getCategoryName(parent, lang)} / ` : ''}
                  {getCategoryName(c, lang)}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2D8C7] p-14 text-center">
          <p className="font-display text-xl text-[#17151A] mb-2">No matching templates</p>
          <p className="text-sm text-[#57524C] mb-5">
            Try clearing your search or choosing another category or collection tab.
          </p>
          <button
            onClick={resetFilters}
            className="px-5 py-2 bg-[#123B32] text-[#F7F2EA] text-xs font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
          {filtered.map((tpl) => {
            const cat = categories.find((c) => c.id === tpl.categoryId);
            const isFav = favorites.includes(tpl.id);
            return (
              <div
                key={tpl.id}
                onClick={() => {
                  setPreviewDevice('mobile');
                  setPreviewTpl(tpl);
                }}
                className="group cursor-pointer flex flex-col"
              >
                <div className="relative aspect-[9/15] overflow-hidden border border-[#E2D8C7] mb-3.5 transition-transform duration-500 group-hover:scale-[1.015]">
                  <CardArtworkFrame
                    motif={resolveArtworkMotif(tpl.categoryId, tpl.revealStyle, tpl.accentColor, tpl.textColor, tpl.backgroundUrl)}
                    accentOverride={tpl.accentColor}
                    compact
                  >
                    <div
                      className="w-full h-full flex flex-col items-center justify-center text-center px-5"
                      style={{ color: tpl.textColor === '#F7F2EA' ? '#F7F2EA' : '#3E2B22' }}
                    >
                      {tpl.defaultCustomData.calligraphy && (
                        <p className="font-arabic text-base mb-1" style={{ color: tpl.accentColor }} dir="rtl">
                          {tpl.defaultCustomData.calligraphy}
                        </p>
                      )}
                      <p className="text-[9px] uppercase tracking-[0.2em] opacity-75 mb-1">
                        {tpl.defaultCustomData.leadText || 'Invitation'}
                      </p>
                      <p className="font-script text-2xl wishora-gold-foil leading-tight">
                        {tpl.defaultCustomData.primaryName}
                        {tpl.defaultCustomData.secondaryName ? ` & ${tpl.defaultCustomData.secondaryName}` : ''}
                      </p>
                    </div>
                  </CardArtworkFrame>
                  {(tpl.id === 'tpl-petal-cascade-wedding' || tpl.id === 'tpl-eternal-love-wishes') && (
                    <div className="absolute inset-0 pointer-events-none z-20">
                      <PetalShowerCanvas
                        variant={tpl.id === 'tpl-eternal-love-wishes' ? 'crimson-love' : 'wedding-blush'}
                      />
                    </div>
                  )}
                  <button
                    onClick={(e) => void handleFavorite(e, tpl.id)}
                    aria-label={isFav ? 'Remove favorite' : 'Add favorite'}
                    className="absolute top-3 right-3 z-30 w-8 h-8 bg-white/92 text-[#6B1F3A] flex items-center justify-center border border-[#E2D8C7] hover:bg-white cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-[#6B1F3A]' : ''}`} />
                  </button>
                  <div className="absolute inset-x-0 bottom-0 z-30 p-3.5 bg-gradient-to-t from-black/70 via-black/30 to-transparent flex items-center justify-between gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F7F2EA]">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t.common.preview}</span>
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCustomizeTemplate(tpl);
                      }}
                      className="px-3 py-1 bg-[#F7F2EA] text-[#123B32] text-[11px] font-medium hover:bg-white cursor-pointer"
                    >
                      {t.common.customize}
                    </button>
                  </div>
                </div>

                {/* Unboxed metadata row */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#7B746C] mb-1">
                  <span>{getCategoryName(cat, lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">
                    {tpl.tier === 'free'
                      ? t.common.free
                      : tpl.tier === 'pro'
                      ? t.common.pro
                      : t.common.premium}
                  </span>
                  {tpl.isTrending && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#6B1F3A] font-medium">Trending</span>
                    </>
                  )}
                </div>

                <h3 className="font-display text-lg text-[#17151A] group-hover:text-[#123B32] transition-colors">
                  {getTemplateTitle(tpl, lang)}
                </h3>
                <p className="text-xs text-[#57524C] mt-1 line-clamp-2 leading-relaxed">
                  {tpl.descriptionEn}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Template Details & Responsive Live Preview Modal */}
      {previewTpl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-[#F7F2EA] border border-[#D6B66C]/60 shadow-2xl my-auto overflow-hidden">
            <button
              onClick={() => setPreviewTpl(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 bg-white border border-[#D8CEBC] flex items-center justify-center text-[#17151A] hover:border-[#123B32] cursor-pointer"
              aria-label="Close preview"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left: Responsive Live Animated Preview */}
              <div className="md:col-span-6 bg-[#EFE8DC] p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[#E2D8C7]">
                <div className="flex items-center bg-white border border-[#D8CEBC] p-0.5 mb-5">
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      previewDevice === 'mobile'
                        ? 'bg-[#123B32] text-[#F7F2EA]'
                        : 'text-[#57524C]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile</span>
                  </button>
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      previewDevice === 'desktop'
                        ? 'bg-[#123B32] text-[#F7F2EA]'
                        : 'text-[#57524C]'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Wide Frame</span>
                  </button>
                </div>

                <div className={`w-full transition-all ${previewDevice === 'mobile' ? 'max-w-[270px]' : 'max-w-[340px]'}`}>
                  <CinematicCardPlayer
                    categoryId={previewTpl.categoryId}
                    customData={{
                      ...previewTpl.defaultCustomData,
                      language: lang,
                    }}
                    designConfig={{
                      accentColor: previewTpl.accentColor,
                      textColor: previewTpl.textColor,
                      fontPairing: lang === 'bn' ? 'bengali' : lang === 'ar' ? 'arabic' : 'script',
                      overlayOpacity: previewTpl.textColor === '#F7F2EA' ? 0.24 : 0.14,
                      frameStyle: 'arch',
                      backgroundOverrideUrl: previewTpl.backgroundUrl,
                    }}
                    animationConfig={{
                      revealStyle: previewTpl.revealStyle,
                      particles:
                        previewTpl.id === 'tpl-petal-cascade-wedding' ||
                        previewTpl.id === 'tpl-eternal-love-wishes' ||
                        previewTpl.categoryId === 'love-romance' ||
                        previewTpl.revealStyle === 'wax-envelope'
                          ? 'rose-petals'
                          : previewTpl.categoryId === 'birthday'
                          ? 'confetti'
                          : previewTpl.categoryId === 'baby-shower' || previewTpl.categoryId === 'new-baby'
                          ? 'balloons'
                          : 'gold-dust',
                      autoPlayScenes: false,
                      sceneDurationMs: 5200,
                      ambientAudio: false,
                      audioMood: 'soft-piano',
                    }}
                    lang={lang}
                    compact={previewDevice === 'mobile'}
                    startOpened={false}
                  />
                </div>
              </div>

              {/* Right: Template Details & Actions */}
              <div className="md:col-span-6 p-7 md:p-8 flex flex-col justify-between bg-white">
                <div className="space-y-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B1F3A] mb-2">
                      <span>
                        {getCategoryName(
                          categories.find((c) => c.id === previewTpl.categoryId),
                          lang
                        )}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{previewTpl.tier}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{previewTpl.revealStyle.replace('-', ' ')}</span>
                    </div>
                    <h2 className="font-display text-3xl text-[#123B32] leading-tight">
                      {getTemplateTitle(previewTpl, lang)}
                    </h2>
                  </div>

                  <p className="text-sm text-[#57524C] leading-relaxed">
                    {previewTpl.descriptionEn}
                  </p>

                  <div className="border-t border-[#EFE8DC] pt-4 space-y-2.5 text-xs text-[#47413C]">
                    <p className="font-medium text-[#17151A] text-xs uppercase tracking-[0.14em]">
                      Included Editable Sections
                    </p>
                    <p>· Names, monogram seal &amp; optional Arabic calligraphy</p>
                    <p>· English, Bengali &amp; Arabic (RTL) typography</p>
                    <p>· Date, time, countdown, venue &amp; Google Maps link</p>
                    <p>· Optional couple/event portrait photo &amp; schedule</p>
                    <p>· Unique public link, QR code &amp; guest RSVP form</p>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-[#EFE8DC] flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      const target = previewTpl;
                      setPreviewTpl(null);
                      onCustomizeTemplate(target);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#123B32] text-[#F7F2EA] text-xs font-medium tracking-wider uppercase hover:bg-[#0D2A24] transition-colors cursor-pointer"
                  >
                    <span>{t.common.customize}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => void handleFavorite(e, previewTpl.id)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-[#D8CEBC] text-xs font-medium text-[#6B1F3A] hover:border-[#6B1F3A] transition-colors cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${favorites.includes(previewTpl.id) ? 'fill-[#6B1F3A]' : ''}`} />
                    <span>{favorites.includes(previewTpl.id) ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
