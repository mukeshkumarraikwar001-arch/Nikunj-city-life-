import { useEffect, useState } from 'react';
import { Briefcase, Play, Shirt, SkipForward } from 'lucide-react';
import introSkyline from '../assets/images/intro_skyline_1797947147930.jpg';
import introAirport from '../assets/images/intro_airport_1797947148207.jpg';
import introHeist from '../assets/images/intro_heist_1797947148366.jpg';

export type IntroMissionPreset =
  | 'free_roam'
  | 'bank_heist'
  | 'rivals'
  | 'truck_run'
  | 'story_ch1';

export interface PlayerBundleDef {
  id: string;
  label: string;
  jacketHex: number;
  pantsHex: number;
  trimHex: number;
  swatch: string;
}

export const PLAYER_BUNDLES: PlayerBundleDef[] = [
  { id: 'classic', label: 'Street Classic', jacketHex: 0x2563eb, pantsHex: 0x1e293b, trimHex: 0xf0b43c, swatch: '#2563eb' },
  { id: 'gold_boss', label: 'Gold Boss Suit', jacketHex: 0x18181b, pantsHex: 0x09090b, trimHex: 0xfacc15, swatch: '#facc15' },
  { id: 'police', label: 'Police Tactical', jacketHex: 0x1d4ed8, pantsHex: 0x0f172a, trimHex: 0x38bdf8, swatch: '#38bdf8' },
  { id: 'army', label: 'Army Commando', jacketHex: 0x3f6212, pantsHex: 0x1a2e05, trimHex: 0xa3e635, swatch: '#4d7c0f' },
  { id: 'racer', label: 'Red Racing Pro', jacketHex: 0xdc2626, pantsHex: 0x1f2937, trimHex: 0xf8fafc, swatch: '#ef4444' },
  { id: 'cyber', label: 'Neon Cyber', jacketHex: 0x6d28d9, pantsHex: 0x1e1b4b, trimHex: 0xf472b6, swatch: '#a855f7' },
];

const SLIDES = [
  { src: introSkyline, title: 'NIKUNJ CITY · 200 CONNECTED CITIES', sub: 'Golden Bridges · Christmas Lights · Luxury Supercars · 240m Skyscraper' },
  { src: introAirport, title: 'MEGA INTERNATIONAL AIRPORT', sub: '280m Illuminated Runway · Live Takeoff & Landing Airliner · ATC Tower' },
  { src: introHeist, title: 'RESERVE BANK, HOSPITAL & MARKET', sub: 'Grand Indian Market · Multi-Speciality Hospital · Army Tanks & Police HQ' },
];

const MISSION_PRESETS: Array<{ id: IntroMissionPreset; label: string; reward: string; desc: string }> = [
  { id: 'free_roam', label: 'Free Roam', reward: '200 Cities', desc: 'Explore everywhere freely' },
  { id: 'bank_heist', label: 'Bank Heist', reward: '₹18,000', desc: 'Special: Drill vault & escape police' },
  { id: 'rivals', label: 'Rival Takedown', reward: '₹8,500', desc: 'Big: Stop 3 syndicate enforcers' },
  { id: 'truck_run', label: 'Airport Truck Run', reward: '₹12,000', desc: 'Special: Drive cargo to Intl Airport' },
  { id: 'story_ch1', label: 'Story Mode Ch 1', reward: '24 Missions', desc: 'Cinematic story campaign' },
];

interface GameIntroLoaderProps {
  hasSavedGame: boolean;
  activeBundleId: string;
  onSelectBundle: (bundle: PlayerBundleDef) => void;
  onPlay: (preset: IntroMissionPreset, bundle: PlayerBundleDef) => void;
  onContinue: () => void;
}

