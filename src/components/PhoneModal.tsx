import { useState } from 'react';
import {
  Activity,
  Anchor,
  BatteryCharging,
  Bike,
  Briefcase,
  Car,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  Crosshair,
  FileText,
  Flame,
  Fuel,
  Globe,
  Heart,
  Lock,
  Map as MapIcon,
  MapPin,
  Menu as MenuIcon,
  MessageSquare,
  Navigation,
  PhoneCall,
  Search,
  Send,
  Signal,
  Sparkles,
  Sun,
  TrainFront,
  Users,
  Wifi,
  X
} from 'lucide-react';
import { BROWSER_QUICK_TOPICS, searchVeyraBrowser, type BrowserAction } from '../game/browser';
import { CHARACTERS, CHAR_BY_ID } from '../game/data/characters';
import { SIDE_MISSIONS } from '../game/data/sideMissions';
import { VEHICLE_MODELS } from '../game/data/vehicles';
import type { ZeroHourEngine } from '../game/engine';
import { getPhoneContacts } from '../game/rules';
import type { HudSnapshot, PaperEvidence, PhoneCallOutcome } from '../game/types';

interface PhoneModalProps {
  engine: ZeroHourEngine;
  hud: HudSnapshot;
  revision: number;
  onClose: () => void;
  onOpenMap: () => void;
  onOpenMenu: () => void;
  onCycleWeapon: () => void;
  onUseMedkit: () => void;
  onRefuel: () => void;
  onInspectPaper: (paper: PaperEvidence) => void;
}

type PhoneTab = 'status' | 'browser' | 'messages' | 'contacts' | 'files' | 'gps';

const GPS_SHORTCUTS = [
  { id: 'mira', label: 'Vale Repairs (Safehouse)', tag: 'HOME' },
  { id: 'player_garage', label: "Arin's 6-Bay Personal Garage", tag: 'GARAGE' },
  { id: 'dealer', label: 'Veyra Auto Exchange (Buy/Sell)', tag: 'AUTO' },
  { id: 'juno', label: "Juno's Customs & 10-Mod Tuning", tag: 'TUNING' },
  { id: 'airport', label: 'Veyra Intl Airport', tag: 'AIRPORT' },
  { id: 'casino', label: 'Grand Veyra Casino', tag: 'CASINO' },
  { id: 'racetrack', label: 'Apex Motorsport Circuit', tag: 'TRACK' },
  { id: 'customs_east', label: 'Midnight Customs Lab (10 Mods)', tag: 'CUSTOMS' },
  { id: 'beachclub', label: 'Siren Bay Beach Club', tag: 'BEACH' },
  { id: 'nightclub', label: 'Crimson Nightclub', tag: 'CLUB' },
  { id: 'observatory', label: 'Solaris Observatory', tag: 'VISTA' },
  { id: 'quarry', label: 'Obsidian Quarry', tag: 'QUARRY' },
  { id: 'bank', label: 'Veyra Credit Bank', tag: 'BANK' },
  { id: 'marina', label: 'Harbour Marina Pier (Boats)', tag: 'BOATS' },
  { id: 'marina_s', label: 'Seafront Yacht Pier (Sector-0)', tag: 'YACHT' },
  { id: 'fuel_hq', label: 'Ashline Fuel Depot', tag: 'FUEL' },
  { id: 'pawn', label: 'Golden Crown Pawn & Jewelry', tag: 'PAWN' },
  { id: 'police', label: 'VPD Central HQ (Restricted)', tag: 'POLICE' },
  { id: 'prison', label: 'Blackwater Penitentiary (Restricted)', tag: 'PRISON' },
  { id: 'military', label: 'Fort Morrow South Gate (5-Layer Base)', tag: 'FORT 5L' },
  { id: 'northgate', label: 'Northgate Metro Station', tag: 'METRO' },
  { id: 'archive', label: 'Civic Archive', tag: 'INTEL' },
  { id: 'meridian', label: 'Meridian Tower', tag: 'CORP' }
];

