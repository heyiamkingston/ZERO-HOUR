import { useEffect, useRef, useState } from 'react';
import { Anchor, Car, Phone, ShieldAlert, Skull } from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface HudProps {
  hud: HudSnapshot;
  showMinimap: boolean;
  onAttachMinimap: (canvas: HTMLCanvasElement | null) => void;
  onOpenPhone: () => void;
  onOpenMap: () => void;
  onOpenMenu: () => void;
  onInteract: () => void;
  onPunch: () => void;
  onRefuel: () => void;
  onCycleWeapon: () => void;
  onUseMedkit: () => void;
  onSummonMyCar: () => void;
  onSummonMyBoat: () => void;
  onTouchKey: (key: string, down: boolean) => void;
}

export function Hud({
  hud,
  showMinimap,
  onAttachMinimap,
  onOpenPhone,
  onOpenMap,
  onInteract,
  onPunch,
  onRefuel,
  onCycleWeapon,
  onUseMedkit,
  onSummonMyCar,
  onSummonMyBoat,
  onTouchKey
}: HudProps) {
  const mmRef = useRef<HTMLCanvasElement | null>(null);
  const prevCashRef = useRef<number>(hud.cash);
  const [cashDelta, setCashDelta] = useState<{ amount: number; key: number } | null>(null);

  useEffect(() => {
    onAttachMinimap(showMinimap ? mmRef.current : null);
    return () => onAttachMinimap(null);
  }, [showMinimap, onAttachMinimap]);

  useEffect(() => {
    const diff = hud.cash - prevCashRef.current;
    prevCashRef.current = hud.cash;
    if (diff !== 0) {
      const stamp = Date.now();
      setCashDelta({ amount: diff, key: stamp });
      const timer = window.setTimeout(() => {
        setCashDelta((cur) => (cur && cur.key === stamp ? null : cur));
      }, 1500);
      return () => window.clearTimeout(timer);
    }
  }, [hud.cash]);

  const wantedStars = Math.min(7, Math.max(0, hud.wanted));
  const isPlaying = hud.mode === 'play';
  const hasPhoneAlert = hud.unreadMessages > 0 || hud.phoneNeedsReport;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none">
      {/* 2-SECOND TAXI TRANSIT BAR (Bottom-Docked) */}
      {hud.taxiLoading && (
        <div
          data-testid="taxi-loading-overlay"
          className="fixed inset-0 z-50 pointer-events-auto flex items-end justify-center bg-[#060911]/82 p-5 sm:p-8 animate-fade-in"
        >
          <div className="w-full max-w-md bg-[#0b111d] border border-amber-400/90 p-5 space-y-3 shadow-2xl animate-dock-in">
            <div className="flex items-center justify-between font-mono-tab text-[11px] uppercase tracking-[0.18em] text-amber-400 font-bold">
              <span className="flex items-center gap-2">
                <Car className="w-4 h-4" />
                Yellow Cab #42
              </span>
              <span className="text-amber-300">-${hud.taxiLoading.fare.toLocaleString()}</span>
            </div>
            <div className="font-display font-extrabold text-2xl uppercase tracking-wide text-white leading-none">
              {hud.taxiLoading.destName}
            </div>
            <div className="space-y-1">
              <div className="h-2 bg-slate-900 border border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-75"
                  style={{ width: `${Math.max(4, Math.min(100, hud.taxiLoading.pct))}%` }}
                />
              </div>
              <div className="flex justify-between font-mono-tab text-[10px] text-slate-400 uppercase">
                <span>Crossing Veyra...</span>
                <span className="text-amber-300 font-bold">{hud.taxiLoading.pct}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOP RIGHT: Clean GTA-Style Money + Wanted Stars + Compact Vitals & Vehicle Strip */}
      <div
        data-testid="minimal-hud-top-right"
        className="fixed top-3.5 right-4 flex flex-col items-end gap-1.5"
      >
        <div className="relative flex flex-col items-end">
          <div
            aria-label={`Cash $${hud.cash.toLocaleString()}`}
            className="font-mono-tab text-2xl sm:text-[26px] font-bold tracking-tight text-emerald-400 leading-none hud-stroke"
          >
            ${hud.cash.toLocaleString()}
          </div>
          {cashDelta && (
            <span
              key={cashDelta.key}
              className={`absolute -bottom-4 right-0 font-mono-tab text-xs font-bold hud-stroke animate-cash-pop ${
                cashDelta.amount > 0 ? 'text-emerald-300' : 'text-rose-400'
              }`}
            >
              {cashDelta.amount > 0
                ? `+$${cashDelta.amount.toLocaleString()}`
                : `-$${Math.abs(cashDelta.amount).toLocaleString()}`}
            </span>
          )}
        </div>

        {/* 7-Star Wanted Display (supports half stars 0.5, 1.5, 2.5 and 7★ tank assault!) */}
        <div
          data-testid="hud-wanted-stars"
          className="flex items-center gap-0.5 hud-stroke"
          aria-label={`Wanted level ${wantedStars}`}
        >
          {[1, 2, 3, 4, 5, 6, 7].map((n) => {
            const isHalf = wantedStars >= n - 0.5 && wantedStars < n;
            const isFull = n <= wantedStars;
            return (
              <span
                key={`${n}-${isFull ? 'on' : isHalf ? 'half' : 'off'}`}
                className={`relative text-sm sm:text-base leading-none transition-colors duration-150 ${
                  isFull
                    ? n >= 7
                      ? 'text-red-500 animate-pulse'
                      : n >= 4
                        ? 'text-rose-500 animate-star-pop'
                        : 'text-amber-400 animate-star-pop'
                    : 'text-slate-300/45'
                }`}
              >
                ★
                {isHalf && (
                  <span
                    className={`absolute inset-0 overflow-hidden ${n === 1 ? 'text-sky-300' : 'text-amber-400'}`}
                    style={{ width: '50%' }}
                  >
                    ★
                  </span>
                )}
              </span>
            );
          })}
        </div>

        {/* Compact Player Health, Stamina & Hunger Bars right below stars */}
        <div
          data-testid="hud-player-vitals"
          className="w-36 bg-[#070b14]/82 border border-slate-700/75 px-2 py-1.5 space-y-1 shadow-lg"
        >
          {/* Health */}
          <div className="flex items-center gap-1.5">
            <span className="font-mono-tab text-[8px] font-bold uppercase text-emerald-300 w-7">HP</span>
            <div className="flex-1 h-1.5 bg-slate-900 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${hud.hp < 30 ? 'bg-rose-500' : 'bg-emerald-400'}`}
                style={{ width: `${Math.max(0, Math.min(100, hud.hp))}%` }}
              />
            </div>
            <span className="font-mono-tab text-[8px] text-slate-200 w-6 text-right">{hud.hp}</span>
          </div>
          {/* Stamina */}
          <div className="flex items-center gap-1.5">
            <span className="font-mono-tab text-[8px] font-bold uppercase text-sky-300 w-7">STA</span>
            <div className="flex-1 h-1.5 bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-sky-400 transition-all duration-150"
                style={{ width: `${Math.max(0, Math.min(100, hud.stamina))}%` }}
              />
            </div>
            <span className="font-mono-tab text-[8px] text-slate-200 w-6 text-right">{hud.stamina}</span>
          </div>
          {/* Hunger */}
          <div className="flex items-center gap-1.5">
            <span className="font-mono-tab text-[8px] font-bold uppercase text-amber-300 w-7">HGR</span>
            <div className="flex-1 h-1.5 bg-slate-900 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${hud.hunger < 25 ? 'bg-rose-400' : 'bg-amber-400'}`}
                style={{ width: `${Math.max(0, Math.min(100, hud.hunger))}%` }}
              />
            </div>
            <span className="font-mono-tab text-[8px] text-slate-200 w-6 text-right">{hud.hunger}</span>
          </div>
        </div>

        {/* Compact Vehicle Telemetry (Speed, Vehicle HP, Fuel) — appears ONLY inside vehicles! */}
        {hud.inCar && (
          <div
            data-testid="hud-vehicle-panel"
            className="w-36 bg-[#070b14]/86 border border-amber-500/60 px-2 py-1.5 space-y-1 shadow-lg animate-dock-in"
          >
            <div className="flex items-center justify-between font-mono-tab text-[9px] uppercase">
              <span className="text-slate-300 font-bold truncate max-w-[72px]">{hud.carName || 'Vehicle'}</span>
              <span className="text-amber-300 font-bold">{hud.speedKmh} km/h</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono-tab text-[8px] font-bold uppercase text-slate-300 w-7">VEH</span>
              <div className="flex-1 h-1.5 bg-slate-900 overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${hud.carHpPct < 30 ? 'bg-rose-500' : 'bg-emerald-400'}`}
                  style={{ width: `${Math.max(0, Math.min(100, hud.carHpPct))}%` }}
                />
              </div>
              <span className="font-mono-tab text-[8px] text-slate-200 w-6 text-right">{hud.carHpPct}%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono-tab text-[8px] font-bold uppercase text-orange-300 w-7">FUEL</span>
              <div className="flex-1 h-1.5 bg-slate-900 overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${hud.carFuelPct < 20 ? 'bg-rose-500' : 'bg-orange-400'}`}
                  style={{ width: `${Math.max(0, Math.min(100, hud.carFuelPct))}%` }}
                />
              </div>
              <span className="font-mono-tab text-[8px] text-slate-200 w-6 text-right">{hud.carFuelPct}%</span>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM LEFT ONLY: Clean Minimap (clickable to open Full Map + discreet Phone trigger) */}
      {showMinimap && (
        <div
          data-testid="minimal-hud-map"
          className="fixed bottom-3.5 left-3.5 pointer-events-auto bg-[#090e18]/92 border border-slate-700/90 p-1 shadow-xl"
        >
          <canvas
            ref={mmRef}
            onClick={onOpenMap}
            className="w-[132px] h-[132px] sm:w-[152px] sm:h-[152px] block cursor-pointer"
            title="Click to open full Veyra archipelago map [M]"
          />
          <div className="flex items-center justify-between pt-1 px-0.5 font-mono-tab text-[10px] uppercase tracking-wider text-slate-300">
            <button
              type="button"
              onClick={onOpenMap}
              className="hover:text-sky-300 transition-colors cursor-pointer"
            >
              Map [M]
            </button>
            <button
              type="button"
              onClick={onOpenPhone}
              aria-label="Open Phone"
              className={`flex items-center gap-1 transition-colors cursor-pointer ${
                hasPhoneAlert ? 'text-amber-300 font-bold' : 'text-slate-400 hover:text-amber-300'
              }`}
            >
              <Phone className="w-2.5 h-2.5" />
              <span>[T]</span>
              {hasPhoneAlert && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1 pt-1 mt-1 border-t border-slate-800/90 font-mono-tab text-[9px] uppercase">
            <button
              type="button"
              data-testid="btn-my-car"
              onClick={onSummonMyCar}
              title={`Summon My Car (${hud.myCarName})`}
              className="flex items-center justify-center gap-1 py-1 px-1 bg-[#121c2e] hover:bg-amber-400 hover:text-slate-950 border border-slate-700 hover:border-amber-300 text-amber-300 font-bold transition-colors cursor-pointer"
            >
              <Car className="w-2.5 h-2.5 shrink-0" />
              <span className="truncate">My Car</span>
            </button>
            <button
              type="button"
              data-testid="btn-my-boat"
              onClick={onSummonMyBoat}
              title={`Summon My Boat (${hud.myBoatName})`}
              className="flex items-center justify-center gap-1 py-1 px-1 bg-[#0d1c2b] hover:bg-sky-400 hover:text-slate-950 border border-slate-700 hover:border-sky-300 text-sky-300 font-bold transition-colors cursor-pointer"
            >
              <Anchor className="w-2.5 h-2.5 shrink-0" />
              <span className="truncate">My Boat</span>
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM-CENTER ANIMATED DOCK (Zero Center Pop-Ups — Only Transient Alerts, Boss HP, Captions & Prompts) */}
      <div className="fixed inset-x-0 bottom-3.5 z-20 flex flex-col items-center gap-2 px-4 pointer-events-none">
        {/* Active Alien Boss Health Bar */}
        {hud.activeBoss && isPlaying && (
          <div
            data-testid="boss-hp-bar"
            className="w-full max-w-md bg-[#12091c]/95 border border-fuchsia-500/80 px-4 py-2.5 shadow-2xl animate-dock-in"
          >
            <div className="flex items-center justify-between font-mono-tab text-[10px] uppercase tracking-wider mb-1">
              <span className="flex items-center gap-1.5 text-fuchsia-300 font-bold truncate">
                <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                {hud.activeBoss.name} · {hud.activeBoss.title}
              </span>
              <span className={`shrink-0 ml-2 ${hud.activeBoss.phase >= 2 ? 'text-rose-400 font-bold' : 'text-purple-200'}`}>
                {hud.activeBoss.phase >= 2 ? 'PHASE 2 · OVERDRIVE' : `PHASE ${hud.activeBoss.phase}`} ·{' '}
                {Math.round(hud.activeBoss.hpPct)}%
              </span>
            </div>
            <div className="h-2 bg-slate-950 border border-fuchsia-900 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  hud.activeBoss.phase >= 2 ? 'bg-rose-500' : 'bg-fuchsia-400'
                }`}
                style={{
                  width: `${Math.max(0, Math.min(100, hud.activeBoss.hpPct))}%`
                }}
              />
            </div>
          </div>
        )}

        {/* Active Police Arrest / Pull-Out / Pursuit Alert */}
        {isPlaying && (hud.pullOutPct > 0 || hud.bustPct > 0 || hud.chase?.active) && (
          <div className="w-full max-w-md bg-[#180a10]/95 border border-rose-500/80 px-3.5 py-2 space-y-1.5 shadow-xl animate-dock-in">
            {hud.policeInterceptMsg && (
              <div className="font-mono-tab text-[10px] font-bold uppercase text-rose-300 text-center">
                {hud.policeInterceptMsg}
              </div>
            )}
            {hud.pullOutPct > 0 && (
              <div>
                <div className="flex justify-between font-mono-tab text-[10px] text-amber-300 uppercase font-bold">
                  <span>Door Breach — Pull Out</span>
                  <span>{hud.pullOutPct}%</span>
                </div>
                <div className="h-1.5 bg-slate-900">
                  <div className="h-full bg-amber-400" style={{ width: `${hud.pullOutPct}%` }} />
                </div>
              </div>
            )}
            {hud.bustPct > 0 && (
              <div>
                <div className="flex justify-between font-mono-tab text-[10px] text-rose-400 uppercase font-bold">
                  <span>Arrest Countdown [F Shove]</span>
                  <span>{hud.bustSecsLeft.toFixed(1)}s</span>
                </div>
                <div className="h-1.5 bg-slate-900">
                  <div className="h-full bg-rose-500" style={{ width: `${hud.bustPct}%` }} />
                </div>
              </div>
            )}
            {hud.chase && hud.chase.active && (
              <div className="space-y-1">
                <div className="flex items-center justify-between font-mono-tab text-[10px] uppercase font-bold text-rose-300">
                  <span className="flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    Pursuit · {hud.chase.targetName}
                  </span>
                  <span>
                    {hud.chase.hpPct}% HP · {hud.chase.dist}m
                  </span>
                </div>
                <div className="h-1.5 bg-slate-900">
                  <div className="h-full bg-rose-500" style={{ width: `${hud.chase.hpPct}%` }} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom-Docked Event Banner (Mission Complete / Hidden Checkpoint / Retry — NO Center Pop-Up) */}
        {hud.banner.title && (
          <div
            data-testid="bottom-banner"
            className={`px-5 py-2.5 border text-center max-w-lg shadow-2xl animate-dock-in ${
              hud.banner.tone === 'passed'
                ? 'bg-[#0a1612]/95 border-emerald-400 text-emerald-300'
                : hud.banner.tone === 'checkpoint'
                ? 'bg-[#081520]/95 border-cyan-400 text-cyan-200'
                : 'bg-[#1a0b10]/95 border-rose-500 text-rose-300'
            }`}
          >
            <div className="font-display font-extrabold text-xl sm:text-2xl tracking-[0.1em] uppercase leading-tight">
              {hud.banner.title}
            </div>
            {hud.banner.subtitle && (
              <div className="font-mono-tab text-[11px] text-slate-200 mt-0.5">{hud.banner.subtitle}</div>
            )}
          </div>
        )}

        {/* Bottom Toast Notification */}
        {hud.toast && isPlaying && (
          <div className="bg-[#0a0f1a]/94 border border-amber-400/75 px-3.5 py-1.5 font-mono-tab text-xs text-amber-200 shadow-lg animate-dock-in">
            {hud.toast}
          </div>
        )}

        {/* Active Overhead Speech Bubble SPACE Prompt */}
        {hud.activeBubblePrompt && isPlaying && (
          <div
            data-testid="hud-space-reply"
            className="bg-[#091222]/94 border border-sky-400/80 px-3.5 py-1.5 font-mono-tab text-[11px] font-bold uppercase tracking-wider text-sky-200 shadow-lg animate-dock-in"
          >
            {hud.activeBubblePrompt}
          </div>
        )}

        {/* Bottom Interact Prompt */}
        {hud.prompt && isPlaying && (
          <button
            type="button"
            onClick={onInteract}
            className="pointer-events-auto bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab text-xs font-bold uppercase tracking-wider px-4 py-2 border border-amber-200 shadow-lg cursor-pointer animate-dock-in"
          >
            {hud.prompt}
          </button>
        )}

        {/* Touch controls on coarse pointer / small screens */}
        {isPlaying && (
          <div className="w-full flex items-end justify-between sm:hidden pt-1 pointer-events-auto">
            <div className="grid grid-cols-3 gap-1 w-32 ml-36">
              <div />
              <button
                type="button"
                onTouchStart={() => onTouchKey('w', true)}
                onTouchEnd={() => onTouchKey('w', false)}
                className="h-9 bg-slate-900/90 border border-slate-600 text-slate-100 font-mono-tab text-xs font-bold"
              >
                W
              </button>
              <div />
              <button
                type="button"
                onTouchStart={() => onTouchKey('a', true)}
                onTouchEnd={() => onTouchKey('a', false)}
                className="h-9 bg-slate-900/90 border border-slate-600 text-slate-100 font-mono-tab text-xs font-bold"
              >
                A
              </button>
              <button
                type="button"
                onTouchStart={() => onTouchKey('s', true)}
                onTouchEnd={() => onTouchKey('s', false)}
                className="h-9 bg-slate-900/90 border border-slate-600 text-slate-100 font-mono-tab text-xs font-bold"
              >
                S
              </button>
              <button
                type="button"
                onTouchStart={() => onTouchKey('d', true)}
                onTouchEnd={() => onTouchKey('d', false)}
                className="h-9 bg-slate-900/90 border border-slate-600 text-slate-100 font-mono-tab text-xs font-bold"
              >
                D
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onInteract}
                className="px-2.5 py-2 bg-amber-400 text-slate-950 font-mono-tab text-[11px] font-bold uppercase"
              >
                ACT [E]
              </button>
              <button
                type="button"
                onTouchStart={() => onTouchKey(' ', true)}
                onTouchEnd={() => onTouchKey(' ', false)}
                className="px-2.5 py-2 bg-rose-600 text-white font-mono-tab text-[11px] font-bold uppercase"
              >
                FIRE
              </button>
              <button
                type="button"
                onClick={onPunch}
                className="px-2.5 py-1.5 bg-slate-900/90 border border-amber-500/70 text-amber-300 font-mono-tab text-[10px] uppercase"
              >
                PUNCH
              </button>
              <button
                type="button"
                onClick={hud.inCar ? onRefuel : onCycleWeapon}
                className="px-2.5 py-1.5 bg-slate-900/90 border border-slate-600 text-slate-200 font-mono-tab text-[10px] uppercase"
              >
                {hud.inCar ? 'FUEL' : 'GUN'}
              </button>
              <button
                type="button"
                onClick={onUseMedkit}
                className="col-span-2 px-2.5 py-1.5 bg-slate-900/90 border border-slate-600 text-emerald-300 font-mono-tab text-[10px] uppercase"
              >
                HEAL [H]
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
