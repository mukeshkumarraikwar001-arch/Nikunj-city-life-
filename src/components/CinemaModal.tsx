import { useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, Popcorn, X } from 'lucide-react';

interface CinemaMovieDef {
  id: string;
  title: string;
  genre: string;
  durationSec: number;
  scenes: Array<{ startSec: number; skyA: string; skyB: string; accent: string; caption: string }>;
}

const MOVIES: CinemaMovieDef[] = [
  {
    id: 'm_rising',
    title: 'Nikunj City Rising',
    genre: 'Action · Drama',
    durationSec: 300,
    scenes: [
      { startSec: 0, skyA: '#0b1528', skyB: '#d97706', accent: '#facc15', caption: 'Scene 1: Dawn rises over the 52 towers of Nikunj City...' },
      { startSec: 60, skyA: '#1d4ed8', skyB: '#7dd3fc', accent: '#fde047', caption: 'Scene 2: Supercars thunder across the Golden Suspension Bridge.' },
      { startSec: 120, skyA: '#312e81', skyB: '#ec4899', accent: '#38bdf8', caption: 'Scene 3: A secret deal unfolds beneath the Mega Mall neon.' },
      { startSec: 180, skyA: '#0f172a', skyB: '#f97316', accent: '#fb923c', caption: 'Scene 4: Heavy trucks race toward the International Airport!' },
      { startSec: 240, skyA: '#090d16', skyB: '#1e1b4b', accent: '#4ade80', caption: 'Finale: Fireworks salute the new legend of Nikunj City.' },
    ],
  },
  {
    id: 'm_drift',
    title: 'Highway King: Night Drift',
    genre: 'Racing · Thriller',
    durationSec: 300,
    scenes: [
      { startSec: 0, skyA: '#050811', skyB: '#1e293b', accent: '#38bdf8', caption: 'Scene 1: Midnight engines roar on NH-1000 Expressway.' },
      { startSec: 75, skyA: '#1e1b4b', skyB: '#7e22ce', accent: '#f472b6', caption: 'Scene 2: Twin headlights slice through the West Mountain Tunnel.' },
      { startSec: 150, skyA: '#090d16', skyB: '#b91c1c', accent: '#facc15', caption: 'Scene 3: Sirens echo past Nikunj Reserve Bank!' },
      { startSec: 225, skyA: '#020617', skyB: '#0f766e', accent: '#4ade80', caption: 'Finale: Crossing the finish arch at sunrise.' },
    ],
  },
  {
    id: 'm_sky',
    title: 'Skyline Guardians',
    genre: 'Adventure · Sci-Fi',
    durationSec: 300,
    scenes: [
      { startSec: 0, skyA: '#0f172a', skyB: '#2563eb', accent: '#7dd3fc', caption: 'Scene 1: Air traffic radar locks onto Flight 01 at Terminal 1.' },
      { startSec: 75, skyA: '#451a03', skyB: '#ea580c', accent: '#fde047', caption: 'Scene 2: Emergency supply drop over the mountain ridge.' },
      { startSec: 150, skyA: '#1e293b', skyB: '#0284c7', accent: '#38bdf8', caption: 'Scene 3: United fleet patrols all 52 city skylines.' },
      { startSec: 225, skyA: '#090a14', skyB: '#581c87', accent: '#f472b6', caption: 'Finale: Peace shines across the horizon!' },
    ],
  },
];

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

interface CinemaModalProps {
  open: boolean;
  onClose: () => void;
  onEatPopcorn: () => void;
}

