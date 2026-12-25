import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  CardDocument,
  Category,
  LanguageCode,
  PublicCardDocument,
  RsvpRecord,
  TemplateItem,
  UserProfile,
} from '../../types/wishora';
import { db, handleFirestoreError, OperationType } from './config';

export function sanitizeId(input: string, fallback = 'item'): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || fallback;
}

export function generateSlug(primaryName: string, secondaryName: string): string {
  const base = [primaryName, secondaryName].filter(Boolean).join('-');
  const slugBase = sanitizeId(base, 'wishora-event').slice(0, 48);
  const rand = Math.random().toString(36).slice(2, 7);
  return `${slugBase}-${rand}`;
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function clampString(val: string | undefined, max: number): string {
  return (val || '').trim().slice(0, max);
}

export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email: string,
  photoURL: string | undefined,
  preferredLang: LanguageCode
): Promise<UserProfile> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const payload = {
      uid,
      displayName: clampString(displayName, 100) || 'Wishora Guest',
      email: clampString(email, 180),
      ...(photoURL ? { photoURL: clampString(photoURL, 600) } : {}),
      preferredLang,
      plan: 'free' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return {
      uid,
      displayName: payload.displayName,
      email: payload.email,
      photoURL: photoURL ? clampString(photoURL, 600) : undefined,
      preferredLang,
      plan: 'free',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPreferredLang(
  uid: string,
  preferredLang: LanguageCode
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      preferredLang,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listUserCards(uid: string): Promise<CardDocument[]> {
  const path = 'cards';
  try {
    const q = query(
      collection(db, 'cards'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<CardDocument, 'id'>),
      id: d.id,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCardDraft(card: CardDocument): Promise<CardDocument> {
  const safeId = sanitizeId(card.id, `card-${Date.now()}`);
  const safeSlug = sanitizeId(card.publicSlug, generateSlug(card.customData.primaryName, card.customData.secondaryName));
  const path = `cards/${safeId}`;

  const safeCustomData = {
    ...card.customData,
    primaryName: clampString(card.customData.primaryName, 80),
    secondaryName: clampString(card.customData.secondaryName, 80),
    monogram: clampString(card.customData.monogram, 12),
    calligraphy: clampString(card.customData.calligraphy, 120),
    leadText: clampString(card.customData.leadText, 120),
    eventTitle: clampString(card.customData.eventTitle, 160),
    venueName: clampString(card.customData.venueName, 120),
    venueAddress: clampString(card.customData.venueAddress, 200),
    mapsUrl: isSafeHttpUrl(card.customData.mapsUrl) ? card.customData.mapsUrl.trim().slice(0, 300) : '',
    message: clampString(card.customData.message, 500),
    closingText: clampString(card.customData.closingText, 240),
    rsvpContact: clampString(card.customData.rsvpContact, 100),
    ageOrMilestone: clampString(card.customData.ageOrMilestone, 60),
    // Keep photo data URL bounded so Firestore document stays well under 1MB.
    photoDataUrl:
      card.customData.photoDataUrl &&
      card.customData.photoDataUrl.startsWith('data:image/') &&
      card.customData.photoDataUrl.length < 280000
        ? card.customData.photoDataUrl
        : '',
    schedule: (card.customData.schedule || []).slice(0, 6).map((item) => ({
      time: clampString(item.time, 30),
      label: clampString(item.label, 80),
    })),
  };

  try {
    const ref = doc(db, 'cards', safeId);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        title: clampString(card.title, 140) || 'Untitled Card',
        publicSlug: safeSlug,
        publicationStatus: card.publicationStatus,
        templateId: clampString(card.templateId, 100),
        categoryId: clampString(card.categoryId, 80),
        customData: safeCustomData,
        designConfig: card.designConfig,
        animationConfig: card.animationConfig,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        ownerId: card.ownerId,
        templateId: clampString(card.templateId, 100),
        categoryId: clampString(card.categoryId, 80),
        title: clampString(card.title, 140) || 'Untitled Card',
        publicSlug: safeSlug,
        publicationStatus: card.publicationStatus,
        customData: safeCustomData,
        designConfig: card.designConfig,
        animationConfig: card.animationConfig,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (card.publicationStatus === 'published') {
      const pubRef = doc(db, 'publicCards', safeSlug);
      const pubSnap = await getDoc(pubRef);
      if (pubSnap.exists()) {
        await updateDoc(pubRef, {
          title: clampString(card.title, 140) || 'Untitled Card',
          templateId: clampString(card.templateId, 100),
          categoryId: clampString(card.categoryId, 80),
          customData: safeCustomData,
          designConfig: card.designConfig,
          animationConfig: card.animationConfig,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(pubRef, {
          slug: safeSlug,
          cardId: safeId,
          ownerId: card.ownerId,
          templateId: clampString(card.templateId, 100),
          categoryId: clampString(card.categoryId, 80),
          title: clampString(card.title, 140) || 'Untitled Card',
          customData: safeCustomData,
          designConfig: card.designConfig,
          animationConfig: card.animationConfig,
          publishedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    return {
      ...card,
      id: safeId,
      publicSlug: safeSlug,
      customData: safeCustomData,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function unpublishCard(card: CardDocument): Promise<void> {
  const path = `cards/${card.id}`;
  try {
    await updateDoc(doc(db, 'cards', card.id), {
      publicationStatus: 'unpublished',
      updatedAt: serverTimestamp(),
    });
    if (card.publicSlug) {
      await deleteDoc(doc(db, 'publicCards', card.publicSlug));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCard(card: CardDocument): Promise<void> {
  const path = `cards/${card.id}`;
  try {
    if (card.publicSlug && card.publicationStatus === 'published') {
      await deleteDoc(doc(db, 'publicCards', card.publicSlug));
    }
    await deleteDoc(doc(db, 'cards', card.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getPublicCardBySlug(slug: string): Promise<PublicCardDocument | null> {
  const safeSlug = sanitizeId(slug, '');
  if (!safeSlug) return null;
  const path = `publicCards/${safeSlug}`;
  try {
    const snap = await getDoc(doc(db, 'publicCards', safeSlug));
    if (!snap.exists()) return null;
    return snap.data() as PublicCardDocument;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function submitGuestRsvp(
  slug: string,
  guestName: string,
  attendance: 'attending' | 'maybe' | 'declined',
  guestsCount: number,
  message: string
): Promise<void> {
  const safeSlug = sanitizeId(slug, '');
  const rsvpId = `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `publicCards/${safeSlug}/rsvps/${rsvpId}`;
  try {
    await setDoc(doc(db, 'publicCards', safeSlug, 'rsvps', rsvpId), {
      guestName: clampString(guestName, 100),
      attendance,
      guestsCount: Math.max(1, Math.min(20, Math.round(guestsCount))),
      ...(message.trim() ? { message: clampString(message, 500) } : {}),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listCardRsvps(slug: string): Promise<RsvpRecord[]> {
  const safeSlug = sanitizeId(slug, '');
  if (!safeSlug) return [];
  const path = `publicCards/${safeSlug}/rsvps`;
  try {
    const q = query(collection(db, 'publicCards', safeSlug, 'rsvps'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<RsvpRecord, 'id'>),
      id: d.id,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteCardRsvp(slug: string, rsvpId: string): Promise<void> {
  const safeSlug = sanitizeId(slug, '');
  const safeRsvpId = sanitizeId(rsvpId, '');
  if (!safeSlug || !safeRsvpId) return;
  const path = `publicCards/${safeSlug}/rsvps/${safeRsvpId}`;
  try {
    await deleteDoc(doc(db, 'publicCards', safeSlug, 'rsvps', safeRsvpId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function duplicateCard(card: CardDocument, ownerId: string): Promise<CardDocument> {
  const newId = `card-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  const newSlug = generateSlug(card.customData.primaryName, card.customData.secondaryName);
  const copy: CardDocument = {
    ...card,
    id: newId,
    ownerId,
    title: `${card.title} (Copy)`.slice(0, 140),
    publicSlug: newSlug,
    publicationStatus: 'draft',
  };
  return saveCardDraft(copy);
}

export async function republishCard(card: CardDocument): Promise<CardDocument> {
  return saveCardDraft({
    ...card,
    publicationStatus: 'published',
  });
}

export async function listUserFavorites(uid: string): Promise<string[]> {
  const path = `users/${uid}/favorites`;
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'favorites'), limit(100)));
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleFavoriteTemplate(
  uid: string,
  templateId: string,
  isFav: boolean
): Promise<void> {
  const safeId = sanitizeId(templateId, 'tpl');
  const path = `users/${uid}/favorites/${safeId}`;
  try {
    if (isFav) {
      await deleteDoc(doc(db, 'users', uid, 'favorites', safeId));
    } else {
      await setDoc(doc(db, 'users', uid, 'favorites', safeId), {
        templateId: safeId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadRemoteCategories(): Promise<Category[]> {
  try {
    const snap = await getDocs(query(collection(db, 'categories'), limit(50)));
    return snap.docs
      .map((d) => d.data() as Category)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch {
    return [];
  }
}

export async function loadRemoteTemplates(): Promise<TemplateItem[]> {
  try {
    const snap = await getDocs(query(collection(db, 'templates'), limit(50)));
    return snap.docs.map((d) => d.data() as TemplateItem);
  } catch {
    return [];
  }
}

export async function seedCatalogToFirestore(
  categories: Category[],
  templates: TemplateItem[],
  actorUid: string
): Promise<void> {
  const batch = writeBatch(db);
  for (const cat of categories.slice(0, 20)) {
    batch.set(doc(db, 'categories', cat.id), {
      id: cat.id,
      slug: cat.slug,
      nameEn: cat.nameEn,
      nameBn: cat.nameBn,
      nameAr: cat.nameAr,
      ...(cat.parentId ? { parentId: cat.parentId } : {}),
      ...(cat.description ? { description: clampString(cat.description, 240) } : {}),
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
      updatedAt: serverTimestamp(),
    });
  }
  for (const tpl of templates.slice(0, 30)) {
    batch.set(doc(db, 'templates', tpl.id), {
      id: tpl.id,
      titleEn: tpl.titleEn,
      titleBn: tpl.titleBn,
      titleAr: tpl.titleAr,
      categoryId: tpl.categoryId,
      tier: tpl.tier,
      revealStyle: tpl.revealStyle,
      backgroundUrl: tpl.backgroundUrl,
      accentColor: tpl.accentColor,
      textColor: tpl.textColor,
      surfaceTint: tpl.surfaceTint,
      descriptionEn: clampString(tpl.descriptionEn, 300),
      isFeatured: tpl.isFeatured,
      isTrending: tpl.isTrending,
      isActive: tpl.isActive,
      updatedAt: serverTimestamp(),
    });
  }
  batch.set(doc(db, 'adminLogs', `seed-${Date.now()}`), {
    actorUid,
    action: 'sync_catalog_to_firestore',
    targetPath: 'categories,templates',
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories,templates');
  }
}

export async function saveCategory(
  category: Category,
  actorUid: string
): Promise<Category> {
  const safeId = sanitizeId(category.id || category.slug || category.nameEn, `cat-${Date.now()}`).slice(0, 80);
  const safeSlug = sanitizeId(category.slug || safeId, safeId).slice(0, 80);
  const path = `categories/${safeId}`;
  const payload = {
    id: safeId,
    slug: safeSlug,
    nameEn: clampString(category.nameEn, 80) || 'Untitled Category',
    nameBn: clampString(category.nameBn, 100) || clampString(category.nameEn, 80) || 'ক্যাটাগরি',
    nameAr: clampString(category.nameAr, 100) || clampString(category.nameEn, 80) || 'فئة',
    ...(category.description?.trim() ? { description: clampString(category.description, 240) } : {}),
    ...(category.parentId?.trim() ? { parentId: sanitizeId(category.parentId, '').slice(0, 80) } : {}),
    sortOrder: Number.isFinite(Number(category.sortOrder)) ? Number(category.sortOrder) : 99,
    isActive: Boolean(category.isActive),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'categories', safeId), payload);
    batch.set(doc(db, 'adminLogs', `cat-${Date.now()}`), {
      actorUid,
      action: 'save_category',
      targetPath: path,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    return {
      ...category,
      id: safeId,
      slug: safeSlug,
      nameEn: payload.nameEn,
      nameBn: payload.nameBn,
      nameAr: payload.nameAr,
      sortOrder: payload.sortOrder,
      isActive: payload.isActive,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeCategory(categoryId: string, actorUid: string): Promise<void> {
  const safeId = sanitizeId(categoryId, '');
  if (!safeId) return;
  const path = `categories/${safeId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'categories', safeId));
    batch.set(doc(db, 'adminLogs', `del-cat-${Date.now()}`), {
      actorUid,
      action: 'delete_category',
      targetPath: path,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveTemplate(
  template: TemplateItem,
  actorUid: string
): Promise<TemplateItem> {
  const safeId = sanitizeId(template.id || template.titleEn, `tpl-${Date.now()}`).slice(0, 100);
  const path = `templates/${safeId}`;
  const validBg =
    template.backgroundUrl.startsWith('/') || isSafeHttpUrl(template.backgroundUrl)
      ? template.backgroundUrl.trim().slice(0, 500)
      : '/src/assets/images/tpl_ivory_pearl_arch_1798204698562.jpg';

  const payload = {
    id: safeId,
    titleEn: clampString(template.titleEn, 120) || 'Untitled Template',
    titleBn: clampString(template.titleBn, 140) || clampString(template.titleEn, 120),
    titleAr: clampString(template.titleAr, 140) || clampString(template.titleEn, 120),
    categoryId: sanitizeId(template.categoryId, 'wedding').slice(0, 80),
    tier: template.tier,
    revealStyle: template.revealStyle,
    backgroundUrl: validBg,
    accentColor: clampString(template.accentColor, 20) || '#D6B66C',
    textColor: clampString(template.textColor, 20) || '#3B2820',
    surfaceTint: clampString(template.surfaceTint, 20) || '#F7F2EA',
    descriptionEn: clampString(template.descriptionEn, 300),
    isFeatured: Boolean(template.isFeatured),
    isTrending: Boolean(template.isTrending),
    isActive: Boolean(template.isActive),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'templates', safeId), payload);
    batch.set(doc(db, 'adminLogs', `tpl-${Date.now()}`), {
      actorUid,
      action: 'save_template',
      targetPath: path,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    return {
      ...template,
      ...payload,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeTemplate(templateId: string, actorUid: string): Promise<void> {
  const safeId = sanitizeId(templateId, '');
  if (!safeId) return;
  const path = `templates/${safeId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'templates', safeId));
    batch.set(doc(db, 'adminLogs', `del-tpl-${Date.now()}`), {
      actorUid,
      action: 'delete_template',
      targetPath: path,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface AdminLogItem {
  id: string;
  actorUid: string;
  action: string;
  targetPath: string;
  createdAt?: unknown;
}

export async function listAdminLogs(): Promise<AdminLogItem[]> {
  try {
    const snap = await getDocs(query(collection(db, 'adminLogs'), limit(30)));
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<AdminLogItem, 'id'>),
      id: d.id,
    }));
  } catch {
    return [];
  }
}
