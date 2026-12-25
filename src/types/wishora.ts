export type LanguageCode = 'en' | 'bn' | 'ar';

export type SubscriptionPlan = 'free' | 'premium' | 'pro';

export type RevealStyle =
  | 'double-gate'
  | 'wax-envelope'
  | 'velvet-arch'
  | 'lace-nikah'
  | 'emerald-gold';

export type PublicationStatus = 'draft' | 'published' | 'unpublished';

export type ParticleEffect = 'gold-dust' | 'rose-petals' | 'confetti' | 'balloons' | 'none';

export type AudioMood = 'none' | 'soft-piano' | 'oud-warm' | 'music-box';

export type FontPairing = 'playfair' | 'cormorant' | 'script' | 'bengali' | 'arabic';

export type AppRoute =
  | 'home'
  | 'templates'
  | 'customizer'
  | 'layers'
  | 'dashboard'
  | 'admin'
  | 'public-card'
  | 'about'
  | 'pricing'
  | 'faq'
  | 'contact'
  | 'legal';

export interface Category {
  id: string;
  slug: string;
  nameEn: string;
  nameBn: string;
  nameAr: string;
  description?: string;
  parentId?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface TemplateItem {
  id: string;
  titleEn: string;
  titleBn: string;
  titleAr: string;
  categoryId: string;
  tier: SubscriptionPlan;
  revealStyle: RevealStyle;
  backgroundUrl: string;
  referenceVideoUrl?: string;
  referenceImageUrl?: string;
  accentColor: string;
  textColor: string;
  surfaceTint: string;
  isFeatured: boolean;
  isTrending: boolean;
  isActive: boolean;
  descriptionEn: string;
  defaultCustomData: CardCustomData;
}

export interface EventScheduleItem {
  time: string;
  label: string;
}

export interface CardCustomData {
  primaryName: string;
  secondaryName: string;
  monogram: string;
  calligraphy: string;
  leadText: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  venueName: string;
  venueAddress: string;
  mapsUrl: string;
  message: string;
  closingText: string;
  rsvpDeadline: string;
  rsvpContact: string;
  ageOrMilestone: string;
  photoDataUrl: string;
  schedule: EventScheduleItem[];
  language: LanguageCode;
}

export interface CardDesignConfig {
  accentColor: string;
  textColor: string;
  fontPairing: FontPairing;
  overlayOpacity: number;
  frameStyle: 'classic' | 'arch' | 'minimal';
  nameScale?: 'compact' | 'balanced' | 'grand';
  backgroundOverrideUrl?: string;
}

export interface CardAnimationConfig {
  revealStyle: RevealStyle;
  particles: ParticleEffect;
  autoPlayScenes: boolean;
  sceneDurationMs: number;
  ambientAudio: boolean;
  audioMood?: AudioMood;
}

export interface CardDocument {
  id: string;
  ownerId: string;
  templateId: string;
  categoryId: string;
  title: string;
  publicSlug: string;
  publicationStatus: PublicationStatus;
  customData: CardCustomData;
  designConfig: CardDesignConfig;
  animationConfig: CardAnimationConfig;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublicCardDocument {
  slug: string;
  cardId: string;
  ownerId: string;
  templateId: string;
  categoryId: string;
  title: string;
  customData: CardCustomData;
  designConfig: CardDesignConfig;
  animationConfig: CardAnimationConfig;
  publishedAt?: unknown;
  updatedAt?: unknown;
}

export interface RsvpRecord {
  id: string;
  guestName: string;
  attendance: 'attending' | 'maybe' | 'declined';
  guestsCount: number;
  message?: string;
  createdAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  preferredLang: LanguageCode;
  plan: SubscriptionPlan;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EditableLayerMeta {
  id: string;
  label: string;
  visible: boolean;
  fill?: string;
  text?: string;
  isText?: boolean;
}
