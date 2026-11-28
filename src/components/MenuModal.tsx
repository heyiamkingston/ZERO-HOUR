import { useState } from 'react';
import {
  Briefcase,
  Car,
  CheckCircle2,
  Clock,
  Compass,
  DollarSign,
  FileText,
  Gamepad2,
  HeartPulse,
  Lock,
  Play,
  RotateCcw,
  Save,
  Settings as SettingsIcon,
  ShieldOff,
  Sliders,
  Sparkles,
  Trees,
  Users,
  X
} from 'lucide-react';
import { CHAPTER_NAMES, CHARACTERS } from '../game/data/characters';
import { MISSIONS } from '../game/data/missions';
import { SIDE_MISSIONS } from '../game/data/sideMissions';
import type { ZeroHourEngine } from '../game/engine';
import { WEATHER_LIST } from '../game/rules';

interface MenuModalProps {
  engine: ZeroHourEngine;
  revision: number;
  onClose: () => void;
  onOpenPhone: () => void;
  onOpenMap: () => void;
  onQuitToTitle: () => void;
}

type MenuTab = 'overview' | 'freeroam' | 'progress' | 'missions' | 'sidejobs' | 'cast' | 'settings' | 'controls';

export function MenuModal({
  engine,
  revision,
  onClose,
  onOpenPhone,
  onOpenMap,
  onQuitToTitle
}: MenuModalProps) {
  const [tab, setTab] = useState<MenuTab>('overview');
  const [storyChapFilter, setStoryChapFilter] = useState<number | 'all'>('all');
  const [, setTick] = useState(0);
  void revision;

  const summary = engine.getProgressSummary();
  const s = engine.settings;
  const clk = engine.getClockInfo();
  const activeDef = engine.activeMission?.def || null;
  const activeSide = engine.activeSideMission;
  const currentChapterNum = activeDef ? activeDef.chap + 1 : Math.min(7, Math.floor(engine.story.ch / 9) + 1);

  const updateSetting = (patch: Partial<typeof s>) => {
    engine.updateSettings(patch);
    setTick((n) => n + 1);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/74 p-3 sm:p-6 animate-fade-in">
      <div className="w-full max-w-[860px] max-h-[88vh] flex flex-col bg-[#0c121e] border-2 border-slate-600 text-slate-100 shadow-2xl animate-dock-in">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#080c14] border-b border-slate-800 flex items-center justify-between">
          <div>
            <div className="font-mono-tab text-[10px] uppercase tracking-[0.2em] text-amber-400">
              Zero Hour: Veyra · Day {clk.dayNumber} · {clk.timeFormatted} ({clk.dayPhase}) · Arin Age {engine.story.playerAge}
            </div>
            <div className="font-display font-extrabold text-2xl uppercase tracking-wide text-white">
              {summary.overallPct}% City Completion · Chapter {currentChapterNum}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Resume Game"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
          >
            <X className="w-4 h-4" />
            Resume
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 sm:grid-cols-8 border-b border-slate-800 bg-[#090e18] font-mono-tab text-[11px] uppercase">
          {[
            { id: 'overview' as const, label: 'Menu', icon: Play },
            { id: 'freeroam' as const, label: 'Free Roam', icon: Trees },
            { id: 'progress' as const, label: 'Progress', icon: Sliders },
            { id: 'missions' as const, label: 'Story', icon: FileText },
            { id: 'sidejobs' as const, label: 'Side Jobs', icon: Briefcase },
            { id: 'cast' as const, label: 'Cast', icon: Users },
            { id: 'settings' as const, label: 'Settings', icon: SettingsIcon },
            { id: 'controls' as const, label: 'Controls', icon: Gamepad2 }
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center justify-center gap-1 py-2.5 border-b-2 cursor-pointer transition-colors ${
                  active
                    ? 'border-amber-400 text-amber-300 bg-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 px-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-xl uppercase tracking-wider text-left flex items-center justify-between cursor-pointer"
                >
                  <span>Resume Street Action</span>
                  <Play className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    engine.saveGame();
                    engine.toast('Progress saved.');
                    setTick((n) => n + 1);
                  }}
                  className="w-full py-2.5 px-4 bg-[#121a2a] hover:border-emerald-400 border border-slate-700 text-slate-100 font-mono-tab text-xs uppercase flex items-center justify-between cursor-pointer"
                >
                  <span>Save Game Now</span>
                  <Save className="w-4 h-4 text-emerald-400" />
                </button>
                <button
                  type="button"
                  onClick={onOpenPhone}
                  className="w-full py-2.5 px-4 bg-[#121a2a] hover:border-amber-400 border border-slate-700 text-slate-100 font-mono-tab text-xs uppercase flex items-center justify-between cursor-pointer"
                >
                  <span>Open Smartphone [T]</span>
                  <span className="text-amber-300">Messages / Papers</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenMap}
                  className="w-full py-2.5 px-4 bg-[#121a2a] hover:border-sky-400 border border-slate-700 text-slate-100 font-mono-tab text-xs uppercase flex items-center justify-between cursor-pointer"
                >
                  <span>Open Full Veyra Map [M]</span>
                  <Compass className="w-4 h-4 text-sky-400" />
                </button>
                {activeDef && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        engine.restartCurrentMission(false);
                        onClose();
                      }}
                      className="py-2.5 px-3 bg-amber-950/60 hover:bg-amber-900/70 border border-amber-500/60 text-amber-200 font-mono-tab text-[11px] uppercase flex items-center justify-between cursor-pointer"
                    >
                      <span>Retry Checkpoint</span>
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        engine.restartCurrentMission(true);
                        onClose();
                      }}
                      className="py-2.5 px-3 bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/60 text-rose-200 font-mono-tab text-[11px] uppercase flex items-center justify-between cursor-pointer"
                    >
                      <span>Replay Step 1</span>
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={onQuitToTitle}
                  className="w-full py-2.5 px-4 bg-[#090d16] hover:border-slate-500 border border-slate-800 text-slate-400 hover:text-slate-200 font-mono-tab text-xs uppercase text-left cursor-pointer"
                >
                  Save &amp; Return to Title Screen
                </button>
              </div>

              <div className="space-y-3 bg-[#090d16] border border-slate-800 p-4">
                <div className="font-mono-tab text-[10px] uppercase tracking-widest text-amber-400">
                  Active Case Brief
                </div>
                {activeDef ? (
                  <>
                    <div className="font-display font-bold text-2xl uppercase text-white">
                      Ep. {activeDef.num}: {activeDef.title}
                    </div>
                    <div className="text-xs text-slate-300 leading-relaxed">{activeDef.summary}</div>
                    <div className="font-mono-tab text-[11px] text-amber-300 pt-1">
                      Step {(engine.activeMission?.stepIndex ?? 0) + 1} / {activeDef.steps.length}:{' '}
                      {engine.getCurrentStep()?.text}
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-slate-400">
                    No active episode right now. Pick an unlocked episode from Story or launch a contract in Side Jobs.
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 font-mono-tab text-xs">
                  <div className="p-2.5 bg-[#111929] border border-slate-800">
                    <div className="text-[10px] text-slate-400">STORY EPISODES</div>
                    <div className="text-base font-bold text-amber-300">
                      {summary.missionsCompleted}/{summary.missionsTotal}
                    </div>
                  </div>
                  <div className="p-2.5 bg-[#111929] border border-slate-800">
                    <div className="text-[10px] text-slate-400">SIDE JOBS</div>
                    <div className="text-base font-bold text-emerald-300">
                      {summary.sideMissionsCompleted}/{summary.sideMissionsTotal}
                    </div>
                  </div>
                  <div className="p-2.5 bg-[#111929] border border-slate-800">
                    <div className="text-[10px] text-slate-400">HIDDEN INTEL</div>
                    <div className="text-base font-bold text-cyan-300">
                      {summary.hiddenFound}/{summary.hiddenTotal}
                    </div>
                  </div>
                  <div className="p-2.5 bg-[#111929] border border-slate-800">
                    <div className="text-[10px] text-slate-400">REVEALED CAST</div>
                    <div className="text-base font-bold text-slate-100">
                      {summary.revealedCount}/{summary.totalCast}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* FREE ROAM TAB */}
          {tab === 'freeroam' && (
            <div className="space-y-4">
              {/* Primary Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    engine.toggleFreeRoamMode();
                    setTick((n) => n + 1);
                  }}
                  className={`p-3.5 border text-left flex items-center justify-between cursor-pointer ${
                    engine.freeRoam
                      ? 'bg-emerald-950/45 border-emerald-400 text-emerald-100'
                      : 'bg-[#111929] border-slate-700 text-slate-300 hover:border-emerald-400/60'
                  }`}
                >
                  <div>
                    <div className="font-mono-tab text-xs font-bold uppercase flex items-center gap-1.5">
                      <Trees className="w-4 h-4 text-emerald-400" />
                      Free Roam Mode
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Pause active story missions and roam all of Veyra freely.
                    </div>
                  </div>
                  <span
                    className={`font-mono-tab text-xs font-bold px-2 py-1 border ${
                      engine.freeRoam
                        ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }`}
                  >
                    {engine.freeRoam ? 'ON' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    engine.togglePoliceDisabled();
                    setTick((n) => n + 1);
                  }}
                  className={`p-3.5 border text-left flex items-center justify-between cursor-pointer ${
                    engine.policeDisabled
                      ? 'bg-sky-950/45 border-sky-400 text-sky-100'
                      : 'bg-[#111929] border-slate-700 text-slate-300 hover:border-sky-400/60'
                  }`}
                >
                  <div>
                    <div className="font-mono-tab text-xs font-bold uppercase flex items-center gap-1.5">
                      <ShieldOff className="w-4 h-4 text-sky-400" />
                      Police Pursuit
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Disable wanted heat and police chases for peaceful exploration.
                    </div>
                  </div>
                  <span
                    className={`font-mono-tab text-xs font-bold px-2 py-1 border ${
                      engine.policeDisabled
                        ? 'bg-sky-400 text-slate-950 border-sky-200'
                        : 'bg-slate-900 text-amber-300 border-slate-700'
                    }`}
                  >
                    {engine.policeDisabled ? 'OFF' : 'ACTIVE'}
                  </span>
                </button>
              </div>

              {/* Time of Day & Weather */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 bg-[#111929] border border-slate-700 space-y-2">
                  <div className="flex items-center justify-between font-mono-tab text-xs">
                    <span className="text-amber-300 font-bold uppercase flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Time of Day
                    </span>
                    <span className="text-slate-300">
                      {clk.timeFormatted} · {clk.dayPhase}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 font-mono-tab text-[11px]">
                    {[
                      { label: 'Dawn', hour: 6 },
                      { label: 'Day', hour: 13 },
                      { label: 'Dusk', hour: 18.5 },
                      { label: 'Night', hour: 22.5 }
                    ].map((t) => (
                      <button
                        key={t.label}
                        type="button"
                        onClick={() => {
                          engine.setTimeOfDay(t.hour);
                          setTick((n) => n + 1);
                        }}
                        className="py-1.5 bg-[#090d16] hover:bg-amber-400 hover:text-slate-950 border border-slate-700 text-slate-200 uppercase font-bold cursor-pointer"
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 bg-[#111929] border border-slate-700 space-y-2">
                  <div className="flex items-center justify-between font-mono-tab text-xs">
                    <span className="text-sky-300 font-bold uppercase">Weather</span>
                    <span className="text-amber-300 font-bold uppercase">{engine.weather}</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1 font-mono-tab text-[10px]">
                    {WEATHER_LIST.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => {
                          engine.setWeather(w);
                          setTick((n) => n + 1);
                        }}
                        className={`py-1.5 border uppercase cursor-pointer ${
                          engine.weather === w
                            ? 'bg-sky-400 border-sky-200 text-slate-950 font-bold'
                            : 'bg-[#090d16] border-slate-700 text-slate-300 hover:border-sky-400'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Instant Vehicle Spawner */}
              <div className="p-3.5 bg-[#111929] border border-slate-700 space-y-2.5">
                <div className="font-mono-tab text-xs font-bold uppercase text-amber-300 flex items-center gap-1.5">
                  <Car className="w-4 h-4" />
                  Instant Vehicle Spawner
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-tab text-[11px]">
                  {[
                    { key: 'hyperion', label: 'Hyperion Supercar' },
                    { key: 'buggy', label: 'Offroad Buggy' },
                    { key: 'chopper', label: 'Cruiser Bike' },
                    { key: 'monster', label: 'Monster Truck' },
                    { key: 'speedboat', label: 'Speedboat (Water)' },
                    { key: 'yacht', label: 'Luxury Yacht (Water)' },
                    { key: 'tank', label: 'Battle Tank' }
                  ].map((v) => (
                    <button
                      key={v.key}
                      type="button"
                      onClick={() => {
                        engine.spawnFreeRoamVehicle(v.key);
                        onClose();
                      }}
                      className="py-2 px-2.5 bg-[#090d16] hover:bg-amber-400 hover:text-slate-950 border border-slate-700 text-slate-200 uppercase font-bold text-left truncate cursor-pointer"
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scenic Fast-Travel Destinations (Hidden Haunted House strictly excluded) */}
              <div className="p-3.5 bg-[#111929] border border-slate-700 space-y-2.5">
                <div className="font-mono-tab text-xs font-bold uppercase text-emerald-300 flex items-center gap-1.5">
                  <Compass className="w-4 h-4" />
                  Fast Explore Locations
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-tab text-[11px]">
                  {[
                    { id: 'mira', label: 'City Center' },
                    { id: 'forest_north', label: 'Whispering Forest' },
                    { id: 'river_valley', label: 'Silverbrook River' },
                    { id: 'pond_emerald', label: 'Emerald Pond' },
                    { id: 'airport', label: 'Veyra Airport' },
                    { id: 'casino', label: 'Grand Casino' },
                    { id: 'beachclub', label: 'Siren Beach' }
                  ].map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        engine.teleportFreeRoam(loc.id);
                        onClose();
                      }}
                      className="py-2 px-2.5 bg-[#090d16] hover:bg-emerald-400 hover:text-slate-950 border border-slate-700 text-slate-200 uppercase font-bold text-left truncate cursor-pointer"
                    >
                      {loc.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Utilities */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono-tab text-xs">
                <button
                  type="button"
                  onClick={() => {
                    engine.fullRestoreAndRepair();
                    setTick((n) => n + 1);
                  }}
                  className="py-2.5 px-4 bg-[#0d1c19] hover:bg-emerald-400 hover:text-slate-950 border border-emerald-500/60 text-emerald-200 font-bold uppercase flex items-center justify-between cursor-pointer"
                >
                  <span>Full Health, Armor &amp; Vehicle Repair</span>
                  <HeartPulse className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    engine.grantFreeRoamCash(5000);
                    setTick((n) => n + 1);
                  }}
                  className="py-2.5 px-4 bg-[#1c180a] hover:bg-amber-400 hover:text-slate-950 border border-amber-500/60 text-amber-200 font-bold uppercase flex items-center justify-between cursor-pointer"
                >
                  <span>Add +$5,000 Sandbox Cash</span>
                  <DollarSign className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* PROGRESS TAB */}
          {tab === 'progress' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#111929] border border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono-tab text-xs uppercase text-amber-300 font-bold">
                    Overall Veyra Completion
                  </span>
                  <span className="font-mono-tab text-lg font-bold text-white">{summary.overallPct}%</span>
                </div>
                <div className="h-2.5 bg-slate-900">
                  <div className="h-full bg-amber-400" style={{ width: `${summary.overallPct}%` }} />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono-tab">
                <div className="p-3 bg-[#111929] border border-slate-700/80">
                  <div className="text-[10px] text-slate-400">STORY EPISODES</div>
                  <div className="text-xl font-bold text-amber-300">
                    {summary.missionsCompleted}/{summary.missionsTotal}
                  </div>
                </div>
                <div className="p-3 bg-[#111929] border border-slate-700/80">
                  <div className="text-[10px] text-slate-400">SIDE JOBS</div>
                  <div className="text-xl font-bold text-emerald-300">
                    {summary.sideMissionsCompleted}/{summary.sideMissionsTotal}
                  </div>
                </div>
                <div className="p-3 bg-[#111929] border border-slate-700/80">
                  <div className="text-[10px] text-slate-400">HIDDEN INTEL</div>
                  <div className="text-xl font-bold text-cyan-300">
                    {summary.hiddenFound}/{summary.hiddenTotal}
                  </div>
                </div>
                <div className="p-3 bg-[#111929] border border-slate-700/80">
                  <div className="text-[10px] text-slate-400">OWNED FLEET</div>
                  <div className="text-xl font-bold text-sky-300">{summary.ownedFleet.length}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 bg-[#090d16] border border-slate-800 space-y-2">
                  <div className="font-mono-tab text-[10px] uppercase text-slate-400">Faction Standing</div>
                  {[
                    { k: 'fv', label: 'Free Veyra', val: summary.rep.fv || 0, col: '#38bdf8' },
                    { k: 'pol', label: 'VPD Precincts', val: summary.rep.pol || 0, col: '#60a5fa' },
                    { k: 'knv', label: 'Red Knives', val: summary.rep.knv || 0, col: '#f43f5e' },
                    { k: 'hlx', label: 'Helix Freight', val: summary.rep.hlx || 0, col: '#f59e0b' },
                    { k: 'adm', label: 'City Hall / Meridian', val: summary.rep.adm || 0, col: '#a78bfa' },
                    { k: 'dock', label: 'Harbour Dock Union', val: summary.rep.dock || 0, col: '#34d399' }
                  ].map((f) => (
                    <div key={f.k} className="space-y-0.5">
                      <div className="flex justify-between font-mono-tab text-[11px]">
                        <span className="text-slate-300">{f.label}</span>
                        <span style={{ color: f.col }}>{f.val >= 0 ? `+${f.val}` : f.val}</span>
                      </div>
                      <div className="h-1.5 bg-slate-900">
                        <div
                          className="h-full"
                          style={{
                            width: `${Math.max(5, Math.min(100, 50 + f.val * 3))}%`,
                            backgroundColor: f.col
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-[#090d16] border border-slate-800 space-y-2 font-mono-tab text-xs">
                  <div className="text-[10px] uppercase text-slate-400">Street Ledger</div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Civilian Safety Index</span>
                    <span className="text-emerald-400 font-bold">{summary.civSafety}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Vehicles Sold (Auto Exchange)</span>
                    <span className="text-emerald-300 font-bold">{summary.stats.carsSold}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Interiors Explored</span>
                    <span className="text-white">{summary.stats.interiorsVisited}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Street Robbers Stopped</span>
                    <span className="text-white">{summary.stats.robbers}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Street Races Won</span>
                    <span className="text-white">{summary.stats.races}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Shooting Range Record</span>
                    <span className="text-amber-300">{summary.stats.rangeBest} pts</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STORY MISSIONS TAB */}
          {tab === 'missions' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                <div className="text-xs text-slate-300">
                  Failing an action step retries directly at your checkpoint without repeating earlier conversations.
                </div>
                {activeDef && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        engine.restartCurrentMission(false);
                        onClose();
                      }}
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono-tab text-[11px] font-bold uppercase cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Retry Checkpoint
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        engine.restartCurrentMission(true);
                        onClose();
                      }}
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-mono-tab text-[11px] font-bold uppercase cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Replay Ep. {activeDef.num}
                    </button>
                  </div>
                )}
              </div>

              {/* Chapter Filter Bar (7 Chapters × 9 Episodes = 63 Missions) */}
              <div className="flex flex-wrap items-center gap-1 font-mono-tab text-[10px]">
                <button
                  type="button"
                  onClick={() => setStoryChapFilter('all')}
                  className={`px-2.5 py-1 border uppercase font-bold cursor-pointer ${
                    storyChapFilter === 'all'
                      ? 'bg-amber-400 border-amber-200 text-slate-950'
                      : 'bg-[#101829] border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  All ({MISSIONS.length})
                </button>
                {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setStoryChapFilter(idx)}
                    className={`px-2.5 py-1 border uppercase font-bold cursor-pointer ${
                      storyChapFilter === idx
                        ? 'bg-amber-400 border-amber-200 text-slate-950'
                        : 'bg-[#101829] border-slate-700 text-slate-300 hover:border-amber-400'
                    }`}
                  >
                    Ch {idx + 1}
                  </button>
                ))}
              </div>

              {(storyChapFilter === 'all' ? [0, 1, 2, 3, 4, 5, 6] : [storyChapFilter]).map((chapIdx) => {
                const chapMissions = MISSIONS.filter((m) => m.chap === chapIdx);
                return (
                  <div key={chapIdx} className="space-y-1.5">
                    <div className="font-mono-tab text-[11px] font-bold uppercase tracking-widest text-amber-400">
                      Chapter {chapIdx + 1} · {CHAPTER_NAMES[chapIdx]}
                    </div>
                    {chapMissions.map((m) => {
                      const done = engine.story.completedMissions.includes(m.id);
                      const isActive = activeDef?.id === m.id;
                      const unlocked = m.num - 1 <= engine.story.ch || done;
                      const cpFound = engine.story.foundCheckpoints.includes(m.hiddenCheckpoint.id);

                      return (
                        <div
                          key={m.id}
                          className={`p-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                            isActive
                              ? 'bg-amber-950/25 border-amber-400'
                              : done
                              ? 'bg-[#101a28] border-emerald-500/40'
                              : unlocked
                              ? 'bg-[#111929] border-slate-700'
                              : 'bg-[#090d16] border-slate-800/80 opacity-60'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono-tab text-[10px] font-bold px-1.5 py-0.5 bg-slate-900 border border-slate-700 text-amber-300">
                                EP {m.num}
                              </span>
                              <span className="font-semibold text-sm text-white">
                                {unlocked ? m.title : 'Locked Episode'}
                              </span>
                              {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                              {isActive && (
                                <span className="font-mono-tab text-[9px] uppercase text-amber-300 font-bold">
                                  ACTIVE
                                </span>
                              )}
                              {cpFound && (
                                <span className="flex items-center gap-0.5 font-mono-tab text-[9px] uppercase text-cyan-300">
                                  <Sparkles className="w-3 h-3" /> Hidden Intel
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 mt-1">
                              {unlocked ? m.summary : `Complete Episode ${m.num - 1} to unlock.`}
                            </div>
                            {done && (
                              <div className="font-mono-tab text-[10px] text-emerald-300/90 mt-1">
                                Case Note: {m.outcomeNote}
                              </div>
                            )}
                          </div>
                          {unlocked && (
                            <button
                              type="button"
                              onClick={() => {
                                engine.startMission(m, m.num - 1 === engine.story.ch);
                                onClose();
                              }}
                              className="shrink-0 px-3 py-1.5 bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-slate-100 font-mono-tab text-[11px] font-bold uppercase cursor-pointer"
                            >
                              {isActive ? 'Restart' : done ? 'Replay' : 'Start'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}

          {/* SIDE JOBS TAB (8 Side Missions across Veyra) */}
          {tab === 'sidejobs' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                <div className="text-xs text-slate-300">
                  Optional city contracts: bank vault scores, boat chases, Auto Exchange exports, bare-knuckle bouts, and bridge pursuits.
                </div>
                {activeSide && (
                  <button
                    type="button"
                    onClick={() => {
                      engine.cancelSideMission();
                      setTick((n) => n + 1);
                    }}
                    className="px-3 py-1.5 bg-rose-950 hover:bg-rose-900 border border-rose-500/60 text-rose-200 font-mono-tab text-[11px] font-bold uppercase cursor-pointer"
                  >
                    Cancel Active Job
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SIDE_MISSIONS.map((sm) => {
                  const done = engine.story.completedSideMissions.includes(sm.id);
                  const isRunning = activeSide?.def.id === sm.id;
                  return (
                    <div
                      key={sm.id}
                      className={`p-3.5 border flex flex-col justify-between gap-2.5 ${
                        isRunning
                          ? 'bg-emerald-950/30 border-emerald-400'
                          : done
                          ? 'bg-[#101a28] border-emerald-500/40'
                          : 'bg-[#111929] border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tab text-[10px] uppercase tracking-wider text-cyan-300 font-bold">
                            {sm.category}
                          </span>
                          <span className="font-mono-tab text-xs font-bold text-emerald-400">
                            ${sm.reward.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="font-display font-bold text-lg uppercase text-white">{sm.title}</span>
                          {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        </div>
                        <div className="font-mono-tab text-[10px] text-slate-400">Contact: {sm.giver}</div>
                        <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{sm.summary}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          engine.startSideMission(sm);
                          onClose();
                        }}
                        className={`w-full py-2 font-mono-tab text-xs font-bold uppercase cursor-pointer ${
                          isRunning
                            ? 'bg-emerald-400 text-slate-950'
                            : 'bg-slate-800 hover:bg-emerald-400 hover:text-slate-950 text-slate-100'
                        }`}
                      >
                        {isRunning ? 'Active — Resume' : done ? 'Replay Side Job' : 'Accept & Plot GPS'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CAST TAB — PROGRESSIVE REVEAL ONLY */}
          {tab === 'cast' && (
            <div className="space-y-3">
              <div className="font-mono-tab text-xs text-slate-300">
                Contacts appear here as Arin crosses paths with them across Veyra ({summary.revealedCount} /{' '}
                {summary.totalCast} met).
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {summary.visibleCharacters.map((ch) => (
                  <div key={ch.id} className="p-3.5 bg-[#111929] border border-slate-700">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 inline-block border border-white/40" style={{ backgroundColor: ch.color }} />
                      <span className="font-display font-bold text-lg uppercase text-white">{ch.name}</span>
                      {ch.id === 'arin' && (
                        <span className="font-mono-tab text-[10px] text-slate-400 uppercase">
                          · Age {engine.story.playerAge}
                        </span>
                      )}
                    </div>
                    <div className="font-mono-tab text-[10px] uppercase text-amber-400 mt-0.5">
                      {ch.role} · {ch.faction}
                    </div>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{ch.bio}</p>
                  </div>
                ))}

                {Array.from({ length: Math.max(0, CHARACTERS.length - summary.visibleCharacters.length) }).map((_, i) => (
                  <div
                    key={`locked-${i}`}
                    className="p-3.5 bg-[#090d16] border border-slate-800/80 flex items-center gap-3 text-slate-500"
                  >
                    <Lock className="w-4 h-4 shrink-0" />
                    <div>
                      <div className="font-mono-tab text-xs uppercase font-bold">Unrevealed Figure</div>
                      <div className="text-[11px]">Advance the Veyra investigation to uncover this contact.</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS TAB (Zoom, Time Skip, Audio, Difficulty) */}
          {tab === 'settings' && (
            <div className="space-y-4 max-w-lg">
              {/* Day-Night Clock Control */}
              <div className="p-3.5 bg-[#111929] border border-slate-700 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 font-mono-tab text-xs font-bold uppercase text-sky-300">
                    <Clock className="w-3.5 h-3.5" />
                    City Clock · Day {clk.dayNumber} · {clk.timeFormatted} ({clk.dayPhase})
                  </div>
                  <div className="font-mono-tab text-[10px] text-slate-400 mt-0.5">
                    Shift time between Dawn, Day, Dusk, and Night anytime.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    engine.advanceTimeHours(6);
                    setTick((n) => n + 1);
                  }}
                  className="shrink-0 px-3 py-2 bg-sky-400 hover:bg-sky-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
                >
                  Pass +6h
                </button>
              </div>

              {/* Dynamic Weather Control */}
              <div className="p-3.5 bg-[#111929] border border-slate-700 space-y-2">
                <div className="flex items-center justify-between font-mono-tab text-xs">
                  <span className="text-sky-300 font-bold uppercase">Live Weather System</span>
                  <span className="text-amber-300 font-bold uppercase">{engine.weather}</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5 font-mono-tab text-[11px]">
                  {WEATHER_LIST.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => {
                        engine.setWeather(w);
                        setTick((n) => n + 1);
                      }}
                      className={`py-1.5 border uppercase cursor-pointer ${
                        engine.weather === w
                          ? 'bg-sky-400 border-sky-200 text-slate-950 font-bold'
                          : 'bg-[#090d16] border-slate-700 text-slate-300 hover:border-sky-400'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-[#111929] border border-slate-700 space-y-2">
                <div className="flex items-center justify-between font-mono-tab text-xs">
                  <span className="text-amber-300 font-bold uppercase">2.5D Camera Zoom</span>
                  <span className="text-white">{Math.round(s.zoomPref * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.85}
                  max={1.35}
                  step={0.05}
                  value={s.zoomPref}
                  onChange={(e) => updateSetting({ zoomPref: parseFloat(e.target.value) })}
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <div className="font-mono-tab text-[10px] text-slate-400">
                  Tip: You can also adjust camera zoom live on the street with [ and ] keys.
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 font-mono-tab text-xs">
                {[
                  { key: 'sound' as const, label: 'Audio Synth' },
                  { key: 'caps' as const, label: 'Dialogue Captions' },
                  { key: 'mini' as const, label: 'Minimap Radar' },
                  { key: 'shake' as const, label: 'Camera Shake' },
                  { key: 'weather' as const, label: 'Coastal Rain' }
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => updateSetting({ [opt.key]: !s[opt.key] })}
                    className={`p-3 border flex items-center justify-between cursor-pointer ${
                      s[opt.key]
                        ? 'bg-[#121f2e] border-amber-400/70 text-white'
                        : 'bg-[#090d16] border-slate-800 text-slate-400'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className={s[opt.key] ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                      {s[opt.key] ? 'ON' : 'OFF'}
                    </span>
                  </button>
                ))}
              </div>

              <div className="p-3.5 bg-[#111929] border border-slate-700 space-y-2">
                <div className="flex items-center justify-between font-mono-tab text-xs">
                  <span className="text-slate-300 uppercase">Master Volume</span>
                  <span>{Math.round(s.vol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={s.vol}
                  onChange={(e) => updateSetting({ vol: parseFloat(e.target.value) })}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="p-3.5 bg-[#111929] border border-slate-700 space-y-2">
                <div className="font-mono-tab text-xs uppercase text-slate-300">Combat Difficulty</div>
                <div className="grid grid-cols-3 gap-2 font-mono-tab text-xs">
                  {(['Story', 'Normal', 'Hard'] as const).map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => updateSetting({ diff: idx as 0 | 1 | 2 })}
                      className={`py-2 border uppercase cursor-pointer ${
                        s.diff === idx
                          ? 'bg-amber-400 border-amber-200 text-slate-950 font-bold'
                          : 'bg-[#090d16] border-slate-700 text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CONTROLS TAB */}
          {tab === 'controls' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono-tab text-xs">
              {[
                ['WASD / Arrows', 'Walk / Steer Car, Motorcycle, Hypercar, or Yacht across Veyra Bay'],
                ['Shift', 'Sprint on foot / Fire Nitrous Oxide Boost (NOS) in tuned vehicles'],
                ['E', 'Enter/Exit Building, Interact with Vault/Terminal, Talk, Board Car/Boat'],
                ['F / Right-Click', '3-Hit Bare-Knuckle Punch Combo & Shove Arresting Officers'],
                ['G', 'Pour Portable Jerrycan (+55% Fuel) into current or nearby vehicle'],
                ['Space / Left Click', 'Shoot (all exterior, fort & interior walls stop bullets!) / Handbrake'],
                ['T', 'Open Handheld Smartphone (Vitals, Weapon, Fuel/NOS, Clock, Taxi, GPS, Messages)'],
                ['M', 'Open Full Veyra Archipelago Map (Filter POIs & Plot Road GPS)'],
                ['Q or 1-6', 'Switch Weapons (Slot 1: Bare Knuckles)'],
                ['H', 'Use Field Medkit (+45 HP)'],
                ['[ and ]', 'Zoom 2.5D Camera Out / In'],
                ['Esc / P', 'Pause Menu, 63 Story Episodes, Side Jobs, Progress & Time Skip']
              ].map(([key, desc]) => (
                <div key={key} className="p-3 bg-[#111929] border border-slate-700/80 flex flex-col gap-1">
                  <span className="text-amber-300 font-bold">{key}</span>
                  <span className="text-slate-300 text-[11px] font-sans">{desc}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
