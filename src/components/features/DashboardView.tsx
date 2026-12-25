import { useEffect, useState } from 'react';
import {
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Files,
  Globe,
  LogOut,
  Plus,
  Share2,
  Trash2,
  Users,
} from 'lucide-react';
import {
  CardDocument,
  LanguageCode,
  RsvpRecord,
  TemplateItem,
} from '../../types/wishora';
import { getTemplateTitle } from '../../config/catalog';
import { TRANSLATIONS } from '../../config/i18n';
import { useAuth } from '../../hooks/useAuth';
import {
  deleteCard,
  deleteCardRsvp,
  duplicateCard,
  listCardRsvps,
  listUserCards,
  republishCard,
  unpublishCard,
  updateUserPreferredLang,
} from '../../services/firebase/db';
import { ShareModal } from '../sharing/ShareModal';
import { CardArtworkFrame, resolveArtworkMotif } from '../../engines/animation-engine/CardArtworkFrame';

interface DashboardViewProps {
  lang: LanguageCode;
  templates: TemplateItem[];
  onChangeLang: (lang: LanguageCode) => void;
  onEditCard: (card: CardDocument) => void;
  onCreateNew: () => void;
  onOpenPublic: (slug: string) => void;
  onSelectTemplate: (tpl: TemplateItem) => void;
}

