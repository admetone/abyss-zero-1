import { useEffect, useRef } from 'react';

export type View = 'menu' | 'play' | 'over';

interface SeaProps {
  view: View;
  /** Days sunk so far. Each change makes the water rush past. */
  depth: number;
  chapter: number;
  alarm: boolean;
}

const base = import.meta.env.BASE_URL;

/** Marine snow drifts upward past a sinking station; every decision drops it further. */
function Snow({ depth, view }: { depth: number; view: View }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const surge = useRef(0);

  useEffect(() => {
    surge.current = view === 'over' ? 26 : view === 'play' ? 15 : 0;
  }, [depth, view]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    const flakes = Array.from({ length: 74 }, () => {
      const near = Math.random() ** 2;
      return { x: Math.random(), y: Math.random(), near, sway: Math.random() * 6.28 };
    });

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 16.7, 3);
      last = now;
      surge.current *= 0.955 ** dt;
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';
      for (const f of flakes) {
        const speed = (0.12 + f.near * 0.42) * (1 + surge.current);
        if (!still) {
          f.y -= (speed * dt) / height;
          if (f.y < -0.05) {
            f.y = 1.05;
            f.x = Math.random();
          }
        }
        const x = f.x * width + Math.sin(now / 2600 + f.sway) * 7 * (still ? 0 : 1);
        const y = f.y * height;
        ctx.strokeStyle = `rgba(172, 226, 238, ${0.12 + f.near * 0.4})`;
        ctx.lineWidth = 0.8 + f.near * 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 0.1 + (still ? 0 : speed * 3.2 * Math.min(1, surge.current)));
        ctx.stroke();
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (still) draw(performance.now());
    };

    resize();
    window.addEventListener('resize', resize);
    if (!still) frame = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} className="sea-snow" />;
}

export function Sea({ view, depth, chapter, alarm }: SeaProps) {
  return (
    <div className="sea" data-view={view} aria-hidden="true">
      <img className="sea-plate plate-station" src={`${base}images/station-abyss.jpg`} alt="" />
      <img className="sea-plate plate-lost" src={`${base}images/station-lost.jpg`} alt="" />
      <div className="sea-floor" />
      <Snow depth={depth} view={view} />
      {/* The dark closes in chapter by chapter. */}
      <div className="sea-pressure" style={{ opacity: view === 'play' ? 0.4 + chapter * 0.15 : 0.25 }} />
      <div className="sea-alarm" data-on={alarm} />
    </div>
  );
}
