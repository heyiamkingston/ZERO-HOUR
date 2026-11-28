import { useCallback, useEffect, useRef, useState } from 'react';
import { CityMapModal } from './components/CityMapModal';
import { DialogueAndShopModal } from './components/DialogueAndShopModal';
import { Hud } from './components/Hud';
import { MenuModal } from './components/MenuModal';
import { PaperViewerModal } from './components/PaperViewerModal';
import { PhoneModal } from './components/PhoneModal';
import { TitleScreen } from './components/TitleScreen';
import { ZeroHourEngine, type ActiveModalPayload } from './game/engine';
import type { HudSnapshot, PaperEvidence } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  mode: 'title',
  playerState: 'play',
  playerAge: 28,
  dayNumber: 1,
  timeFormatted: '21:30',
  dayPhase: 'Night',
  weather: 'Clear',
  wantedHeatPct: 0,
  maxArmor: 100,
  taxiStatus: null,
  taxiMapSelect: false,
  taxiLoading: null,
  metroRideStatus: null,
  alienFloorInfo: null,
  activeBoss: null,
  nitroPct: 100,
  hiddenPlacesFound: 0,
  hiddenPlacesTotal: 6,
  hasGpsRoute: false,
  gpsDistMeters: 0,
  cash: 120,
  hp: 100,
  stamina: 100,
  armor: 0,
  hunger: 85,
  wanted: 0,
  activeBubblePrompt: null,
  bustPct: 0,
  bustSecsLeft: 0,
  pullOutPct: 0,
  policeInterceptMsg: '',
  weaponName: 'Bare Knuckles',
  weaponRole: 'Unarmed',
  weaponIsMelee: true,
  ammo: -1,
  kits: 1,
  jerrycans: 1,
  inCar: false,
  carName: '',
  carHpPct: 100,
  carFuelPct: 100,
  isBike: false,
  isBoat: false,
  speedKmh: 0,
  inInterior: false,
  interiorName: '',
  districtName: 'Veyra',
  missionTitle: null,
  missionNum: 0,
  missionTotal: 63,
  missionChapter: '',
  missionStepText: '',
  missionStepIndex: 0,
  missionStepTotal: 0,
  missionTimeLeft: 0,
  missionDist: 0,
  missionKillsLeft: 0,
  sideMission: null,
  chase: null,
  race: null,
  range: null,
  prompt: '',
  toast: '',
  banner: { title: '', subtitle: '', tone: '' },
  caption: null,
  unreadMessages: 0,
  phoneNeedsReport: false,
  phoneReportTarget: null,
  hiddenCheckpointsFound: 0,
  hiddenCheckpointsTotal: 63,
  evidenceFound: 0,
  missionsCompleted: 0,
  sideMissionsCompleted: 0,
  storyDone: false,
  endingKey: null,
  hasSave: false,
  freeRoam: false,
  policeDisabled: false,
  myCarName: 'Mako GT',
  myBoatName: 'Harbor Skiff',
  carRentalLabel: null,
  boatRentalLabel: null
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ZeroHourEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [modal, setModal] = useState<ActiveModalPayload>({ kind: 'none' });
  const [phoneRevision, setPhoneRevision] = useState(0);
  const [reReadPaper, setReReadPaper] = useState<PaperEvidence | null>(null);
  const [saveChapter, setSaveChapter] = useState<number | null>(null);
  const [titleSettingsOpen, setTitleSettingsOpen] = useState(false);
  const [, setSettingsTick] = useState(0);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;

    const eng = new ZeroHourEngine(cv, {
      onHudUpdate: (snap) => setHud(snap),
      onModalChange: (payload) => setModal(payload),
      onPhoneUpdate: () => setPhoneRevision((r) => r + 1)
    });
    engineRef.current = eng;

    const sv = eng.peekSave();
    setSaveChapter(sv ? sv.ch : null);
    eng.emitHud(true);

    // Support ?autostart=1 for instant gameplay launch & automated inspection
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      eng.beginGame(false, 28);
    }

    return () => {
      eng.destroy();
      engineRef.current = null;
    };
  }, []);

  // Expose live game mode on body dataset for clean state inspection
  useEffect(() => {
    document.body.dataset.state = hud.mode === 'play' ? 'playing' : hud.mode;
    document.body.dataset.interior = hud.inInterior ? '1' : '0';
  }, [hud.mode, hud.inInterior]);

  // Allow Enter / Space to start from Title Screen (unless Settings modal is open)
  useEffect(() => {
    if (hud.mode !== 'title' || titleSettingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const eng = engineRef.current;
        if (!eng) return;
        const sv = eng.peekSave();
        eng.beginGame(!!sv, 28);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hud.mode, titleSettingsOpen]);

  const attachMinimap = useCallback((el: HTMLCanvasElement | null) => {
    engineRef.current?.attachMinimap(el);
  }, []);

  const handleContinue = useCallback(() => {
    engineRef.current?.beginGame(true);
  }, []);

  const handleNewGame = useCallback((playerAge: number) => {
    engineRef.current?.beginGame(false, playerAge);
  }, []);

  const handleFreeRoam = useCallback(() => {
    engineRef.current?.beginFreeRoam();
  }, []);

  const handleTouchKey = useCallback((key: string, down: boolean) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.touchKeys[key] = down;
  }, []);

  const eng = engineRef.current;

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#0a0f18]">
      {/* Isolated 2.5D Game World Canvas */}
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Title Screen */}
      {hud.mode === 'title' && (
        <TitleScreen
          hud={hud}
          saveChapter={saveChapter}
          settings={
            eng?.settings || {
              sound: true,
              vol: 0.6,
              caps: true,
              mini: true,
              shake: true,
              diff: 1,
              zoomPref: 1.0,
              weather: true
            }
          }
          onUpdateSettings={(patch) => {
            eng?.updateSettings(patch);
            setSettingsTick((n) => n + 1);
          }}
          onSettingsOpenChange={setTitleSettingsOpen}
          onContinue={handleContinue}
          onNewGame={handleNewGame}
          onFreeRoam={handleFreeRoam}
        />
      )}

      {/* Active Street / Interior HUD */}
      {hud.mode !== 'title' && eng && (
        <Hud
          hud={hud}
          showMinimap={eng.settings.mini && hud.mode === 'play'}
          onAttachMinimap={attachMinimap}
          onOpenPhone={() => eng.openPhone()}
          onOpenMap={() => eng.openMap()}
          onOpenMenu={() => eng.openMenu()}
          onInteract={() => eng.pressInteract()}
          onPunch={() => eng.performPunch()}
          onRefuel={() => eng.refuelWithJerrycan()}
          onCycleWeapon={() => eng.cycleWeapon()}
          onUseMedkit={() => eng.useMedkit()}
          onSummonMyCar={() => eng.summonMyCar()}
          onSummonMyBoat={() => eng.summonMyBoat()}
          onTouchKey={handleTouchKey}
        />
      )}

      {/* In-Game Handheld Smartphone Modal (holds all extended HUD status & controls) */}
      {hud.mode === 'phone' && eng && !reReadPaper && (
        <PhoneModal
          engine={eng}
          hud={hud}
          revision={phoneRevision}
          onClose={() => eng.closeModal()}
          onOpenMap={() => eng.openMap()}
          onOpenMenu={() => eng.openMenu()}
          onCycleWeapon={() => eng.cycleWeapon()}
          onUseMedkit={() => eng.useMedkit()}
          onRefuel={() => eng.refuelWithJerrycan()}
          onInspectPaper={(p) => setReReadPaper(p)}
        />
      )}

      {/* Re-read Paper Document from Phone Case Files */}
      {reReadPaper && (
        <PaperViewerModal paper={reReadPaper} onConfirm={() => setReReadPaper(null)} />
      )}

      {/* Live Mission Paper Evidence Viewer */}
      {hud.mode === 'paper' && modal.kind === 'paper' && modal.paper && eng && (
        <PaperViewerModal
          paper={modal.paper}
          onConfirm={() => {
            const cb = modal.onComplete;
            eng.closeModal();
            if (cb) cb();
          }}
        />
      )}

      {/* Dialogue / Choices / Shops / Auto Exchange / Fuel / Garage / Metro / Arcade / Ending */}
      {eng &&
        (hud.mode === 'dlg' ||
          hud.mode === 'shop' ||
          hud.mode === 'choice' ||
          hud.mode === 'ending') && (
          <DialogueAndShopModal engine={eng} modal={modal} onClose={() => eng.closeModal()} />
        )}

      {/* Pause Menu (Overview, Progress, 18 Episodes, 8 Side Jobs, Progressive Cast, Settings, Controls) */}
      {hud.mode === 'menu' && eng && (
        <MenuModal
          engine={eng}
          revision={phoneRevision}
          onClose={() => eng.closeModal()}
          onOpenPhone={() => eng.openPhone()}
          onOpenMap={() => eng.openMap()}
          onQuitToTitle={() => {
            const sv = eng.peekSave();
            setSaveChapter(sv ? sv.ch : eng.story.ch);
            eng.returnToTitle();
          }}
        />
      )}

      {/* Full Interactive City Map */}
      {hud.mode === 'map' && eng && (
        <CityMapModal engine={eng} taxiMapSelect={hud.taxiMapSelect} onClose={() => eng.closeModal()} />
      )}
    </main>
  );
}
