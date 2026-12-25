import { useEffect, useState } from 'react';
import { Check, Share2, X } from 'lucide-react';
import { LanguageCode, PublicCardDocument, TemplateItem } from '../../types/wishora';
import { getPublicCardBySlug, submitGuestRsvp } from '../../services/firebase/db';
import { CinematicCardPlayer } from '../../engines/animation-engine/CinematicCardPlayer';

interface PublicCardViewProps {
  slug: string;
  templates: TemplateItem[];
  lang: LanguageCode;
  onBackHome: () => void;
}

export function PublicCardView({ slug, templates, lang, onBackHome }: PublicCardViewProps) {
  const [card, setCard] = useState<PublicCardDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRsvp, setShowRsvp] = useState(false);

  const [guestName, setGuestName] = useState('');
  const [attendance, setAttendance] = useState<'attending' | 'maybe' | 'declined'>('attending');
  const [guestsCount, setGuestsCount] = useState(1);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await getPublicCardBySlug(slug);
        if (active) setCard(res);
      } catch {
        if (active) setCard(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setRsvpError('Please enter your name.');
      return;
    }
    setSubmitting(true);
    setRsvpError(null);
    try {
      await submitGuestRsvp(slug, guestName.trim(), attendance, guestsCount, message.trim());
      setRsvpDone(true);
    } catch {
      setRsvpError('Could not submit your RSVP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] flex items-center justify-center p-6 text-sm text-[#57524C]">
        Opening invitation...
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-[#F7F2EA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E2D8C7] p-8 text-center">
          <h1 className="font-display text-2xl text-[#123B32] mb-2">Invitation Not Found</h1>
          <p className="text-sm text-[#57524C] mb-6">
            This invitation link may have been unpublished or removed by its host.
          </p>
          <button
            onClick={onBackHome}
            className="px-6 py-2.5 bg-[#123B32] text-[#F7F2EA] text-xs font-medium cursor-pointer"
          >
            Visit Wishora
          </button>
        </div>
      </div>
    );
  }

  const tpl = templates.find((t) => t.id === card.templateId) || templates[0];

  return (
    <div className="fixed inset-0 h-[100dvh] w-screen overflow-hidden bg-[#F7F2EA]">
      {/* Whisper-minimal floating top bar over full-display invitation */}
      <div className="fixed top-3.5 inset-x-3.5 z-50 flex items-center justify-between pointer-events-none">
        <button
          onClick={onBackHome}
          className="pointer-events-auto px-3 py-1.5 bg-[#F7F2EA]/72 backdrop-blur-sm border border-[#D6B66C]/45 font-display text-[11px] tracking-[0.18em] text-[#123B32] hover:bg-[#F7F2EA]/95 transition-colors cursor-pointer"
        >
          WISHORA
        </button>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.href);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            } catch {
              // ignore
            }
          }}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] bg-[#F7F2EA]/72 backdrop-blur-sm border border-[#D6B66C]/45 text-[#17151A] hover:bg-[#F7F2EA]/95 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#123B32]" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Share'}</span>
        </button>
      </div>

      {/* True Full-Screen Tap-to-Transition Invitation */}
      <CinematicCardPlayer
        categoryId={card.categoryId || tpl.categoryId}
        customData={card.customData}
        designConfig={card.designConfig}
        animationConfig={card.animationConfig}
        lang={lang}
        fullPage={true}
        onRsvpClick={() => setShowRsvp(true)}
      />

      {/* Clean RSVP Slide-In Modal */}
      {showRsvp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-md bg-white border border-[#D6B66C]/60 p-7 shadow-2xl">
            <button
              onClick={() => setShowRsvp(false)}
              className="absolute top-4 right-4 p-1.5 text-[#6E675F] hover:text-[#17151A] cursor-pointer"
              aria-label="Close RSVP"
            >
              <X className="w-4 h-4" />
            </button>

            {rsvpDone ? (
              <div className="text-center py-6">
                <p className="font-display text-2xl text-[#123B32] mb-2">Thank You</p>
                <p className="text-sm text-[#57524C] mb-5">
                  Your response has been saved for the host.
                </p>
                <button
                  onClick={() => setShowRsvp(false)}
                  className="px-6 py-2.5 bg-[#123B32] text-[#F7F2EA] text-xs font-medium cursor-pointer"
                >
                  Back to Invitation
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleRsvp(e)} className="space-y-4">
                <h2 className="font-display text-2xl text-[#123B32]">Confirm Attendance</h2>
                {rsvpError && <p className="text-xs text-[#8B2332]">{rsvpError}</p>}
                <div>
                  <label className="block text-xs font-medium text-[#3F3A35] mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    maxLength={100}
                    className="w-full px-3 py-2 text-sm border border-[#D8CEBC] focus:outline-none focus:border-[#123B32]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A35] mb-1">Response</label>
                    <select
                      value={attendance}
                      onChange={(e) =>
                        setAttendance(e.target.value as 'attending' | 'maybe' | 'declined')
                      }
                      className="w-full px-3 py-2 text-sm border border-[#D8CEBC] bg-white"
                    >
                      <option value="attending">Attending</option>
                      <option value="maybe">Maybe</option>
                      <option value="declined">Unable to Attend</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#3F3A35] mb-1">Guests</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3A35] mb-1">
                    Wishes / Note (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={500}
                    className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-[#123B32] text-[#F7F2EA] text-xs font-medium tracking-wider uppercase disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Submit RSVP'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