export function PhoneModal({
  engine,
  hud,
  revision,
  onClose,
  onOpenMap,
  onOpenMenu,
  onCycleWeapon,
  onUseMedkit,
  onRefuel,
  onInspectPaper
}: PhoneModalProps) {
  const pendingStep = engine.pendingPhoneStep;
  const initialTab: PhoneTab = pendingStep
    ? 'messages'
    : engine.phoneInitialTab === 'browser'
    ? 'browser'
    : engine.phoneInitialTab === 'messages'
    ? 'messages'
    : engine.phoneInitialTab === 'contacts'
    ? 'contacts'
    : 'status';
  const [tab, setTab] = useState<PhoneTab>(initialTab);
  const [browserQuery, setBrowserQuery] = useState<string>(engine.phoneBrowserQuery || 'boat');
  const [browserNotice, setBrowserNotice] = useState<string | null>(null);
  const [calledContact, setCalledContact] = useState<string | null>(null);
  const [dialingName, setDialingName] = useState<string | null>(null);
  const [callResult, setCallResult] = useState<{ name: string; outcome: PhoneCallOutcome } | null>(null);
  const [showJobsDrawer, setShowJobsDrawer] = useState(false);
  void revision;

  const browserResult = searchVeyraBrowser(browserQuery, engine.getBrowserContext());

  const handleBrowserAction = (act: BrowserAction) => {
    setBrowserNotice(null);
    if (act.kind === 'rent_boat' && act.modelKey) {
      const ok = engine.rentVehicleFromBrowser('boat', act.modelKey, act.hours || 1);
      setBrowserNotice(ok ? `Rented boat for ${act.hours || 1}h — moored at nearest water & GPS set.` : 'Not enough cash for this boat rental.');
      return;
    }
    if (act.kind === 'buy_boat' && act.modelKey) {
      const ok = engine.buyVehicleFromBrowser('boat', act.modelKey);
      setBrowserNotice(ok ? 'Boat purchased! Launch anytime with My Boat.' : 'Not enough cash to buy this boat.');
      return;
    }
    if (act.kind === 'rent_car' && act.modelKey) {
      const ok = engine.rentVehicleFromBrowser('car', act.modelKey, act.hours || 1);
      setBrowserNotice(ok ? `Rented car for ${act.hours || 1}h — delivered to your curb.` : 'Not enough cash for this car rental.');
      return;
    }
    if (act.kind === 'buy_car' && act.modelKey) {
      const ok = engine.buyVehicleFromBrowser('car', act.modelKey);
      setBrowserNotice(ok ? 'Car purchased! Summon anytime with My Car.' : 'Not enough cash to buy this car.');
      return;
    }
    if (act.kind === 'gps_poi' && act.poiId) {
      engine.setWaypointToLocation(act.poiId);
      onClose();
      return;
    }
    if (act.kind === 'gps_xy' && typeof act.x === 'number' && typeof act.y === 'number') {
      engine.setWaypointToCoords(act.x, act.y, act.name || 'Location');
      onClose();
      return;
    }
    if (act.kind === 'summon_car') {
      engine.summonMyCar();
      onClose();
      return;
    }
    if (act.kind === 'summon_boat') {
      engine.summonMyBoat();
      onClose();
    }
  };

  const contacts = getPhoneContacts(engine.story);
  const totalNonPlayerCast = CHARACTERS.filter((c) => c.id !== 'arin').length;
  const pendingTarget = pendingStep?.reportTo ? CHAR_BY_ID[pendingStep.reportTo] : null;
  const ownedFleetKeys = Object.keys(engine.pl.fleet);
  const clk = engine.getClockInfo();
  const taxiBusy = Boolean(engine.taxiDispatch?.active);
  const maxArmor = Math.max(100, hud.maxArmor || 100);
  const armorPct = Math.max(0, Math.min(100, (hud.armor / maxArmor) * 100));

  const WeatherIcon =
    hud.weather === 'Storm'
      ? CloudLightning
      : hud.weather === 'Rain'
      ? CloudRain
      : hud.weather === 'Fog'
      ? CloudFog
      : hud.weather === 'Cloudy'
      ? Cloud
      : Sun;

  const handleCallContact = (charId: string) => {
    const ch = CHAR_BY_ID[charId];
    const name = ch?.name || charId;
    setCalledContact(charId);
    setDialingName(name);
    setCallResult(null);
    window.setTimeout(() => {
      const outcome = engine.initiateContactCall(charId);
      setDialingName(null);
      setCallResult({ name, outcome });
    }, 520);
  };

  const handleCallTaxi = () => {
    engine.callTaxiToPlayer();
    if (engine.taxiDispatch?.active) {
      onClose();
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-30 flex items-end justify-end bg-slate-950/35 p-3 sm:p-5 animate-fade-in"
    >
      {/* Realistic Handheld Smartphone Chassis docked cleanly in bottom-right */}
      <div
        data-testid="phone-modal"
        className="relative w-full max-w-[368px] h-[84vh] max-h-[690px] rounded-[40px] bg-[#161b24] p-[10px] border-[3px] border-slate-500/80 shadow-[0_24px_70px_rgba(0,0,0,0.85)] flex flex-col animate-phone-in"
      >
        {/* Side Hardware Buttons */}
        <div className="hidden sm:block absolute -left-[5px] top-24 w-[3px] h-10 bg-slate-500 rounded-l" />
        <div className="hidden sm:block absolute -left-[5px] top-36 w-[3px] h-12 bg-slate-500 rounded-l" />
        <div className="hidden sm:block absolute -right-[5px] top-28 w-[3px] h-16 bg-slate-500 rounded-r" />

        {/* Inner OLED Screen */}
        <div className="flex-1 min-h-0 flex flex-col rounded-[31px] overflow-hidden bg-[#0a0f18] border border-slate-800 text-slate-100">
          {/* Top Status Bar + Camera Island */}
          <div className="relative px-5 pt-2.5 pb-2 bg-[#070b12] flex items-center justify-between text-[11px] font-mono-tab">
            <span className="font-bold text-slate-100 tracking-tight">{clk.timeFormatted}</span>
            <div className="absolute left-1/2 -translate-x-1/2 top-2 w-24 h-5 rounded-full bg-black border border-slate-800 flex items-center justify-center gap-2">
              <span className="w-8 h-1 rounded-full bg-slate-800" />
              <span className="w-2 h-2 rounded-full bg-[#10203a] border border-sky-900" />
            </div>
            <div className="flex items-center gap-1.5 text-slate-200">
              <Signal className="w-3 h-3 text-emerald-400" />
              <Wifi className="w-3 h-3 text-slate-200" />
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
            </div>
          </div>

          {/* App Header */}
          <div className="px-4 py-2 bg-[#0b111d] border-b border-slate-800/90 flex items-center justify-between">
            <div>
              <div className="font-display font-bold text-lg tracking-wide uppercase text-white leading-none">
                {tab === 'status'
                  ? 'Veyra OS · Status'
                  : tab === 'browser'
                  ? 'VeyraNet · Browser'
                  : tab === 'messages'
                  ? 'Messages'
                  : tab === 'contacts'
                  ? 'Contacts'
                  : tab === 'files'
                  ? 'Case Papers'
                  : 'Road GPS'}
              </div>
              <div className="font-mono-tab text-[9px] uppercase text-slate-400 mt-0.5 flex items-center gap-1.5">
                <span>Day {clk.dayNumber} · {clk.dayPhase}</span>
                <span>·</span>
                <WeatherIcon className="w-3 h-3 text-sky-300 inline" />
                <span>{engine.weather}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Pocket Phone"
              className="w-7 h-7 rounded-full bg-slate-800/90 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Urgent Mission Report Callout */}
          {pendingStep && pendingTarget && (
            <div className="bg-amber-400/15 border-b border-amber-400/70 px-4 py-2.5">
              <div className="font-mono-tab text-[9px] font-bold uppercase tracking-widest text-amber-300">
                Report Needed
              </div>
              <div className="text-[11px] text-slate-100 mt-0.5 leading-snug">
                Send your recovered lead to{' '}
                <span className="font-bold text-amber-300">{pendingTarget.name}</span>.
              </div>
              <button
                type="button"
                onClick={() => engine.sendPhoneReport(pendingTarget.id)}
                className="mt-2 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab text-[11px] font-bold uppercase tracking-wider cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Report to {pendingTarget.shortName}
              </button>
            </div>
          )}

          {/* Screen Body */}
          <div key={tab} className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 animate-tab-in">
            {tab === 'status' && (
              <>
                {/* Location & Wallet Bar */}
                <div className="p-3 rounded-2xl bg-[#111929] border border-slate-800 flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="font-mono-tab text-[9px] uppercase text-slate-400">Location</div>
                    <div className="text-xs font-bold text-white truncate">
                      {hud.inInterior ? `Inside · ${hud.interiorName}` : hud.districtName}
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <div className="font-mono-tab text-[9px] uppercase text-slate-400">Cash</div>
                    <div className="font-mono-tab text-sm font-bold text-emerald-400">
                      ${hud.cash.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Personal My Car & My Boat Quick Dispatch + VeyraNet Browser Shortcut */}
                <div className="grid grid-cols-2 gap-2 font-mono-tab">
                  <button
                    type="button"
                    onClick={() => {
                      engine.summonMyCar();
                      onClose();
                    }}
                    className="p-2.5 rounded-2xl bg-[#161f33] hover:border-amber-400 border border-amber-500/45 text-left cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between text-[9px] uppercase text-amber-300 font-bold">
                      <span className="flex items-center gap-1">
                        <Car className="w-3 h-3" />
                        My Car
                      </span>
                      {hud.carRentalLabel && <span className="text-sky-300">{hud.carRentalLabel}</span>}
                    </div>
                    <div className="text-[11px] font-bold text-white truncate mt-0.5">{hud.myCarName}</div>
                    <div className="text-[9px] text-slate-400">Deliver to curb</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      engine.summonMyBoat();
                      onClose();
                    }}
                    className="p-2.5 rounded-2xl bg-[#0e1f30] hover:border-sky-400 border border-sky-500/45 text-left cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between text-[9px] uppercase text-sky-300 font-bold">
                      <span className="flex items-center gap-1">
                        <Anchor className="w-3 h-3" />
                        My Boat
                      </span>
                      {hud.boatRentalLabel && <span className="text-amber-300">{hud.boatRentalLabel}</span>}
                    </div>
                    <div className="text-[11px] font-bold text-white truncate mt-0.5">{hud.myBoatName}</div>
                    <div className="text-[9px] text-slate-400">Moor at water</div>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setTab('browser')}
                  className="w-full px-3 py-2 rounded-2xl bg-[#0d192b] hover:border-sky-400 border border-sky-500/40 flex items-center justify-between font-mono-tab text-[10px] text-sky-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-bold uppercase">
                    <Globe className="w-3.5 h-3.5 text-sky-400" />
                    VeyraNet Browser
                  </span>
                  <span className="text-slate-400">Search boats, rentals, cars</span>
                </button>

                {/* Vitals Card (HP / Armor / Stamina + Medkit) */}
                <div className="p-3 rounded-2xl bg-[#111929] border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tab text-[10px] uppercase tracking-wider text-slate-300 font-bold flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 text-emerald-400" />
                      Arin Vitals
                    </span>
                    <button
                      type="button"
                      disabled={hud.kits <= 0 || hud.hp >= 100}
                      onClick={onUseMedkit}
                      className="px-2 py-0.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 disabled:opacity-40 border border-emerald-500/50 text-emerald-300 font-mono-tab text-[9px] font-bold uppercase cursor-pointer"
                    >
                      Medkit ({hud.kits}) [H]
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 font-mono-tab">
                    <div>
                      <div className="flex justify-between text-[9px] text-slate-400 mb-0.5">
                        <span>HP</span>
                        <span className={hud.hp < 30 ? 'text-rose-400 font-bold' : 'text-slate-100'}>{hud.hp}</span>
                      </div>
                      <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className="h-full transition-all"
                          style={{
                            width: `${Math.max(0, Math.min(100, hud.hp))}%`,
                            backgroundColor: hud.hp < 30 ? '#ef4444' : '#22c55e'
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[9px] text-slate-400 mb-0.5">
                        <span>ARMOR</span>
                        <span className="text-sky-300">{hud.armor}</span>
                      </div>
                      <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-sky-400 transition-all" style={{ width: `${armorPct}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[9px] text-slate-400 mb-0.5">
                        <span>STAMINA</span>
                        <span className="text-amber-300">{hud.stamina}</span>
                      </div>
                      <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-400 transition-all"
                          style={{ width: `${Math.max(0, Math.min(100, hud.stamina))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Weapon & Vehicle Telemetry */}
                <div className="p-3 rounded-2xl bg-[#111929] border border-slate-800 space-y-2 font-mono-tab">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase text-slate-300 font-bold flex items-center gap-1.5">
                      <Crosshair className="w-3.5 h-3.5 text-amber-400" />
                      {hud.weaponName}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-amber-300">
                        {hud.weaponIsMelee ? 'MELEE' : hud.ammo < 0 ? '∞' : hud.ammo}
                      </span>
                      <button
                        type="button"
                        onClick={onCycleWeapon}
                        className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[9px] text-slate-200 uppercase cursor-pointer"
                      >
                        Switch [Q]
                      </button>
                    </div>
                  </div>

                  {hud.inCar ? (
                    <div className="pt-2 border-t border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-amber-300 font-bold truncate">{hud.carName}</span>
                        <span className="text-slate-300">
                          {hud.speedKmh} {hud.isBoat ? 'KT' : 'KM/H'} · Hull {hud.carHpPct}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[9px]">
                        <Fuel className="w-3 h-3 text-amber-400 shrink-0" />
                        <div className="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-400"
                            style={{ width: `${Math.max(0, Math.min(100, hud.carFuelPct))}%` }}
                          />
                        </div>
                        <span className="w-7 text-right text-slate-300">{hud.carFuelPct}%</span>
                        {hud.jerrycans > 0 && (
                          <button
                            type="button"
                            onClick={onRefuel}
                            className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-bold uppercase cursor-pointer"
                          >
                            +Can ({hud.jerrycans})
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[9px]">
                        <Flame className="w-3 h-3 text-cyan-400 shrink-0" />
                        <div className="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-cyan-400"
                            style={{ width: `${Math.max(0, Math.min(100, hud.nitroPct))}%` }}
                          />
                        </div>
                        <span className="text-cyan-300">NOS [Shift]</span>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-1.5 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Portable Jerrycans: {hud.jerrycans}/3</span>
                      <span>Field Kits: {hud.kits}/5</span>
                    </div>
                  )}
                </div>

                {/* Active Story Objective */}
                {hud.missionTitle && (
                  <div className="p-3 rounded-2xl bg-[#131b2b] border border-amber-400/50 space-y-1">
                    <div className="flex items-center justify-between font-mono-tab text-[9px] uppercase text-amber-400 font-bold">
                      <span className="truncate">
                        EP {hud.missionNum}/{hud.missionTotal} · {hud.missionTitle}
                      </span>
                      <span className="shrink-0 ml-1 text-slate-400">
                        {hud.missionStepIndex}/{hud.missionStepTotal}
                      </span>
                    </div>
                    <div className="text-xs text-slate-100 leading-snug">{hud.missionStepText}</div>
                    <div className="flex items-center justify-between font-mono-tab text-[10px] text-slate-400 pt-0.5">
                      <span className="flex items-center gap-1">
                        <Navigation className="w-3 h-3 text-cyan-400" />
                        {hud.hasGpsRoute && hud.gpsDistMeters > 0
                          ? `GPS ${hud.gpsDistMeters}m`
                          : hud.missionDist > 0
                          ? `${hud.missionDist}m`
                          : 'On site'}
                      </span>
                      {hud.missionKillsLeft > 0 && (
                        <span className="text-rose-400 font-bold">Hostiles: {hud.missionKillsLeft}</span>
                      )}
                      {hud.missionTimeLeft > 0 && (
                        <span className="text-amber-300 font-bold">{Math.ceil(hud.missionTimeLeft)}s</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Active Side Job */}
                {hud.sideMission && (
                  <div className="p-3 rounded-2xl bg-[#0b1b1f] border border-emerald-500/50 space-y-1">
                    <div className="flex items-center justify-between font-mono-tab text-[9px] uppercase text-emerald-300 font-bold">
                      <span className="flex items-center gap-1 truncate">
                        <Briefcase className="w-3 h-3" />
                        {hud.sideMission.title}
                      </span>
                      <span>+${hud.sideMission.reward.toLocaleString()}</span>
                    </div>
                    <div className="text-[11px] text-slate-200">{hud.sideMission.text}</div>
                  </div>
                )}

                {/* Active Citadel Floor / Taxi / Metro / Race / Range Info */}
                {hud.alienFloorInfo && (
                  <div className="p-2.5 rounded-2xl bg-[#180c26] border border-purple-500/60 font-mono-tab text-[10px] text-purple-200">
                    <div className="flex items-center justify-between font-bold text-purple-300">
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-lime-400" />
                        Citadel Floor {hud.alienFloorInfo.floor}/{hud.alienFloorInfo.totalFloors}
                      </span>
                      <span>
                        {hud.alienFloorInfo.waveRemaining > 0
                          ? `Hostiles: ${hud.alienFloorInfo.waveRemaining}`
                          : 'CLEAR'}
                      </span>
                    </div>
                    <div className="text-slate-300 mt-0.5">Vault: {hud.alienFloorInfo.rewardName}</div>
                  </div>
                )}

                {hud.taxiStatus && !hud.taxiLoading && (
                  <div className="p-2.5 rounded-xl bg-[#1b1506] border border-amber-500/60 font-mono-tab text-[10px] text-amber-200 flex items-center gap-2">
                    <Car className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{hud.taxiStatus}</span>
                  </div>
                )}

                {hud.metroRideStatus && (
                  <div className="p-2.5 rounded-xl bg-[#081722] border border-cyan-500/60 font-mono-tab text-[10px] text-cyan-200 flex items-center gap-2">
                    <TrainFront className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">{hud.metroRideStatus}</span>
                  </div>
                )}

                {hud.race && (
                  <div className="p-2.5 rounded-xl bg-[#0b1624] border border-cyan-500/60 font-mono-tab text-[10px] text-cyan-200">
                    RACE · CP {hud.race.cp}/{hud.race.total} · POS #{hud.race.pos} · {hud.race.time.toFixed(1)}s
                  </div>
                )}

                {hud.range && (
                  <div className="p-2.5 rounded-xl bg-[#19140a] border border-amber-500/60 font-mono-tab text-[10px] text-amber-200">
                    SHOOTING RANGE · SCORE {hud.range.score} · {hud.range.time}s
                  </div>
                )}

                {/* Quick Side Contracts Drawer (all 14 contracts launchable straight from Phone) */}
                {!hud.sideMission && (
                  <div className="rounded-2xl bg-[#101827] border border-slate-800 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowJobsDrawer((v) => !v)}
                      className="w-full px-3 py-2 flex items-center justify-between font-mono-tab text-[10px] uppercase tracking-wider text-emerald-300 font-bold hover:bg-slate-800/60 cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5" />
                        Side Contracts ({SIDE_MISSIONS.length})
                      </span>
                      <span className="text-slate-400">{showJobsDrawer ? 'Hide' : 'Pick Job'}</span>
                    </button>
                    {showJobsDrawer && (
                      <div className="px-2.5 pb-2.5 space-y-1.5 max-h-44 overflow-y-auto border-t border-slate-800/80 pt-2">
                        {SIDE_MISSIONS.map((sm) => {
                          const done = engine.story.completedSideMissions.includes(sm.id);
                          return (
                            <button
                              key={sm.id}
                              type="button"
                              onClick={() => {
                                engine.startSideMission(sm);
                                onClose();
                              }}
                              className="w-full text-left p-2 rounded-xl bg-[#0b111d] hover:border-emerald-400 border border-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="text-[11px] font-semibold text-slate-100 truncate">
                                  {sm.title} {done ? '✓' : ''}
                                </div>
                                <div className="font-mono-tab text-[9px] text-slate-400 uppercase truncate">
                                  {sm.category} · {sm.giver}
                                </div>
                              </div>
                              <span className="font-mono-tab text-[10px] font-bold text-emerald-400 shrink-0">
                                +${sm.reward.toLocaleString()}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Compact Free Roam Controls Card */}
                <div className="p-3 rounded-2xl bg-[#0e1b18] border border-emerald-500/40 space-y-2 font-mono-tab">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold">
                      Free Roam Sandbox
                    </span>
                    <button
                      type="button"
                      onClick={() => engine.toggleFreeRoamMode()}
                      className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase cursor-pointer border ${
                        hud.freeRoam
                          ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                          : 'bg-slate-900 text-slate-300 border-slate-700'
                      }`}
                    >
                      {hud.freeRoam ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  {hud.freeRoam && (
                    <div className="space-y-1.5 pt-1 border-t border-emerald-500/20">
                      <div className="grid grid-cols-2 gap-1.5 text-[9px]">
                        <button
                          type="button"
                          onClick={() => engine.togglePoliceDisabled()}
                          className={`py-1.5 rounded-lg border uppercase font-bold cursor-pointer ${
                            hud.policeDisabled
                              ? 'bg-sky-400 text-slate-950 border-sky-200'
                              : 'bg-[#101827] text-slate-200 border-slate-700'
                          }`}
                        >
                          Police: {hud.policeDisabled ? 'OFF' : 'ON'}
                        </button>
                        <button
                          type="button"
                          onClick={() => engine.fullRestoreAndRepair()}
                          className="py-1.5 rounded-lg bg-[#101827] hover:border-emerald-400 border border-slate-700 text-emerald-300 uppercase font-bold cursor-pointer"
                        >
                          Full Restore
                        </button>
                      </div>
                      <div className="grid grid-cols-4 gap-1 text-[9px]">
                        {[
                          { label: 'Dawn', h: 6 },
                          { label: 'Day', h: 13 },
                          { label: 'Dusk', h: 18.5 },
                          { label: 'Night', h: 22.5 }
                        ].map((t) => (
                          <button
                            key={t.label}
                            type="button"
                            onClick={() => engine.setTimeOfDay(t.h)}
                            className="py-1 rounded-lg bg-[#101827] hover:bg-amber-400 hover:text-slate-950 border border-slate-700 text-slate-200 uppercase font-bold cursor-pointer"
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-3 gap-1 text-[9px]">
                        <button
                          type="button"
                          onClick={() => {
                            engine.spawnFreeRoamVehicle('hyperion');
                            onClose();
                          }}
                          className="py-1.5 rounded-lg bg-[#1c180a] hover:border-amber-400 border border-amber-500/50 text-amber-300 uppercase font-bold cursor-pointer"
                        >
                          Hypercar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            engine.teleportFreeRoam('forest_north');
                            onClose();
                          }}
                          className="py-1.5 rounded-lg bg-[#0d1d16] hover:border-emerald-400 border border-emerald-500/50 text-emerald-300 uppercase font-bold cursor-pointer"
                        >
                          Forest
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            engine.teleportFreeRoam('river_valley');
                            onClose();
                          }}
                          className="py-1.5 rounded-lg bg-[#0b1926] hover:border-sky-400 border border-sky-500/50 text-sky-300 uppercase font-bold cursor-pointer"
                        >
                          River
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick App Shortcuts moved cleanly off main HUD into Phone */}
                <div className="grid grid-cols-3 gap-1.5 pt-1 font-mono-tab text-[10px] uppercase">
                  <button
                    type="button"
                    onClick={onOpenMap}
                    className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-[#121a2a] hover:border-sky-400 border border-slate-700 text-sky-300 font-bold cursor-pointer"
                  >
                    <MapIcon className="w-4 h-4" />
                    Map [M]
                  </button>
                  <button
                    type="button"
                    onClick={onOpenMenu}
                    className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-[#121a2a] hover:border-amber-400 border border-slate-700 text-amber-300 font-bold cursor-pointer"
                  >
                    <MenuIcon className="w-4 h-4" />
                    Menu
                  </button>
                  <button
                    type="button"
                    disabled={taxiBusy}
                    onClick={handleCallTaxi}
                    className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-[#1d1809] hover:border-amber-300 disabled:opacity-50 border border-amber-500/60 text-amber-300 font-bold cursor-pointer"
                  >
                    <Car className="w-4 h-4" />
                    {taxiBusy ? 'En Route' : 'Taxi'}
                  </button>
                </div>
              </>
            )}

            {tab === 'browser' && (
              <div className="space-y-2.5">
                {/* VeyraNet Address & Search Bar */}
                <div className="p-2.5 rounded-2xl bg-[#111929] border border-slate-700/90 space-y-2">
                  <div className="flex items-center gap-1.5 bg-[#070b13] border border-slate-700 rounded-xl px-2.5 py-1.5">
                    <Search className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <input
                      type="text"
                      data-testid="phone-browser-input"
                      aria-label="Search VeyraNet"
                      value={browserQuery}
                      onChange={(e) => {
                        setBrowserQuery(e.target.value);
                        setBrowserNotice(null);
                      }}
                      placeholder="Type boat, car, rent, garage, gun..."
                      className="flex-1 min-w-0 bg-transparent text-xs text-white placeholder:text-slate-500 outline-none font-mono-tab"
                    />
                    {browserQuery && (
                      <button
                        type="button"
                        onClick={() => setBrowserQuery('')}
                        aria-label="Clear search"
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Quick Topic Chips */}
                  <div className="flex flex-wrap gap-1">
                    {BROWSER_QUICK_TOPICS.map((topic) => {
                      const isSel = browserQuery.trim().toLowerCase() === topic.query;
                      return (
                        <button
                          key={topic.query}
                          type="button"
                          onClick={() => {
                            setBrowserQuery(topic.query);
                            setBrowserNotice(null);
                          }}
                          className={`px-2 py-0.5 rounded-lg font-mono-tab text-[9px] uppercase font-bold border cursor-pointer transition-colors ${
                            isSel
                              ? 'bg-sky-400 text-slate-950 border-sky-300'
                              : 'bg-[#0b1220] text-slate-300 border-slate-700 hover:border-sky-400'
                          }`}
                        >
                          {topic.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between font-mono-tab text-[9px] text-slate-400 pt-0.5">
                    <span className="truncate text-sky-300/90">{browserResult.url}</span>
                    <span className="text-emerald-400 font-bold shrink-0 ml-2">
                      ${hud.cash.toLocaleString()}
                    </span>
                  </div>
                </div>

                {browserNotice && (
                  <div
                    data-testid="phone-browser-notice"
                    className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/60 font-mono-tab text-[10px] text-emerald-200"
                  >
                    {browserNotice}
                  </div>
                )}

                {/* Result Summary Banner */}
                <div className="px-1">
                  <div className="font-display font-bold text-sm uppercase tracking-wide text-white leading-tight">
                    {browserResult.headline}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    {browserResult.summary}
                  </div>
                </div>

                {/* Structured Search Result Sections */}
                {browserResult.sections.map((sec) => (
                  <div key={sec.id} className="space-y-1.5">
                    <div className="flex items-center justify-between px-1 pt-1">
                      <span className="font-mono-tab text-[10px] font-bold uppercase tracking-wider text-slate-200">
                        {sec.title}
                      </span>
                      <span className="font-mono-tab text-[9px] font-bold uppercase text-sky-400">
                        {sec.badge}
                      </span>
                    </div>

                    {sec.items.map((item) => (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-2xl bg-[#111929] border border-slate-800 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white leading-tight">{item.title}</div>
                            <div className="font-mono-tab text-[10px] text-slate-300 mt-0.5 leading-snug">
                              {item.subtitle}
                            </div>
                          </div>
                          <span
                            className={`shrink-0 font-mono-tab text-[10px] font-bold px-1.5 py-0.5 rounded-lg border ${
                              item.owned
                                ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                                : item.rented
                                ? 'bg-amber-400/15 border-amber-400/60 text-amber-300'
                                : 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                            }`}
                          >
                            {item.priceLabel}
                          </span>
                        </div>

                        <div className="text-[10px] text-slate-400 leading-snug">{item.meta}</div>

                        {item.actions.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {item.actions.map((act, idx) => {
                              const unaffordable =
                                typeof act.cost === 'number' && act.cost > hud.cash;
                              const toneClass =
                                act.tone === 'emerald'
                                  ? 'bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/60 text-emerald-200'
                                  : act.tone === 'sky'
                                  ? 'bg-sky-500/20 hover:bg-sky-500/35 border-sky-400/60 text-sky-200'
                                  : act.tone === 'primary'
                                  ? 'bg-amber-400 hover:bg-amber-300 border-amber-200 text-slate-950'
                                  : 'bg-[#0b1220] hover:border-slate-500 border-slate-700 text-slate-200';
                              return (
                                <button
                                  key={`${item.id}_act_${idx}`}
                                  type="button"
                                  disabled={unaffordable}
                                  onClick={() => handleBrowserAction(act)}
                                  className={`px-2.5 py-1 rounded-xl border font-mono-tab text-[10px] font-bold uppercase cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors ${toneClass}`}
                                >
                                  {act.label}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {tab === 'messages' && (
              <>
                {engine.messages.length === 0 ? (
                  <div className="text-center text-slate-400 text-xs py-12 font-mono-tab">No messages yet.</div>
                ) : (
                  engine.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-2xl text-xs leading-relaxed ${
                        m.incoming
                          ? 'bg-[#162033] border border-slate-700/70 mr-6 rounded-tl-sm'
                          : 'bg-sky-600/25 border border-sky-400/40 ml-6 rounded-tr-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono-tab text-[9px] mb-1">
                        <span className={m.incoming ? 'text-amber-300 font-bold' : 'text-sky-300 font-bold'}>
                          {m.fromName}
                        </span>
                        <span className="text-slate-400">{m.timestamp}</span>
                      </div>
                      <p className="text-slate-100">{m.text}</p>
                    </div>
                  ))
                )}
              </>
            )}

            {tab === 'contacts' && (
              <>
                <div
                  data-contact-id="taxi_dispatch"
                  className="p-3 rounded-2xl bg-[#1d1809] border border-amber-400/70 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center bg-amber-400 text-slate-950">
                        <Car className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-amber-200 truncate">Veyra Yellow Cab</div>
                        <div className="font-mono-tab text-[9px] text-amber-400/90 uppercase">
                          24/7 Dispatch · Map Drop-Off
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={taxiBusy}
                      onClick={handleCallTaxi}
                      className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-mono-tab text-[10px] font-bold uppercase cursor-pointer"
                    >
                      <PhoneCall className="w-3 h-3" />
                      {taxiBusy ? 'En Route' : 'Call Taxi'}
                    </button>
                  </div>
                  <div className="text-[10px] text-slate-300 leading-snug">
                    Dispatches Yellow Cab #42 to your curb, then opens the map to pick any non-restricted drop-off.
                  </div>
                </div>

                {/* Live Call-and-Response Status Card (Answered / Missed + Main & Side Mission Info!) */}
                {dialingName && (
                  <div
                    data-testid="phone-call-dialing"
                    className="p-3 rounded-2xl bg-[#0e192b] border border-sky-400/70 space-y-1 animate-fade-in"
                  >
                    <div className="font-mono-tab text-[10px] uppercase tracking-wider text-sky-300 font-bold">
                      Dialing {dialingName}...
                    </div>
                    <div className="text-[11px] text-slate-300">Ringing encrypted Veyra relay...</div>
                  </div>
                )}

                {callResult && !dialingName && (
                  <div
                    data-testid="phone-call-outcome"
                    className={`p-3 rounded-2xl border space-y-2 animate-dock-in ${
                      callResult.outcome.answered
                        ? 'bg-[#0c1d18] border-emerald-400/70'
                        : 'bg-[#1f1215] border-rose-400/70'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono-tab text-[9px] uppercase font-bold">
                      <span className={callResult.outcome.answered ? 'text-emerald-300' : 'text-rose-300'}>
                        {callResult.outcome.statusLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCallResult(null)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                    <div className="text-xs font-bold text-white">{callResult.outcome.contactName || callResult.name}</div>
                    <p className="text-[11px] text-slate-200 leading-snug">&ldquo;{callResult.outcome.replyText}&rdquo;</p>
                    {callResult.outcome.mainMission && (
                      <div className="p-2 rounded-xl bg-amber-400/15 border border-amber-400/50 space-y-1">
                        <div className="font-mono-tab text-[9px] uppercase font-bold text-amber-300">
                          MAIN MISSION · {callResult.outcome.mainMission.title}
                        </div>
                        <div className="text-[11px] text-amber-100 leading-snug">
                          {callResult.outcome.mainMission.detail}
                        </div>
                        {callResult.outcome.mainMission.locId && (
                          <button
                            type="button"
                            onClick={() => {
                              engine.setWaypointToLocation(callResult.outcome.mainMission!.locId!);
                              onClose();
                            }}
                            className="mt-1 px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono-tab text-[9px] font-bold uppercase cursor-pointer"
                          >
                            Track Main Lead
                          </button>
                        )}
                      </div>
                    )}
                    {callResult.outcome.sideMission && (
                      <div className="p-2 rounded-xl bg-sky-500/15 border border-sky-400/50 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-mono-tab text-[9px] uppercase font-bold text-sky-300">
                            SIDE MISSION AVAILABLE
                          </div>
                          <div className="text-[11px] text-slate-100 truncate">
                            {callResult.outcome.sideMission.title} (+${callResult.outcome.sideMission.reward})
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            engine.startSideMissionById(callResult.outcome.sideMission!.id);
                            onClose();
                          }}
                          className="shrink-0 px-2.5 py-1 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-mono-tab text-[9px] font-bold uppercase cursor-pointer"
                        >
                          Accept
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between font-mono-tab text-[9px] uppercase text-slate-400 px-1 pt-1">
                  <span>Directory</span>
                  <span>
                    {contacts.length} / {totalNonPlayerCast} Met
                  </span>
                </div>

                {contacts.map((ch) => (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#121a2a] border border-slate-800"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-display font-bold text-sm text-slate-950"
                        style={{ backgroundColor: ch.color }}
                      >
                        {ch.shortName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-slate-100 truncate">{ch.name}</div>
                        <div className="font-mono-tab text-[9px] text-slate-400 truncate">{ch.faction}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      data-call-contact={ch.id}
                      disabled={dialingName !== null}
                      onClick={() => handleCallContact(ch.id)}
                      className={`shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-mono-tab text-[10px] font-bold uppercase cursor-pointer disabled:opacity-50 ${
                        pendingStep?.reportTo === ch.id
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      <PhoneCall className="w-3 h-3" />
                      {pendingStep?.reportTo === ch.id
                        ? 'Report'
                        : calledContact === ch.id && dialingName
                        ? 'Calling...'
                        : 'Call'}
                    </button>
                  </div>
                ))}

                <div className="p-2.5 rounded-xl bg-[#0d1422] border border-slate-800 text-[10px] text-slate-400 flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>
                    {Math.max(0, totalNonPlayerCast - contacts.length)} contacts unlock as you meet them in Veyra.
                  </span>
                </div>

                {ownedFleetKeys.length > 0 && (
                  <div className="pt-2 border-t border-slate-800">
                    <div className="flex items-center gap-1.5 font-mono-tab text-[9px] uppercase tracking-wider text-sky-300 mb-2 px-1">
                      <Bike className="w-3.5 h-3.5" />
                      Juno Vehicle Drop
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {ownedFleetKeys.map((k) => {
                        const spec = VEHICLE_MODELS[k];
                        if (!spec || spec.isBoat) return null;
                        return (
                          <button
                            key={k}
                            type="button"
                            onClick={() => {
                              engine.requestVehicleDrop(k);
                              onClose();
                            }}
                            className="text-left p-2 rounded-xl bg-[#121a2a] hover:border-sky-400 border border-slate-700 cursor-pointer"
                          >
                            <div className="text-[11px] font-semibold text-slate-100 truncate">{spec.name}</div>
                            <div className="font-mono-tab text-[9px] text-sky-300">Deliver</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

            {tab === 'files' && (
              <>
                {engine.collectedPapers.length === 0 ? (
                  <div className="text-center text-slate-400 text-xs py-12 font-mono-tab leading-relaxed">
                    No papers collected yet.
                  </div>
                ) : (
                  engine.collectedPapers.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onInspectPaper(p)}
                      className="w-full text-left p-3 rounded-2xl bg-[#121a2a] hover:border-amber-400 border border-slate-700/80 cursor-pointer"
                    >
                      <div className="text-xs font-bold text-slate-100">{p.title}</div>
                      <div className="text-[11px] text-slate-400 mt-1 line-clamp-2">{p.body[0]}</div>
                    </button>
                  ))
                )}
              </>
            )}

            {tab === 'gps' && (
              <div className="space-y-1.5">
                <div className="font-mono-tab text-[9px] uppercase text-sky-300 px-1">
                  Tap destination for road-following GPS
                </div>
                {GPS_SHORTCUTS.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      engine.setWaypointToLocation(loc.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#121a2a] hover:border-sky-400 border border-slate-800 cursor-pointer"
                  >
                    <span className="text-xs font-medium text-slate-100 truncate">{loc.label}</span>
                    <span className="font-mono-tab text-[9px] text-sky-400 font-bold shrink-0 ml-2">{loc.tag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 6-Tab Bottom App Dock + Home Bar */}
          <div className="bg-[#080d16] border-t border-slate-800/90 px-1.5 pt-2 pb-1.5">
            <div className="grid grid-cols-6 gap-0.5">
              {[
                { id: 'status' as const, label: 'Status', icon: Activity },
                { id: 'browser' as const, label: 'Web', icon: Globe },
                { id: 'messages' as const, label: 'Msgs', icon: MessageSquare },
                { id: 'contacts' as const, label: 'Calls', icon: Users },
                { id: 'files' as const, label: 'Papers', icon: FileText },
                { id: 'gps' as const, label: 'GPS', icon: MapPin }
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl cursor-pointer transition-colors ${
                      active ? 'bg-amber-400/18 text-amber-300' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="font-mono-tab text-[9px] uppercase">{item.label}</span>
                    {item.id === 'messages' && hud.unreadMessages > 0 && (
                      <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex justify-center">
              <button
                type="button"
                onClick={onClose}
                aria-label="Home — Close Phone"
                className="w-28 h-1 rounded-full bg-slate-500/80 hover:bg-slate-300 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
