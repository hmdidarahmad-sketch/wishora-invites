import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Image as ImageIcon,
  Palette,
  Plus,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
  Type,
  MessageSquareText,
} from 'lucide-react';
import {
  AudioMood,
  CardAnimationConfig,
  CardCustomData,
  CardDesignConfig,
  CardDocument,
  FontPairing,
  LanguageCode,
  ParticleEffect,
  RevealStyle,
  TemplateItem,
} from '../../types/wishora';
import {
  CALLIGRAPHY_PRESETS,
  getTemplateTitle,
  MESSAGE_PRESETS,
  THEME_PRESETS,
} from '../../config/catalog';
import { TRANSLATIONS } from '../../config/i18n';
import { CinematicCardPlayer } from '../../engines/animation-engine/CinematicCardPlayer';
import { CardArtworkFrame, resolveArtworkMotif } from '../../engines/animation-engine/CardArtworkFrame';
import { ShareModal } from '../sharing/ShareModal';
import { useAuth } from '../../hooks/useAuth';
import {
  generateSlug,
  getPublicCardBySlug,
  sanitizeId,
  saveCardDraft,
} from '../../services/firebase/db';

interface CustomizerViewProps {
  lang: LanguageCode;
  template: TemplateItem;
  initialCard?: CardDocument | null;
  initialNames?: { primary: string; secondary: string } | null;
  onBack: () => void;
  onSaved: (card: CardDocument) => void;
  onOpenPublic: (slug: string) => void;
}

type EditorStep = 'names' | 'event' | 'story' | 'style' | 'motion';

const ACCENT_PALETTE = ['#B89443', '#D6B66C', '#6B1F3A', '#123B32', '#8B5A52', '#4A1428', '#75643C'];
const TEXT_PALETTE = ['#3B2820', '#32141E', '#123B32', '#2B362C', '#F7F2EA', '#FFFFFF'];

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 540;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('File read error'));
    reader.readAsDataURL(file);
  });
}

function getFieldCopy(lang: LanguageCode) {
  if (lang === 'bn') {
    return {
      stepNames: '১. নাম',
      stepEvent: '২. তারিখ ও স্থান',
      stepStory: '৩. বার্তা ও ছবি',
      stepStyle: '৪. ডিজাইন',
      stepMotion: '৫. ট্রানজিশন ও মিউজিক',
      guideBanner: 'বাম দিকের যেকোনো ধাপে লিখুন — ডান দিকের কার্ডে সাথে সাথে দেখাবে। পরের পাতা দেখতে কার্ডের উপর আলতো ট্যাপ করুন।',
      namesTitle: 'কার্ডের শুরুতে যে নামগুলো বড় করে দেখাবে',
      primaryLabel: 'প্রথম নাম (বা আপনার নাম)',
      primaryHint: 'স্ক্রিনের একদম মাঝে বড় করে দেখাবে',
      secondaryLabel: 'দ্বিতীয় নাম (ঐচ্ছিক)',
      secondaryHint: 'বিয়ে বা বাগদানে দুজনের নাম দিতে এটি লিখুন',
      monogramLabel: 'সিলের ছোট অক্ষর',
      monogramHint: 'খামের গোল সিলের ভেতর দেখাবে (যেমন A|N)',
      calligraphyLabel: 'আরবি দোয়া বা ক্যালিগ্রাফি (ঐচ্ছিক)',
      leadLabel: 'নামের ঠিক উপরের ছোট লাইন',
      subtitleLabel: 'নামের নিচের আমন্ত্রণ লাইন',
      presetLabel: 'রেডিমেড লেখা (এক ক্লিকে বসান)',
      presetPlaceholder: 'একটি সুন্দর ভাষা ও লেখা বেছে নিন...',
      eventTitle: 'অনুষ্ঠানের তারিখ, সময় ও ঠিকানা',
      dateLabel: 'অনুষ্ঠানের তারিখ',
      timeLabel: 'শুরুর সময়',
      venueLabel: 'ভেন্যু বা বাসার নাম',
      addressLabel: 'পুরো ঠিকানা',
      mapsLabel: 'Google Maps লিংক (ঐচ্ছিক)',
      scheduleLabel: 'অনুষ্ঠানের সময়সূচি (ঐচ্ছিক)',
      storyTitle: 'আপনার বার্তা, ছবি ও RSVP তথ্য',
      messageLabel: 'মূল শুভেচ্ছা বা আমন্ত্রণ বার্তা',
      messageHint: 'পরের পাতায় আলতো ট্যাপ করলেই এটি ভেসে উঠবে',
      closingLabel: 'শেষের দোয়া বা ধন্যবাদ লাইন',
      photoHintSimple: 'চাইলে নিজের বা অনুষ্ঠানের একটি ছবি যুক্ত করুন (ঐচ্ছিক)।',
      rsvpDeadlineLabel: 'RSVP জানানোর শেষ তারিখ',
      rsvpContactLabel: 'যোগাযোগের নাম বা ফোন (ঐচ্ছিক)',
      slugLabel: 'আপনার কাস্টম শেয়ার লিংক',
      styleTitle: 'পছন্দের কাগজ, থিম ও ফন্ট বেছে নিন',
      themeHint: 'যেকোনো থিমে ক্লিক করলেও আপনার লেখাগুলো ঠিকই থাকবে।',
      motionTitle: 'পেজ ট্রানজিশন, ইফেক্ট ও মিউজিক',
      revealLabel: 'কার্ড খোলার স্টাইল',
      particlesLabel: 'ভাসমান ইফেক্ট',
      speedLabel: 'অটো-প্লে গতি',
      audioLabel: 'ব্যাকগ্রাউন্ড মিউজিক মুড',
      previewHint: 'কার্ডটির উপর আলতো ক্লিক / ট্যাপ করে পরের পাতাগুলো দেখুন।',
      editBtn: 'এডিট করুন',
      previewBtn: 'কার্ড দেখুন',
    };
  }
  return {
    stepNames: '1. Names',
    stepEvent: '2. Date & Venue',
    stepStory: '3. Message & Photo',
    stepStyle: '4. Theme & Font',
    stepMotion: '5. Transitions & Music',
    guideBanner: 'Fill in any step below — your live card updates immediately. Tap gently on the preview card to transition through every page.',
    namesTitle: 'Names shown large on the opening screen',
    primaryLabel: 'Main Name (or Bride / Host)',
    primaryHint: 'Appears large in the center of the first screen',
    secondaryLabel: 'Second Name (Optional)',
    secondaryHint: 'Leave blank for single-name birthdays or family greetings',
    monogramLabel: 'Round Seal Initials',
    monogramHint: 'Shown inside the wax seal / medallion (e.g. A|N)',
    calligraphyLabel: 'Arabic Calligraphy Header (Optional)',
    leadLabel: 'Small line above the names',
    subtitleLabel: 'Invitation line below the names',
    presetLabel: 'Ready-made wording (1-click)',
    presetPlaceholder: 'Choose a ready English, Bengali, or Arabic wording...',
    eventTitle: 'When and where guests should join',
    dateLabel: 'Event Date',
    timeLabel: 'Start Time',
    venueLabel: 'Venue Name',
    addressLabel: 'Full Address',
    mapsLabel: 'Google Maps Link (Optional)',
    scheduleLabel: 'Order of Events (Optional)',
    storyTitle: 'Personal message, photo & RSVP details',
    messageLabel: 'Main Message',
    messageHint: 'Reveals softly on its own page when tapped',
    closingLabel: 'Closing Blessing / Line',
    photoHintSimple: 'Optionally add a portrait or event photo inside an arch frame.',
    rsvpDeadlineLabel: 'RSVP Deadline',
    rsvpContactLabel: 'Contact Note (Optional)',
    slugLabel: 'Custom Public Link Slug',
    styleTitle: 'Choose your stationery paper & typography',
    themeHint: 'Switching themes keeps all your typed text and photos safe.',
    motionTitle: 'Page transitions, floating effects & welcome music',
    revealLabel: 'Opening Cover Style',
    particlesLabel: 'Floating Visual Effect',
    speedLabel: 'Auto-Play Page Pace',
    audioLabel: 'Welcome Music Mood',
    previewHint: 'Tap gently anywhere on the card to transition smoothly to the next page.',
    editBtn: 'Edit Details',
    previewBtn: 'Live Card',
  };
}

