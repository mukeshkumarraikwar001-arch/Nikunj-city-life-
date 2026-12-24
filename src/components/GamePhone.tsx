import { useState } from 'react';
import {
  Camera,
  Car,
  Delete,
  Download,
  Image as ImageIcon,
  Phone,
  Smartphone,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { POPULAR_CHEAT_CODES, getCheatVehicle } from '../game/cheatCodes';

export const PHONE_CONTACTS = [
  { id: 'c_rohan', name: 'Rohan Mehta', role: 'Mall Director', shirtHex: '#60a5fa', reply: 'Bro! Bolo kahan ghumna hai? Nikunj City mein full masti!' },
  { id: 'c_meera', name: 'Meera Nair', role: 'Tech Architect', shirtHex: '#38bdf8', reply: 'Main ready hoon! Airport ya bridge pe drive le chalo!' },
  { id: 'c_priya', name: 'Priya Sharma', role: 'Hotel Host', shirtHex: '#e879f9', reply: 'Hey friend! Aaj car mein long drive pe chalte hain!' },
  { id: 'c_vikram', name: 'Vikram Boss', role: 'Bank Contact', shirtHex: '#facc15', reply: 'Reserve Bank ke paas milo — bada heist challenge ready hai!' },
  { id: 'c_suresh', name: 'Suresh Yadav', role: 'Transport Boss', shirtHex: '#4ade80', reply: 'Heavy truck ya car leke aao, saath chalenge highway!' },
  { id: 'c_raju', name: 'Raju Yadav', role: 'Truck Dealer', shirtHex: '#f97316', reply: 'Naya Truck Showroom khul gaya hai — dost banke ghumne chalo!' },
  { id: 'c_rao', name: 'Inspector Rao', role: 'Police Chief', shirtHex: '#3b82f6', reply: 'City safe hai bhai! Koi bhi kaam ho, seedha call karo.' },
  { id: 'c_ananya', name: 'Ananya Verma', role: 'Airport Ops', shirtHex: '#f472b6', reply: 'Mega Airport pe 3 jets khade hain — aaj ghumke aate hain!' },
];

type PhoneApp = 'home' | 'dialer' | 'camera' | 'gallery' | 'codes' | 'friends';

interface GamePhoneProps {
  open: boolean;
  onClose: () => void;
  onCapturePhoto: () => string | null;
  onDialCheat: (code: number) => { ok: boolean; message: string };
  activeCompanionId?: string | null;
  friendIds?: string[];
  onAddFriend?: (id: string) => void;
  onSummonCompanion?: (id: string | null) => void;
}

export function GamePhone({
  open,
  onClose,
  onCapturePhoto,
  onDialCheat,
  activeCompanionId = null,
  friendIds = [],
  onAddFriend,
  onSummonCompanion,
}: GamePhoneProps) {
  const [app, setApp] = useState<PhoneApp>('home');
  const [digits, setDigits] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [activeChat, setActiveChat] = useState<{ name: string; reply: string } | null>(null);

  if (!open) return null;

  const pushDigit = (d: string) => {
    setStatusMsg(null);
    setDigits((prev) => (prev.length >= 3 ? prev : prev + d));
  };

  const handleCall = () => {
    const num = parseInt(digits, 10);
    if (!num || num < 1 || num > 100) {
      setStatusMsg('Enter code 1 to 100');
      return;
    }
    const res = onDialCheat(num);
    setStatusMsg(res.message);
    if (res.ok) {
      setDigits('');
    }
  };

  const handleSnap = () => {
    setShutterFlash(true);
    window.setTimeout(() => setShutterFlash(false), 180);
    const dataUrl = onCapturePhoto();
    if (dataUrl) {
      setPhotos((prev) => [dataUrl, ...prev].slice(0, 12));
      setStatusMsg('Photo saved!');
    } else {
      setStatusMsg('Camera unavailable');
    }
  };

  const downloadPhoto = (url: string, idx: number) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `city-life-photo-${idx + 1}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const previewEntry = digits ? getCheatVehicle(parseInt(digits, 10)) : null;

  return (
    <div
      className="fixed bottom-4 right-4 z-40 flex flex-col sm:bottom-6 sm:right-6"
      role="dialog"
      aria-label="In-game Phone"
    >
      {/* Prominent floating red Cross (×) Close Button — always easy to spot & tap on mobile */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close phone"
        title="Close Phone (×)"
        className="absolute -right-2.5 -top-2.5 z-50 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#ef4444] text-white shadow-xl hover:bg-[#dc2626] active:scale-90 transition-transform cursor-pointer"
      >
        <X className="h-5 w-5 stroke-[2.8]" />
      </button>

      <div className="relative flex h-[430px] w-[248px] flex-col overflow-hidden rounded-[28px] border-[4px] border-[#26313e] bg-[#0e151f] text-white shadow-2xl">
        {/* Shutter flash overlay */}
        {shutterFlash && (
          <div className="pointer-events-none absolute inset-0 z-50 bg-white/85" />
        )}

        {/* Phone notch / top bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0b1018] px-4 py-2 text-[10px] text-white/75">
          <span className="font-mono font-semibold">5G</span>
          <div className="h-2.5 w-12 rounded-full border border-white/10 bg-black/80" />
          <span className="text-[10px] font-semibold text-white/55">Phone</span>
        </div>

        {/* Screen body */}
        <div className="flex flex-1 flex-col overflow-hidden p-3">
          {app === 'home' && (
            <div className="flex flex-1 flex-col justify-between">
              <div className="pt-1 text-center">
                <div className="font-display text-lg font-semibold text-white">City Phone</div>
                <div className="text-[10px] text-white/55">Talk · Friends · Codes · Camera</div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 py-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setStatusMsg(null);
                    setApp('friends');
                  }}
                  className="col-span-2 flex items-center justify-center gap-2 rounded-2xl border border-[#ec4899]/50 bg-[#ec4899]/18 p-2.5 hover:bg-[#ec4899]/28 transition-colors cursor-pointer"
                >
                  <Users className="h-5 w-5 text-[#f472b6]" />
                  <span className="text-xs font-bold">Friends & Call ({friendIds.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatusMsg(null);
                    setApp('dialer');
                  }}
                  className="flex flex-col items-center gap-1 rounded-2xl border border-[#f0b43c]/40 bg-[#f0b43c]/16 p-3 hover:bg-[#f0b43c]/26 transition-colors cursor-pointer"
                >
                  <Phone className="h-5 w-5 text-[#f0b43c]" />
                  <span className="text-[11px] font-semibold">Dialer</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatusMsg(null);
                    setApp('camera');
                  }}
                  className="flex flex-col items-center gap-1 rounded-2xl border border-[#7dd3fc]/40 bg-[#7dd3fc]/16 p-3 hover:bg-[#7dd3fc]/26 transition-colors cursor-pointer"
                >
                  <Camera className="h-5 w-5 text-[#7dd3fc]" />
                  <span className="text-[11px] font-semibold">Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatusMsg(null);
                    setApp('codes');
                  }}
                  className="flex flex-col items-center gap-1 rounded-2xl border border-[#4ade80]/35 bg-[#4ade80]/14 p-3 hover:bg-[#4ade80]/24 transition-colors cursor-pointer"
                >
                  <Car className="h-5 w-5 text-[#4ade80]" />
                  <span className="text-[11px] font-semibold">Codes</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatusMsg(null);
                    setApp('gallery');
                  }}
                  className="flex flex-col items-center gap-1 rounded-2xl border border-white/15 bg-white/8 p-3 hover:bg-white/14 transition-colors cursor-pointer"
                >
                  <ImageIcon className="h-5 w-5 text-white/85" />
                  <span className="text-[11px] font-semibold">Photos ({photos.length})</span>
                </button>
              </div>

              <div className="rounded-xl bg-white/6 px-3 py-1.5 text-center text-[10px] text-white/65">
                {activeCompanionId ? 'Friend saath chal raha hai! Car mein baithega!' : 'Call any citizen & bring them along!'}
              </div>
            </div>
          )}

          {app === 'friends' && (
            <div className="flex flex-1 flex-col gap-1.5 overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#f472b6]">City Friends & Call</span>
                {activeCompanionId && (
                  <button
                    type="button"
                    onClick={() => onSummonCompanion?.(null)}
                    className="rounded-md bg-[#ef4444]/80 px-1.5 py-0.5 text-[9px] font-bold text-white cursor-pointer"
                  >
                    Send Home
                  </button>
                )}
              </div>
              {activeChat && (
                <div className="rounded-xl border border-[#4ade80]/40 bg-[#0d2219] px-2.5 py-1.5 text-[10px]">
                  <strong className="text-[#4ade80]">{activeChat.name}:</strong>{' '}
                  <span className="text-white/90">{activeChat.reply}</span>
                </div>
              )}
              <div className="flex-1 space-y-1.5 overflow-y-auto pr-0.5">
                {PHONE_CONTACTS.map((c) => {
                  const isFriend = friendIds.includes(c.id);
                  const isWithMe = activeCompanionId === c.id;
                  return (
                    <div
                      key={c.id}
                      className="rounded-xl border border-white/10 bg-white/6 p-2"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: c.shirtHex }}
                            />
                            <span className="truncate text-[11px] font-bold text-white">{c.name}</span>
                          </div>
                          <div className="text-[9px] text-white/55">{c.role}</div>
                        </div>
                        {isFriend && (
                          <span className="rounded bg-[#4ade80]/20 px-1 py-0.5 text-[9px] font-bold text-[#4ade80]">
                            Dost
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex gap-1">
                        <button
                          type="button"
                          onClick={() => setActiveChat({ name: c.name, reply: c.reply })}
                          className="flex-1 rounded-md bg-white/12 py-1 text-[9px] font-bold text-white hover:bg-white/22 cursor-pointer"
                        >
                          Call/Talk
                        </button>
                        {!isFriend ? (
                          <button
                            type="button"
                            onClick={() => {
                              onAddFriend?.(c.id);
                              setActiveChat({ name: c.name, reply: 'Ab hum pakke dost hain! Saath ghumne bulao!' });
                            }}
                            className="flex items-center gap-0.5 rounded-md bg-[#38bdf8] px-2 py-1 text-[9px] font-bold text-[#071520] cursor-pointer"
                          >
                            <UserPlus className="h-2.5 w-2.5" />
                            Dost
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onSummonCompanion?.(isWithMe ? null : c.id);
                              setActiveChat({
                                name: c.name,
                                reply: isWithMe ? 'Okay bhai, baad mein milte hain!' : 'Main aa gaya! Peeche & car mein saath chalunga!',
                              });
                            }}
                            className={`rounded-md px-2 py-1 text-[9px] font-bold cursor-pointer ${
                              isWithMe ? 'bg-[#ef4444] text-white' : 'bg-[#4ade80] text-[#081710]'
                            }`}
                          >
                            {isWithMe ? 'Leave' : 'Saath Bulao'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {app === 'dialer' && (
            <div className="flex flex-1 flex-col justify-between gap-2">
              <div className="rounded-xl border border-white/12 bg-[#090e15] px-3 py-2 text-center">
                <div className="min-h-[28px] font-mono text-2xl font-bold tracking-widest text-[#f0b43c]">
                  {digits || '1-100'}
                </div>
                <div className="min-h-[16px] text-[10px] text-white/65 truncate">
                  {statusMsg ?? (previewEntry ? previewEntry.name : 'Dial code & tap Call')}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => pushDigit(d)}
                    className="rounded-xl bg-white/10 py-2.5 font-mono text-sm font-semibold hover:bg-white/20 active:scale-95 transition-all cursor-pointer"
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setDigits('');
                    setStatusMsg(null);
                  }}
                  className="rounded-xl bg-white/6 py-2.5 text-[11px] font-semibold text-white/70 hover:bg-white/14 cursor-pointer"
                >
                  CLR
                </button>
                <button
                  type="button"
                  onClick={() => pushDigit('0')}
                  className="rounded-xl bg-white/10 py-2.5 font-mono text-sm font-semibold hover:bg-white/20 active:scale-95 transition-all cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setDigits((prev) => prev.slice(0, -1))}
                  aria-label="Backspace"
                  className="flex items-center justify-center rounded-xl bg-white/6 py-2.5 text-white/75 hover:bg-white/14 cursor-pointer"
                >
                  <Delete className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleCall}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#4ade80] py-2.5 text-xs font-bold text-[#0c1410] hover:bg-[#62e894] active:scale-[0.98] transition-all cursor-pointer"
              >
                <Phone className="h-4 w-4" />
                Call Spawn Vehicle
              </button>
            </div>
          )}

          {app === 'camera' && (
            <div className="flex flex-1 flex-col items-center justify-between py-2">
              <div className="text-center">
                <div className="text-xs font-semibold text-white">City Camera</div>
                <div className="text-[10px] text-white/60">
                  {statusMsg ?? 'Aim view behind phone & snap!'}
                </div>
              </div>

              {photos[0] ? (
                <div className="relative h-36 w-full overflow-hidden rounded-xl border border-white/15 bg-black">
                  <img
                    src={photos[0]}
                    alt="Latest snapshot"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-36 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/5 text-white/50">
                  <Camera className="h-7 w-7" />
                  <span className="text-[10px]">Ready to capture</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleSnap}
                aria-label="Take photo"
                className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-[#f0b43c] text-[#111820] shadow-lg active:scale-90 transition-transform cursor-pointer"
              >
                <Camera className="h-7 w-7" />
              </button>
            </div>
          )}

          {app === 'gallery' && (
            <div className="flex flex-1 flex-col gap-2 overflow-hidden">
              <div className="text-xs font-semibold text-white">Saved Photos ({photos.length})</div>
              {photos.length === 0 ? (
                <div className="flex flex-1 items-center justify-center text-center text-[11px] text-white/55">
                  No photos yet. Open Camera to snap!
                </div>
              ) : (
                <div className="grid flex-1 grid-cols-2 gap-2 overflow-auto pr-0.5">
                  {photos.map((url, idx) => (
                    <div
                      key={idx}
                      className="group relative h-20 overflow-hidden rounded-lg border border-white/15 bg-black"
                    >
                      <img src={url} alt={`Photo ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => downloadPhoto(url, idx)}
                        aria-label="Download photo"
                        className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-md bg-black/75 text-white hover:bg-[#f0b43c] hover:text-black cursor-pointer"
                      >
                        <Download className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {app === 'codes' && (
            <div className="flex flex-1 flex-col gap-1.5 overflow-hidden">
              <div className="text-xs font-semibold text-white">Top Codes (1–100)</div>
              <div className="flex-1 space-y-1.5 overflow-auto pr-0.5">
                {POPULAR_CHEAT_CODES.map((entry) => (
                  <button
                    key={entry.code}
                    type="button"
                    onClick={() => {
                      const res = onDialCheat(entry.code);
                      setStatusMsg(res.message);
                      setApp('dialer');
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/6 px-2.5 py-2 text-left hover:bg-white/14 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-white/30"
                        style={{ backgroundColor: entry.colorHex }}
                      />
                      <span className="truncate text-[11px] font-medium text-white">
                        {entry.name}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#f0b43c] shrink-0">
                      {entry.code}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Home & Close Phone bar */}
        <div className="flex items-center justify-center gap-2 border-t border-white/10 bg-[#0b1018] px-3 py-2">
          <button
            type="button"
            onClick={() => {
              setStatusMsg(null);
              setApp('home');
            }}
            className="flex flex-1 items-center justify-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white/85 hover:bg-white/20 cursor-pointer"
          >
            <Smartphone className="h-3 w-3" />
            Home
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cut phone"
            className="flex flex-1 items-center justify-center gap-1 rounded-full bg-[#ef4444]/85 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#ef4444] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
