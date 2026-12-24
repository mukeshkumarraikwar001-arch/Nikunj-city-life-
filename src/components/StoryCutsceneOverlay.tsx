import { ArrowRight, FastForward, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { formatINR } from '../game/infiniteWorldLogic';

interface StoryCutsceneOverlayProps {
  cutscene: {
    chapterNumber: number;
    missionTitle: string;
    speaker: string;
    role: string;
    text: string;
    lineIndex: number;
    totalLines: number;
    isTwist: boolean;
    choicePrompt: string | null;
    choiceOptions: Array<{
      id: string;
      label: string;
      description: string;
      bonusInr: number;
    }>;
  } | null;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onAdvance: () => void;
  onSkip: () => void;
  onSelectChoice: (optionId: string) => void;
}

export function StoryCutsceneOverlay({
  cutscene,
  voiceEnabled,
  onToggleVoice,
  onAdvance,
  onSkip,
  onSelectChoice,
}: StoryCutsceneOverlayProps) {
  if (!cutscene) return null;

  const hasChoice = Boolean(cutscene.choicePrompt && cutscene.choiceOptions.length > 0);

  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between">
      {/* Top Cinematic Letterbox Bar */}
      <div className="pointer-events-auto flex h-14 items-center justify-between bg-black/92 px-6 text-white shadow-lg">
        <div className="flex items-center gap-2.5">
          {cutscene.isTwist && (
            <span className="flex items-center gap-1 rounded-full bg-[#ef4444]/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
              <Sparkles className="h-3 w-3" />
              Plot Twist
            </span>
          )}
          <span className="text-xs font-bold uppercase tracking-widest text-[#f0b43c]">
            Chapter {cutscene.chapterNumber}
          </span>
          <span className="text-sm font-semibold text-white/90">{cutscene.missionTitle}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleVoice}
            className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
          >
            {voiceEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#4ade80]" /> : <VolumeX className="h-3.5 w-3.5 text-white/50" />}
            <span>{voiceEnabled ? 'Voice ON' : 'Voice OFF'}</span>
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/85 hover:bg-white/20 cursor-pointer"
          >
            <FastForward className="h-3.5 w-3.5" />
            Skip
          </button>
        </div>
      </div>

      {/* Bottom Cinematic Dialogue & Choice Letterbox */}
      <div className="pointer-events-auto bg-gradient-to-t from-black via-black/92 to-black/70 px-6 py-5 text-white">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-lg font-extrabold text-[#f0b43c]">
              {cutscene.speaker}
            </span>
            <span className="text-[11px] font-medium uppercase tracking-wider text-white/55">
              {cutscene.role}
            </span>
            <span className="ml-auto font-mono text-[11px] text-white/45">
              {cutscene.lineIndex + 1} / {cutscene.totalLines}
            </span>
          </div>

          <p className="mt-1.5 text-base leading-relaxed text-white/95 sm:text-lg">
            “{cutscene.text}”
          </p>

          {hasChoice ? (
            <div className="mt-4">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[#38bdf8]">
                {cutscene.choicePrompt}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {cutscene.choiceOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectChoice(opt.id)}
                    className="flex flex-col items-start rounded-xl border border-[#f0b43c]/60 bg-[#1a2230] px-4 py-3 text-left transition-all hover:border-[#f0b43c] hover:bg-[#253147] cursor-pointer"
                  >
                    <span className="text-sm font-bold text-[#f0b43c]">{opt.label}</span>
                    <span className="mt-0.5 text-xs text-white/75">{opt.description}</span>
                    <span className="mt-1.5 font-mono text-xs font-bold text-[#4ade80]">
                      +{formatINR(opt.bonusInr)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={onAdvance}
                className="flex items-center gap-1.5 rounded-xl bg-[#f0b43c] px-5 py-2 text-sm font-bold text-[#111820] hover:bg-[#f6c45b] cursor-pointer"
              >
                <span>{cutscene.lineIndex + 1 < cutscene.totalLines ? 'Next Line' : 'Start Mission'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