function escapeCsvCell(val: string | number): string {
  const str = String(val ?? '');
  // Neutralize formula injection characters in spreadsheet software
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function DashboardView({
  lang,
  templates,
  onChangeLang,
  onEditCard,
  onCreateNew,
  onOpenPublic,
  onSelectTemplate,
}: DashboardViewProps) {
  const t = TRANSLATIONS[lang];
  const { user, profile, favorites, authReady, signInWithGoogle, signOut } = useAuth();

  const [tab, setTab] = useState<'all' | 'published' | 'draft' | 'favorites' | 'settings'>('all');
  const [cards, setCards] = useState<CardDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [shareTarget, setShareTarget] = useState<CardDocument | null>(null);

  const [rsvpTarget, setRsvpTarget] = useState<CardDocument | null>(null);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [rsvpFilter, setRsvpFilter] = useState<'all' | 'attending' | 'maybe' | 'declined'>('all');
  const [rsvpLoading, setRsvpLoading] = useState(false);

  const loadCards = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const list = await listUserCards(user.uid);
      setCards(list);
    } catch (err) {
      console.error(err);
      setError('Unable to load your saved cards right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && user) {
      void loadCards();
    }
  }, [authReady, user?.uid]);

  if (!authReady) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-24 text-center text-sm text-[#57524C]">
        {t.common.loading}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[#6B1F3A] mb-2">
          Protected Workspace
        </p>
        <h1 className="font-display text-3xl text-[#123B32] mb-4">
          Sign in to access your Wishora dashboard
        </h1>
        <p className="text-sm text-[#57524C] mb-8 leading-relaxed">
          Save draft invitations, publish shareable links with QR codes, duplicate suites for multiple ceremonies, and export guest RSVP lists.
        </p>
        <button
          onClick={() => void signInWithGoogle()}
          className="px-7 py-3 bg-[#123B32] text-[#F7F2EA] text-sm font-medium hover:bg-[#0D2A24] transition-colors cursor-pointer"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  const publishedCount = cards.filter((c) => c.publicationStatus === 'published').length;
  const draftCount = cards.filter((c) => c.publicationStatus !== 'published').length;

  const visibleCards =
    tab === 'published'
      ? cards.filter((c) => c.publicationStatus === 'published')
      : tab === 'draft'
      ? cards.filter((c) => c.publicationStatus !== 'published')
      : cards;

  const favoriteTemplates = templates.filter((tpl) => favorites.includes(tpl.id));

  const showTempNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 2600);
  };

  const handleCopyLink = async (slug: string) => {
    const url = `${window.location.origin}/#card/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleOpenRsvps = async (card: CardDocument) => {
    setRsvpTarget(card);
    setRsvpFilter('all');
    setRsvpLoading(true);
    try {
      const items = await listCardRsvps(card.publicSlug);
      setRsvps(items);
    } catch {
      setRsvps([]);
    } finally {
      setRsvpLoading(false);
    }
  };

  const handleDeleteRsvp = async (rsvpId: string) => {
    if (!rsvpTarget) return;
    await deleteCardRsvp(rsvpTarget.publicSlug, rsvpId);
    setRsvps((prev) => prev.filter((r) => r.id !== rsvpId));
  };

  const handleExportCsv = () => {
    if (!rsvpTarget || rsvps.length === 0) return;
    const header = ['Guest Name', 'Attendance', 'Guests Count', 'Message'];
    const rows = rsvps.map((r) => [
      escapeCsvCell(r.guestName),
      escapeCsvCell(r.attendance),
      escapeCsvCell(r.guestsCount),
      escapeCsvCell(r.message || ''),
    ]);
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rsvpTarget.publicSlug}-rsvps.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (card: CardDocument) => {
    await deleteCard(card);
    setCards((prev) => prev.filter((c) => c.id !== card.id));
    setConfirmDeleteId(null);
    showTempNotice('Invitation deleted.');
  };

  const handleUnpublish = async (card: CardDocument) => {
    await unpublishCard(card);
    setCards((prev) =>
      prev.map((c) => (c.id === card.id ? { ...c, publicationStatus: 'unpublished' } : c))
    );
    showTempNotice('Link unpublished.');
  };

  const handleRepublish = async (card: CardDocument) => {
    try {
      const updated = await republishCard(card);
      setCards((prev) => prev.map((c) => (c.id === card.id ? updated : c)));
      showTempNotice('Invitation is live again.');
      setShareTarget(updated);
    } catch {
      setError('Could not publish this invitation. Please try again.');
    }
  };

  const handleDuplicate = async (card: CardDocument) => {
    try {
      const cloned = await duplicateCard(card, user.uid);
      setCards((prev) => [cloned, ...prev]);
      showTempNotice('Duplicated as a new draft.');
    } catch {
      setError('Could not duplicate this card.');
    }
  };

  const attendingGuests = rsvps
    .filter((r) => r.attendance === 'attending')
    .reduce((sum, r) => sum + (Number(r.guestsCount) || 1), 0);
  const attendingCount = rsvps.filter((r) => r.attendance === 'attending').length;
  const maybeCount = rsvps.filter((r) => r.attendance === 'maybe').length;
  const declinedCount = rsvps.filter((r) => r.attendance === 'declined').length;
  const filteredRsvps =
    rsvpFilter === 'all' ? rsvps : rsvps.filter((r) => r.attendance === rsvpFilter);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 lg:py-14">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E2D8C7]">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#6B1F3A] mb-1">
            {profile?.displayName || user.displayName || 'Wishora Member'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#123B32]">
            {t.dashboard.title}
          </h1>
        </div>
        <button
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#123B32] text-[#F7F2EA] text-sm font-medium hover:bg-[#0D2A24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.nav.createCard}</span>
        </button>
      </div>

      {/* Real Firestore counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-[#E2D8C7] divide-y lg:divide-y-0 lg:divide-x divide-[#E2D8C7] bg-white mb-8">
        {[
          { label: t.dashboard.myCards, value: cards.length },
          { label: t.dashboard.published, value: publishedCount },
          { label: t.dashboard.drafts, value: draftCount },
          { label: t.dashboard.favorites, value: favorites.length },
        ].map((stat) => (
          <div key={stat.label} className="p-6">
            <p className="text-xs text-[#7B746C] mb-1">{stat.label}</p>
            <p className="font-display text-3xl text-[#123B32] tabular-nums">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2D8C7] mb-8">
        {(
          [
            { id: 'all', label: t.dashboard.myCards },
            { id: 'published', label: t.dashboard.published },
            { id: 'draft', label: t.dashboard.drafts },
            { id: 'favorites', label: t.dashboard.favorites },
            { id: 'settings', label: t.dashboard.settings },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-4 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              tab === item.id
                ? 'border-[#123B32] text-[#123B32]'
                : 'border-transparent text-[#6E675F] hover:text-[#17151A]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {actionNotice && (
        <div className="mb-5 p-3.5 bg-[#EDF5F1] border border-[#BBD6CA] text-xs text-[#123B32]">
          {actionNotice}
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-[#FDF2F2] border border-[#EBCACA] text-xs text-[#8B2332]">
          {error}
        </div>
      )}

      {tab === 'settings' && (
        <div className="max-w-xl bg-white border border-[#E2D8C7] p-6 space-y-6">
          <div>
            <p className="text-xs text-[#7B746C] mb-1">Account Email</p>
            <p className="text-sm font-medium text-[#17151A]">{user.email}</p>
          </div>
          <div>
            <p className="text-xs text-[#7B746C] mb-1">Current Plan</p>
            <p className="text-sm font-medium text-[#123B32] capitalize">
              {profile?.plan || 'free'} (Phase 1 Free Access)
            </p>
          </div>
          <div>
            <label className="block text-xs text-[#7B746C] mb-2">Preferred Language</label>
            <select
              value={lang}
              onChange={(e) => {
                const next = e.target.value as LanguageCode;
                onChangeLang(next);
                void updateUserPreferredLang(user.uid, next);
              }}
              className="w-full max-w-xs px-3 py-2 text-sm border border-[#D8CEBC] bg-white"
            >
              <option value="en">English</option>
              <option value="bn">বাংলা (Bengali)</option>
              <option value="ar">العربية (Arabic)</option>
            </select>
          </div>
          <div className="pt-4 border-t border-[#EFE8DC]">
            <button
              onClick={() => void signOut()}
              className="inline-flex items-center gap-2 px-4 py-2 border border-[#D8CEBC] text-xs font-medium text-[#6B1F3A] hover:border-[#6B1F3A] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.nav.signOut}</span>
            </button>
          </div>
        </div>
      )}

      {tab === 'favorites' &&
        (favoriteTemplates.length === 0 ? (
          <div className="bg-white border border-[#E2D8C7] p-14 text-center">
            <p className="font-display text-xl text-[#17151A] mb-2">No favorite templates yet</p>
            <p className="text-sm text-[#57524C]">Save templates from the marketplace to revisit them anytime.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {favoriteTemplates.map((tpl) => (
              <div
                key={tpl.id}
                onClick={() => onSelectTemplate(tpl)}
                className="bg-white border border-[#E2D8C7] cursor-pointer group overflow-hidden"
              >
                <div className="aspect-[9/14] overflow-hidden">
                  <CardArtworkFrame
                    motif={resolveArtworkMotif(tpl.categoryId, tpl.revealStyle, tpl.accentColor, tpl.textColor, tpl.backgroundUrl)}
                    accentOverride={tpl.accentColor}
                    compact
                  >
                    <div
                      className="w-full h-full flex flex-col items-center justify-center text-center px-4"
                      style={{ color: tpl.textColor === '#F7F2EA' ? '#F7F2EA' : '#3E2B22' }}
                    >
                      <p className="font-script text-xl wishora-gold-foil leading-tight">
                        {tpl.defaultCustomData.primaryName}
                        {tpl.defaultCustomData.secondaryName ? ` & ${tpl.defaultCustomData.secondaryName}` : ''}
                      </p>
                    </div>
                  </CardArtworkFrame>
                </div>
                <div className="p-4">
                  <p className="font-display text-base text-[#17151A]">
                    {getTemplateTitle(tpl, lang)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ))}

      {(tab === 'all' || tab === 'published' || tab === 'draft') &&
        (loading ? (
          <div className="bg-white border border-[#E2D8C7] p-12 text-center text-sm text-[#57524C]">
            {t.common.loading}
          </div>
        ) : visibleCards.length === 0 ? (
          <div className="bg-white border border-[#E2D8C7] p-14 text-center">
            <h2 className="font-display text-2xl text-[#123B32] mb-2">{t.dashboard.emptyTitle}</h2>
            <p className="text-sm text-[#57524C] max-w-md mx-auto mb-6 leading-relaxed">
              {t.dashboard.emptyDesc}
            </p>
            <button
              onClick={onCreateNew}
              className="px-6 py-2.5 bg-[#123B32] text-[#F7F2EA] text-xs font-medium cursor-pointer"
            >
              {t.dashboard.createFirst}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E2D8C7] border border-[#E2D8C7] bg-white">
            {visibleCards.map((card) => (
              <div
                key={card.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FCFBF8] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#7B746C] mb-1">
                    <span
                      className={`capitalize font-medium ${
                        card.publicationStatus === 'published' ? 'text-[#123B32]' : 'text-[#8B5A52]'
                      }`}
                    >
                      {card.publicationStatus}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] truncate">/#card/{card.publicSlug}</span>
                  </div>
                  <h3 className="font-display text-xl text-[#17151A] truncate">{card.title}</h3>
                  <p className="text-xs text-[#57524C] mt-0.5">
                    {card.customData.primaryName}
                    {card.customData.secondaryName ? ` & ${card.customData.secondaryName}` : ''}
                    {card.customData.eventDate ? ` · ${card.customData.eventDate}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => onEditCard(card)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#D8CEBC] hover:border-[#123B32] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t.dashboard.edit}</span>
                  </button>

                  <button
                    onClick={() => void handleDuplicate(card)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#D8CEBC] hover:border-[#123B32] cursor-pointer"
                    title="Duplicate as new draft"
                  >
                    <Files className="w-3.5 h-3.5" />
                    <span>Duplicate</span>
                  </button>

                  {card.publicationStatus !== 'published' ? (
                    <button
                      onClick={() => void handleRepublish(card)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#123B32] text-[#F7F2EA] hover:bg-[#0D2A24] cursor-pointer"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Publish</span>
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => setShareTarget(card)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#D8CEBC] hover:border-[#123B32] cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share &amp; QR</span>
                      </button>
                      <button
                        onClick={() => void handleCopyLink(card.publicSlug)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#D8CEBC] hover:border-[#123B32] cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedSlug === card.publicSlug ? t.dashboard.copied : t.dashboard.copyLink}</span>
                      </button>
                      <button
                        onClick={() => onOpenPublic(card.publicSlug)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#D8CEBC] hover:border-[#123B32] cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{t.dashboard.viewLive}</span>
                      </button>
                      <button
                        onClick={() => void handleOpenRsvps(card)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#6B1F3A] text-[#F7F2EA] hover:bg-[#4A1428] cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{t.dashboard.rsvps}</span>
                      </button>
                      <button
                        onClick={() => void handleUnpublish(card)}
                        className="px-3 py-1.5 text-xs border border-[#D8CEBC] text-[#57524C] hover:text-[#6B1F3A] cursor-pointer"
                      >
                        {t.dashboard.unpublish}
                      </button>
                    </>
                  )}

                  {confirmDeleteId === card.id ? (
                    <div className="inline-flex items-center gap-1.5 pl-1">
                      <button
                        onClick={() => void handleDelete(card)}
                        className="px-2.5 py-1.5 text-xs bg-[#8B2332] text-white cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 text-xs text-[#6E675F] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(card.id)}
                      className="p-1.5 text-[#7B746C] hover:text-[#8B2332] cursor-pointer"
                      aria-label={t.dashboard.delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}

      {/* Share & QR Modal */}
      {shareTarget && (
        <ShareModal
          isOpen={true}
          onClose={() => setShareTarget(null)}
          slug={shareTarget.publicSlug}
          title={shareTarget.title}
          onOpenPublic={onOpenPublic}
        />
      )}

      {/* Upgraded RSVP Analytics & Export Modal */}
      {rsvpTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-2xl bg-white border border-[#E2D8C7] p-6 max-h-[85vh] flex flex-col shadow-2xl">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EFE8DC]">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B1F3A]">
                  Guest RSVP Tracker
                </p>
                <h2 className="font-display text-2xl text-[#123B32]">{rsvpTarget.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                {rsvps.length > 0 && (
                  <button
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#123B32] text-[#F7F2EA] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                )}
                <button
                  onClick={() => setRsvpTarget(null)}
                  className="text-xs px-3 py-1.5 border border-[#D8CEBC] cursor-pointer"
                >
                  {t.common.close}
                </button>
              </div>
            </div>

            {/* Real RSVP summary totals */}
            <div className="grid grid-cols-4 gap-2 py-4 border-b border-[#EFE8DC] text-center tabular-nums">
              <div className="bg-[#FAF7F2] py-2.5">
                <p className="font-display text-xl text-[#123B32]">{attendingGuests}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E675F]">Total Guests</p>
              </div>
              <div className="bg-[#FAF7F2] py-2.5">
                <p className="font-display text-xl text-[#123B32]">{attendingCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E675F]">Attending</p>
              </div>
              <div className="bg-[#FAF7F2] py-2.5">
                <p className="font-display text-xl text-[#8B5A52]">{maybeCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E675F]">Maybe</p>
              </div>
              <div className="bg-[#FAF7F2] py-2.5">
                <p className="font-display text-xl text-[#6E675F]">{declinedCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#6E675F]">Declined</p>
              </div>
            </div>

            {/* Filter tabs */}
            <div className="flex flex-wrap gap-1.5 py-3">
              {(['all', 'attending', 'maybe', 'declined'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setRsvpFilter(status)}
                  className={`px-3 py-1 text-xs capitalize border cursor-pointer ${
                    rsvpFilter === status
                      ? 'bg-[#123B32] text-[#F7F2EA] border-[#123B32]'
                      : 'border-[#D8CEBC] text-[#57524C]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="overflow-y-auto py-2 space-y-2.5 flex-1">
              {rsvpLoading ? (
                <p className="text-xs text-[#57524C]">{t.common.loading}</p>
              ) : filteredRsvps.length === 0 ? (
                <p className="text-sm text-[#57524C] py-6 text-center">
                  No matching RSVP responses yet.
                </p>
              ) : (
                filteredRsvps.map((r) => (
                  <div key={r.id} className="border border-[#E5DAC8] p-3.5 bg-[#FCFBF8] flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-medium text-[#17151A]">{r.guestName}</span>
                        <span className="text-xs capitalize text-[#123B32]">
                          {r.attendance} · {r.guestsCount} guest{r.guestsCount > 1 ? 's' : ''}
                        </span>
                      </div>
                      {r.message && <p className="text-xs text-[#57524C] mt-1">{r.message}</p>}
                    </div>
                    <button
                      onClick={() => void handleDeleteRsvp(r.id)}
                      className="p-1 text-[#8A8278] hover:text-[#8B2332] shrink-0 cursor-pointer"
                      aria-label={`Remove RSVP from ${r.guestName}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