export function CinemaModal({ open, onClose, onEatPopcorn }: CinemaModalProps) {
  const [movieIdx, setMovieIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [timeSec, setTimeSec] = useState(0);
  const [snackMsg, setSnackMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const movie = MOVIES[movieIdx];

  useEffect(() => {
    if (!open || !playing) return;
    const id = window.setInterval(() => {
      setTimeSec((prev) => {
        if (prev + 0.5 >= movie.durationSec) return 0;
        return prev + 0.5;
      });
    }, 500);
    return () => window.clearInterval(id);
  }, [open, playing, movie.durationSec]);

  // Smooth animated cinema screen canvas
  useEffect(() => {
    if (!open) return;
    let raf = 0;
    let t = timeSec;
    const draw = () => {
      const cv = canvasRef.current;
      if (cv) {
        const ctx = cv.getContext('2d');
        if (ctx) {
          const w = cv.width;
          const h = cv.height;
          t += 0.03;
          let activeScene = movie.scenes[0];
          for (const sc of movie.scenes) {
            if (timeSec >= sc.startSec) activeScene = sc;
          }
          // Sky gradient
          const grad = ctx.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, activeScene.skyA);
          grad.addColorStop(1, activeScene.skyB);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          // Glowing sun/moon disk
          const sunX = w * 0.5 + Math.sin(t * 0.25) * 90;
          const sunY = h * 0.34 + Math.cos(t * 0.18) * 18;
          ctx.fillStyle = activeScene.accent;
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;

          // Twinkling stars
          ctx.fillStyle = '#ffffff';
          for (let i = 0; i < 24; i++) {
            const sx = (i * 97 + t * 4) % w;
            const sy = (i * 43) % (h * 0.45);
            ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 1.4 + i));
            ctx.fillRect(sx, sy, 2.5, 2.5);
          }
          ctx.globalAlpha = 1;

          // Moving parallax city skyline silhouettes
          ctx.fillStyle = '#090f1a';
          for (let b = 0; b < 16; b++) {
            const bx = ((b * 68 - t * 28) % (w + 90) + (w + 90)) % (w + 90) - 60;
            const bh = 62 + ((b * 37) % 115);
            ctx.fillRect(bx, h - 54 - bh, 50, bh);
            ctx.fillStyle = activeScene.accent;
            for (let wy = h - 46 - bh; wy < h - 66; wy += 16) {
              if ((b + wy) % 3 !== 0) {
                ctx.fillRect(bx + 10, wy, 7, 6);
                ctx.fillRect(bx + 28, wy, 7, 6);
              }
            }
            ctx.fillStyle = '#090f1a';
          }

          // Flying jetliner silhouette across sky
          const planeX = ((t * 58) % (w + 160)) - 80;
          const planeY = h * 0.22 + Math.sin(t * 0.7) * 10;
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(planeX, planeY, 34, 5);
          ctx.fillRect(planeX + 12, planeY - 9, 6, 9);
          ctx.fillStyle = activeScene.accent;
          ctx.fillRect(planeX + 34, planeY + 1, 14, 2);

          // Highway strip with moving headlight streaks
          ctx.fillStyle = '#111827';
          ctx.fillRect(0, h - 54, w, 54);
          ctx.fillStyle = activeScene.accent;
          for (let d = 0; d < 12; d++) {
            const dx = ((d * 84 - t * 140) % (w + 84) + (w + 84)) % (w + 84) - 42;
            ctx.fillRect(dx, h - 28, 38, 4);
          }

          // Cinema subtitle bar
          ctx.fillStyle = 'rgba(0,0,0,0.68)';
          ctx.fillRect(24, h - 46, w - 48, 32);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 14px "DM Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(activeScene.caption, w / 2, h - 25);
        }
      }
      if (playing) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [open, playing, movie, timeSec]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060306]/96 p-3">
      <div className="flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-[#ef4444]/60 bg-[#14070b] text-white shadow-2xl">
        {/* Theatre Marquee Header */}
        <div className="flex items-center justify-between border-b border-white/12 bg-black/50 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Film className="h-5 w-5 text-[#f0b43c]" />
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
                Nikunj Cinema Hall · {movie.title}
              </h2>
              <p className="text-[10px] text-white/60">
                5-Minute Feature Film · Sit Back & Watch · {movie.genre}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onEatPopcorn();
                setSnackMsg('Popcorn! +10 HP');
                window.setTimeout(() => setSnackMsg(null), 1800);
              }}
              className="flex items-center gap-1 rounded-lg bg-[#f0b43c] px-2.5 py-1 text-[11px] font-bold text-[#101720] cursor-pointer"
            >
              <Popcorn className="h-3.5 w-3.5" />
              {snackMsg ?? 'Popcorn'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Exit Cinema"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/12 hover:bg-[#ef4444] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Movie Picker Bar */}
        <div className="flex flex-wrap gap-1.5 bg-black/35 px-4 py-2">
          {MOVIES.map((mv, idx) => (
            <button
              key={mv.id}
              type="button"
              onClick={() => {
                setMovieIdx(idx);
                setTimeSec(0);
                setPlaying(true);
              }}
              className={`rounded-lg px-3 py-1 text-[11px] font-bold cursor-pointer ${
                idx === movieIdx
                  ? 'bg-[#ef4444] text-white'
                  : 'bg-white/10 text-white/75 hover:bg-white/20'
              }`}
            >
              {mv.title} (5:00)
            </button>
          ))}
        </div>

        {/* Giant Glowing Cinema Screen + Velvet Seat Foreground */}
        <div className="relative bg-black px-4 pt-3">
          <canvas
            ref={canvasRef}
            width={760}
            height={320}
            className="mx-auto block w-full max-w-3xl rounded-xl border-2 border-[#f0b43c]/40 shadow-[0_0_40px_rgba(240,180,60,0.22)]"
          />
          {/* Subtle Red Velvet Cinema Seat Silhouettes */}
          <div className="mx-auto mt-2 flex max-w-3xl justify-around opacity-85">
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className="h-5 w-14 rounded-t-xl border-t border-[#f87171]/40 bg-gradient-to-b from-[#7f1d1d] to-[#31090c]"
              />
            ))}
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-3 bg-black/65 px-5 py-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause movie' : 'Play movie'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f0b43c] text-[#101720] cursor-pointer"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <span className="font-mono text-xs text-white/85">{fmtTime(timeSec)}</span>
          <input
            type="range"
            min={0}
            max={movie.durationSec}
            value={Math.floor(timeSec)}
            onChange={(e) => setTimeSec(Number(e.target.value))}
            className="h-1.5 flex-1 accent-[#f0b43c] cursor-pointer"
          />
          <span className="font-mono text-xs text-white/60">05:00</span>
        </div>
      </div>
    </div>
  );
}
