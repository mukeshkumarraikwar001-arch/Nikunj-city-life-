import { CheckCircle2, Clapperboard, Lock, Play, RotateCcw, Users, Volume2, VolumeX, X } from 'lucide-react';
import { useState } from 'react';
import { STORY_CAST, STORY_CHAPTERS, TOTAL_STORY_MISSIONS } from '../game/gtaUpdateLogic';
import { formatINR } from '../game/infiniteWorldLogic';

interface StoryModeModalProps {
  open: boolean;
  storyChapterIndex: number;
  completedCheckpointIds: string[];
  storyScores: { civic: number; syndicate: number; shadow: number };
  storyEndingTitle: string;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onStartChapter: (chapterIndex: number) => void;
  onRestartMission: () => void;
  onClose: () => void;
}

export function StoryModeModal({
  open,
  storyChapterIndex,
  completedCheckpointIds,
  storyScores,
  storyEndingTitle,
  voiceEnabled,
  onToggleVoice,
  onStartChapter,
  onRestartMission,
  onClose,
}: StoryModeModalProps) {
  const [selectedIdx, setSelectedIdx] = useState(storyChapterIndex);
  const [tab, setTab] = useState<'chapters' | 'cast'>('chapters');

  if (!open) return null;

  const ch = STORY_CHAPTERS[Math.min(selectedIdx, STORY_CHAPTERS.length - 1)];
  const totalDone = completedCheckpointIds.length;
  const isUnlocked = (idx: number) => {
    if (idx === 0) return true;
    const prev = STORY_CHAPTERS[idx - 1];
    return prev.checkpoints.every((cp) => completedCheckpointIds.includes(cp.id));
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#f0b43c]/40 bg-[#0e1520] text-white shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Clapperboard className="h-5 w-5 text-[#f0b43c]" />
            <div>
              <h2 className="font-display text-lg font-bold leading-tight">
                Nikunj City Cinematic Story Campaign
              </h2>
              <p className="text-[11px] text-white/60">
                {totalDone} / {TOTAL_STORY_MISSIONS} Missions Completed · {storyEndingTitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleVoice}
              className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-2.5 py-1.5 text-xs font-medium hover:bg-white/16 cursor-pointer"
            >
              {voiceEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#4ade80]" /> : <VolumeX className="h-3.5 w-3.5 text-white/50" />}
              {voiceEnabled ? 'Voice ON' : 'Voice OFF'}
            </button>
            <button
              type="button"
              onClick={() => setTab(tab === 'chapters' ? 'cast' : 'chapters')}
              className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-2.5 py-1.5 text-xs font-medium hover:bg-white/16 cursor-pointer"
            >
              <Users className="h-3.5 w-3.5 text-[#7dd3fc]" />
              {tab === 'chapters' ? 'Cast' : 'Chapters'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Story"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#ef4444] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Faction Influence Bar */}
        <div className="flex flex-wrap items-center gap-4 border-b border-white/10 bg-black/25 px-5 py-2 text-[11px]">
          <span className="font-semibold text-[#4ade80]">Civic Trust: {storyScores.civic}</span>
          <span className="font-semibold text-[#ef4444]">Syndicate Cred: {storyScores.syndicate}</span>
          <span className="font-semibold text-[#c084fc]">Shadow Influence: {storyScores.shadow}</span>
          <span className="ml-auto text-white/55">Your choices shape 3 unique endings</span>
        </div>

        {tab === 'cast' ? (
          <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2 lg:grid-cols-3">
            {STORY_CAST.map((p) => (
              <div key={p.name} className="rounded-xl border border-white/12 bg-white/5 p-4">
                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: p.accentHex }}>
                  {p.faction}
                </div>
                <h3 className="mt-1 text-base font-bold text-white">{p.name}</h3>
                <div className="text-xs text-white/60">{p.role}</div>
                <p className="mt-2 text-xs leading-relaxed text-white/75">{p.bio}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden sm:flex-row">
            {/* Chapter Sidebar */}
            <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 bg-black/20 p-3 sm:w-64 sm:flex-col sm:overflow-y-auto sm:border-b-0 sm:border-r">
              {STORY_CHAPTERS.map((c, idx) => {
                const doneCount = c.checkpoints.filter((cp) => completedCheckpointIds.includes(cp.id)).length;
                const unlocked = isUnlocked(idx);
                const active = idx === selectedIdx;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`flex shrink-0 flex-col rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer sm:w-full ${
                      active
                        ? 'border-[#f0b43c] bg-[#1e2636]'
                        : 'border-white/8 bg-white/4 hover:bg-white/8'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase" style={{ color: c.accentHex }}>
                        Chapter {c.number}
                      </span>
                      {!unlocked ? (
                        <Lock className="h-3 w-3 text-white/40" />
                      ) : doneCount === c.checkpoints.length ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#4ade80]" />
                      ) : (
                        <span className="font-mono text-[10px] text-white/60">{doneCount}/{c.checkpoints.length}</span>
                      )}
                    </div>
                    <span className="mt-0.5 text-xs font-bold text-white whitespace-nowrap sm:whitespace-normal">
                      {c.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Chapter Details & 4 Missions */}
            <div className="flex-1 overflow-y-auto p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: ch.accentHex }}>
                    Chapter {ch.number} · {ch.estimatedPlaytime}
                  </span>
                  <h3 className="text-2xl font-extrabold text-white">{ch.title}</h3>
                  <p className="mt-0.5 text-xs text-white/70">{ch.subtitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onRestartMission();
                      onClose();
                    }}
                    className="flex items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/20 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restart
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onStartChapter(selectedIdx);
                      onClose();
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-[#f0b43c] px-4 py-2 text-xs font-bold text-[#111820] hover:bg-[#f6c45b] cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-[#111820]" />
                    Play Chapter Cutscene
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                {ch.checkpoints.map((cp) => {
                  const done = completedCheckpointIds.includes(cp.id);
                  return (
                    <div
                      key={cp.id}
                      className={`rounded-xl border p-3.5 ${
                        done
                          ? 'border-[#4ade80]/35 bg-[#0e2017]/60'
                          : 'border-white/12 bg-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#f0b43c]">
                            M{cp.missionNumber}
                          </span>
                          <span className="text-sm font-bold text-white">{cp.title}</span>
                          {cp.isTwist && (
                            <span className="rounded bg-[#ef4444]/85 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                              Twist
                            </span>
                          )}
                          {cp.choice && (
                            <span className="rounded bg-[#38bdf8]/85 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#091521]">
                              Choice
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-xs font-bold text-[#4ade80]">
                          +{formatINR(cp.rewardInr)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-white/70">{cp.objective}</p>
                      <div className="mt-2 rounded-lg bg-black/30 px-3 py-1.5 text-[11px] italic text-white/75">
                        <strong className="not-italic text-[#f0b43c]">{cp.dialogue[0].speaker}:</strong> “{cp.dialogue[0].text}”
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
