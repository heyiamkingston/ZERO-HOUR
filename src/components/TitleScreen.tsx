import { useState } from 'react';
import { Settings as SettingsIcon, Volume2, VolumeX, X } from 'lucide-react';
import type { HudSnapshot, Settings } from '../game/types';

interface TitleScreenProps {
  hud: HudSnapshot;
  saveChapter: number | null;
  settings: Settings;
  onUpdateSettings: (patch: Partial<Settings>) => void;
  onSettingsOpenChange?: (open: boolean) => void;
  onContinue: () => void;
  onNewGame: (playerAge: number) => void;
  onFreeRoam: () => void;
}

export function TitleScreen({
  hud,
  saveChapter,
  settings,
  onUpdateSettings,
  onSettingsOpenChange,
  onContinue,
  onNewGame,
  onFreeRoam
}: TitleScreenProps) {
  const hasSave = hud.hasSave && saveChapter !== null;
  const [showSettings, setShowSettings] = useState(false);

  const toggleSettings = (next: boolean) => {
    setShowSettings(next);
    onSettingsOpenChange?.(next);
  };

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between p-8 sm:p-14 select-none"
      style={{
        background:
          'linear-gradient(100deg, rgba(7,11,18,0.88) 0%, rgba(7,11,18,0.62) 40%, rgba(7,11,18,0.12) 78%, rgba(7,11,18,0.22) 100%)'
      }}
    >
      <div />

      <div className="max-w-lg my-auto animate-dock-in">
        {/* Clean Pro Human Title Lockup */}
        <svg
          viewBox="0 0 460 132"
          className="w-full max-w-[430px] h-auto mb-9"
          role="img"
          aria-label="Zero Hour: Veyra"
        >
          <defs>
            <linearGradient id="zhGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="55%" stopColor="#f5b942" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="zhLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="rgba(245,158,11,0)" />
            </linearGradient>
          </defs>

          <text
            x="0"
            y="68"
            fill="#f8fafc"
            fontFamily="'Barlow Condensed', sans-serif"
            fontWeight="800"
            fontSize="74"
            letterSpacing="4"
          >
            ZERO HOUR
          </text>

          <rect x="2" y="81" width="210" height="2.5" fill="url(#zhLine)" />

          <text
            x="2"
            y="122"
            fill="url(#zhGold)"
            fontFamily="'Barlow Condensed', sans-serif"
            fontWeight="700"
            fontSize="36"
            letterSpacing="16"
          >
            VEYRA
          </text>
        </svg>

        <div className="flex flex-wrap items-center gap-3">
          {hasSave ? (
            <>
              <button
                type="button"
                data-start="true"
                onClick={onContinue}
                className="px-9 py-3.5 bg-amber-400 hover:bg-amber-300 active:translate-y-[1px] text-slate-950 font-display font-extrabold text-xl tracking-[0.12em] uppercase transition-colors cursor-pointer border border-amber-200"
              >
                Continue
              </button>
              <button
                type="button"
                onClick={() => onNewGame(28)}
                className="px-6 py-3.5 bg-slate-950/85 hover:bg-slate-900 text-slate-100 font-display font-bold text-lg tracking-[0.1em] uppercase transition-colors cursor-pointer border border-slate-600/80"
              >
                New Game
              </button>
            </>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={() => onNewGame(28)}
              className="px-11 py-3.5 bg-amber-400 hover:bg-amber-300 active:translate-y-[1px] text-slate-950 font-display font-extrabold text-xl tracking-[0.14em] uppercase transition-colors cursor-pointer border border-amber-200"
            >
              Start
            </button>
          )}

          <button
            type="button"
            data-freeroam="true"
            onClick={onFreeRoam}
            className="px-7 py-3.5 bg-slate-950/80 hover:bg-slate-900 hover:border-emerald-400/80 text-emerald-300 font-display font-bold text-lg tracking-[0.12em] uppercase transition-colors cursor-pointer border border-slate-600/80"
          >
            Free Roam
          </button>

          <button
            type="button"
            data-testid="title-settings-btn"
            onClick={() => toggleSettings(true)}
            className="flex items-center gap-2 px-6 py-3.5 bg-slate-950/80 hover:bg-slate-900 hover:border-amber-400/80 text-slate-200 font-display font-bold text-lg tracking-[0.12em] uppercase transition-colors cursor-pointer border border-slate-600/80"
          >
            <SettingsIcon className="w-4 h-4 text-amber-400" />
            Settings
          </button>
        </div>
      </div>

      {/* Intentionally clean bottom edge on start page — no control hint bar */}
      <div />

      {/* Title Screen Settings Overlay */}
      {showSettings && (
        <div
          data-testid="title-settings-modal"
          className="fixed inset-0 z-30 bg-[#050811]/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-[#0b111d] border border-slate-700 shadow-2xl overflow-hidden animate-dock-in">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-[#0f1726]">
              <div className="flex items-center gap-2">
                <SettingsIcon className="w-4 h-4 text-amber-400" />
                <span className="font-display font-extrabold text-xl uppercase tracking-wider text-white">
                  Game Settings
                </span>
              </div>
              <button
                type="button"
                aria-label="Close Settings"
                onClick={() => toggleSettings(false)}
                className="w-8 h-8 flex items-center justify-center bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 font-mono-tab text-xs">
              {/* Audio Mute & Volume */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="uppercase text-slate-300">Sound Effects</span>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ sound: !settings.sound })}
                    className={`flex items-center gap-1.5 px-3 py-1 border uppercase font-bold cursor-pointer ${
                      settings.sound
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    {settings.sound ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    {settings.sound ? 'On' : 'Muted'}
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] uppercase text-slate-400 w-16">Volume</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(settings.vol * 100)}
                    onChange={(e) => onUpdateSettings({ vol: Number(e.target.value) / 100 })}
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                  <span className="text-amber-300 w-9 text-right">{Math.round(settings.vol * 100)}%</span>
                </div>
              </div>

              {/* Camera Zoom */}
              <div className="flex items-center gap-3">
                <span className="text-[10px] uppercase text-slate-400 w-16">Camera</span>
                <input
                  type="range"
                  min={80}
                  max={135}
                  step={5}
                  value={Math.round(settings.zoomPref * 100)}
                  onChange={(e) => onUpdateSettings({ zoomPref: Number(e.target.value) / 100 })}
                  className="flex-1 accent-sky-400 cursor-pointer"
                />
                <span className="text-sky-300 w-9 text-right">{Math.round(settings.zoomPref * 100)}%</span>
              </div>

              {/* Difficulty */}
              <div className="flex items-center justify-between">
                <span className="uppercase text-slate-300">Difficulty</span>
                <div className="flex gap-1">
                  {(['Story', 'Standard', 'Hard'] as const).map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => onUpdateSettings({ diff: idx as 0 | 1 | 2 })}
                      className={`px-2.5 py-1 border text-[10px] uppercase font-bold cursor-pointer ${
                        settings.diff === idx
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggle switches */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                {(
                  [
                    ['weather', 'Weather FX'],
                    ['mini', 'Minimap'],
                    ['shake', 'Camera Shake'],
                    ['caps', 'Subtitles']
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onUpdateSettings({ [key]: !settings[key] })}
                    className={`flex items-center justify-between px-3 py-2 border text-[11px] uppercase cursor-pointer ${
                      settings[key]
                        ? 'bg-[#122033] border-sky-500/70 text-sky-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    <span>{label}</span>
                    <span className="font-bold">{settings[key] ? 'ON' : 'OFF'}</span>
                  </button>
                ))}
              </div>

              {/* Controls Quick Reference inside Settings */}
              <div className="pt-3 border-t border-slate-800 space-y-1 text-[10px] text-slate-400">
                <div className="uppercase text-amber-300 font-bold tracking-wider mb-1">Key Bindings</div>
                <div className="grid grid-cols-2 gap-y-1 gap-x-3">
                  <span>Move / Drive: <strong className="text-slate-200">WASD</strong></span>
                  <span>Sprint / Nitro: <strong className="text-slate-200">Shift</strong></span>
                  <span>Interact / Enter: <strong className="text-slate-200">E</strong></span>
                  <span>Talk / Shoot: <strong className="text-slate-200">Space</strong></span>
                  <span>Punch / Fight: <strong className="text-slate-200">F</strong></span>
                  <span>Phone / Map: <strong className="text-slate-200">T / M</strong></span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleSettings(false)}
                className="w-full py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-base uppercase tracking-widest cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