export function CustomizerView({
  lang,
  template,
  initialCard,
  initialNames,
  onBack,
  onSaved,
  onOpenPublic,
}: CustomizerViewProps) {
  const t = TRANSLATIONS[lang];
  const copy = getFieldCopy(lang);
  const { user, signInWithGoogle } = useAuth();

  const localDraftKey = `wishora-draft-${initialCard?.id || template.id}`;

  const [cardId] = useState(() => initialCard?.id || `card-${Date.now()}`);
  const [slug, setSlug] = useState(
    () =>
      initialCard?.publicSlug ||
      generateSlug(
        initialNames?.primary || template.defaultCustomData.primaryName,
        initialNames?.secondary ?? template.defaultCustomData.secondaryName
      )
  );
  const [slugCheckState, setSlugCheckState] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');

  const [title, setTitle] = useState(
    () =>
      initialCard?.title ||
      `${initialNames?.primary || template.defaultCustomData.primaryName}${
        (initialNames?.secondary ?? template.defaultCustomData.secondaryName)
          ? ` & ${initialNames?.secondary ?? template.defaultCustomData.secondaryName}`
          : ''
      } — ${getTemplateTitle(template, lang)}`
  );

  const [customData, setCustomData] = useState<CardCustomData>(() => ({
    ...(initialCard?.customData || template.defaultCustomData),
    primaryName:
      initialNames?.primary ||
      initialCard?.customData.primaryName ||
      template.defaultCustomData.primaryName,
    secondaryName:
      initialNames?.secondary !== undefined
        ? initialNames.secondary
        : initialCard?.customData.secondaryName ?? template.defaultCustomData.secondaryName,
    language: initialCard?.customData.language || lang,
  }));

  const [designConfig, setDesignConfig] = useState<CardDesignConfig>(
    () =>
      initialCard?.designConfig || {
        accentColor: template.accentColor,
        textColor: template.textColor,
        fontPairing: lang === 'bn' ? 'bengali' : lang === 'ar' ? 'arabic' : 'script',
        overlayOpacity: template.textColor === '#F7F2EA' ? 0.24 : 0.14,
        frameStyle: 'arch',
        nameScale: 'balanced',
        backgroundOverrideUrl: template.backgroundUrl,
      }
  );

  const [animationConfig, setAnimationConfig] = useState<CardAnimationConfig>(
    () =>
      initialCard?.animationConfig || {
        revealStyle: template.revealStyle,
        particles:
          template.id === 'tpl-petal-cascade-wedding' ||
          template.id === 'tpl-eternal-love-wishes' ||
          template.categoryId === 'love-romance' ||
          template.revealStyle === 'wax-envelope'
            ? 'rose-petals'
            : template.categoryId === 'birthday'
            ? 'confetti'
            : template.categoryId === 'baby-shower' || template.categoryId === 'new-baby'
            ? 'balloons'
            : 'gold-dust',
        autoPlayScenes: true,
        sceneDurationMs: 5200,
        ambientAudio: false,
        audioMood: template.categoryId === 'islamic-wishes' || template.categoryId === 'eid-mubarak' || template.categoryId === 'ramadan' ? 'oud-warm' : 'soft-piano',
      }
  );

  const [activeStep, setActiveStep] = useState<EditorStep>('names');
  const [focusSection, setFocusSection] = useState<
    'opening' | 'photo' | 'message' | 'details' | 'schedule' | 'rsvp' | 'closing' | null
  >('opening');
  const [mobileMode, setMobileMode] = useState<'edit' | 'preview'>('edit');
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(
    initialCard?.publicationStatus === 'published' ? initialCard.publicSlug : null
  );
  const [hasLocalRestore, setHasLocalRestore] = useState(false);

  useEffect(() => {
    if (initialCard) return;
    try {
      const raw = window.localStorage.getItem(localDraftKey);
      if (raw) setHasLocalRestore(true);
    } catch {
      // ignore storage errors
    }
  }, [localDraftKey, initialCard]);

  useEffect(() => {
    if (initialCard) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          localDraftKey,
          JSON.stringify({ title, customData, designConfig, animationConfig })
        );
      } catch {
        // ignore quota errors
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [title, customData, designConfig, animationConfig, localDraftKey, initialCard]);

  const handleSelectStep = (step: EditorStep) => {
    setActiveStep(step);
    if (step === 'names') setFocusSection('opening');
    else if (step === 'event') setFocusSection('details');
    else if (step === 'story') setFocusSection(template.categoryId === 'love-romance' || template.id === 'tpl-eternal-love-wishes' ? 'message' : 'rsvp');
    else setFocusSection(null);
  };

  const restoreLocalDraft = () => {
    try {
      const raw = window.localStorage.getItem(localDraftKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.title) setTitle(parsed.title);
      if (parsed.customData) setCustomData(parsed.customData);
      if (parsed.designConfig) setDesignConfig(parsed.designConfig);
      if (parsed.animationConfig) setAnimationConfig(parsed.animationConfig);
      setHasLocalRestore(false);
      setStatusMessage({ type: 'ok', text: 'Restored your unsaved local draft.' });
    } catch {
      setHasLocalRestore(false);
    }
  };

  const resetToTemplate = () => {
    setCustomData({ ...template.defaultCustomData, language: lang });
    setDesignConfig({
      accentColor: template.accentColor,
      textColor: template.textColor,
      fontPairing: lang === 'bn' ? 'bengali' : lang === 'ar' ? 'arabic' : 'script',
      overlayOpacity: template.textColor === '#F7F2EA' ? 0.24 : 0.14,
      frameStyle: 'arch',
      nameScale: 'balanced',
      backgroundOverrideUrl: template.backgroundUrl,
    });
    setAnimationConfig({
      revealStyle: template.revealStyle,
      particles: template.revealStyle === 'wax-envelope' ? 'rose-petals' : 'gold-dust',
      autoPlayScenes: true,
      sceneDurationMs: 5200,
      ambientAudio: false,
      audioMood: 'soft-piano',
    });
    try {
      window.localStorage.removeItem(localDraftKey);
    } catch {
      // ignore
    }
    setHasLocalRestore(false);
    setStatusMessage({ type: 'ok', text: 'Reset to template defaults.' });
  };

  const checkSlugAvailability = async () => {
    const clean = sanitizeId(slug, 'wishora-event');
    setSlug(clean);
    setSlugCheckState('checking');
    try {
      const existing = await getPublicCardBySlug(clean);
      if (!existing || existing.cardId === cardId) {
        setSlugCheckState('available');
      } else {
        setSlugCheckState('taken');
      }
    } catch {
      setSlugCheckState('idle');
    }
  };

  const updateField = <K extends keyof CardCustomData>(key: K, value: CardCustomData[K]) => {
    setCustomData((prev) => ({ ...prev, [key]: value }));
  };

  const applyMessagePreset = (presetId: string) => {
    const preset = MESSAGE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setCustomData((prev) => ({
      ...prev,
      language: preset.language,
      leadText: preset.leadText,
      eventTitle: preset.eventTitle,
      message: preset.message,
      closingText: preset.closingText,
    }));
    setDesignConfig((d) => ({
      ...d,
      fontPairing:
        preset.language === 'bn'
          ? 'bengali'
          : preset.language === 'ar'
          ? 'arabic'
          : d.fontPairing,
    }));
    setStatusMessage({ type: 'ok', text: `Applied "${preset.label}".` });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStatusMessage({ type: 'err', text: 'Please select a valid JPG, PNG, or WebP image.' });
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      updateField('photoDataUrl', dataUrl);
      setFocusSection('photo');
      setStatusMessage({ type: 'ok', text: 'Photo added and optimized.' });
    } catch {
      setStatusMessage({ type: 'err', text: 'Could not process that image.' });
    }
  };

  const persistCard = async (status: 'draft' | 'published') => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSaving(true);
    setStatusMessage(null);
    try {
      const finalSlug = sanitizeId(
        slug,
        generateSlug(customData.primaryName, customData.secondaryName)
      );
      const saved = await saveCardDraft({
        id: cardId,
        ownerId: user.uid,
        templateId: template.id,
        categoryId: template.categoryId,
        title: title.trim() || `${customData.primaryName} Invitation`,
        publicSlug: finalSlug,
        publicationStatus: status,
        customData,
        designConfig,
        animationConfig,
      });
      setSlug(saved.publicSlug);
      try {
        window.localStorage.removeItem(localDraftKey);
      } catch {
        // ignore
      }
      setHasLocalRestore(false);
      onSaved(saved);
      if (status === 'published') {
        setPublishedSlug(saved.publicSlug);
        setShareOpen(true);
        setStatusMessage({ type: 'ok', text: 'Invitation published and ready to share.' });
      } else {
        setStatusMessage({ type: 'ok', text: 'Draft saved to your account.' });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ type: 'err', text: 'Could not save to Firestore. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const steps: Array<{ id: EditorStep; label: string; icon: React.ReactNode }> = [
    { id: 'names', label: copy.stepNames, icon: <Type className="w-3.5 h-3.5" /> },
    { id: 'event', label: copy.stepEvent, icon: <CalendarDays className="w-3.5 h-3.5" /> },
    { id: 'story', label: copy.stepStory, icon: <MessageSquareText className="w-3.5 h-3.5" /> },
    { id: 'style', label: copy.stepStyle, icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'motion', label: copy.stepMotion, icon: <Sparkles className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7F2EA]">
      {/* Studio Action Bar */}
      <div className="bg-white border-b border-[#E2D8C7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBack}
              className="p-2 text-[#57524C] hover:text-[#123B32] cursor-pointer shrink-0"
              aria-label={t.common.back}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#7B746C] truncate">
                {getTemplateTitle(template, lang)}
              </p>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                className="font-display text-base sm:text-lg text-[#17151A] bg-transparent focus:outline-none border-b border-transparent focus:border-[#123B32] w-full max-w-[260px] truncate"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={resetToTemplate}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-2 text-xs text-[#6E675F] hover:text-[#123B32] cursor-pointer"
              title="Reset to template defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            {publishedSlug && (
              <button
                onClick={() => setShareOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D8CEBC] text-[#17151A] hover:border-[#123B32] whitespace-nowrap cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{t.customizer.openShareModal}</span>
              </button>
            )}
            <button
              onClick={() => void persistCard('draft')}
              disabled={saving}
              className="px-3.5 py-2 text-xs font-medium border border-[#123B32] text-[#123B32] hover:bg-[#F7F2EA] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {saving ? t.customizer.saving : t.customizer.saveDraft}
            </button>
            <button
              onClick={() => void persistCard('published')}
              disabled={saving}
              className="px-4 py-2 text-xs font-medium bg-[#123B32] text-[#F7F2EA] hover:bg-[#0D2A24] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {saving ? t.customizer.publishing : t.customizer.publishCard}
            </button>
          </div>
        </div>
      </div>

      {/* Helpful Plain-Language Guide & Notices */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 space-y-2">
        <p className="text-xs text-[#57524C] bg-[#EFE8DC]/70 border border-[#E2D8C7] px-4 py-2">
          {copy.guideBanner}
        </p>

        {hasLocalRestore && (
          <div className="bg-white border border-[#D6B66C]/70 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#3F3A35]">
            <span>An unsaved draft was found in this browser.</span>
            <div className="flex items-center gap-3">
              <button onClick={restoreLocalDraft} className="font-medium text-[#123B32] underline cursor-pointer">
                Restore Draft
              </button>
              <button
                onClick={() => {
                  try { window.localStorage.removeItem(localDraftKey); } catch { /* ignore */ }
                  setHasLocalRestore(false);
                }}
                className="text-[#7B746C] hover:text-[#17151A] cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {statusMessage && (
          <div
            className={`text-xs flex items-center gap-2 ${
              statusMessage.type === 'ok' ? 'text-[#123B32]' : 'text-[#8B2332]'
            }`}
          >
            {statusMessage.type === 'ok' && <Check className="w-3.5 h-3.5" />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {!user && (
          <div className="bg-white border border-[#D8CEBC] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#3F3A35]">
            <span>{t.customizer.signInToSave}</span>
            <button onClick={() => void signInWithGoogle()} className="font-medium text-[#123B32] underline cursor-pointer">
              Sign In
            </button>
          </div>
        )}
      </div>

      {/* Mobile Edit / Preview toggle */}
      <div className="lg:hidden max-w-md mx-auto px-4 pt-4">
        <div className="grid grid-cols-2 bg-[#EFE8DC] p-1">
          <button
            onClick={() => setMobileMode('edit')}
            className={`py-2.5 text-xs font-medium cursor-pointer ${
              mobileMode === 'edit' ? 'bg-white text-[#123B32]' : 'text-[#57524C]'
            }`}
          >
            {copy.editBtn}
          </button>
          <button
            onClick={() => setMobileMode('preview')}
            className={`py-2.5 text-xs font-medium cursor-pointer ${
              mobileMode === 'preview' ? 'bg-white text-[#123B32]' : 'text-[#57524C]'
            }`}
          >
            {copy.previewBtn}
          </button>
        </div>
      </div>

      {/* Main Split Editor */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Guided Step-by-Step Form */}
        <div
          className={`lg:col-span-7 bg-white border border-[#E2D8C7] ${
            mobileMode === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Clear numbered step navigation */}
          <div className="flex overflow-x-auto border-b border-[#E2D8C7] no-scrollbar">
            {steps.map((s) => (
              <button
                key={s.id}
                onClick={() => handleSelectStep(s.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-3.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeStep === s.id
                    ? 'border-[#123B32] text-[#123B32] bg-[#FAF7F2]'
                    : 'border-transparent text-[#6E675F] hover:text-[#17151A]'
                }`}
              >
                {s.icon}
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
            {/* STEP 1: NAMES */}
            {activeStep === 'names' && (
              <>
                <h3 className="font-display text-lg text-[#123B32]">{copy.namesTitle}</h3>

                <div className="bg-[#FAF7F2] border border-[#EAE1D2] p-3.5">
                  <label className="block text-[11px] font-medium text-[#6B1F3A] mb-1.5">
                    {copy.presetLabel}
                  </label>
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) applyMessagePreset(e.target.value);
                      e.target.value = '';
                    }}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D8CEBC]"
                  >
                    <option value="">{copy.presetPlaceholder}</option>
                    {MESSAGE_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-1">
                      {copy.primaryLabel}
                    </label>
                    <input
                      type="text"
                      value={customData.primaryName}
                      onChange={(e) => updateField('primaryName', e.target.value)}
                      maxLength={80}
                      className="w-full px-3 py-2.5 text-sm border border-[#D8CEBC] focus:outline-none focus:border-[#123B32]"
                    />
                    <p className="text-[11px] text-[#7B746C] mt-1">{copy.primaryHint}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-1">
                      {copy.secondaryLabel}
                    </label>
                    <input
                      type="text"
                      value={customData.secondaryName}
                      onChange={(e) => updateField('secondaryName', e.target.value)}
                      maxLength={80}
                      className="w-full px-3 py-2.5 text-sm border border-[#D8CEBC] focus:outline-none focus:border-[#123B32]"
                    />
                    <p className="text-[11px] text-[#7B746C] mt-1">{copy.secondaryHint}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-1">
                      {copy.monogramLabel}
                    </label>
                    <input
                      type="text"
                      value={customData.monogram}
                      onChange={(e) => updateField('monogram', e.target.value)}
                      maxLength={6}
                      placeholder="A|N"
                      className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                    />
                    <p className="text-[11px] text-[#7B746C] mt-1">{copy.monogramHint}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-1">
                      Card Language
                    </label>
                    <select
                      value={customData.language}
                      onChange={(e) => {
                        const nextLang = e.target.value as LanguageCode;
                        updateField('language', nextLang);
                        setDesignConfig((d) => ({
                          ...d,
                          fontPairing: nextLang === 'bn' ? 'bengali' : nextLang === 'ar' ? 'arabic' : 'script',
                        }));
                      }}
                      className="w-full px-3 py-2 text-sm border border-[#D8CEBC] bg-white"
                    >
                      <option value="en">English</option>
                      <option value="bn">বাংলা</option>
                      <option value="ar">العربية (RTL)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-1">
                      Milestone / Age
                    </label>
                    <input
                      type="text"
                      value={customData.ageOrMilestone}
                      onChange={(e) => updateField('ageOrMilestone', e.target.value)}
                      maxLength={40}
                      placeholder="e.g. 30th"
                      className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1">
                    {copy.calligraphyLabel}
                  </label>
                  <select
                    value={customData.calligraphy}
                    onChange={(e) => updateField('calligraphy', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D8CEBC] bg-white"
                  >
                    {CALLIGRAPHY_PRESETS.map((p) => (
                      <option key={p.id} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1">
                    {copy.leadLabel}
                  </label>
                  <input
                    type="text"
                    value={customData.leadText}
                    onChange={(e) => updateField('leadText', e.target.value)}
                    maxLength={120}
                    className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1">
                    {copy.subtitleLabel}
                  </label>
                  <input
                    type="text"
                    value={customData.eventTitle}
                    onChange={(e) => updateField('eventTitle', e.target.value)}
                    maxLength={160}
                    className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                  />
                </div>
              </>
            )}

            {/* STEP 2: DATE & VENUE */}
            {activeStep === 'event' && (
              <>
                <h3 className="font-display text-lg text-[#123B32]">{copy.eventTitle}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-1">{copy.dateLabel}</label>
                    <input
                      type="date"
                      value={customData.eventDate}
                      onChange={(e) => updateField('eventDate', e.target.value)}
                      className="w-full px-3 py-2.5 text-sm border border-[#D8CEBC]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-1">{copy.timeLabel}</label>
                    <input
                      type="time"
                      value={customData.eventTime}
                      onChange={(e) => updateField('eventTime', e.target.value)}
                      className="w-full px-3 py-2.5 text-sm border border-[#D8CEBC]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1">{copy.venueLabel}</label>
                  <input
                    type="text"
                    value={customData.venueName}
                    onChange={(e) => updateField('venueName', e.target.value)}
                    maxLength={120}
                    className="w-full px-3 py-2.5 text-sm border border-[#D8CEBC]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1">{copy.addressLabel}</label>
                  <input
                    type="text"
                    value={customData.venueAddress}
                    onChange={(e) => updateField('venueAddress', e.target.value)}
                    maxLength={200}
                    className="w-full px-3 py-2.5 text-sm border border-[#D8CEBC]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1">{copy.mapsLabel}</label>
                  <input
                    type="url"
                    value={customData.mapsUrl}
                    onChange={(e) => updateField('mapsUrl', e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="w-full px-3 py-2.5 text-sm border border-[#D8CEBC]"
                  />
                </div>

                <div className="pt-3 border-t border-[#EFE8DC]">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-[#17151A]">{copy.scheduleLabel}</label>
                    <button
                      onClick={() => {
                        updateField('schedule', [
                          ...customData.schedule.slice(0, 5),
                          { time: '8:00 PM', label: 'Celebration' },
                        ]);
                        setFocusSection('schedule');
                      }}
                      className="inline-flex items-center gap-1 text-xs text-[#123B32] font-medium cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Item</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {customData.schedule.map((item, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item.time}
                          onChange={(e) => {
                            const next = [...customData.schedule];
                            next[i] = { ...next[i], time: e.target.value };
                            updateField('schedule', next);
                          }}
                          className="w-24 px-2.5 py-2 text-xs border border-[#D8CEBC]"
                        />
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) => {
                            const next = [...customData.schedule];
                            next[i] = { ...next[i], label: e.target.value };
                            updateField('schedule', next);
                          }}
                          className="flex-1 px-2.5 py-2 text-xs border border-[#D8CEBC]"
                        />
                        <button
                          onClick={() =>
                            updateField(
                              'schedule',
                              customData.schedule.filter((_, idx) => idx !== i)
                            )
                          }
                          className="p-1.5 text-[#7B746C] hover:text-[#8B2332] cursor-pointer"
                          aria-label="Remove schedule item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* STEP 3: STORY, PHOTO & RSVP */}
            {activeStep === 'story' && (
              <>
                <h3 className="font-display text-lg text-[#123B32]">{copy.storyTitle}</h3>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1">
                    {copy.messageLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={customData.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    maxLength={500}
                    className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                  />
                  <p className="text-[11px] text-[#7B746C] mt-1">{copy.messageHint}</p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1">
                    {copy.closingLabel}
                  </label>
                  <input
                    type="text"
                    value={customData.closingText}
                    onChange={(e) => updateField('closingText', e.target.value)}
                    maxLength={240}
                    className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                  />
                </div>

                <div className="bg-[#FAF7F2] border border-[#EAE1D2] p-4">
                  <label className="block text-xs font-medium text-[#17151A] mb-2">
                    {t.customizer.uploadPhoto}
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#D8CEBC] bg-white hover:border-[#123B32] cursor-pointer">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Choose Image</span>
                      <input type="file" accept="image/*" onChange={(e) => void handlePhotoUpload(e)} className="hidden" />
                    </label>
                    {customData.photoDataUrl && (
                      <button
                        onClick={() => updateField('photoDataUrl', '')}
                        className="text-xs text-[#8B2332] hover:underline cursor-pointer"
                      >
                        {t.customizer.removePhoto}
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#7B746C] mt-2">{copy.photoHintSimple}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EFE8DC]">
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-1">
                      {copy.rsvpDeadlineLabel}
                    </label>
                    <input
                      type="date"
                      value={customData.rsvpDeadline}
                      onChange={(e) => updateField('rsvpDeadline', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-1">
                      {copy.rsvpContactLabel}
                    </label>
                    <input
                      type="text"
                      value={customData.rsvpContact}
                      onChange={(e) => updateField('rsvpContact', e.target.value)}
                      maxLength={100}
                      className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#EFE8DC]">
                  <label className="block text-xs font-medium text-[#17151A] mb-1">
                    {copy.slugLabel}
                  </label>
                  <div className="flex items-stretch gap-2">
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => {
                        setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-'));
                        setSlugCheckState('idle');
                      }}
                      maxLength={80}
                      className="flex-1 px-3 py-2 text-xs font-mono border border-[#D8CEBC]"
                    />
                    <button
                      type="button"
                      onClick={() => void checkSlugAvailability()}
                      className="px-3.5 text-xs border border-[#D8CEBC] hover:border-[#123B32] cursor-pointer whitespace-nowrap"
                    >
                      {slugCheckState === 'checking' ? 'Checking...' : 'Check'}
                    </button>
                  </div>
                  {slugCheckState === 'available' && (
                    <p className="text-[11px] text-[#123B32] mt-1">Available — ready to publish.</p>
                  )}
                  {slugCheckState === 'taken' && (
                    <p className="text-[11px] text-[#8B2332] mt-1">Already taken. Try adding a number.</p>
                  )}
                </div>
              </>
            )}

            {/* STEP 4: THEME & STYLE */}
            {activeStep === 'style' && (
              <>
                <div>
                  <h3 className="font-display text-lg text-[#123B32]">{copy.styleTitle}</h3>
                  <p className="text-xs text-[#6E675F] mt-1">{copy.themeHint}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setDesignConfig((d) => ({
                          ...d,
                          accentColor: preset.accentColor,
                          textColor: preset.textColor,
                          overlayOpacity: preset.overlayOpacity,
                          backgroundOverrideUrl: preset.backgroundUrl,
                        }));
                        setAnimationConfig((a) => ({ ...a, revealStyle: preset.revealStyle }));
                      }}
                      className={`p-1.5 border text-left transition-colors cursor-pointer ${
                        (designConfig.backgroundOverrideUrl || template.backgroundUrl) === preset.backgroundUrl
                          ? 'border-[#123B32] bg-[#F7F2EA]'
                          : 'border-[#E2D8C7] hover:border-[#123B32]'
                      }`}
                    >
                      <div className="w-full h-24 overflow-hidden mb-1.5 border border-[#E8DEC9]">
                        <CardArtworkFrame
                          motif={resolveArtworkMotif(
                            preset.id.includes('emerald')
                              ? 'eid-mubarak'
                              : preset.id.includes('blush')
                              ? 'baby-shower'
                              : preset.id.includes('sage')
                              ? 'thank-you'
                              : preset.id.includes('midnight')
                              ? 'corporate-events'
                              : preset.id.includes('obsidian')
                              ? 'graduation'
                              : preset.id.includes('crimson') || preset.id.includes('eternal')
                              ? 'love-romance'
                              : undefined,
                            preset.revealStyle,
                            preset.accentColor,
                            preset.textColor,
                            preset.backgroundUrl
                          )}
                          accentOverride={preset.accentColor}
                          compact
                        />
                      </div>
                      <span className="text-[11px] font-medium text-[#17151A] block truncate">
                        {preset.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-2">Accent Color</label>
                    <div className="flex flex-wrap gap-2">
                      {ACCENT_PALETTE.map((hex) => (
                        <button
                          key={hex}
                          onClick={() => setDesignConfig((d) => ({ ...d, accentColor: hex }))}
                          className={`w-7 h-7 rounded-full border cursor-pointer ${
                            designConfig.accentColor.toUpperCase() === hex
                              ? 'ring-2 ring-[#123B32] ring-offset-2'
                              : 'border-[#D8CEBC]'
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={`Select accent color ${hex}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-2">Text Color</label>
                    <div className="flex flex-wrap gap-2">
                      {TEXT_PALETTE.map((hex) => (
                        <button
                          key={hex}
                          onClick={() => setDesignConfig((d) => ({ ...d, textColor: hex }))}
                          className={`w-7 h-7 rounded-full border cursor-pointer ${
                            designConfig.textColor.toUpperCase() === hex
                              ? 'ring-2 ring-[#123B32] ring-offset-2'
                              : 'border-[#D8CEBC]'
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={`Select text color ${hex}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-1.5">Typography Style</label>
                    <select
                      value={designConfig.fontPairing}
                      onChange={(e) =>
                        setDesignConfig((d) => ({ ...d, fontPairing: e.target.value as FontPairing }))
                      }
                      className="w-full px-3 py-2.5 text-sm border border-[#D8CEBC] bg-white"
                    >
                      <option value="script">Romantic Calligraphy (Great Vibes)</option>
                      <option value="playfair">Editorial Serif (Playfair Display)</option>
                      <option value="cormorant">Fine Print Serif (Cormorant Garamond)</option>
                      <option value="bengali">Bengali (Noto Sans Bengali)</option>
                      <option value="arabic">Arabic Calligraphy (Amiri)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#17151A] mb-1.5">Name Display Size</label>
                    <div className="grid grid-cols-3 bg-[#EFE8DC] p-1">
                      {(['compact', 'balanced', 'grand'] as const).map((sz) => (
                        <button
                          key={sz}
                          onClick={() => setDesignConfig((d) => ({ ...d, nameScale: sz }))}
                          className={`py-2 text-xs font-medium capitalize cursor-pointer ${
                            (designConfig.nameScale || 'balanced') === sz
                              ? 'bg-white text-[#123B32]'
                              : 'text-[#57524C]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1.5">
                    Paper Readability Softener ({Math.round(designConfig.overlayOpacity * 100)}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={0.65}
                    step={0.05}
                    value={designConfig.overlayOpacity}
                    onChange={(e) =>
                      setDesignConfig((d) => ({ ...d, overlayOpacity: Number(e.target.value) }))
                    }
                    className="w-full accent-[#123B32]"
                  />
                </div>
              </>
            )}

            {/* STEP 5: MOTION & MUSIC */}
            {activeStep === 'motion' && (
              <>
                <h3 className="font-display text-lg text-[#123B32]">{copy.motionTitle}</h3>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1.5">
                    {copy.revealLabel}
                  </label>
                  <select
                    value={animationConfig.revealStyle}
                    onChange={(e) =>
                      setAnimationConfig((a) => ({ ...a, revealStyle: e.target.value as RevealStyle }))
                    }
                    className="w-full px-3 py-2.5 text-sm border border-[#D8CEBC] bg-white"
                  >
                    <option value="double-gate">Ivory Pearl Double-Gate Doors</option>
                    <option value="wax-envelope">3D Wax-Seal Envelope Flap</option>
                    <option value="velvet-arch">Royal Burgundy Velvet Split</option>
                    <option value="lace-nikah">Lace Nikah Sliding Panels</option>
                    <option value="emerald-gold">Emerald Gold Geometric Reveal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1.5">
                    {copy.particlesLabel}
                  </label>
                  <select
                    value={animationConfig.particles}
                    onChange={(e) =>
                      setAnimationConfig((a) => ({ ...a, particles: e.target.value as ParticleEffect }))
                    }
                    className="w-full px-3 py-2.5 text-sm border border-[#D8CEBC] bg-white"
                  >
                    <option value="rose-petals">Drifting Rose Petals</option>
                    <option value="gold-dust">Gold Dust Shimmer</option>
                    <option value="confetti">Champagne Celebration Confetti</option>
                    <option value="balloons">Soft Floating Balloons</option>
                    <option value="none">None (Clean Paper)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1.5">
                    {copy.audioLabel}
                  </label>
                  <select
                    value={animationConfig.audioMood || 'soft-piano'}
                    onChange={(e) =>
                      setAnimationConfig((a) => ({
                        ...a,
                        audioMood: e.target.value as AudioMood,
                        ambientAudio: e.target.value !== 'none',
                      }))
                    }
                    className="w-full px-3 py-2.5 text-sm border border-[#D8CEBC] bg-white"
                  >
                    <option value="soft-piano">Soft Piano Harmony</option>
                    <option value="oud-warm">Warm Oud / Hijaz Chime</option>
                    <option value="music-box">Gentle Music Box</option>
                    <option value="none">Silent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#17151A] mb-1.5">
                    {copy.speedLabel} ({((animationConfig.sceneDurationMs || 5200) / 1000).toFixed(1)}s pace)
                  </label>
                  <input
                    type="range"
                    min={2800}
                    max={8000}
                    step={200}
                    value={animationConfig.sceneDurationMs || 5200}
                    onChange={(e) =>
                      setAnimationConfig((a) => ({ ...a, sceneDurationMs: Number(e.target.value) }))
                    }
                    className="w-full accent-[#123B32]"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-[#3F3A35]">Auto-transition pages when guest opens full-screen link</span>
                  <input
                    type="checkbox"
                    checked={animationConfig.autoPlayScenes}
                    onChange={(e) =>
                      setAnimationConfig((a) => ({ ...a, autoPlayScenes: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#123B32]"
                  />
                </div>
              </>
            )}

            {/* Simple Next-Step Button inside form (vertical progress flow) */}
            <div className="pt-4 border-t border-[#EFE8DC] flex justify-end">
              {activeStep !== 'motion' ? (
                <button
                  onClick={() => {
                    const order: EditorStep[] = ['names', 'event', 'story', 'style', 'motion'];
                    const next = order[order.indexOf(activeStep) + 1];
                    if (next) handleSelectStep(next);
                  }}
                  className="px-5 py-2.5 text-xs font-medium bg-[#123B32] text-[#F7F2EA] hover:bg-[#0D2A24] cursor-pointer"
                >
                  {lang === 'bn' ? 'পরবর্তী ধাপ →' : 'Continue to Next Step →'}
                </button>
              ) : (
                <button
                  onClick={() => void persistCard('published')}
                  disabled={saving}
                  className="px-5 py-2.5 text-xs font-medium bg-[#6B1F3A] text-[#F7F2EA] hover:bg-[#4A1428] cursor-pointer"
                >
                  {t.customizer.publishCard}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Live Scrollable Invitation Preview (starts opened for instant clarity) */}
        <div
          className={`lg:col-span-5 flex flex-col items-center lg:sticky lg:top-20 ${
            mobileMode === 'edit' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <CinematicCardPlayer
            categoryId={template.categoryId}
            customData={customData}
            designConfig={designConfig}
            animationConfig={animationConfig}
            lang={lang}
            startOpened={true}
            focusSection={focusSection}
          />
          <p className="text-[11px] text-[#6E675F] mt-2.5 text-center max-w-[340px]">
            {copy.previewHint}
          </p>
          <p className="text-[11px] text-[#8A8278] mt-1 text-center font-mono">
            /#card/{slug}
          </p>
        </div>
      </div>

      <ShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        slug={publishedSlug || slug}
        title={title}
        onOpenPublic={onOpenPublic}
      />
    </div>
  );
}
