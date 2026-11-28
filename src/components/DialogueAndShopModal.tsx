import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  Anchor,
  Bike,
  Car,
  CheckCircle2,
  Crosshair,
  DollarSign,
  Flag,
  Fuel,
  LogOut,
  RotateCcw,
  ShieldAlert,
  TrainFront,
  Wrench,
  X
} from 'lucide-react';
import { CHAPTER_NAMES, CHAR_BY_ID } from '../game/data/characters';
import { computeVehicleSellPrice, GARAGE_MODS, PAINT_SWATCHES, VEHICLE_MODELS } from '../game/data/vehicles';
import type { ActiveModalPayload, ZeroHourEngine } from '../game/engine';
import {
  computeSpeechBalloonPosition,
  FOODS,
  resolveMissionDialogueSpeaker,
  WEAPONS
} from '../game/rules';
import type { DialogueReplyChoice } from '../game/types';

interface AnchoredSpeechBalloonProps {
  engine: ZeroHourEngine;
  speakerId?: string;
  fallbackCharId?: string;
  accentColor: string;
  testId: string;
  maxWidthClass?: string;
  children: ReactNode;
}

function AnchoredSpeechBalloon({
  engine,
  speakerId,
  fallbackCharId,
  accentColor,
  testId,
  maxWidthClass = 'max-w-[390px]',
  children
}: AnchoredSpeechBalloonProps) {
  const balloonRef = useRef<HTMLDivElement | null>(null);
  const [layout, setLayout] = useState(() => {
    const anchor = engine.getDialogueSpeakerAnchor(speakerId, fallbackCharId);
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
    return computeSpeechBalloonPosition(anchor.x, anchor.y, 356, 150, vw, vh);
  });

  useLayoutEffect(() => {
    let raf = 0;
    const syncPos = () => {
      const el = balloonRef.current;
      const bw = el ? el.offsetWidth : 356;
      const bh = el ? el.offsetHeight : 150;
      const anchor = engine.getDialogueSpeakerAnchor(speakerId, fallbackCharId);
      const next = computeSpeechBalloonPosition(
        anchor.x,
        anchor.y,
        bw,
        bh,
        window.innerWidth,
        window.innerHeight
      );
      setLayout((prev) =>
        prev.left === next.left &&
        prev.top === next.top &&
        prev.tailOffsetX === next.tailOffsetX &&
        prev.flippedBelow === next.flippedBelow
          ? prev
          : next
      );
      raf = requestAnimationFrame(syncPos);
    };
    syncPos();
    return () => cancelAnimationFrame(raf);
  }, [engine, speakerId, fallbackCharId]);

  return (
    <div className="fixed inset-0 z-30 pointer-events-none">
      <div
        ref={balloonRef}
        data-testid={testId}
        style={{
          left: `${layout.left}px`,
          top: `${layout.top}px`,
          borderColor: accentColor
        }}
        className={`pointer-events-auto fixed w-[min(92vw,390px)] ${maxWidthClass} rounded-2xl bg-[#090f1d]/96 border-2 text-slate-100 shadow-[0_14px_38px_rgba(0,0,0,0.72)] transition-[left,top] duration-150 ease-out`}
      >
        {children}
        {/* Speech Balloon Pointer Tail aimed directly at the active speaker's head */}
        {layout.flippedBelow ? (
          <svg
            aria-hidden="true"
            width="22"
            height="13"
            viewBox="0 0 22 13"
            style={{ left: `${layout.tailOffsetX - 11}px` }}
            className="absolute -top-[13px] pointer-events-none overflow-visible"
          >
            <path d="M1 13 L11 1 L21 13 Z" fill="#090f1d" />
            <path d="M1 13 L11 1 L21 13" fill="none" stroke={accentColor} strokeWidth="2" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            width="22"
            height="13"
            viewBox="0 0 22 13"
            style={{ left: `${layout.tailOffsetX - 11}px` }}
            className="absolute -bottom-[13px] pointer-events-none overflow-visible"
          >
            <path d="M1 0 L11 12 L21 0 Z" fill="#090f1d" />
            <path d="M1 0 L11 12 L21 0" fill="none" stroke={accentColor} strokeWidth="2" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </div>
  );
}

interface DialogueAndShopModalProps {
  engine: ZeroHourEngine;
  modal: ActiveModalPayload;
  onClose: () => void;
}

export function DialogueAndShopModal({ engine, modal, onClose }: DialogueAndShopModalProps) {
  const [lineIdx, setLineIdx] = useState(0);
  const [pickedChoice, setPickedChoice] = useState<DialogueReplyChoice | null>(null);
  const [choiceStage, setChoiceStage] = useState<'none' | 'arin' | 'reply'>('none');
  const [garageTab, setGarageTab] = useState<'tune' | 'bikes' | 'cars'>('tune');
  const [dealerTab, setDealerTab] = useState<'sell' | 'cars' | 'bikes' | 'boats'>('sell');

  useEffect(() => {
    setLineIdx(0);
    setPickedChoice(null);
    setChoiceStage('none');
  }, [modal.kind, modal.title, modal.lines]);

  // Keyboard support for Speech Balloon dialogues & choices (SPACE / Enter to advance, 1-3 to reply)
  useEffect(() => {
    if (modal.kind === 'dialogue' && modal.lines && modal.lines.length > 0) {
      const onKey = (e: KeyboardEvent) => {
        if (e.repeat) return;
        const k = e.key.toLowerCase();
        const cur = modal.lines![Math.min(lineIdx, modal.lines!.length - 1)];
        const isLast = lineIdx >= modal.lines!.length - 1;
        const hasPendingChoices = Boolean(cur.choices && cur.choices.length > 0 && choiceStage === 'none');

        if (hasPendingChoices && cur.choices) {
          const n = Number(k);
          if (n >= 1 && n <= cur.choices.length) {
            e.preventDefault();
            const ch = cur.choices[n - 1];
            if (ch.repDelta) engine.applyDialogueChoiceRep(ch.repDelta);
            setPickedChoice(ch);
            setChoiceStage('arin');
          }
          return;
        }

        if (k === ' ' || k === 'enter') {
          e.preventDefault();
          if (choiceStage === 'arin') {
            setChoiceStage('reply');
            return;
          }
          setPickedChoice(null);
          setChoiceStage('none');
          if (!isLast) {
            setLineIdx((i) => i + 1);
          } else {
            const cb = modal.onComplete;
            onClose();
            if (cb) cb();
          }
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }

    if (modal.kind === 'choice' && modal.choice) {
      const onKey = (e: KeyboardEvent) => {
        if (e.repeat) return;
        const n = Number(e.key);
        if (n >= 1 && n <= modal.choice!.opts.length) {
          e.preventDefault();
          engine.pickChoiceOption(n - 1);
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
  }, [modal, lineIdx, choiceStage, engine, onClose]);

  if (modal.kind === 'none' || modal.kind === 'paper') return null;

  /* ---------- 0. GTA-STYLE MISSION FAILED (DEFAULT CHECKPOINT RETRY) ---------- */
  if (modal.kind === 'mission_failed' && modal.failInfo) {
    const info = modal.failInfo;
    return (
      <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/35 p-3 sm:p-6 animate-fade-in">
        <div className="w-full max-w-[560px] bg-[#0b101a]/96 border-2 border-rose-500 text-slate-100 shadow-2xl animate-dock-in">
          <div className="px-6 py-4 bg-[#140a10] border-b border-rose-900/70">
            <div className="flex items-center gap-2 font-mono-tab text-[11px] uppercase tracking-widest text-rose-400">
              <ShieldAlert className="w-4 h-4" />
              Mission Failed
            </div>
            <h2 className="font-display font-extrabold text-3xl uppercase tracking-wide text-white mt-1">
              {info.missionTitle}
            </h2>
            <p className="text-sm text-rose-200 mt-1">{info.reason}</p>
          </div>

          <div className="px-6 py-5 space-y-4">
            <div className="p-3.5 bg-[#111929] border border-amber-400/50 space-y-1">
              <div className="font-mono-tab text-[10px] uppercase tracking-widest text-amber-400 font-bold">
                Active Checkpoint · Step {info.checkpointIndex + 1} / {info.stepTotal}
              </div>
              <div className="text-sm font-medium text-slate-100">{info.stepText}</div>
              <div className="text-xs text-slate-400">
                Earlier completed objectives stay done. This stage resets cleanly with full health and armor.
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                autoFocus
                onClick={() => engine.restartCurrentMission(false)}
                className="w-full flex items-center justify-between px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-lg uppercase tracking-wider cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4" />
                  Retry from Checkpoint
                </span>
                <span className="font-mono-tab text-[11px] font-bold bg-slate-950/15 px-2 py-0.5">
                  ENTER
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => engine.restartCurrentMission(true)}
                  className="px-4 py-2.5 bg-[#121a2a] hover:bg-[#19253b] border border-slate-700 text-slate-200 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                >
                  Restart Mission (Step 1)
                </button>
                <button
                  type="button"
                  onClick={() => engine.exitActiveMission()}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-500/60 text-slate-300 hover:text-rose-200 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Exit Mission
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 1. IN-WORLD MISSION SPEECH BALLOON (Replaces bottom dialogue box!) ---------- */
  if (modal.kind === 'dialogue' && modal.lines && modal.lines.length > 0) {
    const cur = modal.lines[Math.min(lineIdx, modal.lines.length - 1)];
    const isLast = lineIdx >= modal.lines.length - 1;
    const resolved = resolveMissionDialogueSpeaker(cur, choiceStage, pickedChoice);
    const speaker = CHAR_BY_ID[resolved.speakerId];
    const accentColor =
      resolved.speakerId === 'arin' ? '#38bdf8' : speaker?.color || '#f5b942';

    const advanceToNextLine = () => {
      setPickedChoice(null);
      setChoiceStage('none');
      if (!isLast) {
        setLineIdx((i) => i + 1);
      } else {
        const cb = modal.onComplete;
        onClose();
        if (cb) cb();
      }
    };

    const handleNext = () => {
      if (choiceStage === 'arin') {
        setChoiceStage('reply');
        return;
      }
      advanceToNextLine();
    };

    const handleSelectChoice = (ch: DialogueReplyChoice) => {
      if (ch.repDelta) {
        engine.applyDialogueChoiceRep(ch.repDelta);
      }
      setPickedChoice(ch);
      setChoiceStage('arin');
    };

    return (
      <AnchoredSpeechBalloon
        engine={engine}
        speakerId={resolved.anchorSpeakerId}
        fallbackCharId={modal.whoId}
        accentColor={accentColor}
        testId="mission-speech-balloon"
      >
        <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2 border-b border-slate-800/80">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
              style={{ backgroundColor: accentColor }}
            />
            <span
              className="font-mono-tab font-bold text-xs tracking-wider uppercase truncate"
              style={{ color: accentColor }}
            >
              {resolved.speakerName}
            </span>
          </div>
          <span className="font-mono-tab text-[10px] text-slate-400 shrink-0">
            {lineIdx + 1} / {modal.lines.length}
          </span>
        </div>

        <div className="px-4 py-3 text-[13px] sm:text-sm text-slate-100 leading-snug">
          “{resolved.text}”
        </div>

        {resolved.hasPendingChoices && cur.choices ? (
          <div className="px-3.5 pb-3 pt-1 space-y-1.5 border-t border-slate-800/70">
            <div className="font-mono-tab text-[9px] uppercase tracking-widest text-sky-300 pt-1">
              Arin&apos;s Reply [1–{cur.choices.length}]
            </div>
            {cur.choices.map((ch, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectChoice(ch)}
                className="w-full text-left px-3 py-2 rounded-xl bg-[#111a2d] hover:bg-sky-400 hover:text-slate-950 border border-slate-700/90 hover:border-sky-300 transition-colors cursor-pointer group"
              >
                <div className="font-mono-tab text-[11px] font-bold uppercase tracking-wide text-sky-300 group-hover:text-slate-950">
                  {idx + 1}. {ch.label}
                </div>
                <div className="text-[11px] text-slate-300 group-hover:text-slate-900 mt-0.5 line-clamp-2">
                  “{ch.arinLine}”
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="px-4 pb-2.5 pt-1.5 flex items-center justify-between gap-2 border-t border-slate-800/60">
            <span className="font-mono-tab text-[9px] uppercase tracking-wider text-slate-400">
              [SPACE] {choiceStage === 'arin' ? 'Hear Reply' : isLast ? 'Finish' : 'Next'}
            </span>
            <button
              type="button"
              data-testid="balloon-next-btn"
              onClick={handleNext}
              className="px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab font-bold text-[10px] tracking-wider uppercase cursor-pointer transition-colors"
            >
              {choiceStage === 'arin' ? 'Hear Reply' : isLast ? 'Continue' : 'Next'}
            </button>
          </div>
        )}
      </AnchoredSpeechBalloon>
    );
  }

  /* ---------- 2. MISSION BRIEFING / OFFER AS SPEECH BALLOON ---------- */
  if (modal.kind === 'mission_offer' && modal.missionDef) {
    const def = modal.missionDef;
    const giver = CHAR_BY_ID[def.who];
    const accentColor = giver?.color || '#fbbf24';
    return (
      <AnchoredSpeechBalloon
        engine={engine}
        speakerId={def.who}
        fallbackCharId="arin"
        accentColor={accentColor}
        testId="mission-offer-balloon"
        maxWidthClass="max-w-[420px]"
      >
        <div className="px-4 pt-3 pb-2 border-b border-slate-800/80 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono-tab text-[9px] uppercase tracking-widest text-amber-400">
              Ep. {def.num} · {CHAPTER_NAMES[def.chap]}
            </div>
            <h2 className="font-display font-extrabold text-xl uppercase tracking-wide text-white leading-tight mt-0.5">
              {def.title}
            </h2>
            <div className="font-mono-tab text-[10px] text-slate-400 mt-0.5">
              {giver?.name || def.who} · Payout ${def.reward.toLocaleString()}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close briefing"
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2.5 space-y-1.5 text-xs text-slate-200 leading-snug max-h-48 overflow-y-auto">
          <p className="text-amber-200 font-medium">“{def.summary}”</p>
          {def.briefing.map((line, i) => (
            <p key={i} className="text-slate-300">
              {line}
            </p>
          ))}
        </div>

        <div className="px-4 pb-3 pt-2 border-t border-slate-800/70 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono-tab text-[10px] uppercase cursor-pointer"
          >
            Later
          </button>
          <button
            type="button"
            onClick={() => engine.acceptNextMission(def)}
            className="px-4 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab font-bold text-[10px] uppercase tracking-wider cursor-pointer"
          >
            Start Ep. {def.num}
          </button>
        </div>
      </AnchoredSpeechBalloon>
    );
  }

  /* ---------- 3. BRANCHING STORY CHOICE AS SPEECH BALLOON ---------- */
  if (modal.kind === 'choice' && modal.choice) {
    return (
      <AnchoredSpeechBalloon
        engine={engine}
        speakerId="arin"
        fallbackCharId={modal.whoId}
        accentColor="#38bdf8"
        testId="mission-choice-balloon"
        maxWidthClass="max-w-[420px]"
      >
        <div className="px-4 pt-3 pb-2 border-b border-slate-800/80">
          <div className="font-mono-tab text-[9px] uppercase tracking-widest text-sky-300">
            Arin Vale · Critical Decision
          </div>
          <h2 className="font-display font-extrabold text-xl uppercase tracking-wide text-white leading-tight mt-0.5">
            {modal.choice.title}
          </h2>
        </div>
        <div className="px-4 py-2.5 space-y-2">
          <p className="text-xs text-slate-200 leading-snug">“{modal.choice.text}”</p>
          <div className="space-y-1.5 pt-0.5">
            {modal.choice.opts.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => engine.pickChoiceOption(idx)}
                className="w-full text-left px-3 py-2 rounded-xl bg-[#111a2d] hover:bg-sky-400 hover:text-slate-950 border border-slate-700 hover:border-sky-300 cursor-pointer transition-colors group"
              >
                <div className="font-mono-tab text-[11px] font-bold uppercase tracking-wide text-sky-300 group-hover:text-slate-950">
                  {idx + 1}. {opt.label}
                </div>
                <div className="text-[11px] text-slate-300 group-hover:text-slate-900 mt-0.5 leading-snug">
                  {opt.detail}
                </div>
              </button>
            ))}
          </div>
        </div>
      </AnchoredSpeechBalloon>
    );
  }

  /* ---------- 4. VEYRA AUTO EXCHANGE (SELL & BUY CARS / BIKES / BOATS) ---------- */
  if (modal.kind === 'dealer') {
    const poi = modal.poi;
    const nearbyRide = engine.getNearbySellableVehicle();
    const nearbySpec = nearbyRide ? VEHICLE_MODELS[nearbyRide.m] : null;
    const nearbyPayout = nearbyRide ? computeVehicleSellPrice(nearbyRide) : 0;
    const ownedKeys = Object.keys(engine.pl.fleet);
    const allBuyable = Object.values(VEHICLE_MODELS).filter((v) => v.price > 0);
    const buyCars = allBuyable.filter((v) => !v.isBike && !v.isBoat);
    const buyBikes = allBuyable.filter((v) => v.isBike);
    const buyBoats = allBuyable.filter((v) => v.isBoat);

    return (
      <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/45 p-3 sm:p-5 animate-fade-in">
        <div className="w-full max-w-[680px] max-h-[82vh] flex flex-col bg-[#0c121e]/98 border-2 border-emerald-500/70 text-slate-100 shadow-2xl animate-dock-in">
          <div className="px-5 py-3.5 bg-[#080c14] border-b border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="font-display font-extrabold text-2xl uppercase tracking-wide text-emerald-300">
                Veyra Auto Exchange · Buy &amp; Sell
              </h2>
              <div className="font-mono-tab text-[11px] text-slate-400">
                Cash: <span className="text-emerald-400 font-bold">${engine.pl.cash.toLocaleString()}</span> · Vehicles
                Sold: {engine.stats.carsSold}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close auto exchange"
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-4 border-b border-slate-800 bg-[#090e18] font-mono-tab text-xs uppercase">
            {[
              { id: 'sell' as const, label: 'Sell Ride', icon: DollarSign },
              { id: 'cars' as const, label: `Cars (${buyCars.length})`, icon: Car },
              { id: 'bikes' as const, label: `Bikes (${buyBikes.length})`, icon: Bike },
              { id: 'boats' as const, label: `Boats (${buyBoats.length})`, icon: Anchor }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDealerTab(t.id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 border-b-2 cursor-pointer ${
                    dealerTab === t.id
                      ? 'border-emerald-400 text-emerald-300 bg-slate-900'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {dealerTab === 'sell' && (
              <>
                <div className="p-4 bg-[#111929] border border-emerald-500/40 space-y-2.5">
                  <div className="font-mono-tab text-[10px] uppercase tracking-wider text-emerald-300 font-bold">
                    Appraisal Bay — Parked / Active Vehicle
                  </div>
                  {nearbyRide && nearbySpec ? (
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold text-base text-white">
                          {nearbySpec.name}{' '}
                          <span className="font-mono-tab text-[10px] uppercase text-slate-400">
                            ({nearbySpec.cls})
                          </span>
                        </div>
                        <div className="font-mono-tab text-[11px] text-slate-400">
                          Hull {Math.round((nearbyRide.hp / Math.max(1, nearbyRide.maxhp)) * 100)}% · Tank{' '}
                          {Math.round((nearbyRide.fuel / Math.max(1, nearbyRide.maxFuel)) * 100)}% ·{' '}
                          {nearbyRide.owned ? 'Owned Title' : 'Street Resale'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => engine.dealerAction('sell_current', poi)}
                        className="shrink-0 px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                      >
                        Sell · +${nearbyPayout.toLocaleString()}
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-300">
                      Drive or park any car, bike, or truck right outside Veyra Auto Exchange to appraise and sell it on the spot.
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="font-mono-tab text-[10px] uppercase tracking-wider text-slate-400">
                    Your Owned Fleet Titles ({ownedKeys.length})
                  </div>
                  {ownedKeys.length === 0 ? (
                    <div className="p-3 bg-[#090d16] border border-slate-800 text-xs text-slate-400">
                      You don&apos;t hold any owned titles yet. Buy cars, bikes, or boats from the showroom tabs.
                    </div>
                  ) : (
                    ownedKeys.map((k) => {
                      const spec = VEHICLE_MODELS[k];
                      if (!spec) return null;
                      const payout = computeVehicleSellPrice({
                        m: k,
                        hp: spec.hp,
                        maxhp: spec.hp,
                        mods: engine.pl.fleet[k],
                        owned: true
                      });
                      return (
                        <div
                          key={k}
                          className="flex items-center justify-between gap-3 p-3 bg-[#111929] border border-slate-700/80"
                        >
                          <div>
                            <div className="font-semibold text-sm text-white">{spec.name}</div>
                            <div className="font-mono-tab text-[10px] text-slate-400 uppercase">{spec.cls}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => engine.dealerAction(`sell_fleet:${k}`, poi)}
                            className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                          >
                            Sell Title · +${payout.toLocaleString()}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}

            {dealerTab !== 'sell' && (
              <div className="space-y-2">
                {(dealerTab === 'cars' ? buyCars : dealerTab === 'bikes' ? buyBikes : buyBoats).map((spec) => {
                  const owned = !!engine.pl.fleet[spec.key];
                  return (
                    <div
                      key={spec.key}
                      className="flex items-center justify-between gap-3 p-3 bg-[#111929] border border-slate-700/80"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 inline-block border border-white/30 shrink-0"
                            style={{ backgroundColor: spec.col }}
                          />
                          <span className="font-semibold text-sm text-white">{spec.name}</span>
                          <span className="font-mono-tab text-[10px] text-sky-400 uppercase">{spec.cls}</span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{spec.desc}</div>
                        <div className="font-mono-tab text-[10px] text-slate-400 mt-1">
                          Top {Math.round(spec.top * 0.42)} km/h · Hull {spec.hp} · Tank {spec.fuelCap}L
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => engine.dealerAction(`buy:${spec.key}`, poi)}
                        className="shrink-0 px-3 py-1.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                      >
                        {owned ? 'Buy Extra' : 'Own'} · ${spec.price.toLocaleString()}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 5. FUEL STATION & PORTABLE JERRYCANS ---------- */
  if (modal.kind === 'fuel') {
    const poi = modal.poi;
    const nearbyRide = engine.getNearbySellableVehicle();
    const nearbySpec = nearbyRide ? VEHICLE_MODELS[nearbyRide.m] : null;
    const missing = nearbyRide ? Math.max(0, nearbyRide.maxFuel - nearbyRide.fuel) : 0;
    const fillCost = missing >= 2 ? Math.max(8, Math.ceil(missing * 0.55)) : 0;

    return (
      <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/40 p-3 sm:p-5 animate-fade-in">
        <div className="w-full max-w-[520px] bg-[#0c121e]/98 border-2 border-amber-400/80 text-slate-100 shadow-2xl animate-dock-in">
          <div className="px-5 py-3.5 bg-[#080c14] border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Fuel className="w-5 h-5 text-amber-400" />
              <div>
                <h2 className="font-display font-extrabold text-2xl uppercase tracking-wide text-amber-300">
                  {poi?.name || 'Fuel Station'}
                </h2>
                <div className="font-mono-tab text-[11px] text-slate-400">
                  Cash: <span className="text-emerald-400 font-bold">${engine.pl.cash.toLocaleString()}</span> ·
                  Jerrycans: {engine.pl.jerrycans}/3
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close fuel pump"
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 space-y-3">
            <div className="p-3.5 bg-[#111929] border border-slate-700/80 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm text-white">
                  {nearbySpec ? `Fill Tank · ${nearbySpec.name}` : 'No Vehicle at Pump'}
                </div>
                <div className="font-mono-tab text-[11px] text-slate-400">
                  {nearbyRide
                    ? `Current Fuel: ${Math.round((nearbyRide.fuel / Math.max(1, nearbyRide.maxFuel)) * 100)}%`
                    : 'Pull any car, motorcycle, or boat up to the pump'}
                </div>
              </div>
              <button
                type="button"
                disabled={!nearbyRide || fillCost <= 0}
                onClick={() => engine.fuelAction('fill', poi)}
                className="shrink-0 px-3.5 py-2 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
              >
                {!nearbyRide ? 'No Ride' : fillCost <= 0 ? 'Full' : `Fill · $${fillCost}`}
              </button>
            </div>

            <div className="p-3.5 bg-[#111929] border border-slate-700/80 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm text-white">Portable Jerrycan (+55% Fuel)</div>
                <div className="font-mono-tab text-[11px] text-slate-400">
                  Carrying {engine.pl.jerrycans}/3 · Press [G] anytime to pour into a dry ride
                </div>
              </div>
              <button
                type="button"
                disabled={engine.pl.jerrycans >= 3}
                onClick={() => engine.fuelAction('jerrycan', poi)}
                className="shrink-0 px-3.5 py-2 bg-sky-400 hover:bg-sky-300 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
              >
                {engine.pl.jerrycans >= 3 ? 'MAX 3/3' : 'Buy · $35'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 6. SHOPS & SAFEHOUSE ---------- */
  if (modal.kind === 'shop' && modal.poi) {
    const poi = modal.poi;
    const cash = engine.pl.cash;
    const healCost = Math.ceil((100 - engine.pl.hp) * 0.8);
    const canRob = poi.type === 'gun' || poi.type === 'food' || poi.type === 'store' || poi.type === 'pawn';

    return (
      <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/45 p-3 sm:p-5 animate-fade-in">
        <div className="w-full max-w-[580px] max-h-[80vh] flex flex-col bg-[#0c121e]/98 border-2 border-slate-600 text-slate-100 shadow-2xl animate-dock-in">
          <div className="px-5 py-3.5 bg-[#080c14] border-b border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="font-display font-extrabold text-2xl uppercase tracking-wide text-amber-300">
                {poi.name}
              </h2>
              <div className="font-mono-tab text-[11px] text-slate-400">
                Cash: <span className="text-emerald-400 font-bold">${cash.toLocaleString()}</span> · HP{' '}
                {Math.round(engine.pl.hp)} · Armor {Math.round(engine.pl.armor)} · Stamina {Math.round(engine.pl.hunger)}%
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shop"
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-2.5">
            {poi.type === 'gun' && (
              <>
                {WEAPONS.filter((w) => !w.melee).map((w) => {
                  const owned = !!engine.pl.guns[w.id];
                  const ammo = engine.pl.ammo[w.id] || 0;
                  return (
                    <div
                      key={w.id}
                      className="flex items-center justify-between gap-3 p-3 bg-[#111929] border border-slate-700/80"
                    >
                      <div>
                        <div className="font-semibold text-sm text-white">
                          {w.name}{' '}
                          <span className="font-mono-tab text-[10px] text-amber-400 uppercase ml-1">
                            {w.role}
                          </span>
                        </div>
                        <div className="font-mono-tab text-[11px] text-slate-400">
                          DMG {w.dmg}
                          {w.pellets > 1 ? `x${w.pellets}` : ''} · Range {w.range} · Ammo {owned ? `${ammo}/${w.max}` : 'Not owned'}
                        </div>
                      </div>
                      {owned ? (
                        <button
                          type="button"
                          onClick={() => engine.buyShopItem(`a_${w.id}`, poi)}
                          className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                        >
                          +{w.pack} Ammo · ${w.packPrice}
                        </button>
                      ) : w.alienOnly ? (
                        <span className="shrink-0 px-2.5 py-1.5 bg-[#1c1029] border border-purple-400/60 text-purple-200 font-mono-tab text-[10px] font-bold uppercase tracking-wider">
                          Sector-0 Floor 5 Only
                        </span>
                      ) : w.militaryOnly ? (
                        <span className="shrink-0 px-2.5 py-1.5 bg-[#1b2419] border border-lime-500/50 text-lime-300 font-mono-tab text-[10px] font-bold uppercase tracking-wider">
                          Fort Morrow Loot Only
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => engine.buyShopItem(`g_${w.id}`, poi)}
                          className="px-3 py-1.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                        >
                          Buy · ${w.price}
                        </button>
                      )}
                    </div>
                  );
                })}
                <div className="flex items-center justify-between p-3 bg-[#111929] border border-slate-700/80">
                  <div>
                    <div className="font-semibold text-sm">Kevlar Armor Vest (+50 Armor)</div>
                    <div className="font-mono-tab text-[11px] text-slate-400">Absorbs incoming gunfire</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => engine.buyShopItem('armor', poi)}
                    className="px-3 py-1.5 bg-sky-400 hover:bg-sky-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                  >
                    Buy · $140
                  </button>
                </div>
              </>
            )}

            {poi.type === 'food' &&
              FOODS.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between p-3 bg-[#111929] border border-slate-700/80"
                >
                  <div>
                    <div className="font-semibold text-sm">{f.name}</div>
                    <div className="font-mono-tab text-[11px] text-slate-400">
                      +{f.hun} Stamina · +{f.hp} HP
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => engine.buyShopItem(f.id, poi)}
                    className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                  >
                    Eat · ${f.price}
                  </button>
                </div>
              ))}

            {poi.type === 'clinic' && (
              <>
                <div className="flex items-center justify-between p-3 bg-[#111929] border border-slate-700/80">
                  <div>
                    <div className="font-semibold text-sm">Full Trauma Patch</div>
                    <div className="font-mono-tab text-[11px] text-slate-400">Restore HP to 100%</div>
                  </div>
                  <button
                    type="button"
                    disabled={healCost <= 0}
                    onClick={() => engine.buyShopItem('heal', poi)}
                    className="px-3 py-1.5 bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                  >
                    {healCost <= 0 ? 'Full HP' : `Heal · $${healCost}`}
                  </button>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#111929] border border-slate-700/80">
                  <div>
                    <div className="font-semibold text-sm">Field Medkit ({engine.pl.kits}/5)</div>
                    <div className="font-mono-tab text-[11px] text-slate-400">Press [H] anytime to heal +45 HP</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => engine.buyShopItem('kit', poi)}
                    className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                  >
                    Buy · $60
                  </button>
                </div>
              </>
            )}

            {(poi.type === 'store' || poi.type === 'pawn') && (
              <>
                <div className="flex items-center justify-between p-3 bg-[#111929] border border-slate-700/80">
                  <div>
                    <div className="font-semibold text-sm">Energy Bar &amp; Coffee</div>
                    <div className="font-mono-tab text-[11px] text-slate-400">+18 Stamina</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => engine.buyShopItem('bar', poi)}
                    className="px-3 py-1.5 bg-amber-400 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                  >
                    Buy · $4
                  </button>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#111929] border border-slate-700/80">
                  <div>
                    <div className="font-semibold text-sm">Field Medkit ({engine.pl.kits}/5)</div>
                    <div className="font-mono-tab text-[11px] text-slate-400">Use with [H]</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => engine.buyShopItem('kit', poi)}
                    className="px-3 py-1.5 bg-amber-400 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                  >
                    Buy · $60
                  </button>
                </div>
              </>
            )}

            {poi.type === 'hide' && (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-300">
                  Mira&apos;s back-bay couch and workbench. Rest 6 hours to recover full health, advance the day-night clock, and save your progress cleanly.
                </p>
                <button
                  type="button"
                  onClick={() => engine.buyShopItem('couch', poi)}
                  className="w-full py-2.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display font-bold text-lg uppercase tracking-wider cursor-pointer"
                >
                  Rest (+6h) &amp; Recover Health (Free)
                </button>
              </div>
            )}

            {canRob && (
              <div className="pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => engine.buyShopItem('rob', poi)}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-rose-950/70 hover:bg-rose-900 border border-rose-500/70 text-rose-200 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Hold Up Till (High Heat · 2 Wanted Stars)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 7. JUNO'S GARAGE, MOTORCYCLES & SHOWROOM ---------- */
  if (modal.kind === 'garage') {
    const poi = modal.poi;
    const car = engine.pl.car;
    const allBuyable = Object.values(VEHICLE_MODELS).filter((v) => v.price > 0 && !v.isBoat);
    const bikes = allBuyable.filter((v) => v.isBike);
    const cars = allBuyable.filter((v) => !v.isBike);

    return (
      <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/45 p-3 sm:p-5 animate-fade-in">
        <div className="w-full max-w-[680px] max-h-[82vh] flex flex-col bg-[#0c121e]/98 border-2 border-slate-600 text-slate-100 shadow-2xl animate-dock-in">
          <div className="px-5 py-3.5 bg-[#080c14] border-b border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="font-display font-extrabold text-2xl uppercase tracking-wide text-amber-300">
                Juno&apos;s Customs &amp; Bike Showroom
              </h2>
              <div className="font-mono-tab text-[11px] text-slate-400">
                Cash: <span className="text-emerald-400 font-bold">${engine.pl.cash.toLocaleString()}</span> ·{' '}
                {car ? `Active Ride: ${VEHICLE_MODELS[car.m]?.name}` : 'On foot — buy or pull a ride to the curb'}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close garage"
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-3 border-b border-slate-800 bg-[#090e18] font-mono-tab text-xs uppercase">
            {[
              { id: 'tune' as const, label: 'Tune Active', icon: Wrench },
              { id: 'bikes' as const, label: `Bikes (${bikes.length})`, icon: Bike },
              { id: 'cars' as const, label: `Cars (${cars.length})`, icon: Car }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setGarageTab(t.id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 border-b-2 cursor-pointer ${
                    garageTab === t.id
                      ? 'border-amber-400 text-amber-300 bg-slate-900'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {garageTab === 'tune' && (
              <>
                {!car ? (
                  <div className="p-4 bg-[#111929] border border-slate-700 text-xs text-slate-300">
                    Drive any car or motorcycle into Juno&apos;s bay to tune engine, armor, tires, brakes, paint, or plates — or switch to the Bikes / Cars tabs to buy or pull out a ride!
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => engine.garageAction('repair', poi)}
                        className="px-3.5 py-2 bg-emerald-400 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                      >
                        Repair (${Math.ceil((car.maxhp - car.hp) * 3.5)})
                      </button>
                      <button
                        type="button"
                        onClick={() => engine.garageAction('plate', poi)}
                        className="px-3.5 py-2 bg-sky-400 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                      >
                        Swap Plate · $80 (-Heat)
                      </button>
                      <button
                        type="button"
                        onClick={() => engine.garageAction('save', poi)}
                        className="px-3.5 py-2 bg-amber-400 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                      >
                        Save Build to Fleet
                      </button>
                    </div>

                    <div className="space-y-2">
                      {GARAGE_MODS.map((m) => {
                        const lv = Number(car.mods[m.k]) || 0;
                        const maxed = lv >= m.max;
                        return (
                          <div
                            key={m.k}
                            className="flex items-center justify-between gap-2 p-2.5 bg-[#111929] border border-slate-700/80"
                          >
                            <div>
                              <div className="text-sm font-semibold">
                                {m.name}{' '}
                                <span className="font-mono-tab text-[10px] text-amber-400">
                                  Lv {lv}/{m.max}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400">{m.sub}</div>
                            </div>
                            <button
                              type="button"
                              disabled={maxed}
                              onClick={() => engine.garageAction(`mod:${m.k}`, poi)}
                              className="px-3 py-1.5 bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                            >
                              {maxed ? 'MAX' : `$${m.price(lv)}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div>
                      <div className="font-mono-tab text-[10px] uppercase text-slate-400 mb-1.5">
                        Respray ($150)
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {PAINT_SWATCHES.map(([label, hex]) => (
                          <button
                            key={label}
                            type="button"
                            onClick={() => engine.garageAction(`paint:${hex}`, poi)}
                            className="flex items-center gap-2 p-2 bg-[#111929] hover:border-amber-400 border border-slate-700 text-xs cursor-pointer"
                          >
                            <span className="w-3.5 h-3.5 inline-block border border-white/30" style={{ backgroundColor: hex }} />
                            <span className="truncate">{label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            {(garageTab === 'bikes' || garageTab === 'cars') && (
              <div className="space-y-2">
                {(garageTab === 'bikes' ? bikes : cars).map((spec) => {
                  const owned = !!engine.pl.fleet[spec.key];
                  return (
                    <div
                      key={spec.key}
                      className="flex items-center justify-between gap-3 p-3 bg-[#111929] border border-slate-700/80"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 inline-block border border-white/30 shrink-0"
                            style={{ backgroundColor: spec.col }}
                          />
                          <span className="font-semibold text-sm text-white">{spec.name}</span>
                          <span className="font-mono-tab text-[10px] text-sky-400 uppercase">{spec.cls}</span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{spec.desc}</div>
                        <div className="font-mono-tab text-[10px] text-slate-400 mt-1">
                          Top {Math.round(spec.top * 0.42)} km/h · Armor {spec.hp} HP
                        </div>
                      </div>
                      {owned ? (
                        <button
                          type="button"
                          onClick={() => {
                            engine.garageAction(`out:${spec.key}`, poi);
                            onClose();
                          }}
                          className="shrink-0 px-3 py-1.5 bg-sky-400 hover:bg-sky-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                        >
                          Pull Out
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => engine.garageAction(`buy:${spec.key}`, poi)}
                          className="shrink-0 px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                        >
                          Buy · ${spec.price.toLocaleString()}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 7B. ARIN'S 6-BAY PERSONAL GARAGE ---------- */
  if (modal.kind === 'garage_home') {
    const stored = engine.storedVehicles;
    const nearbyRide = engine.getNearbySellableVehicle();
    const nearbySpec = nearbyRide ? VEHICLE_MODELS[nearbyRide.m] : null;
    return (
      <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/45 p-3 sm:p-5 animate-fade-in">
        <div className="w-full max-w-[660px] max-h-[82vh] flex flex-col bg-[#0c121e]/98 border-2 border-orange-400/80 text-slate-100 shadow-2xl animate-dock-in">
          <div className="px-5 py-3.5 bg-[#080c14] border-b border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="font-display font-extrabold text-2xl uppercase tracking-wide text-orange-300">
                Arin&apos;s 6-Bay Personal Garage
              </h2>
              <div className="font-mono-tab text-[11px] text-slate-400">
                Cash: <span className="text-emerald-400 font-bold">${engine.pl.cash.toLocaleString()}</span> · Bays
                Used: {stored.length}/6
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close personal garage"
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            <div className="p-3.5 bg-[#111929] border border-orange-400/40 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm text-white">
                  {nearbySpec ? `Park & Store: ${nearbySpec.name}` : 'Park Any Ride Outside to Store'}
                </div>
                <div className="font-mono-tab text-[11px] text-slate-400">
                  Save cars, motorcycles, or armored trucks persistently across Veyra sessions (up to 6 bays).
                </div>
              </div>
              <button
                type="button"
                disabled={!nearbyRide || stored.length >= 6}
                onClick={() => engine.storeCurrentVehicleInGarage()}
                className="shrink-0 px-3.5 py-2 bg-orange-400 hover:bg-orange-300 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
              >
                {stored.length >= 6 ? 'FULL 6/6' : 'Store Ride'}
              </button>
            </div>

            {stored.length === 0 ? (
              <div className="p-4 bg-[#090d16] border border-slate-800 text-xs text-slate-400 text-center">
                No vehicles stored in your personal bays yet. Drive a ride up to the garage door and click Store Ride.
              </div>
            ) : (
              <div className="space-y-2.5">
                {stored.map((sv, idx) => {
                  const spec = VEHICLE_MODELS[sv.m];
                  const hpPct = Math.round((sv.hp / Math.max(1, sv.maxhp)) * 100);
                  const fuelPct = Math.round((sv.fuel / Math.max(1, sv.maxFuel)) * 100);
                  return (
                    <div key={sv.id} className="p-3 bg-[#111929] border border-slate-700 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono-tab text-[10px] px-1.5 py-0.5 bg-slate-900 border border-slate-700 text-orange-300">
                            BAY {idx + 1}
                          </span>
                          <span
                            className="w-3.5 h-3.5 inline-block border border-white/40 shrink-0"
                            style={{ backgroundColor: sv.col }}
                          />
                          <span className="font-semibold text-sm text-white truncate">{spec?.name || sv.m}</span>
                        </div>
                        <span className="font-mono-tab text-[10px] text-slate-400 shrink-0">
                          Hull {hpPct}% · Fuel {fuelPct}%
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            engine.pullOutStoredVehicle(sv.id);
                            onClose();
                          }}
                          className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab text-[11px] font-bold uppercase cursor-pointer"
                        >
                          Pull Out
                        </button>
                        <button
                          type="button"
                          onClick={() => engine.serviceStoredVehicle(sv.id, 'repair')}
                          className="px-2.5 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/50 text-emerald-300 font-mono-tab text-[11px] font-bold uppercase cursor-pointer"
                        >
                          Repair $40
                        </button>
                        <button
                          type="button"
                          onClick={() => engine.serviceStoredVehicle(sv.id, 'refuel')}
                          className="px-2.5 py-1.5 bg-sky-500/20 hover:bg-sky-500/35 border border-sky-500/50 text-sky-300 font-mono-tab text-[11px] font-bold uppercase cursor-pointer"
                        >
                          Refuel $25
                        </button>
                        <div className="flex items-center gap-1 ml-auto">
                          {PAINT_SWATCHES.slice(0, 5).map(([label, hex]) => (
                            <button
                              key={label}
                              type="button"
                              title={`Repaint ${label} ($60)`}
                              onClick={() => engine.serviceStoredVehicle(sv.id, 'paint', hex)}
                              className="w-5 h-5 border border-white/40 hover:scale-110 transition-transform cursor-pointer"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 8. METRO FAST TRAVEL (IN-STATION ANIMATED TRAIN) ---------- */
  if (modal.kind === 'metro') {
    const stations = engine.getMetroStations();
    return (
      <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/40 p-3 sm:p-5 animate-fade-in">
        <div className="w-full max-w-[480px] bg-[#0c121e]/98 border-2 border-cyan-500/70 text-slate-100 shadow-2xl animate-dock-in">
          <div className="px-5 py-3.5 bg-[#080c14] border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrainFront className="w-5 h-5 text-cyan-400" />
              <h2 className="font-display font-extrabold text-2xl uppercase tracking-wide">Veyra Metro ($15)</h2>
            </div>
            <button type="button" onClick={onClose} aria-label="Close metro" className="p-1 text-slate-400 hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="px-4 pt-3 text-xs text-slate-400">
            Select a station — the express train will pull into the platform, board automatically, and deliver you inside the destination concourse.
          </div>
          <div className="p-4 space-y-2">
            {stations.map((st) => (
              <button
                key={st.id}
                type="button"
                disabled={st.closed}
                onClick={() => engine.boardMetroTrain(st.id)}
                className="w-full flex items-center justify-between p-3 bg-[#111929] hover:border-cyan-400 disabled:opacity-45 border border-slate-700 cursor-pointer"
              >
                <span className="text-sm font-semibold">{st.name}</span>
                <span className="font-mono-tab text-xs text-cyan-300">
                  {st.closed ? 'CLOSED' : `${Math.round(st.dist / 10)}m`}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 9. ARCADE / RACE / SHOOTING RANGE ---------- */
  if (modal.kind === 'arcade' && modal.arcadeState) {
    return (
      <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/40 p-3 sm:p-5 animate-fade-in">
        <div className="w-full max-w-[460px] bg-[#0c121e]/98 border-2 border-purple-500/80 text-slate-100 shadow-2xl animate-dock-in">
          <div className="px-5 py-3.5 bg-[#080c14] border-b border-slate-800 flex items-center justify-between">
            <h2 className="font-display font-extrabold text-2xl uppercase tracking-wide text-purple-300">
              {modal.poi?.name || 'Arcade'}
            </h2>
            <button type="button" onClick={onClose} aria-label="Close arcade" className="p-1 text-slate-400 hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-5 space-y-4 text-center">
            <div className="grid grid-cols-3 gap-2">
              {modal.arcadeState.reels.map((r, idx) => (
                <div
                  key={idx}
                  className="py-4 bg-slate-950 border border-purple-400/50 font-mono-tab text-2xl font-bold text-amber-300"
                >
                  {r}
                </div>
              ))}
            </div>
            <div className="text-xs text-slate-200">{modal.arcadeState.msg}</div>
            <div className="font-mono-tab text-xs text-emerald-400">Cash: ${engine.pl.cash.toLocaleString()}</div>
            <div className="grid grid-cols-3 gap-2">
              {[25, 100, 250].map((bet) => (
                <button
                  key={bet}
                  type="button"
                  onClick={() => engine.arcadeSpin('slot', bet)}
                  className="py-2 bg-purple-500 hover:bg-purple-400 text-white font-mono-tab text-xs font-bold uppercase cursor-pointer"
                >
                  Spin ${bet}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => engine.arcadeSpin('flip', 100)}
              className="w-full py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
            >
              Coin Flip · Double or Nothing ($100)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (modal.kind === 'race' && modal.poi) {
    return (
      <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/40 p-3 sm:p-5 animate-fade-in">
        <div className="w-full max-w-[460px] bg-[#0c121e]/98 border-2 border-cyan-400 text-slate-100 p-6 space-y-4 shadow-2xl animate-dock-in">
          <div className="flex items-center gap-2 text-cyan-300">
            <Flag className="w-5 h-5" />
            <h2 className="font-display font-extrabold text-2xl uppercase">Underground Street Race</h2>
          </div>
          <p className="text-sm text-slate-300">
            6 checkpoints across Veyra&apos;s varied-width streets and bridges. Bikes and tuned coupes dominate tight alleys. Winner takes $600.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-800 text-slate-200 font-mono-tab text-xs uppercase cursor-pointer">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => engine.startStreetRace(modal.poi!)}
              className="px-5 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-extrabold text-lg uppercase cursor-pointer"
            >
              Start Race
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (modal.kind === 'range') {
    return (
      <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/40 p-3 sm:p-5 animate-fade-in">
        <div className="w-full max-w-[460px] bg-[#0c121e]/98 border-2 border-amber-400 text-slate-100 p-6 space-y-4 shadow-2xl animate-dock-in">
          <div className="flex items-center gap-2 text-amber-300">
            <Crosshair className="w-5 h-5" />
            <h2 className="font-display font-extrabold text-2xl uppercase">Veyra Shooting Range</h2>
          </div>
          <p className="text-sm text-slate-300">
            35 seconds on the clock. Standard targets pay 100 pts, gold targets pay 300 pts. Best record: {engine.stats.rangeBest} pts.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-800 text-slate-200 font-mono-tab text-xs uppercase cursor-pointer">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => engine.startShootingRange()}
              className="px-5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-lg uppercase cursor-pointer"
            >
              Step to the Line
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 10. STORY ENDING EPILOGUE ---------- */
  if (modal.kind === 'ending' && modal.ending) {
    return (
      <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/65 p-4 sm:p-6 animate-fade-in">
        <div className="w-full max-w-[620px] bg-[#0b101a]/98 border-2 border-amber-400 text-slate-100 p-6 sm:p-7 space-y-4 shadow-2xl animate-dock-in">
          <div className="flex items-center gap-2 font-mono-tab text-xs uppercase tracking-widest text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            Zero Hour: Veyra — Dawn Epilogue
          </div>
          <h2 className="font-display font-extrabold text-4xl uppercase tracking-wide text-amber-300">
            {modal.ending.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{modal.ending.body}</p>
          <div className="grid grid-cols-3 gap-2 pt-2 font-mono-tab text-xs">
            <div className="p-3 bg-[#111929] border border-slate-700">
              <div className="text-slate-400 text-[10px]">EVIDENCE</div>
              <div className="text-lg font-bold text-amber-300">{modal.ending.evq}</div>
            </div>
            <div className="p-3 bg-[#111929] border border-slate-700">
              <div className="text-slate-400 text-[10px]">CIVILIAN SAFETY</div>
              <div className="text-lg font-bold text-emerald-300">{modal.ending.civ}</div>
            </div>
            <div className="p-3 bg-[#111929] border border-slate-700">
              <div className="text-slate-400 text-[10px]">TOP ALLIANCE</div>
              <div className="text-sm font-bold text-sky-300 mt-1">{modal.ending.topFaction}</div>
            </div>
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-lg uppercase tracking-wider cursor-pointer"
            >
              Keep Exploring Veyra
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
