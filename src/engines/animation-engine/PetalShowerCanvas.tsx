import { useEffect, useRef } from 'react';

export type PetalShowerVariant = 'wedding-blush' | 'crimson-love' | 'ivory-gold';

interface PetalShowerCanvasProps {
  variant: PetalShowerVariant;
  burstKey?: number;
  className?: string;
  dense?: boolean;
}

interface PetalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  flip: number;
  flipSpeed: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  depth: 0 | 1 | 2; // 0 = far bokeh/petals, 1 = mid crisp petals, 2 = close soft petals
  colorIndex: number;
  alpha: number;
  kind: 'petal' | 'bokeh' | 'heart';
}

const PALETTES: Record<
  PetalShowerVariant,
  {
    petals: Array<{ outer: string; inner: string; vein: string }>;
    bokeh: string[];
    heartStroke: string;
  }
> = {
  'wedding-blush': {
    petals: [
      { outer: '#F6DCE0', inner: '#FFF7F6', vein: 'rgba(198,130,140,0.28)' },
      { outer: '#EAB8C0', inner: '#F9E1E5', vein: 'rgba(176,102,115,0.26)' },
      { outer: '#F2E5DA', inner: '#FFFBF6', vein: 'rgba(196,158,104,0.22)' },
      { outer: '#DA9AA5', inner: '#F1CBD2', vein: 'rgba(148,74,88,0.25)' },
    ],
    bokeh: ['rgba(232,202,138,0.34)', 'rgba(255,244,226,0.42)', 'rgba(244,208,214,0.28)'],
    heartStroke: 'rgba(196,158,104,0.28)',
  },
  'crimson-love': {
    petals: [
      { outer: '#8D1B36', inner: '#C44763', vein: 'rgba(242,208,196,0.24)' },
      { outer: '#6F1429', inner: '#A7334E', vein: 'rgba(230,185,152,0.22)' },
      { outer: '#C66B7D', inner: '#E8B3BD', vein: 'rgba(122,31,51,0.25)' },
      { outer: '#F3DFD6', inner: '#FFF9F6', vein: 'rgba(182,116,120,0.25)' },
    ],
    bokeh: ['rgba(228,186,112,0.42)', 'rgba(255,222,190,0.3)', 'rgba(194,76,102,0.24)'],
    heartStroke: 'rgba(218,182,112,0.42)',
  },
  'ivory-gold': {
    petals: [
      { outer: '#F4EAE0', inner: '#FFFCF8', vein: 'rgba(196,162,102,0.26)' },
      { outer: '#E8D5BC', inner: '#FBF3E8', vein: 'rgba(184,142,74,0.26)' },
      { outer: '#F2C9CE', inner: '#FDEBEF', vein: 'rgba(176,110,120,0.2)' },
    ],
    bokeh: ['rgba(218,182,104,0.4)', 'rgba(255,248,232,0.45)'],
    heartStroke: 'rgba(214,182,108,0.3)',
  },
};

function drawSculptedPetal(
  ctx: CanvasRenderingContext2D,
  size: number,
  colors: { outer: string; inner: string; vein: string },
  alpha: number,
  flipScale: number,
  softBlur: boolean
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.scale(Math.max(0.18, Math.abs(flipScale)), 1);

  if (softBlur) {
    ctx.shadowColor = colors.outer;
    ctx.shadowBlur = size * 0.4;
  }

  // Organic cupped rose petal silhouette
  const w = size * 0.72;
  const h = size;
  const grad = ctx.createRadialGradient(-w * 0.14, h * 0.25, size * 0.05, 0, -h * 0.1, size * 1.05);
  grad.addColorStop(0, colors.inner);
  grad.addColorStop(0.68, colors.outer);
  grad.addColorStop(1, colors.outer);

  ctx.beginPath();
  ctx.moveTo(0, h * 0.56); // narrow petal base
  ctx.bezierCurveTo(-w * 0.92, h * 0.36, -w * 1.05, -h * 0.36, -w * 0.14, -h * 0.58);
  // Subtle natural notch at top edge of rose petal
  ctx.bezierCurveTo(-w * 0.03, -h * 0.47, w * 0.06, -h * 0.47, w * 0.18, -h * 0.56);
  ctx.bezierCurveTo(w * 1.06, -h * 0.34, w * 0.88, h * 0.38, 0, h * 0.56);
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();

  // Delicate center vein highlight for natural realism
  ctx.strokeStyle = colors.vein;
  ctx.lineWidth = Math.max(0.5, size * 0.045);
  ctx.beginPath();
  ctx.moveTo(0, h * 0.44);
  ctx.quadraticCurveTo(w * 0.06, -h * 0.04, 0, -h * 0.36);
  ctx.stroke();

  ctx.restore();
}

