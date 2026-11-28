import { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  Car,
  Compass,
  Crosshair,
  Filter,
  Landmark,
  MapPin,
  Minus,
  Plus,
  Shield,
  ShieldAlert,
  Sparkles,
  Warehouse,
  X
} from 'lucide-react';
import type { ZeroHourEngine } from '../game/engine';
import { computeTaxiFare } from '../game/rules';
import type { MapFilterCategory, Poi } from '../game/types';
import { clamp, distAtCell, NX, NY, POI_COL, POI_LABEL, WORLD_H, WORLD_W } from '../game/world';

interface CityMapModalProps {
  engine: ZeroHourEngine;
  taxiMapSelect?: boolean;
  onClose: () => void;
}

const FILTER_TABS: { id: MapFilterCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'missions', label: 'Missions' },
  { id: 'fort', label: 'Fort (5L)' },
  { id: 'alien', label: 'Alien & Secrets' },
  { id: 'shops', label: 'Shops & Garage' },
  { id: 'crime', label: 'Heists & Crime' },
  { id: 'transit', label: 'Transit & Tunnels' }
];

interface TaxiTargetSelection {
  x: number;
  y: number;
  name: string;
  poi?: Poi;
  fare: number;
  restricted: boolean;
  reason: string;
}

export function CityMapModal({ engine, taxiMapSelect, onClose }: CityMapModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selPoi, setSelPoi] = useState<Poi | null>(null);
  const [filter, setFilter] = useState<MapFilterCategory>('all');
  const [taxiTarget, setTaxiTarget] = useState<TaxiTargetSelection | null>(null);
  const dragRef = useRef<{ active: boolean; sx: number; sy: number; cx: number; cy: number; moved: boolean }>({
    active: false,
    sx: 0,
    sy: 0,
    cx: 0,
    cy: 0,
    moved: false
  });
  const [redrawTick, setRedrawTick] = useState(0);

  const isTaxiMode = Boolean(
    taxiMapSelect || (engine.taxiDispatch?.active && engine.taxiDispatch.phase === 'selecting_map')
  );

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    engine.drawFullCityMap(cv, selPoi, filter);
  }, [engine, selPoi, filter, redrawTick, isTaxiMode]);

  useEffect(() => {
    const onResize = () => setRedrawTick((t) => t + 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      engine.mapView.zoom = clamp(engine.mapView.zoom * (e.deltaY < 0 ? 1.18 : 1 / 1.18), 0.72, 6.5);
      setRedrawTick((t) => t + 1);
    };
    cv.addEventListener('wheel', onWheel, { passive: false });
    return () => cv.removeEventListener('wheel', onWheel);
  }, [engine]);

  const zoomBy = (factor: number) => {
    engine.mapView.zoom = clamp(engine.mapView.zoom * factor, 0.72, 6.5);
    setRedrawTick((t) => t + 1);
  };

  const centerOn = (x: number, y: number, zoom?: number) => {
    engine.mapView.cx = x;
    engine.mapView.cy = y;
    if (zoom !== undefined) engine.mapView.zoom = zoom;
    setRedrawTick((t) => t + 1);
  };

  const screenToWorld = (clientX: number, clientY: number) => {
    const cv = canvasRef.current;
    if (!cv) return { x: WORLD_W / 2, y: WORLD_H / 2 };
    const rect = cv.getBoundingClientRect();
    const w = Math.max(200, rect.width);
    const h = Math.max(200, rect.height);
    const base = Math.min(w / WORLD_W, h / WORLD_H);
    const s = base * engine.mapView.zoom;
    return {
      x: engine.mapView.cx + (clientX - rect.left - w / 2) / s,
      y: engine.mapView.cy + (clientY - rect.top - h / 2) / s
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      sx: e.clientX,
      sy: e.clientY,
      cx: engine.mapView.cx,
      cy: engine.mapView.cy,
      moved: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const cv = canvasRef.current;
    if (!cv) return;
    const dx = e.clientX - dragRef.current.sx;
    const dy = e.clientY - dragRef.current.sy;
    if (Math.hypot(dx, dy) > 4) dragRef.current.moved = true;
    const rect = cv.getBoundingClientRect();
    const s = Math.min(rect.width / WORLD_W, rect.height / WORLD_H) * engine.mapView.zoom;
    engine.mapView.cx = clamp(dragRef.current.cx - dx / s, 0, WORLD_W);
    engine.mapView.cy = clamp(dragRef.current.cy - dy / s, 0, WORLD_H);
    setRedrawTick((t) => t + 1);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    if (wasMoved) return;

    const pt = screenToWorld(e.clientX, e.clientY);
    let best: Poi | null = null;
    let bd = 320 / Math.max(0.75, engine.mapView.zoom);
    for (const q of engine.world.pois) {
      if (!engine.matchesMapFilter(q, filter)) continue;
      const d = Math.hypot(q.x - pt.x, q.y - pt.y);
      if (d < bd) {
        bd = d;
        best = q;
      }
    }

    if (isTaxiMode) {
      const tx = best ? best.x : clamp(pt.x, 120, WORLD_W - 120);
      const ty = best ? best.y : clamp(pt.y, 120, WORLD_H - 120);
      const check = engine.isPointRestrictedForTaxi(tx, ty, best || undefined);
      const dist = Math.hypot(tx - engine.pl.x, ty - engine.pl.y);
      const fare = computeTaxiFare(dist);
      const ci = clamp(Math.floor((tx / WORLD_W) * NX), 0, NX - 1);
      const cj = clamp(Math.floor((ty / WORLD_H) * NY), 0, NY - 1);
      const distObj = distAtCell(engine.world, ci, cj);
      const name = best ? best.name : `${distObj?.name || 'Veyra'} Street Drop-off`;
      setSelPoi(best);
      setTaxiTarget({
        x: tx,
        y: ty,
        name,
        poi: best || undefined,
        fare,
        restricted: check.restricted,
        reason: check.reason
      });
      setRedrawTick((t) => t + 1);
      return;
    }

    if (best) {
      setSelPoi(best);
    } else {
      setSelPoi(null);
      engine.wp = { x: pt.x, y: pt.y };
      engine.recomputeGpsRoute();
      engine.toast('Road-following GPS route set.');
      setRedrawTick((t) => t + 1);
    }
  };

  const jumpToPoi = (id: string, z = 2.6) => {
    const p = engine.world.locPos[id];
    if (p) centerOn(p.x, p.y, z);
  };

  const handleClose = () => {
    if (isTaxiMode) {
      engine.cancelTaxiDispatch();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-3 sm:p-5 animate-fade-in">
      <div className="w-full max-w-[1100px] h-[90vh] flex flex-col bg-[#0b101a] border-2 border-slate-600 text-slate-100 shadow-2xl animate-dock-in">
        {/* Taxi Destination Picker Banner */}
        {isTaxiMode && (
          <div className="px-4 py-2.5 bg-amber-400 text-slate-950 flex flex-wrap items-center justify-between gap-2 border-b-2 border-amber-200">
            <div className="flex items-center gap-2 font-mono-tab text-xs font-bold uppercase tracking-wider">
              <Car className="w-4 h-4 shrink-0" />
              <span>
                Veyra Yellow Cab #42 Ready · Click any non-restricted street or landmark on the map (Cash: $
                {engine.pl.cash.toLocaleString()})
              </span>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="px-3 py-1 bg-slate-950 hover:bg-slate-800 text-amber-300 font-mono-tab text-[11px] font-bold uppercase cursor-pointer"
            >
              Cancel Taxi
            </button>
          </div>
        )}

        {/* Top Bar */}
        <div className="px-4 py-2.5 bg-[#080c14] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono-tab text-[10px] uppercase tracking-[0.2em] text-sky-400">
              Veyra 5× Archipelago · Silverbrook River · Whispering Forests · Ponds · Airport · Fort Morrow · Sector-0
            </div>
            <div className="font-display font-extrabold text-lg sm:text-xl uppercase tracking-wide">
              {isTaxiMode
                ? 'Select Non-Restricted Taxi Drop-Off (Fort Morrow, VPD HQ, Prison & Sector-0 Blocked)'
                : 'Filter Map & Click Any POI or Street for Road-Following Cyan GPS'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 font-mono-tab text-[11px]">
            <button
              type="button"
              onClick={() => zoomBy(1.3)}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 cursor-pointer"
              aria-label="Zoom In"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => zoomBy(1 / 1.3)}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 cursor-pointer"
              aria-label="Zoom Out"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => centerOn(WORLD_W / 2, WORLD_H / 2, 0.85)}
              className="flex items-center gap-1 px-2 py-1.5 bg-slate-800 hover:border-sky-400 border border-slate-600 uppercase cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              Fit All
            </button>
            <button
              type="button"
              onClick={() => centerOn(engine.pl.x, engine.pl.y, 2.2)}
              className="flex items-center gap-1 px-2 py-1.5 bg-slate-800 hover:border-amber-400 border border-slate-600 uppercase cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5 text-amber-400" />
              Me
            </button>
            <button
              type="button"
              onClick={() => jumpToPoi('player_garage', 2.8)}
              className="flex items-center gap-1 px-2 py-1.5 bg-orange-950/80 hover:border-orange-400 border border-orange-700 text-orange-200 uppercase cursor-pointer"
            >
              <Warehouse className="w-3.5 h-3.5" />
              Garage
            </button>
            <button
              type="button"
              onClick={() => jumpToPoi('dealer', 2.6)}
              className="flex items-center gap-1 px-2 py-1.5 bg-emerald-950/80 hover:border-emerald-400 border border-emerald-700 text-emerald-200 uppercase cursor-pointer"
            >
              <Car className="w-3.5 h-3.5" />
              Auto
            </button>
            <button
              type="button"
              onClick={() => jumpToPoi('bank', 2.6)}
              className="flex items-center gap-1 px-2 py-1.5 bg-amber-950/80 hover:border-amber-400 border border-amber-700 text-amber-200 uppercase cursor-pointer"
            >
              <Landmark className="w-3.5 h-3.5" />
              Bank
            </button>
            <button
              type="button"
              onClick={() => jumpToPoi('marina', 2.4)}
              className="flex items-center gap-1 px-2 py-1.5 bg-cyan-950/80 hover:border-cyan-400 border border-cyan-700 text-cyan-200 uppercase cursor-pointer"
            >
              <Anchor className="w-3.5 h-3.5" />
              Marina
            </button>
            <button
              type="button"
              onClick={() => jumpToPoi('police', 2.6)}
              className="flex items-center gap-1 px-2 py-1.5 bg-blue-950/80 hover:border-blue-400 border border-blue-700 text-blue-200 uppercase cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" />
              VPD
            </button>
            <button
              type="button"
              onClick={() => jumpToPoi('airport', 2.0)}
              className="px-2 py-1.5 bg-sky-950/80 hover:border-sky-400 border border-sky-700 text-sky-200 uppercase cursor-pointer"
            >
              Airport
            </button>
            <button
              type="button"
              onClick={() => jumpToPoi('casino', 2.4)}
              className="px-2 py-1.5 bg-fuchsia-950/80 hover:border-fuchsia-400 border border-fuchsia-700 text-fuchsia-200 uppercase cursor-pointer"
            >
              Casino
            </button>
            <button
              type="button"
              onClick={() => jumpToPoi('racetrack', 2.2)}
              className="px-2 py-1.5 bg-amber-950/80 hover:border-amber-400 border border-amber-700 text-amber-200 uppercase cursor-pointer"
            >
              Track
            </button>
            <button
              type="button"
              onClick={() => jumpToPoi('prison', 2.2)}
              className="px-2 py-1.5 bg-rose-950/80 hover:border-rose-400 border border-rose-700 text-rose-200 uppercase cursor-pointer"
            >
              Prison
            </button>
            <button
              type="button"
              onClick={() => jumpToPoi('military', 2.0)}
              className="flex items-center gap-1 px-2 py-1.5 bg-lime-950/80 hover:border-lime-400 border border-lime-700 text-lime-200 uppercase cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Fort 5L
            </button>
            <button
              type="button"
              onClick={() => jumpToPoi('alien_citadel', 2.1)}
              className="flex items-center gap-1 px-2 py-1.5 bg-purple-950/80 hover:border-purple-400 border border-purple-700 text-purple-200 uppercase cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Sector-0
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close Map"
              className="flex items-center gap-1 px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold uppercase cursor-pointer"
            >
              <X className="w-4 h-4" />
              Close
            </button>
          </div>
        </div>

        {/* Filter Map Bar */}
        <div className="px-4 py-1.5 bg-[#0a101c] border-b border-slate-800 flex flex-wrap items-center gap-1.5 font-mono-tab text-[10px]">
          <span className="flex items-center gap-1 text-slate-400 uppercase mr-1">
            <Filter className="w-3 h-3 text-sky-400" />
            Filter Map:
          </span>
          {FILTER_TABS.map((ft) => {
            const active = filter === ft.id;
            return (
              <button
                key={ft.id}
                type="button"
                onClick={() => {
                  setFilter(ft.id);
                  setSelPoi(null);
                }}
                className={`px-2.5 py-1 border uppercase font-bold cursor-pointer transition-colors ${
                  active
                    ? 'bg-sky-400 border-sky-200 text-slate-950'
                    : 'bg-[#101829] border-slate-700 text-slate-300 hover:border-sky-400'
                }`}
              >
                {ft.label}
              </button>
            );
          })}
        </div>

        {/* Map Canvas */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="w-full h-full block cursor-grab active:cursor-grabbing"
          />

          {/* Taxi Drop-Off Confirmation Card */}
          {isTaxiMode && taxiTarget && (
            <div
              className={`absolute left-4 bottom-4 bg-[#0b101a]/96 border-2 p-4 max-w-sm space-y-2.5 shadow-2xl animate-dock-in ${
                taxiTarget.restricted ? 'border-rose-500' : 'border-amber-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono-tab text-[10px] uppercase font-bold tracking-wider ${
                    taxiTarget.restricted ? 'text-rose-400' : 'text-amber-300'
                  }`}
                >
                  {taxiTarget.restricted ? 'Restricted — No Taxi Access' : 'Yellow Cab Drop-Off Ready'}
                </span>
                <button
                  type="button"
                  onClick={() => setTaxiTarget(null)}
                  aria-label="Clear taxi target"
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="font-display font-extrabold text-xl uppercase text-white">{taxiTarget.name}</div>
              {taxiTarget.restricted ? (
                <div className="text-xs text-rose-200 leading-relaxed">
                  {taxiTarget.reason} Pick a public Veyra street, pier, shop, or safehouse instead.
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between font-mono-tab text-xs text-slate-300 bg-[#121a2a] px-3 py-2 border border-slate-700">
                    <span>Estimated Meter Fare</span>
                    <span className="text-amber-300 font-bold">-${taxiTarget.fare}</span>
                  </div>
                  <button
                    type="button"
                    disabled={engine.pl.cash < taxiTarget.fare}
                    onClick={() => {
                      engine.confirmTaxiDestination(
                        taxiTarget.x,
                        taxiTarget.y,
                        taxiTarget.name,
                        taxiTarget.poi
                      );
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-mono-tab text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <Car className="w-4 h-4" />
                    {engine.pl.cash < taxiTarget.fare
                      ? `Need $${taxiTarget.fare} (Have $${engine.pl.cash})`
                      : `Take Taxi Here (-$${taxiTarget.fare})`}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Standard POI Details Card (Non-Taxi Mode) */}
          {!isTaxiMode && selPoi && (
            <div className="absolute left-4 bottom-4 bg-[#0b101a]/95 border border-amber-400/80 p-3.5 max-w-xs space-y-2 shadow-2xl animate-dock-in">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono-tab text-[10px] uppercase font-bold"
                  style={{ color: POI_COL[selPoi.type] }}
                >
                  {POI_LABEL[selPoi.type]}
                </span>
                <button
                  type="button"
                  onClick={() => setSelPoi(null)}
                  aria-label="Close POI details"
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="font-display font-bold text-xl uppercase text-white">{selPoi.name}</div>
              <div className="text-xs text-slate-300">{selPoi.desc}</div>
              {selPoi.restricted && (
                <div className="font-mono-tab text-[10px] uppercase text-rose-400 font-bold">
                  Restricted Zone — No Taxi Access
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  engine.wp = { x: selPoi.x, y: selPoi.y };
                  engine.recomputeGpsRoute();
                  engine.toast(`Road GPS plotted: ${selPoi.name}`);
                  setRedrawTick((t) => t + 1);
                }}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono-tab text-xs font-bold uppercase cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                Plot Road GPS Route
              </button>
            </div>
          )}
        </div>

        {/* Legend Footer */}
        <div className="px-4 py-2 bg-[#080c14] border-t border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tab text-[10px] text-slate-300">
          {[
            ['#38bdf8', 'Cyan Road GPS'],
            ['#1d7894', 'Silverbrook River & Ponds'],
            ['#245632', 'Lush Forests & Woods'],
            ['#e2c785', 'Golden Sand Beaches'],
            ['#a3e635', 'Fort Morrow (5 Layers · 1 South Gate)'],
            ['#a855f7', 'Sector-0 Alien Island (Boat Only)'],
            ['#fb923c', 'Personal 6-Bay Garage'],
            ['#34d399', 'Auto Exchange / Supplies'],
            ['#60a5fa', 'VPD HQ'],
            ['#ef4444', 'Gun Shop / Heists']
          ].map(([col, label]) => (
            <span key={label} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 inline-block" style={{ backgroundColor: col }} />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
