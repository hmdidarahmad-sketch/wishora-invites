import { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, Play, X } from 'lucide-react';
import {
  AppRoute,
  CardCustomData,
  Category,
  LanguageCode,
  TemplateItem,
} from '../../types/wishora';
import {
  getCategoryName,
  getTemplateTitle,
  HERO_IMAGE,
  REFERENCE_MEDIA,
} from '../../config/catalog';
import { TRANSLATIONS } from '../../config/i18n';
import { CinematicCardPlayer } from '../../engines/animation-engine/CinematicCardPlayer';
import { CardArtworkFrame, resolveArtworkMotif } from '../../engines/animation-engine/CardArtworkFrame';
import { PetalShowerCanvas } from '../../engines/animation-engine/PetalShowerCanvas';

interface HomeViewProps {
  lang: LanguageCode;
  categories: Category[];
  templates: TemplateItem[];
  onNavigate: (route: AppRoute) => void;
  onSelectTemplate: (template: TemplateItem, overrideNames?: { primary: string; secondary: string }) => void;
  onSelectCategory: (categoryId: string) => void;
}

const FAQ_ITEMS = [
  {
    q: 'Can anyone replace the names in the video-style invitations?',
    a: 'Yes. Every Wishora template uses clean, text-free luxury artwork with dynamic animated layers. Simply enter your names, Bengali or Arabic message, date, venue, and optional photo — your personalized invitation updates immediately.',
  },
  {
    q: 'Do guests need an account to view my published invitation?',
    a: 'No. Guests open your unique Wishora link directly in any mobile or desktop browser, experience the animated reveal, check the event map and countdown, and submit their RSVP without signing in.',
  },
  {
    q: 'Which languages are supported?',
    a: 'Wishora supports English, Bengali (Noto Sans Bengali), and Arabic (Amiri with full RTL layout). You can mix Arabic calligraphy headers like Bismillah with English or Bengali event details.',
  },
  {
    q: 'Are online payments required right now?',
    a: 'No. Phase 1 runs with the Free tier active so you can test personalization, saving drafts, publishing links, QR codes, and guest RSVPs on Wishora’s dedicated Firebase database.',
  },
];

