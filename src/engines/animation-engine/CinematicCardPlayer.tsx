import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AudioMood,
  CardAnimationConfig,
  CardCustomData,
  CardDesignConfig,
  LanguageCode,
} from '../../types/wishora';
import { TRANSLATIONS } from '../../config/i18n';
import { isSafeHttpUrl } from '../../services/firebase/db';
import {
  CardArtworkFrame,
  getMotifPalette,
  MandalaWheel,
  resolveArtworkMotif,
  SatinBowMedallion,
} from './CardArtworkFrame';
import { PetalShowerCanvas } from './PetalShowerCanvas';

type SceneKey = 'opening' | 'photo' | 'message' | 'details' | 'schedule' | 'rsvp' | 'closing';

interface CinematicCardPlayerProps {
  backgroundUrl?: string;
  categoryId?: string;
  customData: CardCustomData;
  designConfig: CardDesignConfig;
  animationConfig: CardAnimationConfig;
  lang?: LanguageCode;
  compact?: boolean;
  fullPage?: boolean;
  onRsvpClick?: () => void;
  startOpened?: boolean;
  focusSection?: SceneKey | null;
}

interface RippleMark {
  id: number;
  x: number;
  y: number;
}

function playAmbientProgression(
  ctx: AudioContext,
  mood: AudioMood,
  chordIndex: number
) {
  if (mood === 'none') return;
  const now = ctx.currentTime;

  const chords: Record<
    Exclude<AudioMood, 'none'>,
    { seq: number[][]; type: OscillatorType; gap: number; decay: number; gain: number }
  > = {
    'soft-piano': {
      seq: [
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0],
      ],
      type: 'sine',
      gap: 0.24,
      decay: 3.4,
      gain: 0.026,
    },
    'oud-warm': {
      seq: [
        [293.66, 311.13, 369.99, 440.0],
        [261.63, 293.66, 369.99, 440.0],
        [220.0, 293.66, 329.63, 440.0],
        [293.66, 369.99, 440.0, 587.33],
      ],
      type: 'triangle',
      gap: 0.3,
      decay: 3.1,
      gain: 0.022,
    },
    'music-box': {
      seq: [
        [523.25, 659.25, 783.99, 1046.5],
        [440.0, 523.25, 659.25, 880.0],
        [349.23, 440.0, 523.25, 698.46],
        [392.0, 493.88, 587.33, 783.99],
      ],
      type: 'sine',
      gap: 0.19,
      decay: 2.5,
      gain: 0.018,
    },
  };

  const cfg = chords[mood];
  const notes = cfg.seq[chordIndex % cfg.seq.length];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = cfg.type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now + idx * cfg.gap);
    gain.gain.exponentialRampToValueAtTime(cfg.gain, now + idx * cfg.gap + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * cfg.gap + cfg.decay);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * cfg.gap);
    osc.stop(now + idx * cfg.gap + cfg.decay + 0.2);
  });
}

function playMoodChime(mood: AudioMood = 'soft-piano') {
  if (mood === 'none') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    playAmbientProgression(ctx, mood, 0);
  } catch {
    // Ignore autoplay errors silently
  }
}