function drawWhisperHeart(
  ctx: CanvasRenderingContext2D,
  size: number,
  strokeStyle: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 1.1;
  const s = size * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.42);
  ctx.bezierCurveTo(-s * 1.15, -s * 0.25, -s * 0.72, -s * 1.05, 0, -s * 0.38);
  ctx.bezierCurveTo(s * 0.72, -s * 1.05, s * 1.15, -s * 0.25, 0, s * 0.42);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * High-DPI 60fps canvas rendering multi-depth tumbling flower petals,
 * warm golden bokeh orbs, gentle breeze gusts, and an opening petal swirl burst.
 */
export function PetalShowerCanvas({
  variant,
  burstKey = 0,
  className = '',
  dense = false,
}: PetalShowerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<PetalParticle[]>([]);
  const burstTriggeredRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const palette = PALETTES[variant];

    let width = 0;
    let height = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const createParticle = (initialScatter: boolean, isBurst = false): PetalParticle => {
      const roll = Math.random();
      const depth: 0 | 1 | 2 = roll < 0.34 ? 0 : roll < 0.78 ? 1 : 2;
      const isBokeh = depth === 0 && Math.random() < (variant === 'crimson-love' ? 0.65 : 0.48);
      const isHeart = !isBokeh && variant === 'crimson-love' && depth === 0 && Math.random() < 0.24;

      const baseSize = isBokeh
        ? 4 + Math.random() * 14
        : isHeart
        ? 10 + Math.random() * 10
        : depth === 0
        ? 8 + Math.random() * 6
        : depth === 1
        ? 13 + Math.random() * 9
        : 20 + Math.random() * 11;

      if (isBurst) {
        const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
        const speed = 1.6 + Math.random() * 3.8;
        return {
          x: width * (0.25 + Math.random() * 0.5),
          y: height * (0.42 + Math.random() * 0.22),
          vx: Math.cos(angle) * speed * (Math.random() < 0.5 ? 1 : -1) * 0.8,
          vy: Math.sin(angle) * speed * 0.85 - 0.6,
          size: baseSize * 1.08,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.06,
          flip: Math.random() * Math.PI * 2,
          flipSpeed: 0.025 + Math.random() * 0.045,
          swayAmp: 0.6 + Math.random() * 0.9,
          swayFreq: 0.001 + Math.random() * 0.0012,
          swayPhase: Math.random() * Math.PI * 2,
          depth,
          colorIndex: Math.floor(Math.random() * palette.petals.length),
          alpha: depth === 0 ? 0.55 : depth === 1 ? 0.88 : 0.72,
          kind: isBokeh ? 'bokeh' : 'petal',
        };
      }

      return {
        x: Math.random() * width,
        y: initialScatter
          ? Math.random() * height
          : isHeart
          ? height + baseSize * 2
          : -baseSize * (1.2 + Math.random() * 2.5),
        vx: (Math.random() - 0.35) * (depth === 2 ? 0.55 : 0.35),
        vy: isHeart
          ? -(0.32 + Math.random() * 0.38)
          : isBokeh
          ? -(0.12 + Math.random() * 0.24)
          : (0.48 + Math.random() * 0.58) * (depth === 0 ? 0.55 : depth === 1 ? 0.9 : 1.25),
        size: baseSize,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * (depth === 2 ? 0.022 : 0.015),
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 0.014 + Math.random() * 0.026,
        swayAmp: (0.35 + Math.random() * 0.65) * (depth === 2 ? 1.35 : 1),
        swayFreq: 0.0007 + Math.random() * 0.001,
        swayPhase: Math.random() * Math.PI * 2,
        depth,
        colorIndex: Math.floor(Math.random() * palette.petals.length),
        alpha: isBokeh
          ? 0.25 + Math.random() * 0.38
          : isHeart
          ? 0.35 + Math.random() * 0.35
          : depth === 0
          ? 0.42
          : depth === 1
          ? 0.85
          : 0.58,
        kind: isBokeh ? 'bokeh' : isHeart ? 'heart' : 'petal',
      };
    };

    const targetCount = dense ? 48 : width < 480 ? 28 : 42;
    particlesRef.current = Array.from({ length: targetCount }, () => createParticle(true));

    if (burstKey > 0 && burstKey !== burstTriggeredRef.current && !prefersReduced) {
      burstTriggeredRef.current = burstKey;
      const burstCount = dense ? 22 : 16;
      for (let i = 0; i < burstCount; i++) {
        particlesRef.current.push(createParticle(false, true));
      }
    }

    const renderFrame = (time: number, staticOnly = false) => {
      ctx.clearRect(0, 0, width, height);
      const gentleWind = Math.sin(time * 0.00038) * 0.36 + 0.14;

      const list = particlesRef.current;
      // Draw far layer -> mid layer -> near layer
      for (const layer of [0, 1, 2] as const) {
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          if (p.depth !== layer) continue;

          if (!staticOnly) {
            if (p.kind === 'petal') {
              p.x += p.vx + gentleWind * (p.depth * 0.35 + 0.45) + Math.sin(time * p.swayFreq + p.swayPhase) * p.swayAmp;
              p.y += p.vy;
              // Gently dampen upward velocity from opening bursts back into falling gravity
              const targetVy = (0.48 + (p.size % 5) * 0.09) * (p.depth === 0 ? 0.55 : p.depth === 1 ? 0.9 : 1.25);
              if (p.vy < targetVy) {
                p.vy += 0.032;
              }
              p.vx *= 0.992;
              p.rotation += p.rotSpeed;
              p.flip += p.flipSpeed;
            } else {
              p.x += Math.sin(time * p.swayFreq + p.swayPhase) * 0.25;
              p.y += p.vy;
            }

            // Recycle off-screen particles smoothly
            if (p.kind === 'petal' && p.y > height + p.size * 2.2) {
              if (list.length > targetCount) {
                list.splice(i, 1);
                i--;
                continue;
              }
              list[i] = createParticle(false);
              continue;
            }
            if ((p.kind === 'bokeh' || p.kind === 'heart') && p.y < -p.size * 2.4) {
              list[i] = createParticle(false);
              list[i].y = height + p.size * 1.4;
              continue;
            }
            if (p.x > width + p.size * 2.5) p.x = -p.size * 2;
            if (p.x < -p.size * 2.5) p.x = width + p.size * 2;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          if (p.kind === 'bokeh') {
            const pulse = 0.72 + Math.sin(time * 0.0014 + p.swayPhase) * 0.28;
            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
            const c = palette.bokeh[p.colorIndex % palette.bokeh.length];
            g.addColorStop(0, c);
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.globalAlpha = p.alpha * pulse;
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'heart') {
            ctx.rotate(Math.sin(time * 0.001 + p.swayPhase) * 0.16);
            drawWhisperHeart(ctx, p.size, palette.heartStroke, p.alpha);
          } else {
            ctx.rotate(p.rotation);
            const colors = palette.petals[p.colorIndex % palette.petals.length];
            drawSculptedPetal(ctx, p.size, colors, p.alpha, Math.cos(p.flip), p.depth === 2);
          }
          ctx.restore();
        }
      }
    };

    if (prefersReduced) {
      renderFrame(0, true);
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    const loop = (t: number) => {
      renderFrame(t);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    const observer = new ResizeObserver(() => resize());
    observer.observe(canvas);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [variant, burstKey, dense]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none w-full h-full ${className}`}
      aria-hidden="true"
    />
  );
}