export function HomeView({
  lang,
  categories,
  templates,
  onNavigate,
  onSelectTemplate,
  onSelectCategory,
}: HomeViewProps) {
  const t = TRANSLATIONS[lang];
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [showcaseTemplateId, setShowcaseTemplateId] = useState(
    'tpl-petal-cascade-wedding'
  );
  const [demoPrimary, setDemoPrimary] = useState('Anika');
  const [demoSecondary, setDemoSecondary] = useState('Rohan');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeRefId, setActiveRefId] = useState<string | null>(null);

  const showcaseTemplate = useMemo(
    () => templates.find((tpl) => tpl.id === showcaseTemplateId) || templates[0],
    [templates, showcaseTemplateId]
  );

  const liveDemoData: CardCustomData = useMemo(
    () => ({
      ...showcaseTemplate.defaultCustomData,
      primaryName: demoPrimary.trim() || showcaseTemplate.defaultCustomData.primaryName,
      secondaryName: demoSecondary,
      monogram: demoSecondary.trim()
        ? `${(demoPrimary.trim()[0] || 'S').toUpperCase()}|${(demoSecondary.trim()[0] || 'E').toUpperCase()}`
        : (demoPrimary.trim()[0] || 'W').toUpperCase(),
      language: lang,
    }),
    [showcaseTemplate, demoPrimary, demoSecondary, lang]
  );

  const featuredTemplates = useMemo(() => {
    const preferredIds = [
      'tpl-petal-cascade-wedding',
      'tpl-eternal-love-wishes',
      'tpl-burgundy-royal-wedding',
      'tpl-ivory-pearl-nikah',
      'tpl-emerald-gold-eid',
      'tpl-champagne-birthday',
      'tpl-blush-baby-shower',
      'tpl-sage-thank-you',
    ];
    const picked = preferredIds
      .map((id) => templates.find((item) => item.id === id))
      .filter((item): item is TemplateItem => Boolean(item));
    return picked.length >= 4 ? picked : templates.slice(0, 8);
  }, [templates]);
  const activeRef = REFERENCE_MEDIA.find((r) => r.id === activeRefId) || null;

  return (
    <div className="w-full">
      {/* 1. Split Editorial Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-20 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs tracking-[0.2em] uppercase text-[#6B1F3A] mb-5">
              {t.hero.eyebrow}
            </p>
            <h1 className="font-display text-[clamp(2.4rem,4.4vw,3.9rem)] leading-[1.08] tracking-tight text-[#123B32] [text-wrap:balance] mb-6">
              {t.hero.headline}
            </h1>
            <p className="text-[16px] text-[#514B45] leading-relaxed max-w-xl mb-9">
              {t.hero.subheadline}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => onNavigate('templates')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#123B32] text-[#F7F2EA] text-sm font-medium hover:bg-[#0D2A24] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#live-showcase"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#CFC3AF] text-[#17151A] text-sm font-medium hover:border-[#123B32] transition-colors whitespace-nowrap"
              >
                <span>{t.hero.secondaryCta}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full min-h-[340px] lg:min-h-[460px] overflow-hidden border border-[#E2D8C7] bg-[#EFE8DC]">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Luxury emerald velvet invitation suite with gold wax seal and lace paper"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#123B32] to-[#0D2A24] text-[#D6B66C] font-display text-3xl">
                  WISHORA
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Live Name Preview Showcase */}
      <section id="live-showcase" className="bg-white border-y border-[#E5DAC8] py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 flex flex-col items-center">
              <CinematicCardPlayer
                categoryId={showcaseTemplate.categoryId}
                customData={liveDemoData}
                designConfig={{
                  accentColor: showcaseTemplate.accentColor,
                  textColor: showcaseTemplate.textColor,
                  fontPairing: lang === 'bn' ? 'bengali' : lang === 'ar' ? 'arabic' : 'script',
                  overlayOpacity: showcaseTemplate.textColor === '#F7F2EA' ? 0.24 : 0.14,
                  frameStyle: 'arch',
                  backgroundOverrideUrl: showcaseTemplate.backgroundUrl,
                }}
                animationConfig={{
                  revealStyle: showcaseTemplate.revealStyle,
                  particles:
                    showcaseTemplate.id === 'tpl-petal-cascade-wedding' ||
                    showcaseTemplate.id === 'tpl-eternal-love-wishes' ||
                    showcaseTemplate.categoryId === 'love-romance' ||
                    showcaseTemplate.revealStyle === 'wax-envelope'
                      ? 'rose-petals'
                      : showcaseTemplate.categoryId === 'birthday'
                      ? 'confetti'
                      : showcaseTemplate.categoryId === 'baby-shower' || showcaseTemplate.categoryId === 'new-baby'
                      ? 'balloons'
                      : 'gold-dust',
                  autoPlayScenes: false,
                  sceneDurationMs: 5200,
                  ambientAudio: false,
                  audioMood: 'soft-piano',
                }}
                lang={lang}
                startOpened={false}
              />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#6B1F3A] mb-2">
                  {t.hero.quickPreviewLabel}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl text-[#123B32] [text-wrap:balance] mb-3">
                  {t.sections.showcaseTitle}
                </h2>
                <p className="text-sm sm:text-base text-[#57524C] leading-relaxed max-w-xl">
                  {t.sections.showcaseDesc}
                </p>
              </div>

              {/* Live Name Inputs */}
              <div className="bg-[#F7F2EA] border border-[#E2D8C7] p-6 space-y-4">
                <p className="text-xs text-[#57524C]">{t.hero.quickPreviewHint}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A35] mb-1.5">
                      {t.hero.bridePlaceholder}
                    </label>
                    <input
                      type="text"
                      value={demoPrimary}
                      onChange={(e) => setDemoPrimary(e.target.value)}
                      maxLength={50}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D8CEBC] text-[#17151A] focus:outline-none focus:border-[#123B32]"
                      placeholder="e.g. Farhana"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A35] mb-1.5">
                      {t.hero.groomPlaceholder}
                    </label>
                    <input
                      type="text"
                      value={demoSecondary}
                      onChange={(e) => setDemoSecondary(e.target.value)}
                      maxLength={50}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D8CEBC] text-[#17151A] focus:outline-none focus:border-[#123B32]"
                      placeholder="e.g. Tariq (optional)"
                    />
                  </div>
                </div>

                {/* Style switcher */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {featuredTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      onClick={() => setShowcaseTemplateId(tpl.id)}
                      className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                        showcaseTemplateId === tpl.id
                          ? 'bg-[#123B32] text-[#F7F2EA] border-[#123B32]'
                          : 'bg-white text-[#47413C] border-[#D8CEBC] hover:border-[#123B32]'
                      }`}
                    >
                      {getTemplateTitle(tpl, lang)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() =>
                    onSelectTemplate(showcaseTemplate, {
                      primary: demoPrimary,
                      secondary: demoSecondary,
                    })
                  }
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#6B1F3A] text-[#F7F2EA] text-sm font-medium hover:bg-[#4A1428] transition-colors cursor-pointer"
                >
                  <span>{t.hero.customizeThisName}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('layers')}
                  className="px-6 py-3 border border-[#CFC3AF] text-sm font-medium text-[#17151A] hover:border-[#123B32] transition-colors cursor-pointer"
                >
                  Open Editable Layer Studio
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Collections */}
      <section className="max-w-7xl mx-auto px-6 py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl text-[#123B32]">
              {t.sections.featuredTitle}
            </h2>
            <p className="text-sm text-[#57524C] mt-2">{t.sections.featuredDesc}</p>
          </div>
          <button
            onClick={() => onNavigate('templates')}
            className="text-sm font-medium text-[#123B32] border-b border-[#123B32] pb-0.5 hover:opacity-75 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.sections.viewAllTemplates}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredTemplates.slice(0, 8).map((tpl) => {
            const cat = categories.find((c) => c.id === tpl.categoryId);
            return (
              <div
                key={tpl.id}
                onClick={() => onSelectTemplate(tpl)}
                className="group cursor-pointer flex flex-col"
              >
                <div className="relative aspect-[9/14] overflow-hidden border border-[#E2D8C7] mb-4 transition-transform duration-500 group-hover:scale-[1.015]">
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
                      <span className="mt-4 text-[10px] tracking-[0.18em] uppercase border-b pb-0.5 opacity-80" style={{ borderColor: tpl.accentColor }}>
                        {t.common.customize}
                      </span>
                    </div>
                  </CardArtworkFrame>
                  {(tpl.id === 'tpl-petal-cascade-wedding' || tpl.id === 'tpl-eternal-love-wishes') && (
                    <div className="absolute inset-0 pointer-events-none z-20">
                      <PetalShowerCanvas
                        variant={tpl.id === 'tpl-eternal-love-wishes' ? 'crimson-love' : 'wedding-blush'}
                      />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-[#7B746C] mb-1">
                  <span>{getCategoryName(cat, lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{tpl.tier === 'free' ? t.common.free : t.common.premium}</span>
                </div>
                <h3 className="font-display text-lg text-[#17151A] group-hover:text-[#123B32] transition-colors">
                  {getTemplateTitle(tpl, lang)}
                </h3>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Reference Inspiration Library (Original Uploaded Videos & Suites) */}
      <section className="bg-[#EFE8DC]/70 border-y border-[#E2D8C7] py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-8">
            <h2 className="font-display text-2xl sm:text-3xl text-[#123B32]">
              {t.sections.referenceTitle}
            </h2>
            <p className="text-sm text-[#57524C] mt-1.5">{t.sections.referenceDesc}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {REFERENCE_MEDIA.map((ref) => {
              const mapped = templates.find((item) => item.id === ref.mappedTemplateId) || templates[0];
              return (
                <div
                  key={ref.id}
                  className="bg-white border border-[#E2D8C7] p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#7B746C] mb-1">
                      {ref.type === 'video' ? 'Reference Video' : 'Reference Suite'}
                    </p>
                    <p className="font-display text-base text-[#17151A] truncate">
                      {ref.title}
                    </p>
                    <button
                      onClick={() => onSelectTemplate(mapped)}
                      className="text-xs font-medium text-[#6B1F3A] hover:underline mt-2 inline-block cursor-pointer"
                    >
                      Use clean editable version →
                    </button>
                  </div>
                  <button
                    onClick={() => setActiveRefId(ref.id)}
                    className="w-10 h-10 border border-[#D8CEBC] flex items-center justify-center text-[#123B32] hover:bg-[#123B32] hover:text-[#F7F2EA] transition-colors shrink-0 cursor-pointer"
                    aria-label={`View ${ref.title}`}
                  >
                    <Play className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. 20 Celebration Categories */}
      <section className="max-w-7xl mx-auto px-6 py-20 lg:py-24">
        <div className="mb-12">
          <h2 className="font-display text-3xl sm:text-4xl text-[#123B32]">
            {t.sections.categoriesTitle}
          </h2>
          <p className="text-sm text-[#57524C] mt-2">{t.sections.categoriesDesc}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 border-t border-l border-[#E2D8C7]">
          {categories.map((cat, idx) => {
            const count = templates.filter((item) => item.categoryId === cat.id && item.isActive !== false).length;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className="text-left p-5 border-r border-b border-[#E2D8C7] bg-white/70 hover:bg-white transition-colors group cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono tabular-nums text-[#8F877D]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] text-[#7B746C] tabular-nums">
                    {count} {count === 1 ? 'design' : 'designs'}
                  </span>
                </div>
                <p className="font-display text-base text-[#17151A] group-hover:text-[#123B32] mt-1">
                  {getCategoryName(cat, lang)}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. How It Works */}
      <section className="bg-[#123B32] text-[#F7F2EA] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="font-display text-3xl sm:text-4xl text-[#F7F2EA] mb-12">
            {t.sections.howItWorksTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-t border-[#F7F2EA]/15 pt-10">
            <div>
              <h3 className="font-display text-xl text-[#D6B66C] mb-3">{t.howItWorks.step1Title}</h3>
              <p className="text-sm text-[#E5DFD3] leading-relaxed">{t.howItWorks.step1Desc}</p>
            </div>
            <div>
              <h3 className="font-display text-xl text-[#D6B66C] mb-3">{t.howItWorks.step2Title}</h3>
              <p className="text-sm text-[#E5DFD3] leading-relaxed">{t.howItWorks.step2Desc}</p>
            </div>
            <div>
              <h3 className="font-display text-xl text-[#D6B66C] mb-3">{t.howItWorks.step3Title}</h3>
              <p className="text-sm text-[#E5DFD3] leading-relaxed">{t.howItWorks.step3Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <h2 className="font-display text-3xl sm:text-4xl text-[#123B32] mb-10 text-center">
          {t.sections.faqTitle}
        </h2>
        <div className="divide-y divide-[#E2D8C7] border-y border-[#E2D8C7]">
          {FAQ_ITEMS.map((item, idx) => (
            <div key={item.q}>
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span className="font-display text-lg text-[#17151A]">{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#123B32] shrink-0 transition-transform ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <p className="pb-5 text-sm text-[#57524C] leading-relaxed max-w-2xl">
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Reference Media Lightbox */}
      {activeRef && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="relative w-full max-w-lg bg-[#17151A] border border-[#D6B66C]/40 p-4">
            <button
              onClick={() => setActiveRefId(null)}
              className="absolute -top-3 -right-3 w-9 h-9 bg-white text-[#17151A] flex items-center justify-center border border-[#E2D8C7] cursor-pointer"
              aria-label="Close preview"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-xs text-[#D6B66C] mb-3 font-medium">{activeRef.title}</p>
            {activeRef.type === 'video' ? (
              <video
                src={activeRef.url}
                controls
                playsInline
                className="w-full max-h-[65vh] object-contain bg-black"
              />
            ) : (
              <img
                src={activeRef.url}
                alt={activeRef.title}
                className="w-full max-h-[65vh] object-contain bg-black"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