export function GameIntroLoader({
  hasSavedGame,
  activeBundleId,
  onSelectBundle,
  onPlay,
  onContinue,
}: GameIntroLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [ready, setReady] = useState(false);
  const [selectedMission, setSelectedMission] = useState<IntroMissionPreset>('free_roam');
  const [selectedBundleId, setSelectedBundleId] = useState(activeBundleId);

  useEffect(() => {
    const start = Date.now();
    const duration = 2600;
    const id = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      setSlideIdx(Math.min(SLIDES.length - 1, Math.floor((pct / 100) * SLIDES.length)));
      if (pct >= 100) {
        setReady(true);
        window.clearInterval(id);
      }
    }, 60);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [ready]);

  const activeBundle =
    PLAYER_BUNDLES.find((b) => b.id === selectedBundleId) ?? PLAYER_BUNDLES[0];
  const slide = SLIDES[slideIdx];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#090d14] text-white">
      {/* Crossfading Full-Bleed Artwork Slideshow */}
      {SLIDES.map((s, idx) => (
        <img
          key={s.title}
          src={s.src}
          alt={s.title}
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${
            idx === slideIdx ? 'scale-105 opacity-100' : 'scale-100 opacity-0'
          }`}
        />
      ))}

      {/* Cinematic Dark Vignette Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#070b12] via-[#070b12]/55 to-[#070b12]/35" />

      {/* Top Brand Bar + Skip */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-lg sm:text-4xl">
            NIKUNJ <span className="text-[#f0b43c]">CITY</span>
          </h1>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/80">
            Open World 3D · 52 Cities
          </p>
        </div>
        {!ready && (
          <button
            type="button"
            onClick={() => {
              setProgress(100);
              setReady(true);
            }}
            className="flex items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-4 py-1.5 text-xs font-bold text-white hover:bg-black/80 cursor-pointer"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Skip Intro
          </button>
        )}
      </div>

      {/* Phase 1: Loading Bar Slideshow */}
      {!ready ? (
        <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-8 sm:px-10">
          <div className="mb-2 flex items-end justify-between">
            <div>
              <div className="text-sm font-extrabold tracking-wide text-[#f0b43c]">
                {slide.title}
              </div>
              <div className="text-xs text-white/80">{slide.sub}</div>
            </div>
            <span className="font-mono text-lg font-extrabold text-white">{progress}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full border border-white/20 bg-black/60">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#f0b43c] via-[#facc15] to-[#4ade80] transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-white/65">
            <span>Loading 52 Cities, Bank Vault, Truck Showroom & Mega Airport…</span>
            <span className="flex gap-1.5">
              {SLIDES.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-6 rounded-full ${i === slideIdx ? 'bg-[#f0b43c]' : 'bg-white/25'}`}
                />
              ))}
            </span>
          </div>
        </div>
      ) : (
        /* Phase 2: Pre-Game Mission Select + Bundle Select + PLAY */
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-3 bg-gradient-to-t from-[#060a10] via-[#060a10]/90 to-transparent px-5 pb-5 pt-10 sm:px-8">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Mission Select */}
            <div className="rounded-2xl border border-white/15 bg-[#0c1420]/90 p-3 lg:col-span-7">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#f0b43c]">
                <Briefcase className="h-3.5 w-3.5" />
                Choose Your Mission
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                {MISSION_PRESETS.map((m) => {
                  const active = selectedMission === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMission(m.id)}
                      className={`rounded-xl border px-2 py-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#f0b43c] bg-[#f0b43c]/22 text-white shadow-md'
                          : 'border-white/10 bg-white/5 text-white/75 hover:bg-white/12'
                      }`}
                    >
                      <div className="truncate text-[11px] font-extrabold">{m.label}</div>
                      <div className="font-mono text-[9px] font-bold text-[#4ade80]">{m.reward}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bundle / Outfit Select */}
            <div className="rounded-2xl border border-white/15 bg-[#0c1420]/90 p-3 lg:col-span-5">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#38bdf8]">
                <Shirt className="h-3.5 w-3.5" />
                Choose Bundle (Change Anytime After Play)
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {PLAYER_BUNDLES.map((b) => {
                  const active = selectedBundleId === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setSelectedBundleId(b.id);
                        onSelectBundle(b);
                      }}
                      className={`flex items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#38bdf8] bg-[#38bdf8]/22 text-white'
                          : 'border-white/10 bg-white/5 text-white/75 hover:bg-white/12'
                      }`}
                    >
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-white/40"
                        style={{ backgroundColor: b.swatch }}
                      />
                      <span className="truncate text-[10px] font-bold">{b.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* PLAY Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            {hasSavedGame && (
              <button
                type="button"
                onClick={onContinue}
                className="rounded-xl border border-white/25 bg-white/12 px-5 py-3 text-sm font-bold text-white hover:bg-white/22 cursor-pointer"
              >
                Continue Saved Game
              </button>
            )}
            <button
              type="button"
              onClick={() => onPlay(selectedMission, activeBundle)}
              className="flex items-center gap-2 rounded-xl bg-[#f0b43c] px-8 py-3 text-base font-extrabold text-[#101720] shadow-xl hover:bg-[#f6c45b] active:scale-[0.98] transition-all cursor-pointer"
            >
              <Play className="h-5 w-5 fill-[#101720]" />
              PLAY NOW
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