function formatReadableDateUpper(dateStr: string, lang: LanguageCode): string {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr.toUpperCase();
  const locale = lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar-SA' : 'en-US';
  try {
    return d
      .toLocaleDateString(locale, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
      .toUpperCase();
  } catch {
    return dateStr.toUpperCase();
  }
}

function formatWeekday(dateStr: string, lang: LanguageCode): string {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  const locale = lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar-SA' : 'en-US';
  try {
    return d.toLocaleDateString(locale, { weekday: 'long' });
  } catch {
    return '';
  }
}

function formatTime12(timeStr: string): string {
  if (!timeStr || !timeStr.includes(':')) return timeStr;
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr || '00'} ${suffix}`;
}

export function CinematicCardPlayer({
  categoryId,
  customData,
  designConfig,
  animationConfig,
  lang = customData.language || 'en',
  compact = false,
  fullPage = false,
  onRsvpClick,
  startOpened = false,
  focusSection = null,
}: CinematicCardPlayerProps) {
  const t = TRANSLATIONS[lang];
  const isRtl = customData.language === 'ar' || lang === 'ar';
  const playerUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const motif = useMemo(
    () =>
      resolveArtworkMotif(
        categoryId,
        animationConfig.revealStyle,
        designConfig.accentColor,
        designConfig.textColor,
        designConfig.backgroundOverrideUrl
      ),
    [
      categoryId,
      animationConfig.revealStyle,
      designConfig.accentColor,
      designConfig.textColor,
      designConfig.backgroundOverrideUrl,
    ]
  );

  const palette = useMemo(() => getMotifPalette(motif), [motif]);
  const isDarkBg = palette.isDarkInner;
  const textColor = isDarkBg ? '#F7F2EA' : designConfig.textColor || '#4A2C22';
  const accentColor = designConfig.accentColor || palette.accent;

  const [isOpened, setIsOpened] = useState(startOpened);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [scenePhase, setScenePhase] = useState<'in' | 'out'>('in');
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [audioMuted, setAudioMuted] = useState(!animationConfig.ambientAudio);
  const [burstKey, setBurstKey] = useState(0);
  const [ripple, setRipple] = useState<RippleMark | null>(null);

  const leftGateRef = useRef<HTMLDivElement | null>(null);
  const rightGateRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const riseCardRef = useRef<HTMLDivElement | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioTimerRef = useRef<number | null>(null);
  const chordStepRef = useRef<number>(0);

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isLoveWishesCard =
    motif === 'eternal-love-letter' ||
    categoryId === 'love-romance' ||
    categoryId === 'valentines-day' ||
    categoryId === 'friendship' ||
    categoryId === 'thank-you' ||
    (!customData.eventDate && !customData.venueName && Boolean(customData.message));

  // Ordered cinema chapters
  const sections = useMemo<SceneKey[]>(() => {
    const list: SceneKey[] = ['opening'];
    if (customData.photoDataUrl) {
      list.push('photo');
    }
    if (isLoveWishesCard && customData.message) {
      list.push('message');
    }
    if (customData.eventDate || customData.venueName || customData.venueAddress) {
      list.push('details');
    }
    if (customData.schedule && customData.schedule.length > 0) {
      list.push('schedule');
    }
    if (customData.rsvpDeadline || customData.rsvpContact || onRsvpClick) {
      list.push('rsvp');
    }
    list.push('closing');
    return list;
  }, [
    customData.photoDataUrl,
    customData.message,
    customData.eventDate,
    customData.venueName,
    customData.venueAddress,
    customData.schedule,
    customData.rsvpDeadline,
    customData.rsvpContact,
    isLoveWishesCard,
    onRsvpClick,
  ]);

  const safeSceneIndex = Math.min(sceneIndex, Math.max(0, sections.length - 1));
  const activeScene = sections[safeSceneIndex] || 'opening';
  const isLastScene = safeSceneIndex >= sections.length - 1;

  const stopAmbientLoop = useCallback(() => {
    if (audioTimerRef.current !== null) {
      window.clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        void audioCtxRef.current.close();
      } catch {
        // ignore close errors
      }
      audioCtxRef.current = null;
    }
  }, []);

  const startAmbientLoop = useCallback(
    (mood: AudioMood) => {
      stopAmbientLoop();
      if (mood === 'none') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        chordStepRef.current = 0;
        playAmbientProgression(ctx, mood, 0);
        audioTimerRef.current = window.setInterval(() => {
          if (!audioCtxRef.current) return;
          chordStepRef.current = (chordStepRef.current + 1) % 4;
          playAmbientProgression(audioCtxRef.current, mood, chordStepRef.current);
        }, 3800);
      } catch {
        // ignore autoplay blocks
      }
    },
    [stopAmbientLoop]
  );

  useEffect(() => {
    return () => {
      stopAmbientLoop();
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, [stopAmbientLoop]);

  const goToScene = useCallback(
    (targetIdx: number) => {
      if (targetIdx === safeSceneIndex || targetIdx < 0 || targetIdx >= sections.length) return;
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (prefersReduced) {
        setSceneIndex(targetIdx);
        setScenePhase('in');
        return;
      }
      setScenePhase('out');
      transitionTimerRef.current = window.setTimeout(() => {
        setSceneIndex(targetIdx);
        setScenePhase('in');
      }, 320);
    },
    [safeSceneIndex, sections.length, prefersReduced]
  );

  const handleNextScene = useCallback(() => {
    if (safeSceneIndex < sections.length - 1) {
      goToScene(safeSceneIndex + 1);
    } else {
      goToScene(0);
    }
  }, [safeSceneIndex, sections.length, goToScene]);

  const handlePrevScene = useCallback(() => {
    if (safeSceneIndex > 0) {
      goToScene(safeSceneIndex - 1);
    }
  }, [safeSceneIndex, goToScene]);

  // Jump cleanly to the scene corresponding to the active Customizer step
  useEffect(() => {
    if (!focusSection || !isOpened) return;
    const mapped =
      focusSection === 'photo' && !sections.includes('photo')
        ? 'opening'
        : focusSection === 'message' && !sections.includes('message')
        ? 'opening'
        : focusSection;
    const idx = sections.indexOf(mapped);
    if (idx !== -1 && idx !== safeSceneIndex) {
      goToScene(idx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusSection, isOpened]);

  // Gentle hands-free auto-transition slideshow when toggled on
  useEffect(() => {
    if (!isAutoPlaying || !isOpened) return;
    const duration = Math.max(2800, animationConfig.sceneDurationMs || 5000);
    const id = window.setTimeout(() => {
      if (safeSceneIndex < sections.length - 1) {
        goToScene(safeSceneIndex + 1);
      } else {
        setIsAutoPlaying(false);
      }
    }, duration);
    return () => window.clearTimeout(id);
  }, [isAutoPlaying, isOpened, safeSceneIndex, sections.length, animationConfig.sceneDurationMs, goToScene]);

  const handleOpen = () => {
    const mood: AudioMood = animationConfig.audioMood || 'soft-piano';
    if (!audioMuted && animationConfig.ambientAudio && mood !== 'none') {
      startAmbientLoop(mood);
    }

    setBurstKey((k) => k + 1);

    const finishOpen = () => {
      setIsOpened(true);
      setSceneIndex(0);
      setScenePhase('in');
      if (animationConfig.autoPlayScenes && !prefersReduced && fullPage) {
        setIsAutoPlaying(true);
      }
    };

    if (prefersReduced) {
      finishOpen();
      return;
    }

    if (animationConfig.revealStyle === 'wax-envelope' && flapRef.current) {
      const tl = gsap.timeline({ onComplete: finishOpen });
      tl.to(flapRef.current, {
        rotateX: -168,
        duration: 0.85,
        ease: 'power2.inOut',
      });
      if (riseCardRef.current) {
        tl.to(
          riseCardRef.current,
          { yPercent: -26, duration: 0.8, ease: 'power3.out' },
          '-=0.35'
        );
      }
    } else if (leftGateRef.current && rightGateRef.current) {
      gsap.to(leftGateRef.current, {
        xPercent: -102,
        duration: 1.0,
        ease: 'power3.inOut',
      });
      gsap.to(rightGateRef.current, {
        xPercent: 102,
        duration: 1.0,
        ease: 'power3.inOut',
        onComplete: finishOpen,
      });
    } else {
      finishOpen();
    }
  };

  const handleReplay = () => {
    setIsAutoPlaying(false);
    stopAmbientLoop();
    setSceneIndex(0);
    setScenePhase('in');
    setIsOpened(false);
    if (leftGateRef.current) gsap.set(leftGateRef.current, { xPercent: 0 });
    if (rightGateRef.current) gsap.set(rightGateRef.current, { xPercent: 0 });
    if (flapRef.current) gsap.set(flapRef.current, { rotateX: 0 });
    if (riseCardRef.current) gsap.set(riseCardRef.current, { yPercent: 0 });
  };

  const handleToggleAudio = () => {
    const mood: AudioMood = animationConfig.audioMood || 'soft-piano';
    const nextMuted = !audioMuted;
    setAudioMuted(nextMuted);
    if (nextMuted) {
      stopAmbientLoop();
    } else if (mood !== 'none') {
      startAmbientLoop(mood);
    } else {
      playMoodChime('soft-piano');
    }
  };

  // Gentle tap/click anywhere on the card transitions to next page + shows delicate gold ripple
  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isOpened) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, select')) return;

    const rect = e.currentTarget.getBoundingClientRect();
    setRipple({
      id: Date.now(),
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    window.setTimeout(() => setRipple(null), 900);

    setIsAutoPlaying(false);
    handleNextScene();
  };

  // Touch swipe up/down or left/right support
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !isOpened) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 42) return; // let normal tap handler fire

    setIsAutoPlaying(false);
    if (Math.abs(dy) >= Math.abs(dx)) {
      if (dy < 0) handleNextScene();
      else handlePrevScene();
    } else {
      if (dx < 0) handleNextScene();
      else handlePrevScene();
    }
  };

  const nameFontClass =
    customData.language === 'bn'
      ? 'font-bengali font-semibold'
      : customData.language === 'ar'
      ? 'font-arabic font-bold'
      : designConfig.fontPairing === 'script'
      ? 'font-script wishora-gold-foil'
      : designConfig.fontPairing === 'cormorant'
      ? 'font-editorial font-medium'
      : 'font-display font-medium';

  const bodyFontClass =
    customData.language === 'bn'
      ? 'font-bengali'
      : customData.language === 'ar'
      ? 'font-arabic'
      : 'font-editorial';

  const isScriptEn = designConfig.fontPairing === 'script' && customData.language === 'en';
  const nameSizeClass =
    designConfig.nameScale === 'compact'
      ? isScriptEn
        ? fullPage
          ? 'text-[46px] sm:text-[66px] leading-[1.15]'
          : 'text-[34px] sm:text-[40px] leading-[1.15]'
        : fullPage
        ? 'text-[28px] sm:text-[40px] leading-tight'
        : 'text-[22px] sm:text-[26px] leading-tight'
      : designConfig.nameScale === 'grand'
      ? isScriptEn
        ? fullPage
          ? 'text-[66px] sm:text-[92px] leading-[1.1]'
          : 'text-[48px] sm:text-[54px] leading-[1.1]'
        : fullPage
        ? 'text-[42px] sm:text-[56px] leading-tight'
        : 'text-[32px] sm:text-[36px] leading-tight'
      : isScriptEn
      ? fullPage
        ? 'text-[56px] sm:text-[78px] leading-[1.12]'
        : 'text-[42px] sm:text-[46px] leading-[1.12]'
      : fullPage
      ? 'text-[36px] sm:text-[48px] leading-tight'
      : 'text-[28px] sm:text-[32px] leading-tight';

  const particles = useMemo(() => {
    if (animationConfig.particles === 'none' || prefersReduced) return [];
    const count =
      animationConfig.particles === 'balloons'
        ? 7
        : animationConfig.particles === 'confetti'
        ? 16
        : 14;
    const confettiColors = ['#D6B66C', '#6B1F3A', '#123B32', '#E8D5A3'];
    const balloonColors = [
      'rgba(214,182,108,0.3)',
      'rgba(232,197,192,0.34)',
      'rgba(255,250,242,0.38)',
    ];
    return Array.from({ length: count }, (_, idx) => ({
      id: idx,
      left: `${8 + ((idx * 13.7) % 84)}%`,
      top: `${(idx * 11) % 85}%`,
      delay: `${(idx * 0.75) % 6.5}s`,
      duration:
        animationConfig.particles === 'balloons'
          ? `${13 + (idx % 4) * 2.5}s`
          : `${8 + (idx % 5) * 1.4}s`,
      size:
        animationConfig.particles === 'balloons'
          ? 24 + (idx % 3) * 8
          : animationConfig.particles === 'confetti'
          ? 6 + (idx % 3) * 2
          : 3 + (idx % 4) * 1.8,
      color:
        animationConfig.particles === 'confetti'
          ? confettiColors[idx % confettiColors.length]
          : balloonColors[idx % balloonColors.length],
    }));
  }, [animationConfig.particles, prefersReduced]);

  const useCanvasPetals =
    motif === 'petal-cascade-wedding' ||
    motif === 'eternal-love-letter' ||
    animationConfig.particles === 'rose-petals';

  const petalCanvasVariant =
    motif === 'eternal-love-letter'
      ? 'crimson-love'
      : motif === 'petal-cascade-wedding'
      ? 'wedding-blush'
      : 'ivory-gold';

  const renderParticleLayer = () => {
    if (!isOpened || animationConfig.particles === 'none') return null;

    if (useCanvasPetals) {
      return (
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden z-20"
          aria-hidden="true"
        >
          <PetalShowerCanvas
            variant={petalCanvasVariant}
            burstKey={burstKey}
            dense={motif === 'petal-cascade-wedding' || motif === 'eternal-love-letter'}
          />
        </div>
      );
    }

    if (particles.length === 0) return null;
    return (
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden z-20"
        aria-hidden="true"
      >
        {particles.map((p) => {
          if (animationConfig.particles === 'confetti') {
            return (
              <span
                key={p.id}
                className="absolute animate-confetti-drift"
                style={
                  {
                    left: p.left,
                    top: '-6%',
                    width: `${p.size}px`,
                    height: `${p.size * 0.45}px`,
                    backgroundColor: p.color,
                    borderRadius: '1px',
                    '--drift-delay': p.delay,
                    '--drift-duration': p.duration,
                  } as React.CSSProperties
                }
              />
            );
          }
          if (animationConfig.particles === 'balloons') {
            return (
              <div
                key={p.id}
                className="absolute animate-balloon-float flex flex-col items-center"
                style={
                  {
                    left: p.left,
                    bottom: '-15%',
                    '--drift-delay': p.delay,
                    '--drift-duration': p.duration,
                  } as React.CSSProperties
                }
              >
                <div
                  className="rounded-full border border-white/40"
                  style={{
                    width: `${p.size}px`,
                    height: `${p.size * 1.2}px`,
                    backgroundColor: p.color,
                  }}
                />
                <span className="w-px h-7 bg-[#D6B66C]/35" />
              </div>
            );
          }
          return (
            <span
              key={p.id}
              className="absolute rounded-full animate-shimmer-gold"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: '#E8CC82',
                boxShadow: '0 0 8px rgba(232,204,130,0.6)',
                animationDelay: p.delay,
              }}
            />
          );
        })}
      </div>
    );
  };

  /** Pure Vector Opening Cover with soft pulsing touch cue */
  const renderCoverOverlay = () => {
    if (isOpened) return null;

    const openHintText =
      motif === 'eternal-love-letter'
        ? lang === 'bn'
          ? 'খুলতে আলতো ট্যাপ করুন'
          : 'Tap gently to open'
        : lang === 'bn'
        ? 'খুলতে আলতো ট্যাপ করুন'
        : t.player.openInvitation;

    if (animationConfig.revealStyle === 'wax-envelope') {
      return (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center perspective-1200 cursor-pointer"
          style={{ background: palette.outerBg }}
          onClick={handleOpen}
        >
          {/* Inner cream card that smoothly slides upward on open */}
          <div
            ref={riseCardRef}
            className="w-[78%] max-w-[320px] aspect-[3/4] relative flex items-center justify-center border border-[#D6B66C]/80 bg-[#FFFDF8] shadow-xl overflow-hidden"
          >
            <div className="absolute inset-2 border border-[#D6B66C]/45 pointer-events-none" />
            <div className="text-center px-6">
              <p className="font-script text-4xl wishora-gold-foil leading-tight">
                {customData.secondaryName ? 'Save the Date' : customData.leadText || 'Invitation'}
              </p>
              <p className="font-display text-sm mt-2 text-[#4A2C22]">
                {customData.primaryName}
                {customData.secondaryName ? ` & ${customData.secondaryName}` : ''}
              </p>
            </div>
          </div>

          {/* Lower lace envelope pocket with symmetrical engraved mandalas */}
          <div className="absolute inset-0 pointer-events-none flex items-end" aria-hidden="true">
            <div
              className="relative w-full h-[54%] border-t border-[#D6B66C]/70 shadow-[0_-12px_30px_rgba(0,0,0,0.16)] overflow-hidden"
              style={{
                background: palette.doorBg,
                clipPath: 'polygon(0 0, 50% 24%, 100% 0, 100% 100%, 0 100%)',
              }}
            >
              <MandalaWheel
                idPrefix={`${playerUid}-env-bl`}
                accent={accentColor}
                accentLight={palette.accentLight}
                accentDeep={palette.accentDeep}
                tintColor={palette.mandalaTint}
                className="absolute -bottom-8 -left-8 w-36 h-36 sm:w-44 sm:h-44 opacity-70"
                petals={16}
              />
              <MandalaWheel
                idPrefix={`${playerUid}-env-br`}
                accent={accentColor}
                accentLight={palette.accentLight}
                accentDeep={palette.accentDeep}
                tintColor={palette.mandalaTint}
                className="absolute -bottom-8 -right-8 w-36 h-36 sm:w-44 sm:h-44 opacity-70"
                petals={16}
              />
            </div>
          </div>

          {/* Animated scalloped lace upper flap with engraved mandala crest */}
          <div
            ref={flapRef}
            className="absolute top-0 inset-x-0 h-[56%] origin-top shadow-lg pointer-events-none overflow-hidden"
            style={{
              background: palette.doorBg,
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              backfaceVisibility: 'hidden',
              borderBottom: `1.5px solid ${accentColor}`,
            }}
          >
            <MandalaWheel
              idPrefix={`${playerUid}-env-top`}
              variant="half-down"
              accent={accentColor}
              accentLight={palette.accentLight}
              accentDeep={palette.accentDeep}
              tintColor={palette.mandalaTint}
              className="absolute top-0 left-1/2 -translate-x-1/2 w-[78%] max-w-[300px] opacity-80"
              petals={16}
            />
            <MandalaWheel
              idPrefix={`${playerUid}-env-tl`}
              accent={accentColor}
              accentLight={palette.accentLight}
              accentDeep={palette.accentDeep}
              className="absolute -top-6 -left-6 w-28 h-28 sm:w-36 sm:h-36 opacity-60"
              petals={12}
            />
            <MandalaWheel
              idPrefix={`${playerUid}-env-tr`}
              accent={accentColor}
              accentLight={palette.accentLight}
              accentDeep={palette.accentDeep}
              className="absolute -top-6 -right-6 w-28 h-28 sm:w-36 sm:h-36 opacity-60"
              petals={12}
            />
            <svg className="w-full h-full opacity-35" viewBox="0 0 200 120" preserveAspectRatio="none">
              <path
                d="M10 10 Q100 110 190 10"
                fill="none"
                stroke={palette.accentLight}
                strokeWidth="1.2"
                strokeDasharray="3.5 3.5"
              />
            </svg>
          </div>

          {/* Embossed Gold/Crimson Wax Seal with subtle breathing ripple */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleOpen();
            }}
            className="absolute z-20 flex flex-col items-center gap-3 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D6B66C]"
            aria-label={openHintText}
          >
            <div className="relative flex items-center justify-center">
              <span
                className="absolute w-24 h-24 rounded-full border animate-touch-ripple pointer-events-none"
                style={{ borderColor: accentColor }}
                aria-hidden="true"
              />
              <div
                className={`relative w-20 h-20 sm:w-22 sm:h-22 rounded-full flex items-center justify-center shadow-[0_14px_30px_rgba(74,40,24,0.35)] border-2 border-[#F0DFB3] font-display text-lg tracking-[0.14em] transition-transform duration-300 group-hover:scale-105 ${
                  motif === 'eternal-love-letter' ? 'animate-wax-pulse text-[#F7E7C8]' : 'text-[#4A2D12]'
                }`}
                style={{
                  background:
                    motif === 'eternal-love-letter'
                      ? 'radial-gradient(circle at 32% 26%, #B83A56 0%, #7C1932 52%, #470B1A 100%)'
                      : 'radial-gradient(circle at 32% 28%, #F6E6BD 0%, #D4B062 48%, #9B752E 100%)',
                }}
              >
                {motif === 'eternal-love-letter' && !customData.monogram ? (
                  <svg viewBox="0 0 24 24" className="w-8 h-8 fill-[#F4DEB1]" aria-hidden="true">
                    <path d="M12 21s-7-4.5-9.2-8.7C1.1 9.1 2.9 5.5 6.5 5.5c2 0 3.7 1.1 4.5 2.7.8-1.6 2.5-2.7 4.5-2.7 3.6 0 5.4 3.6 3.7 6.8C19 16.5 12 21 12 21z" />
                  </svg>
                ) : (
                  customData.monogram || 'W'
                )}
              </div>
            </div>
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] px-4 py-1.5 bg-[#17151A]/75 text-[#F7F2EA] backdrop-blur-xs animate-tap-blink">
              {openHintText}
            </span>
          </button>
        </div>
      );
    }

    // Satin Double-Gate Doors with Pure Vector Ribbon Bow & soft pulsing touch cue
    return (
      <div
        className="absolute inset-0 z-40 flex overflow-hidden cursor-pointer"
        onClick={handleOpen}
      >
        <div
          ref={leftGateRef}
          className="w-1/2 h-full relative border-r shadow-2xl overflow-hidden"
          style={{ background: palette.doorBg, borderColor: `${accentColor}aa` }}
        >
          <svg className="absolute inset-0 w-full h-full opacity-35 pointer-events-none" aria-hidden="true">
            <defs>
              <pattern id={`${playerUid}-door-l`} width="44" height="44" patternUnits="userSpaceOnUse">
                <path
                  d="M22 2 L28 16 L42 22 L28 28 L22 42 L16 28 L2 22 L16 16 Z"
                  fill="none"
                  stroke={palette.accentLight}
                  strokeWidth="0.7"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${playerUid}-door-l)`} />
          </svg>
          <MandalaWheel
            idPrefix={`${playerUid}-gl-tl`}
            accent={accentColor}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            className="absolute -top-8 -left-8 w-32 h-32 sm:w-40 sm:h-40 opacity-75 pointer-events-none"
            petals={16}
          />
          <MandalaWheel
            idPrefix={`${playerUid}-gl-bl`}
            accent={accentColor}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            className="absolute -bottom-8 -left-8 w-32 h-32 sm:w-40 sm:h-40 opacity-75 pointer-events-none"
            petals={16}
          />
          <MandalaWheel
            idPrefix={`${playerUid}-gl-mid`}
            accent={accentColor}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            className="absolute top-1/2 -right-24 -translate-y-1/2 w-48 h-48 sm:w-56 sm:h-56 opacity-45 pointer-events-none"
            petals={16}
          />
          <div className="absolute inset-3 sm:inset-5 border pointer-events-none" style={{ borderColor: `${palette.accentLight}75` }} />
          <div
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-11 sm:h-14 shadow-md border-y"
            style={{ background: palette.ribbonBg, borderColor: `${palette.accentLight}99` }}
          />
        </div>

        <div
          ref={rightGateRef}
          className="w-1/2 h-full relative border-l shadow-2xl overflow-hidden"
          style={{ background: palette.doorBg, borderColor: `${accentColor}aa` }}
        >
          <svg className="absolute inset-0 w-full h-full opacity-35 pointer-events-none" aria-hidden="true">
            <defs>
              <pattern id={`${playerUid}-door-r`} width="44" height="44" patternUnits="userSpaceOnUse">
                <path
                  d="M22 2 L28 16 L42 22 L28 28 L22 42 L16 28 L2 22 L16 16 Z"
                  fill="none"
                  stroke={palette.accentLight}
                  strokeWidth="0.7"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${playerUid}-door-r)`} />
          </svg>
          <MandalaWheel
            idPrefix={`${playerUid}-gr-tr`}
            accent={accentColor}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            className="absolute -top-8 -right-8 w-32 h-32 sm:w-40 sm:h-40 opacity-75 pointer-events-none"
            petals={16}
          />
          <MandalaWheel
            idPrefix={`${playerUid}-gr-br`}
            accent={accentColor}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            className="absolute -bottom-8 -right-8 w-32 h-32 sm:w-40 sm:h-40 opacity-75 pointer-events-none"
            petals={16}
          />
          <MandalaWheel
            idPrefix={`${playerUid}-gr-mid`}
            accent={accentColor}
            accentLight={palette.accentLight}
            accentDeep={palette.accentDeep}
            className="absolute top-1/2 -left-24 -translate-y-1/2 w-48 h-48 sm:w-56 sm:h-56 opacity-45 pointer-events-none"
            petals={16}
          />
          <div className="absolute inset-3 sm:inset-5 border pointer-events-none" style={{ borderColor: `${palette.accentLight}75` }} />
          <div
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-11 sm:h-14 shadow-md border-y"
            style={{ background: palette.ribbonBg, borderColor: `${palette.accentLight}99` }}
          />
        </div>

        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
          <div className="relative pointer-events-auto flex flex-col items-center">
            <span
              className="absolute top-2 w-24 h-24 rounded-full border animate-touch-ripple pointer-events-none"
              style={{ borderColor: accentColor }}
              aria-hidden="true"
            />
            <div className="animate-tap-blink">
              <SatinBowMedallion
                monogram={customData.monogram || 'W'}
                accent={accentColor}
                ribbonBg={palette.ribbonBg}
                onClick={() => handleOpen()}
                label={openHintText}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const coupleTitle = customData.secondaryName
    ? `${customData.primaryName} & ${customData.secondaryName}`
    : customData.primaryName || 'Your Name';

  const tapContinueLabel = isLastScene
    ? lang === 'bn'
      ? 'শুরু থেকে দেখতে আলতো ট্যাপ করুন'
      : lang === 'ar'
      ? 'انقر للإعادة'
      : 'Tap gently to replay'
    : lang === 'bn'
    ? 'পরের পাতা দেখতে ট্যাপ করুন'
    : lang === 'ar'
    ? 'انقر للمتابعة'
    : 'Tap gently to continue';

  const renderActiveSceneContent = () => {
    switch (activeScene) {
      case 'photo':
        return (
          <div className="flex flex-col items-center gap-5 w-full max-w-[330px] sm:max-w-[420px]">
            <div
              className={`${
                fullPage ? 'w-56 h-72 sm:w-68 sm:h-84' : 'w-36 h-44'
              } overflow-hidden rounded-t-full border-2 shadow-xl`}
              style={{ borderColor: accentColor }}
            >
              <img
                src={customData.photoDataUrl}
                alt={`${coupleTitle} portrait`}
                className="w-full h-full object-cover"
              />
            </div>
            <p className={`${nameFontClass} ${fullPage ? 'text-4xl sm:text-5xl' : 'text-3xl'}`}>
              {coupleTitle}
            </p>
          </div>
        );

      case 'message':
        return (
          <div className="flex flex-col items-center gap-5 w-full max-w-[330px] sm:max-w-[460px]">
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 opacity-80"
              style={{ fill: accentColor }}
              aria-hidden="true"
            >
              <path d="M12 21s-7-4.5-9.2-8.7C1.1 9.1 2.9 5.5 6.5 5.5c2 0 3.7 1.1 4.5 2.7.8-1.6 2.5-2.7 4.5-2.7 3.6 0 5.4 3.6 3.7 6.8C19 16.5 12 21 12 21z" />
            </svg>
            <div className="w-14 h-px opacity-55" style={{ backgroundColor: accentColor }} />
            <p
              className={`${bodyFontClass} ${
                fullPage ? 'text-xl sm:text-2xl leading-[1.85]' : 'text-base sm:text-lg leading-[1.75]'
              } italic opacity-95 whitespace-pre-line`}
            >
              {customData.message}
            </p>
            <div className="w-14 h-px opacity-55" style={{ backgroundColor: accentColor }} />
          </div>
        );

      case 'details':
        return (
          <div className="flex flex-col items-center gap-2.5 w-full max-w-[340px] sm:max-w-[440px]">
            {customData.eventDate && (
              <p
                className={`font-script wishora-gold-foil ${
                  fullPage ? 'text-5xl sm:text-6xl' : 'text-4xl'
                } leading-none`}
              >
                {formatWeekday(customData.eventDate, lang)}
              </p>
            )}
            {customData.eventDate && (
              <p
                className={`font-display ${
                  fullPage ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
                } tracking-[0.14em] font-semibold mt-1`}
                style={{ color: textColor }}
              >
                {formatReadableDateUpper(customData.eventDate, lang)}
              </p>
            )}
            {customData.eventTime && (
              <p
                className={`${bodyFontClass} ${
                  fullPage ? 'text-sm sm:text-base' : 'text-xs'
                } tracking-[0.2em] uppercase opacity-80`}
              >
                FROM {formatTime12(customData.eventTime)}
              </p>
            )}
            {(customData.venueName || customData.venueAddress) && (
              <div className="mt-3 space-y-1">
                {customData.venueName && (
                  <p className={`font-display ${fullPage ? 'text-xl sm:text-2xl' : 'text-base'} font-medium`}>
                    {customData.venueName}
                  </p>
                )}
                {customData.venueAddress && (
                  <p className={`${bodyFontClass} ${fullPage ? 'text-sm sm:text-base' : 'text-xs'} opacity-80`}>
                    {customData.venueAddress}
                  </p>
                )}
              </div>
            )}
            {customData.mapsUrl && isSafeHttpUrl(customData.mapsUrl) && (
              <a
                href={customData.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase border-b pb-0.5 transition-opacity hover:opacity-75"
                style={{ borderColor: accentColor, color: textColor }}
              >
                <MapPin className="w-3 h-3" />
                <span>{t.player.openMap}</span>
              </a>
            )}
          </div>
        );

      case 'schedule':
        return (
          <div className="flex flex-col items-center gap-5 w-full max-w-[330px] sm:max-w-[440px]">
            <h3
              className={`font-script wishora-gold-foil ${
                fullPage ? 'text-5xl sm:text-6xl' : 'text-4xl'
              }`}
            >
              Order of Events
            </h3>
            <div className="space-y-3 w-full">
              {customData.schedule.map((item, i) => (
                <p
                  key={`${item.time}-${i}`}
                  className={`${bodyFontClass} ${
                    fullPage ? 'text-sm sm:text-base' : 'text-xs'
                  } tracking-[0.16em] uppercase opacity-90`}
                >
                  <span style={{ color: accentColor }} className="font-semibold">
                    {item.time}
                  </span>
                  <span className="mx-2 opacity-50">·</span>
                  <span>{item.label}</span>
                </p>
              ))}
            </div>
          </div>
        );

      case 'rsvp':
        return (
          <div className="flex flex-col items-center gap-2.5 w-full max-w-[310px] sm:max-w-[400px]">
            <p className={`font-script wishora-gold-foil ${fullPage ? 'text-5xl' : 'text-4xl'} leading-none`}>
              Kindly
            </p>
            <h3
              className={`font-display ${
                fullPage ? 'text-3xl sm:text-4xl' : 'text-2xl'
              } tracking-[0.22em] font-semibold`}
            >
              RSVP
            </h3>
            {customData.rsvpDeadline && (
              <p
                className={`${bodyFontClass} ${
                  fullPage ? 'text-sm' : 'text-xs'
                } tracking-[0.18em] uppercase opacity-85 mt-1`}
              >
                BY {formatReadableDateUpper(customData.rsvpDeadline, lang)}
              </p>
            )}
            {customData.rsvpContact && (
              <p
                className={`${bodyFontClass} ${
                  fullPage ? 'text-sm sm:text-base' : 'text-xs'
                } opacity-85 mt-2 whitespace-pre-line`}
              >
                {customData.rsvpContact}
              </p>
            )}
            {onRsvpClick && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRsvpClick();
                }}
                className="mt-4 px-7 py-2.5 text-[11px] tracking-[0.2em] uppercase border transition-colors hover:opacity-90 cursor-pointer"
                style={{
                  borderColor: accentColor,
                  backgroundColor: isDarkBg ? '#D6B66C' : '#123B32',
                  color: isDarkBg ? '#123B32' : '#F7F2EA',
                }}
              >
                {t.player.rsvpNow}
              </button>
            )}
          </div>
        );

      case 'closing':
        return (
          <div className="flex flex-col items-center gap-3 w-full max-w-[330px] sm:max-w-[440px]">
            <p className={`${nameFontClass} ${nameSizeClass} py-1`}>{coupleTitle}</p>
            {customData.eventDate && (
              <p
                className={`font-display ${
                  fullPage ? 'text-xl sm:text-2xl' : 'text-base'
                } tracking-[0.14em] font-medium`}
              >
                {formatReadableDateUpper(customData.eventDate, lang)}
              </p>
            )}
            {customData.venueName && (
              <p className={`${bodyFontClass} ${fullPage ? 'text-base' : 'text-xs'} opacity-85`}>
                {customData.venueName}
              </p>
            )}
            {(customData.closingText || customData.message) && (
              <p
                className={`${bodyFontClass} ${
                  fullPage ? 'text-base sm:text-lg' : 'text-xs'
                } italic opacity-85 mt-4 max-w-[340px] leading-relaxed`}
                style={{ color: accentColor }}
              >
                {customData.closingText || customData.message}
              </p>
            )}
          </div>
        );

      case 'opening':
      default:
        return (
          <div className="flex flex-col items-center gap-3.5 w-full max-w-[340px] sm:max-w-[480px]">
            {customData.calligraphy && (
              <p
                className={`font-arabic ${fullPage ? 'text-3xl sm:text-4xl' : 'text-2xl'} leading-relaxed`}
                style={{ color: accentColor }}
                dir="rtl"
              >
                {customData.calligraphy}
              </p>
            )}
            {customData.leadText && (
              <p
                className={`${bodyFontClass} ${
                  fullPage ? 'text-xs sm:text-sm' : 'text-[11px]'
                } tracking-[0.22em] uppercase opacity-85`}
              >
                {customData.leadText}
              </p>
            )}
            <h2
              className={`${nameFontClass} ${nameSizeClass} py-1 break-words w-full`}
              style={
                designConfig.fontPairing === 'script' && customData.language === 'en'
                  ? undefined
                  : { color: isDarkBg ? '#F7F2EA' : textColor }
              }
            >
              {coupleTitle}
            </h2>
            {customData.eventTitle && (
              <p
                className={`${bodyFontClass} ${
                  fullPage ? 'text-xs sm:text-sm tracking-[0.18em]' : 'text-[11px] tracking-[0.15em]'
                } uppercase leading-relaxed opacity-85 max-w-[340px]`}
              >
                {customData.eventTitle}
              </p>
            )}
          </div>
        );
    }
  };

  /** Quiet whisper-clean tap instruction + delicate progress hairline dots */
  const renderSceneCueAndDots = () => {
    if (!isOpened) return null;
    return (
      <div
        className={`absolute inset-x-0 z-30 flex flex-col items-center gap-2 pointer-events-none ${
          fullPage ? 'bottom-16 sm:bottom-10' : 'bottom-6'
        }`}
      >
        <div
          className="inline-flex items-center gap-2 text-[10px] tracking-[0.18em] uppercase animate-tap-blink"
          style={{ color: isDarkBg ? '#EFE0B6' : '#5A3A28' }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
          <span>{tapContinueLabel}</span>
        </div>

        {/* Minimal clickable scene indicator dots */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {sections.map((s, idx) => (
            <button
              key={s}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsAutoPlaying(false);
                goToScene(idx);
              }}
              aria-label={`View page ${idx + 1}`}
              className="p-1 cursor-pointer"
            >
              <span
                className="block rounded-full transition-all duration-300"
                style={{
                  width: idx === safeSceneIndex ? '18px' : '5px',
                  height: '5px',
                  backgroundColor: accentColor,
                  opacity: idx === safeSceneIndex ? 0.95 : 0.32,
                }}
              />
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderInteractiveStage = () => (
    <div
      onClick={handleStageTap}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative z-20 w-full h-full flex items-center justify-center text-center px-8 sm:px-16 cursor-pointer select-none overflow-hidden"
      style={{ color: textColor }}
    >
      {/* Tactile touch ripple right where user taps */}
      {ripple && (
        <span
          key={ripple.id}
          className="pointer-events-none absolute w-20 h-20 -ml-10 -mt-10 rounded-full border animate-touch-ripple z-30"
          style={{
            left: ripple.x,
            top: ripple.y,
            borderColor: accentColor,
          }}
          aria-hidden="true"
        />
      )}

      {/* Active scene with smooth blur-glide transition */}
      <div
        key={`${activeScene}-${safeSceneIndex}`}
        className={`w-full flex items-center justify-center ${
          prefersReduced
            ? ''
            : scenePhase === 'out'
            ? 'animate-scene-out'
            : 'animate-scene-in'
        }`}
      >
        {renderActiveSceneContent()}
      </div>

      {renderSceneCueAndDots()}
    </div>
  );

  // TRUE FULL-SCREEN EDGE-TO-EDGE TRANSITION DISPLAY (Shared Guest Link: #card/{slug})
  if (fullPage) {
    return (
      <div
        className="fixed inset-0 w-screen h-[100dvh] overflow-hidden"
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        <div className="absolute inset-0 z-0">
          <CardArtworkFrame motif={motif} accentOverride={accentColor}>
            {renderParticleLayer()}
            {renderInteractiveStage()}
          </CardArtworkFrame>
        </div>

        {renderCoverOverlay()}

        {/* Whisper-minimal floating playback controls */}
        {isOpened && (
          <div className="fixed bottom-4 right-4 z-30 flex items-center gap-1 bg-[#17151A]/70 backdrop-blur-sm border border-[#D6B66C]/40 px-2 py-1 text-[#F7F2EA]">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsAutoPlaying((v) => !v);
              }}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium hover:text-[#D6B66C] cursor-pointer whitespace-nowrap"
            >
              {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isAutoPlaying ? (lang === 'bn' ? 'থামান' : 'Pause') : (lang === 'bn' ? 'অটো প্লে' : 'Auto Play')}</span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleToggleAudio();
              }}
              className="p-1 hover:text-[#D6B66C] cursor-pointer"
              aria-label="Toggle music"
            >
              {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleReplay();
              }}
              className="p-1 hover:text-[#D6B66C] cursor-pointer"
              aria-label={t.player.replay}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  }

  // EMBEDDED 9:16 TAP-TO-TRANSITION FRAME (Home Showcase, Marketplace Modal, Customizer)
  return (
    <div
      className={`w-full flex flex-col items-center ${compact ? 'max-w-[330px]' : 'max-w-[395px]'} mx-auto`}
    >
      <div
        className="relative w-full aspect-[9/16] overflow-hidden shadow-[0_24px_60px_-20px_rgba(23,21,26,0.28)] border border-[#D6B66C]/45 perspective-1200"
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        <CardArtworkFrame motif={motif} accentOverride={accentColor} compact={compact}>
          {renderParticleLayer()}
          {renderInteractiveStage()}
        </CardArtworkFrame>

        {renderCoverOverlay()}
      </div>

      {/* Minimal Cinema Controls */}
      <div className="w-full flex items-center justify-between gap-2 pt-3 px-1">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              if (!isOpened) handleOpen();
              else setIsAutoPlaying((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D8CEBC] bg-white text-[#17151A] hover:border-[#123B32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAutoPlaying ? (lang === 'bn' ? 'থামান' : 'Pause') : (lang === 'bn' ? 'অটো প্লে' : 'Auto Play')}</span>
          </button>

          <button
            onClick={handleReplay}
            className="p-1.5 border border-[#D8CEBC] bg-white text-[#17151A] hover:border-[#123B32] transition-colors cursor-pointer"
            title={t.player.replay}
            aria-label={t.player.replay}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleToggleAudio}
            className="p-1.5 border border-[#D8CEBC] bg-white text-[#17151A] hover:border-[#123B32] transition-colors cursor-pointer"
            title="Toggle ambient music"
            aria-label="Toggle ambient music"
          >
            {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        <span className="text-[11px] tabular-nums text-[#6E675F] whitespace-nowrap">
          {safeSceneIndex + 1} / {sections.length} {lang === 'bn' ? 'পাতা' : 'page'}
        </span>
      </div>
    </div>
  );
}
