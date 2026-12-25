import { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  slug: string;
  title: string;
  onOpenPublic: (slug: string) => void;
}

export function ShareModal({ isOpen, onClose, slug, title, onOpenPublic }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const qrWrapRef = useRef<HTMLDivElement | null>(null);

  if (!isOpen) return null;

  const shareUrl = `${window.location.origin}/#card/${slug}`;
  const shareText = `You are warmly invited: ${title}\nOpen your animated invitation here: ${shareUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const mailUrl = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      setCopiedMsg(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text: shareText, url: shareUrl });
      } catch {
        // user canceled share
      }
    } else {
      await handleCopyMessage();
    }
  };

  const handleDownloadQrPng = () => {
    const svg = qrWrapRef.current?.querySelector('svg');
    if (!svg) return;
    setDownloading(true);
    try {
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svg);
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 760;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#F7F2EA';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.strokeStyle = '#D6B66C';
          ctx.lineWidth = 4;
          ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(100, 120, 440, 440);
          ctx.drawImage(img, 124, 144, 392, 392);

          ctx.fillStyle = '#123B32';
          ctx.font = 'bold 26px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('WISHORA INVITATION', canvas.width / 2, 84);

          ctx.fillStyle = '#3F3A35';
          ctx.font = '20px sans-serif';
          const shortTitle = title.length > 36 ? `${title.slice(0, 34)}...` : title;
          ctx.fillText(shortTitle, canvas.width / 2, 628);

          ctx.fillStyle = '#7B746C';
          ctx.font = '15px sans-serif';
          ctx.fillText('Scan with your phone camera to open', canvas.width / 2, 672);

          const a = document.createElement('a');
          a.href = canvas.toDataURL('image/png');
          a.download = `${slug}-wishora-qr.png`;
          a.click();
        }
        URL.revokeObjectURL(url);
        setDownloading(false);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        setDownloading(false);
      };
      img.src = url;
    } catch {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-md bg-white border border-[#E2D8C7] p-7 shadow-2xl my-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-[#57524C] hover:text-[#17151A] cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B1F3A] mb-1">
          Published Invitation
        </p>
        <h2 className="font-display text-2xl text-[#123B32] mb-5 pr-6">{title}</h2>

        {/* QR Code + Download PNG */}
        <div className="flex flex-col items-center justify-center bg-[#F7F2EA] border border-[#E8DEC9] py-6 mb-5">
          <div ref={qrWrapRef} className="bg-white p-3 border border-[#E2D8C7]">
            <QRCodeSVG value={shareUrl} size={148} fgColor="#123B32" bgColor="#FFFFFF" />
          </div>
          <p className="text-[11px] text-[#57524C] mt-3">
            Scan to open the full-screen invitation
          </p>
          <button
            onClick={handleDownloadQrPng}
            disabled={downloading}
            className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-medium bg-white border border-[#D8CEBC] text-[#123B32] hover:border-[#123B32] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{downloading ? 'Preparing...' : 'Download QR Card (PNG)'}</span>
          </button>
        </div>

        {/* Unique Link */}
        <div className="flex items-stretch border border-[#D8CEBC] mb-3">
          <input
            type="text"
            readOnly
            value={shareUrl}
            className="flex-1 px-3 py-2.5 text-xs bg-[#FCFBF8] text-[#17151A] focus:outline-none truncate font-mono"
          />
          <button
            onClick={() => void handleCopy()}
            className="px-4 bg-[#123B32] text-[#F7F2EA] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#0D2A24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* Copy Ready Message */}
        <button
          onClick={() => void handleCopyMessage()}
          className="w-full mb-4 py-2 text-xs border border-[#E2D8C7] text-[#3F3A35] hover:border-[#123B32] cursor-pointer inline-flex items-center justify-center gap-1.5"
        >
          {copiedMsg ? <Check className="w-3.5 h-3.5 text-[#123B32]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedMsg ? 'Invitation Message Copied' : 'Copy Ready-to-Send Message'}</span>
        </button>

        {/* Share Channels */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 py-2.5 border border-[#D8CEBC] text-xs font-medium text-[#17151A] hover:border-[#123B32] transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#123B32]" />
            <span>WhatsApp</span>
          </a>
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 py-2.5 border border-[#D8CEBC] text-xs font-medium text-[#17151A] hover:border-[#123B32] transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 text-[#6B1F3A]" />
            <span>Facebook</span>
          </a>
          <a
            href={mailUrl}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 border border-[#D8CEBC] text-xs font-medium text-[#17151A] hover:border-[#123B32] transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-[#57524C]" />
            <span>Email</span>
          </a>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => void handleNativeShare()}
            className="py-2.5 border border-[#123B32] text-[#123B32] text-xs font-medium hover:bg-[#F7F2EA] cursor-pointer"
          >
            Share Sheet
          </button>
          <button
            onClick={() => {
              onClose();
              onOpenPublic(slug);
            }}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 bg-[#6B1F3A] text-[#F7F2EA] text-xs font-medium hover:bg-[#4A1428] transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Live View</span>
          </button>
        </div>
      </div>
    </div>
  );
}
