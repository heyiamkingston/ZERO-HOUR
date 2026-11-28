import { VEHICLE_MODELS } from './data/vehicles';
import {
  clamp,
  COAST_BUFFER,
  edgeH,
  edgeOpenDir,
  edgeV,
  getTrafficLightState,
  isLandCell,
  nodeOpen,
  NX,
  NY,
  P,
  POI_COL,
  POI_SYM,
  roadHalfX,
  roadHalfY,
  shadeHex,
  type CityWorld
} from './world';
import type {
  Animal,
  Building,
  DayPhase,
  Flyover,
  ForestCamp,
  HauntedHouseLayout,
  InteriorDef,
  MetroTrainAnim,
  MilitaryCrate,
  Ped,
  Poi,
  PondZone,
  Rect,
  SpeechBubble,
  StoredVehicle,
  SupplyCrate,
  Tree,
  TunnelEntrance,
  Vehicle,
  WaterFeature,
  WeatherKind,
  WitnessCallState
} from './types';

const TAU = Math.PI * 2;

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  col: string;
  size: number;
}

export interface Tracer {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  col: string;
  w: number;
  laser?: boolean;
}

export interface FloatText {
  x: number;
  y: number;
  txt: string;
  col: string;
  life: number;
}

export interface Pickup {
  x: number;
  y: number;
  t: 'cash' | 'ammo' | 'food' | 'kit';
  v: number;
  w?: string;
  life: number;
}

export interface RenderTarget {
  x: number;
  y: number;
  col: string;
  sym: string;
  r: number;
  label?: string;
}

export interface WorldPaperNode {
  x: number;
  y: number;
  title: string;
  interiorId?: string;
}

export interface HiddenCpNode {
  id: string;
  x: number;
  y: number;
  interiorId?: string;
}

function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  } else {
    ctx.fillRect(x, y, w, h);
  }
}

export function drawCityGround(
  ctx: CanvasRenderingContext2D,
  world: CityWorld,
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  dayPhase: DayPhase = 'Day'
) {
  // Sky-matched rich coastal bay water backdrop
  const deepWater =
    dayPhase === 'Night'
      ? '#071625'
      : dayPhase === 'Dusk'
        ? '#12243b'
        : dayPhase === 'Dawn'
          ? '#112a40'
          : '#0c3554';
  const midWaveCol =
    dayPhase === 'Night'
      ? 'rgba(72, 130, 175, 0.14)'
      : dayPhase === 'Dusk'
        ? 'rgba(244, 162, 110, 0.14)'
        : dayPhase === 'Dawn'
          ? 'rgba(186, 214, 240, 0.16)'
          : 'rgba(125, 211, 252, 0.18)';
  const glintCol =
    dayPhase === 'Night'
      ? 'rgba(186, 230, 253, 0.18)'
      : dayPhase === 'Dusk'
        ? 'rgba(253, 186, 116, 0.24)'
        : 'rgba(224, 242, 254, 0.26)';

  ctx.fillStyle = deepWater;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);

  // Layered animated bay swells + specular sun/moon wave glints
  const sx = Math.floor(x0 / 96) * 96;
  const sy = Math.floor(y0 / 56) * 56;
  ctx.strokeStyle = midWaveCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = sx; x < x1 + 96; x += 96) {
    for (let y = sy; y < y1 + 56; y += 56) {
      const phase = time * 1.25 + x * 0.011 + y * 0.017;
      const dx = Math.sin(phase) * 10;
      const dy = Math.cos(phase * 0.7) * 2.5;
      ctx.moveTo(x + dx, y + dy);
      ctx.quadraticCurveTo(x + dx + 22, y + dy - 4, x + dx + 44, y + dy);
    }
  }
  ctx.stroke();

  ctx.fillStyle = glintCol;
  for (let x = sx + 28; x < x1; x += 144) {
    for (let y = sy + 20; y < y1; y += 84) {
      const shimmer = Math.sin(time * 2.1 + x * 0.02 + y * 0.03);
      if (shimmer > 0.35) {
        ctx.fillRect(x + shimmer * 8, y, 16 * shimmer, 2);
      }
    }
  }

  const i0 = clamp(Math.floor(x0 / P) - 1, 0, NX - 1);
  const i1 = clamp(Math.floor(x1 / P) + 1, 0, NX - 1);
  const j0 = clamp(Math.floor(y0 / P) - 1, 0, NY - 1);
  const j1 = clamp(Math.floor(y1 / P) + 1, 0, NY - 1);

  // 1. Fill seamless ground backing under EVERY land cell (fuses forests into lush continuous woods & non-road city seams into clean plazas — NO checkerboard grid!)
  for (let i = i0; i <= i1; i++) {
    for (let j = j0; j <= j1; j++) {
      if (!isLandCell(world, i, j)) continue;
      const b = world.blocks[i * NY + j];
      ctx.fillStyle = b.alienIsland
        ? '#141e2e'
        : b.compound === 'military'
          ? '#394536'
          : b.compound === 'prison'
            ? '#38404a'
            : b.compound === 'haunted'
              ? '#202a22'
              : b.forest
                ? (i + j) % 2 === 0
                  ? '#254c2f'
                  : '#275132'
                : b.park
                  ? '#2d583c'
                  : b.d.side;
      ctx.fillRect(i * P, j * P, P + 1, P + 1);
    }
  }

  // 2. Draw clean asphalt ONLY along actual paved major avenues & bridge connectors (edgeV / edgeH) — strictly inset by COAST_BUFFER on coastal edges!
  ctx.fillStyle = '#1e2129';
  for (let c = i0; c <= i1 + 1; c++) {
    if (c <= 0 || c >= NX) continue;
    const hx = roadHalfX(world, c);
    for (let r = j0; r <= j1; r++) {
      if (!edgeV(world, c, r) || r < 0 || r >= NY) continue;
      const coastN = !isLandCell(world, c - 1, r - 1) || !isLandCell(world, c, r - 1);
      const coastS = !isLandCell(world, c - 1, r + 1) || !isLandCell(world, c, r + 1);
      const ry0 = coastN ? r * P + COAST_BUFFER : r * P - roadHalfY(world, r);
      const ry1 = coastS ? (r + 1) * P - COAST_BUFFER : (r + 1) * P + roadHalfY(world, r + 1);
      if (ry1 > ry0) ctx.fillRect(c * P - hx, ry0, hx * 2, ry1 - ry0);
    }
  }
  for (let r = j0; r <= j1 + 1; r++) {
    if (r <= 0 || r >= NY) continue;
    const hy = roadHalfY(world, r);
    for (let c = i0; c <= i1; c++) {
      if (!edgeH(world, c, r) || c < 0 || c >= NX) continue;
      const coastW = !isLandCell(world, c - 1, r - 1) || !isLandCell(world, c - 1, r);
      const coastE = !isLandCell(world, c + 1, r - 1) || !isLandCell(world, c + 1, r);
      const rx0 = coastW ? c * P + COAST_BUFFER : c * P - roadHalfX(world, c);
      const rx1 = coastE ? (c + 1) * P - COAST_BUFFER : (c + 1) * P + roadHalfX(world, c + 1);
      if (rx1 > rx0) ctx.fillRect(rx0, r * P - hy, rx1 - rx0, hy * 2);
    }
  }


  // Draw variable road lane markings (clipped strictly inside coastal buffer)
  for (let c = i0; c <= i1 + 1; c++) {
    const rw = world.roadWX[clamp(c, 0, NX)] ?? 116;
    const isWide = rw >= 146;
    const isNarrow = rw <= 94;
    for (let r = j0; r <= j1; r++) {
      if (!edgeV(world, c, r) || c > NX || r >= NY) continue;
      const coastN = !isLandCell(world, c - 1, r - 1) || !isLandCell(world, c, r - 1);
      const coastS = !isLandCell(world, c - 1, r + 1) || !isLandCell(world, c, r + 1);
      const a = r * P + (coastN ? COAST_BUFFER + 10 : roadHalfY(world, r) + 16);
      const b = (r + 1) * P - (coastS ? COAST_BUFFER + 10 : roadHalfY(world, r + 1) + 16);
      if (b <= a) continue;
      const cx = c * P;
      if (isWide) {
        // Double amber median + dashed white lanes for wide boulevards
        ctx.strokeStyle = 'rgba(242, 194, 48, 0.8)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - 3, a);
        ctx.lineTo(cx - 3, b);
        ctx.moveTo(cx + 3, a);
        ctx.lineTo(cx + 3, b);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([16, 18]);
        ctx.beginPath();
        ctx.moveTo(cx - rw * 0.24, a);
        ctx.lineTo(cx - rw * 0.24, b);
        ctx.moveTo(cx + rw * 0.24, a);
        ctx.lineTo(cx + rw * 0.24, b);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (isNarrow) {
        // Subtle narrow alley center seam
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.24)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([10, 14]);
        ctx.beginPath();
        ctx.moveTo(cx, a);
        ctx.lineTo(cx, b);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = 'rgba(242, 194, 48, 0.72)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([20, 18]);
        ctx.beginPath();
        ctx.moveTo(cx, a);
        ctx.lineTo(cx, b);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  for (let r = j0; r <= j1 + 1; r++) {
    const rw = world.roadWY[clamp(r, 0, NY)] ?? 116;
    const isWide = rw >= 146;
    const isNarrow = rw <= 94;
    for (let c = i0; c <= i1; c++) {
      if (!edgeH(world, c, r) || c >= NX || r > NY) continue;
      const coastW = !isLandCell(world, c - 1, r - 1) || !isLandCell(world, c - 1, r);
      const coastE = !isLandCell(world, c + 1, r - 1) || !isLandCell(world, c + 1, r);
      const a = c * P + (coastW ? COAST_BUFFER + 10 : roadHalfX(world, c) + 16);
      const b = (c + 1) * P - (coastE ? COAST_BUFFER + 10 : roadHalfX(world, c + 1) + 16);
      if (b <= a) continue;
      const cy = r * P;
      if (isWide) {
        ctx.strokeStyle = 'rgba(242, 194, 48, 0.8)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(a, cy - 3);
        ctx.lineTo(b, cy - 3);
        ctx.moveTo(a, cy + 3);
        ctx.lineTo(b, cy + 3);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([16, 18]);
        ctx.beginPath();
        ctx.moveTo(a, cy - rw * 0.24);
        ctx.lineTo(b, cy - rw * 0.24);
        ctx.moveTo(a, cy + rw * 0.24);
        ctx.lineTo(b, cy + rw * 0.24);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (isNarrow) {
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.24)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([10, 14]);
        ctx.beginPath();
        ctx.moveTo(a, cy);
        ctx.lineTo(b, cy);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = 'rgba(242, 194, 48, 0.72)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([20, 18]);
        ctx.beginPath();
        ctx.moveTo(a, cy);
        ctx.lineTo(b, cy);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  // Sweeping Curved Scenic Boulevards & Parkways (smooth quadratic curves with curbs & yellow centerlines!)
  for (const cr of world.curvedRoads) {
    const minX = Math.min(cr.x1, cr.cx, cr.x2) - cr.width;
    const maxX = Math.max(cr.x1, cr.cx, cr.x2) + cr.width;
    const minY = Math.min(cr.y1, cr.cy, cr.y2) - cr.width;
    const maxY = Math.max(cr.y1, cr.cy, cr.y2) + cr.width;
    if (maxX < x0 - 120 || minX > x1 + 120 || maxY < y0 - 120 || minY > y1 + 120) continue;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Raised stone curb shoulder
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = cr.width + 14;
    ctx.beginPath();
    ctx.moveTo(cr.x1, cr.y1);
    ctx.quadraticCurveTo(cr.cx, cr.cy, cr.x2, cr.y2);
    ctx.stroke();
    // Main curved dark asphalt roadway
    ctx.strokeStyle = '#1f2530';
    ctx.lineWidth = cr.width;
    ctx.beginPath();
    ctx.moveTo(cr.x1, cr.y1);
    ctx.quadraticCurveTo(cr.cx, cr.cy, cr.x2, cr.y2);
    ctx.stroke();
    // Outer white lane edges
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
    ctx.lineWidth = cr.width - 14;
    ctx.beginPath();
    ctx.moveTo(cr.x1, cr.y1);
    ctx.quadraticCurveTo(cr.cx, cr.cy, cr.x2, cr.y2);
    ctx.stroke();
    ctx.strokeStyle = '#1f2530';
    ctx.lineWidth = cr.width - 18;
    ctx.beginPath();
    ctx.moveTo(cr.x1, cr.y1);
    ctx.quadraticCurveTo(cr.cx, cr.cy, cr.x2, cr.y2);
    ctx.stroke();
    // Sweeping dashed amber centerline
    ctx.strokeStyle = 'rgba(242, 194, 48, 0.82)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([22, 16]);
    ctx.beginPath();
    ctx.moveTo(cr.x1, cr.y1);
    ctx.quadraticCurveTo(cr.cx, cr.cy, cr.x2, cr.y2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Smooth Curved L-Turn Corner Fillets at every 90-degree road bend (organic continuous curves, zero abrupt boxy corners!)
  for (let ix = i0; ix <= i1 + 1; ix++) {
    for (let iy = j0; iy <= j1 + 1; iy++) {
      const openE = edgeOpenDir(world, ix, iy, 0);
      const openS = edgeOpenDir(world, ix, iy, 1);
      const openW = edgeOpenDir(world, ix, iy, 2);
      const openN = edgeOpenDir(world, ix, iy, 3);
      const deg = (openE ? 1 : 0) + (openS ? 1 : 0) + (openW ? 1 : 0) + (openN ? 1 : 0);
      if (deg !== 2 || (openE && openW) || (openN && openS)) continue;
      const cx = ix * P;
      const cy = iy * P;
      const rBend = 86;
      const sx = openE ? cx + rBend : cx - rBend;
      const sy = cy;
      const ex = cx;
      const ey = openS ? cy + rBend : cy - rBend;
      const rw = Math.max(world.roadWX[clamp(ix, 0, NX)] ?? 116, world.roadWY[clamp(iy, 0, NY)] ?? 116);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#1f2530';
      ctx.lineWidth = rw;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(242, 194, 48, 0.8)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([14, 12]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  // Pedestrian Walk Paths (cobblestone park lanes, dirt forest hiking trails, river boardwalks, coastal paths!)
  if (world.walkPaths && world.walkPaths.length > 0) {
    for (const wp of world.walkPaths) {
      if (wp.points.length < 2) continue;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const pt of wp.points) {
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.y > maxY) maxY = pt.y;
      }
      if (maxX + wp.width < x0 - 80 || minX - wp.width > x1 + 80 || maxY + wp.width < y0 - 80 || minY - wp.width > y1 + 80) {
        continue;
      }
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const traceSmoothPath = () => {
        ctx.beginPath();
        ctx.moveTo(wp.points[0].x, wp.points[0].y);
        for (let i = 1; i < wp.points.length - 1; i++) {
          const midX = (wp.points[i].x + wp.points[i + 1].x) * 0.5;
          const midY = (wp.points[i].y + wp.points[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(wp.points[i].x, wp.points[i].y, midX, midY);
        }
        const last = wp.points[wp.points.length - 1];
        ctx.lineTo(last.x, last.y);
      };
      // Outer natural border
      ctx.strokeStyle =
        wp.style === 'forest'
          ? 'rgba(71, 56, 38, 0.72)'
          : wp.style === 'boardwalk'
            ? '#5c3c21'
            : wp.style === 'coastal'
              ? '#c9b38c'
              : '#64748b';
      ctx.lineWidth = wp.width + 6;
      traceSmoothPath();
      ctx.stroke();

      // Main walking surface
      ctx.strokeStyle =
        wp.style === 'forest'
          ? '#8c6d4c'
          : wp.style === 'boardwalk'
            ? '#9a6b3e'
            : wp.style === 'coastal'
              ? '#dfd1b3'
              : '#9aa4b2';
      ctx.lineWidth = wp.width;
      traceSmoothPath();
      ctx.stroke();

      // Stepping stones / boardwalk planks / trail pebble dashes
      ctx.strokeStyle =
        wp.style === 'boardwalk'
          ? 'rgba(54, 32, 16, 0.42)'
          : wp.style === 'forest'
            ? 'rgba(214, 193, 158, 0.35)'
            : 'rgba(241, 245, 249, 0.35)';
      ctx.lineWidth = wp.style === 'boardwalk' ? wp.width - 4 : wp.width * 0.48;
      ctx.setLineDash(wp.style === 'boardwalk' ? [3, 9] : [8, 12]);
      traceSmoothPath();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  // Draw blocks, beveled sidewalks, parks, Police plaza, Military compound ground
  for (let i = i0; i <= i1; i++) {
    for (let j = j0; j <= j1; j++) {
      const b = world.blocks[i * NY + j];
      if (b.water) {
        const w = b.bs[0];
        const landL = isLandCell(world, i - 1, j);
        const landR = isLandCell(world, i + 1, j);
        const landT = isLandCell(world, i, j - 1);
        const landB = isLandCell(world, i, j + 1);
        const coastal = landL || landR || landT || landB;

        if (b.river) {
          // Freshwater Silverbrook River — richer emerald-teal hue + flowing downstream current ribbons
          ctx.fillStyle = dayPhase === 'Night' ? '#0d3448' : dayPhase === 'Dusk' ? '#164c66' : '#186a82';
          ctx.fillRect(w.x, w.y, w.w, w.h);
          const flowShift = (time * 38 + i * 27 + j * 41) % 64;
          ctx.strokeStyle = dayPhase === 'Night' ? 'rgba(125, 211, 252, 0.22)' : 'rgba(186, 230, 253, 0.34)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let rx = w.x + 36; rx < w.x + w.w - 24; rx += 72) {
            const ry = w.y + ((flowShift + rx * 0.4) % (w.h - 40)) + 10;
            ctx.moveTo(rx, ry);
            ctx.quadraticCurveTo(rx + 6, ry + 18, rx - 3, ry + 36);
          }
          ctx.stroke();
          // Soft mossy riverbank edges where river meets land
          const bankCol = dayPhase === 'Night' ? 'rgba(34, 72, 54, 0.55)' : 'rgba(56, 118, 76, 0.46)';
          if (landL) {
            ctx.fillStyle = bankCol;
            ctx.fillRect(w.x, w.y, 18, w.h);
          }
          if (landR) {
            ctx.fillStyle = bankCol;
            ctx.fillRect(w.x + w.w - 18, w.y, 18, w.h);
          }
          if (landT) {
            ctx.fillStyle = bankCol;
            ctx.fillRect(w.x, w.y, w.w, 18);
          }
          if (landB) {
            ctx.fillStyle = bankCol;
            ctx.fillRect(w.x, w.y + w.h - 18, w.w, 18);
          }
          continue;
        }

        // Bathymetric coastal shelf shading (brighter turquoise near shorelines)
        ctx.fillStyle = coastal
          ? dayPhase === 'Night'
            ? '#0c2c44'
            : '#144f72'
          : dayPhase === 'Night'
            ? '#081d30'
            : '#0f3d60';
        ctx.fillRect(w.x, w.y, w.w, w.h);

        if (coastal) {
          const shelfCol = dayPhase === 'Night' ? 'rgba(56, 130, 168, 0.34)' : 'rgba(56, 189, 248, 0.24)';
          const foam = 0.35 + Math.sin(time * 2.4 + i * 0.8 + j * 0.6) * 0.18;
          const surfCol = `rgba(224, 242, 254, ${foam.toFixed(2)})`;
          const surfShift = Math.sin(time * 2.1 + i + j) * 2.5;
          if (landT) {
            ctx.fillStyle = shelfCol;
            ctx.fillRect(w.x, w.y, w.w, 34);
            ctx.fillStyle = surfCol;
            ctx.fillRect(w.x, w.y + 3 + surfShift, w.w, 4);
          }
          if (landB) {
            ctx.fillStyle = shelfCol;
            ctx.fillRect(w.x, w.y + w.h - 34, w.w, 34);
            ctx.fillStyle = surfCol;
            ctx.fillRect(w.x, w.y + w.h - 7 - surfShift, w.w, 4);
          }
          if (landL) {
            ctx.fillStyle = shelfCol;
            ctx.fillRect(w.x, w.y, 34, w.h);
            ctx.fillStyle = surfCol;
            ctx.fillRect(w.x + 3 + surfShift, w.y, 4, w.h);
          }
          if (landR) {
            ctx.fillStyle = shelfCol;
            ctx.fillRect(w.x + w.w - 34, w.y, 34, w.h);
            ctx.fillStyle = surfCol;
            ctx.fillRect(w.x + w.w - 7 - surfShift, w.y, 4, w.h);
          }
        }
        continue;
      }

      // Forest & Haunted Grounds — seamless natural woodland glades & winding footpaths (zero square road borders!)
      if (b.forest || b.compound === 'haunted') {
        const isHaunted = b.compound === 'haunted';
        const patchSeed = ((i * 73 + j * 139) % 100) / 100;
        const patchSeed2 = ((i * 197 + j * 53) % 100) / 100;
        // Soft dappled fern & mossy meadow patches across the continuous forest floor
        ctx.fillStyle = isHaunted ? 'rgba(12, 20, 16, 0.42)' : 'rgba(52, 114, 62, 0.38)';
        ctx.beginPath();
        ctx.ellipse(i * P + P * (0.28 + patchSeed * 0.44), j * P + P * (0.3 + patchSeed2 * 0.4), P * 0.36, P * 0.28, 0.35, 0, TAU);
        ctx.fill();
        ctx.fillStyle = isHaunted ? 'rgba(34, 44, 36, 0.32)' : 'rgba(74, 138, 72, 0.22)';
        ctx.beginPath();
        ctx.ellipse(i * P + P * (0.68 - patchSeed * 0.35), j * P + P * (0.66 - patchSeed2 * 0.3), P * 0.24, P * 0.18, -0.4, 0, TAU);
        ctx.fill();
        // Subtle natural woodland dirt clearing / footpath
        if (!isHaunted && patchSeed > 0.42) {
          ctx.fillStyle = 'rgba(122, 98, 66, 0.24)';
          ctx.beginPath();
          ctx.ellipse(b.x + b.w * 0.5, b.y + b.h * 0.52, b.w * 0.2, b.h * 0.13, -0.22, 0, TAU);
          ctx.fill();
        }
        if (isHaunted) {
          // Flagstone walk leading up to Blackwood Hollow Manor steps
          ctx.fillStyle = '#363b3e';
          ctx.fillRect(b.x + b.w * 0.5 - 18, b.y + b.h * 0.55, 36, b.h * 0.45);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(b.x + b.w * 0.5 - 18, b.y + b.h * 0.55, 36, b.h * 0.45);
        }
        continue;
      }

      // Sidewalk / Island Ground surface — only draw 2.5D curb bevels along edges bordering actual paved avenues!
      const roadW = edgeV(world, i, j);
      const roadE = edgeV(world, i + 1, j);
      const roadN = edgeH(world, i, j);
      const roadS = edgeH(world, i, j + 1);
      const sx0 = roadW ? b.x : i * P;
      const sy0 = roadN ? b.y : j * P;
      const sx1 = roadE ? b.x + b.w : (i + 1) * P;
      const sy1 = roadS ? b.y + b.h : (j + 1) * P;
      const sw = sx1 - sx0;
      const sh = sy1 - sy0;

      ctx.fillStyle = b.alienIsland
        ? '#141e2e'
        : b.compound === 'military'
          ? '#3b4436'
          : b.compound === 'police'
            ? '#4f5a6d'
            : b.d.side;
      ctx.fillRect(sx0, sy0, sw, sh);

      // 2.5D Curb bevel ONLY where block meets a real paved road
      ctx.fillStyle = b.alienIsland ? 'rgba(34, 211, 238, 0.16)' : 'rgba(255,255,255,0.18)';
      if (roadN) ctx.fillRect(sx0, sy0, sw, 3);
      if (roadW) ctx.fillRect(sx0, sy0, 3, sh);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      if (roadS) ctx.fillRect(sx0, sy1 - 4, sw, 4);
      if (roadE) ctx.fillRect(sx1 - 4, sy0, 4, sh);

      // Subtle architectural courtyard seam
      if (!b.alienIsland && (roadN || roadS || roadW || roadE)) {
        ctx.strokeStyle = 'rgba(0,0,0,0.06)';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx0 + 12, sy0 + 12, Math.max(8, sw - 24), Math.max(8, sh - 24));
      }

      if (b.compound === 'police') {
        // Police parking bays & blue stripe plaza
        ctx.fillStyle = '#242b38';
        ctx.fillRect(b.x + 16, b.y + b.h * 0.68, b.w - 32, b.h * 0.27);
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        for (let k = 1; k <= 4; k++) {
          const sxp = b.x + 24 + k * ((b.w - 48) / 5);
          ctx.beginPath();
          ctx.moveTo(sxp, b.y + b.h * 0.72);
          ctx.lineTo(sxp, b.y + b.h * 0.92);
          ctx.stroke();
        }
      } else if (b.compound === 'military') {
        // Unified 13x10 Fort Morrow Superbase Tarmac
        ctx.fillStyle = '#2b3227';
        ctx.fillRect(b.x + 6, b.y + 6, b.w - 12, b.h - 12);

        // Concrete expansion grid lines
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(b.x + b.w / 2, b.y + 8);
        ctx.lineTo(b.x + b.w / 2, b.y + b.h - 8);
        ctx.moveTo(b.x + 8, b.y + b.h / 2);
        ctx.lineTo(b.x + b.w - 8, b.y + b.h / 2);
        ctx.stroke();

        // Layer 3 Helipad Apron (relative to Fort Morrow bounds)
        const fI0 = Math.round(world.fortLayout.bounds.x / P);
        const fJ0 = Math.round(world.fortLayout.bounds.y / P);
        if ((i === fI0 + 6 || i === fI0 + 7) && j === fJ0 + 4) {
          const hcx = b.x + b.w / 2;
          const hcy = b.y + b.h / 2;
          const hr = Math.min(b.w, b.h) * 0.34;
          ctx.fillStyle = '#21271e';
          ctx.beginPath();
          ctx.arc(hcx, hcy, hr, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = '#eab308';
          ctx.lineWidth = 4;
          ctx.setLineDash([14, 8]);
          ctx.beginPath();
          ctx.arc(hcx, hcy, hr, 0, TAU);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
          ctx.font = '800 44px "Barlow Condensed", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('H', hcx, hcy + 2);
        }

        // Layer 2 Armored Tank & APC Parking Bays (relative to Fort Morrow bounds)
        if (j === fJ0 + 6 && i >= fI0 + 3 && i <= fI0 + 10) {
          ctx.strokeStyle = 'rgba(190, 242, 100, 0.42)';
          ctx.lineWidth = 2;
          for (let k = 1; k <= 3; k++) {
            const sxp = b.x + 28 + k * ((b.w - 56) / 4);
            ctx.beginPath();
            ctx.moveTo(sxp, b.y + b.h * 0.62);
            ctx.lineTo(sxp, b.y + b.h * 0.92);
            ctx.stroke();
          }
        }
      } else if (b.compound === 'prison') {
        // Blackwater Penitentiary concrete yard & security floodlight perimeter
        ctx.fillStyle = '#2f3640';
        ctx.fillRect(b.x + 8, b.y + 8, b.w - 16, b.h - 16);
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.36)';
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x + 12, b.y + 12, b.w - 24, b.h - 24);
      } else if (b.park) {
        ctx.fillStyle = '#2e593d';
        ctx.fillRect(b.x + 12, b.y + 12, b.w - 24, b.h - 24);
        ctx.fillStyle = '#474f5c';
        ctx.fillRect(b.x + b.w / 2 - 7, b.y + 12, 14, b.h - 24);
        ctx.fillRect(b.x + 12, b.y + b.h / 2 - 7, b.w - 24, 14);
        // Central plaza fountain
        ctx.fillStyle = '#2a5a73';
        ctx.beginPath();
        ctx.arc(b.x + b.w / 2, b.y + b.h / 2, 18, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#8b95a5';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
  }

  // Render Golden Sand Beaches BEFORE water on EVERY coastline (separating roads/land from ocean!)
  for (const bz of world.beaches) {
    if (bz.x + bz.w < x0 - 40 || bz.x > x1 + 40 || bz.y + bz.h < y0 - 40 || bz.y > y1 + 40) continue;
    const drySand = bz.alien ? '#1b2c3e' : dayPhase === 'Night' ? '#8c7a56' : '#dcc28a';
    const wetSand = bz.alien ? '#0f2030' : dayPhase === 'Night' ? '#6c5c3f' : '#b69962';
    ctx.fillStyle = drySand;
    ctx.fillRect(bz.x, bz.y, bz.w, bz.h);
    // Wet shoreline sand strip hugging the water's edge
    ctx.fillStyle = wetSand;
    const wetT = 18;
    if (bz.side === 'n') ctx.fillRect(bz.x, bz.y, bz.w, wetT);
    else if (bz.side === 's') ctx.fillRect(bz.x, bz.y + bz.h - wetT, bz.w, wetT);
    else if (bz.side === 'w') ctx.fillRect(bz.x, bz.y, wetT, bz.h);
    else ctx.fillRect(bz.x + bz.w - wetT, bz.y, wetT, bz.h);

    // Subtle alien cyan surf glow on Sector-0 beaches
    if (bz.alien) {
      ctx.fillStyle = `rgba(34, 211, 238, ${(0.22 + Math.sin(time * 2.5) * 0.08).toFixed(2)})`;
      if (bz.side === 'n') ctx.fillRect(bz.x, bz.y, bz.w, 4);
      else if (bz.side === 's') ctx.fillRect(bz.x, bz.y + bz.h - 4, bz.w, 4);
      else if (bz.side === 'w') ctx.fillRect(bz.x, bz.y, 4, bz.h);
      else ctx.fillRect(bz.x + bz.w - 4, bz.y, 4, bz.h);
    }
  }

  // Render Fort Morrow Superbase 11-Block Airfield Jet Runway (Layer 3)
  const rw = world.militaryRunway;
  if (rw.x + rw.w >= x0 - 60 && rw.x <= x1 + 60 && rw.y + rw.h >= y0 - 60 && rw.y <= y1 + 60) {
    ctx.fillStyle = '#1b1f24';
    ctx.fillRect(rw.x, rw.y, rw.w, rw.h);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.strokeRect(rw.x + 6, rw.y + 6, rw.w - 12, rw.h - 12);

    // White dashed jet runway centerline
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.lineWidth = 5;
    ctx.setLineDash([42, 34]);
    ctx.beginPath();
    ctx.moveTo(rw.x + 120, rw.y + rw.h / 2);
    ctx.lineTo(rw.x + rw.w - 120, rw.y + rw.h / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Threshold piano keys at both ends
    ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';
    for (let k = 0; k < 6; k++) {
      const py = rw.y + 22 + k * ((rw.h - 44) / 6);
      ctx.fillRect(rw.x + 24, py, 56, 12);
      ctx.fillRect(rw.x + rw.w - 80, py, 56, 12);
    }
    ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.font = '800 32px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('09L', rw.x + 128, rw.y + rw.h / 2);
    ctx.fillText('27R', rw.x + rw.w - 128, rw.y + rw.h / 2);
  }

  // Render MASSIVE Veyra International Airport Tarmac, Parallel Taxiway, Terminal Gates, Parked Airliners & Runway 07L/25R
  const ab = world.airportBounds;
  const arw = world.airportRunway;
  if (ab && ab.x + ab.w >= x0 - 120 && ab.x <= x1 + 120 && ab.y + ab.h >= y0 - 120 && ab.y <= y1 + 120) {
    // Full clean airport tarmac apron covering the entire 11x6 compound (ZERO stray grass/streets clipping!)
    ctx.fillStyle = '#202630';
    ctx.fillRect(ab.x + 12, ab.y + P * 0.72, ab.w - 24, ab.h - P * 0.78);
    // Concrete apron slabs near terminal gates
    ctx.fillStyle = '#2b3340';
    ctx.fillRect(ab.x + 120, ab.y + P * 0.85, ab.w - 240, P * 1.15);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1.5;
    for (let sx = ab.x + 160; sx < ab.x + ab.w - 140; sx += 160) {
      ctx.beginPath();
      ctx.moveTo(sx, ab.y + P * 0.85);
      ctx.lineTo(sx, ab.y + P * 2.0);
      ctx.stroke();
    }

    // Parallel Taxiway Alpha with yellow centerline & connector ramps to runway
    const taxiY = arw.y - 210;
    ctx.fillStyle = '#1b212b';
    ctx.fillRect(arw.x + 60, taxiY - 42, arw.w - 120, 84);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.82)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(arw.x + 90, taxiY);
    ctx.lineTo(arw.x + arw.w - 90, taxiY);
    ctx.stroke();
    for (const frac of [0.12, 0.34, 0.52, 0.72, 0.88]) {
      const cx = arw.x + arw.w * frac;
      ctx.fillStyle = '#1b212b';
      ctx.fillRect(cx - 38, taxiY + 38, 76, arw.y - taxiY - 34);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.76)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, taxiY);
      ctx.lineTo(cx, arw.y + 32);
      ctx.stroke();
    }

    // 3 Parked Realistic 2.5D Commercial Airliners at Terminal Gates!
    const drawParkedAirliner = (px: number, py: number, accent: string) => {
      ctx.save();
      ctx.translate(px, py);
      // Soft tarmac drop shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(10, 12, 58, 16, 0, 0, TAU);
      ctx.fill();
      ctx.fillRect(-16, -42, 24, 96);
      // Swept wings + twin jet engines
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(12, -6);
      ctx.lineTo(-16, -54);
      ctx.lineTo(-28, -51);
      ctx.lineTo(-8, -6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(12, 6);
      ctx.lineTo(-16, 54);
      ctx.lineTo(-28, 51);
      ctx.lineTo(-8, 6);
      ctx.closePath();
      ctx.fill();
      // Jet engine nacelles
      ctx.fillStyle = '#334155';
      ctx.fillRect(-4, -29, 16, 8);
      ctx.fillRect(-4, 21, 16, 8);
      // Fuselage
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(58, 0);
      ctx.quadraticCurveTo(44, -10, 16, -9);
      ctx.lineTo(-46, -7);
      ctx.lineTo(-56, 0);
      ctx.lineTo(-46, 7);
      ctx.lineTo(16, 9);
      ctx.quadraticCurveTo(44, 10, 58, 0);
      ctx.closePath();
      ctx.fill();
      // Airline livery stripe + cockpit glass + tail fin
      ctx.fillStyle = accent;
      ctx.fillRect(-46, -2.5, 86, 5);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(42, 0, 7, 4.2, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.lineTo(-54, -18);
      ctx.lineTo(-58, -15);
      ctx.lineTo(-46, 0);
      ctx.lineTo(-58, 15);
      ctx.lineTo(-54, 18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawParkedAirliner(ab.x + P * 4.2, ab.y + P * 1.48, '#0284c7');
    drawParkedAirliner(ab.x + P * 5.6, ab.y + P * 1.48, '#dc2626');
    drawParkedAirliner(ab.x + P * 7.0, ab.y + P * 1.48, '#f59e0b');

    // Huge Runway 07L / 25R Asphalt Deck
    ctx.fillStyle = '#151b24';
    ctx.fillRect(arw.x, arw.y, arw.w, arw.h);
    // Crisp runway shoulder border lines
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
    ctx.lineWidth = 4;
    ctx.strokeRect(arw.x + 12, arw.y + 12, arw.w - 24, arw.h - 24);

    // Tire rubber touchdown skid marks near both ends
    ctx.fillStyle = 'rgba(10, 12, 16, 0.48)';
    ctx.fillRect(arw.x + 260, arw.y + arw.h * 0.34, 420, arw.h * 0.32);
    ctx.fillRect(arw.x + arw.w - 680, arw.y + arw.h * 0.34, 420, arw.h * 0.32);

    // Centerline white dashes
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
    ctx.lineWidth = 6;
    ctx.setLineDash([56, 40]);
    ctx.beginPath();
    ctx.moveTo(arw.x + 170, arw.y + arw.h / 2);
    ctx.lineTo(arw.x + arw.w - 170, arw.y + arw.h / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Threshold piano keys & aiming point blocks at both ends
    ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
    for (let k = 0; k < 8; k++) {
      const py = arw.y + 24 + k * ((arw.h - 48) / 8);
      ctx.fillRect(arw.x + 28, py, 68, 12);
      ctx.fillRect(arw.x + arw.w - 96, py, 68, 12);
    }
    ctx.fillRect(arw.x + 320, arw.y + 52, 110, 22);
    ctx.fillRect(arw.x + 320, arw.y + arw.h - 74, 110, 22);
    ctx.fillRect(arw.x + arw.w - 430, arw.y + 52, 110, 22);
    ctx.fillRect(arw.x + arw.w - 430, arw.y + arw.h - 74, 110, 22);

    // Runway edge & approach lights
    for (let lx = arw.x + 48; lx < arw.x + arw.w - 36; lx += 96) {
      ctx.fillStyle = lx < arw.x + 360 || lx > arw.x + arw.w - 360 ? '#fbbf24' : '#e0f2fe';
      ctx.beginPath();
      ctx.arc(lx, arw.y + 6, 3.2, 0, TAU);
      ctx.arc(lx, arw.y + arw.h - 6, 3.2, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(241, 245, 249, 0.86)';
    ctx.font = '800 44px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('07L', arw.x + 178, arw.y + arw.h / 2);
    ctx.fillText('25R', arw.x + arw.w - 178, arw.y + arw.h / 2);

    // Animated 2.5D Widebody Jet rolling, rotating & climbing along Runway 07L/25R
    const jetCycle = (time * 0.065) % 1;
    const jx = arw.x + 120 + jetCycle * (arw.w - 220);
    const jy = arw.y + arw.h * 0.5;
    const lift = jetCycle > 0.62 ? Math.min(72, (jetCycle - 0.62) * 195) : 0;
    const jetScale = 1.15 + lift * 0.008;
    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0.1, 0.36 - lift * 0.004)})`;
    ctx.beginPath();
    ctx.ellipse(jx + lift * 0.55, jy + 18 + lift * 0.6, 56, 18, 0, 0, TAU);
    ctx.fill();
    ctx.translate(jx, jy - lift);
    ctx.scale(jetScale, jetScale);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(54, 0);
    ctx.lineTo(18, -8.5);
    ctx.lineTo(-42, -7);
    ctx.lineTo(-50, 0);
    ctx.lineTo(-42, 7);
    ctx.lineTo(18, 8.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(12, -6);
    ctx.lineTo(-16, -46);
    ctx.lineTo(-26, -44);
    ctx.lineTo(-8, -6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, 6);
    ctx.lineTo(-16, 46);
    ctx.lineTo(-26, 44);
    ctx.lineTo(-8, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(-40, -2.5, 76, 5);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(36, 0, 8, 4.2, 0, 0, TAU);
    ctx.fill();
    if (Math.sin(time * 9) > 0.2) {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(-21, 44, 3.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(-21, -44, 3.2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // High-Security Secret Airport Perimeter Fencing, Gate Checkpoint & Sweeping Watchtower Searchlights!
    for (const fw of world.airportFenceWalls) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(fw.x, fw.y, fw.w, fw.h);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(fw.x + 1, fw.y + 1, fw.w - 2, fw.h - 2);
      ctx.setLineDash([]);
      // Red/amber high-security warning beacons along perimeter
      ctx.fillStyle = Math.floor(time * 3) % 2 === 0 ? '#ef4444' : '#f59e0b';
      if (fw.w > fw.h) {
        for (let bx = fw.x + 80; bx < fw.x + fw.w - 40; bx += 220) {
          ctx.beginPath();
          ctx.arc(bx, fw.y + fw.h * 0.5, 3.2, 0, TAU);
          ctx.fill();
        }
      } else {
        for (let by = fw.y + 80; by < fw.y + fw.h - 40; by += 220) {
          ctx.beginPath();
          ctx.arc(fw.x + fw.w * 0.5, by, 3.2, 0, TAU);
          ctx.fill();
        }
      }
    }
    // Stenciled tarmac warning inside classified airfield
    ctx.fillStyle = 'rgba(248, 113, 113, 0.28)';
    ctx.font = '800 28px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RESTRICTED AIRSPACE · CLASSIFIED CARGO ZONE', ab.x + ab.w * 0.5, ab.y + P * 1.15);

    // 4 Corner Security Watchtowers with live sweeping searchlights
    for (let wi = 0; wi < world.airportWatchtowers.length; wi++) {
      const wt = world.airportWatchtowers[wi];
      if (wt.x < x0 - 300 || wt.x > x1 + 300 || wt.y < y0 - 300 || wt.y > y1 + 300) continue;
      const sweepA = Math.sin(time * 0.65 + wi * 1.7) * 0.75 + (wi % 2 === 0 ? 0.6 : Math.PI - 0.6);
      ctx.save();
      ctx.translate(wt.x, wt.y);
      const beamGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, 260);
      beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
      beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 260, sweepA - 0.22, sweepA + 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      fillRoundedRect(ctx, -18, -18, 36, 36, 4);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(-14, -14, 28, 28);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  // Zebra crosswalks & warm streetlamp pools ONLY at real paved urban boulevard intersections!
  for (let ix = i0; ix <= i1 + 1; ix++) {
    const hx = roadHalfX(world, ix);
    for (let iy = j0; iy <= j1 + 1; iy++) {
      if (!nodeOpen(world, ix, iy)) continue;
      const openE = edgeOpenDir(world, ix, iy, 0);
      const openS = edgeOpenDir(world, ix, iy, 1);
      const openW = edgeOpenDir(world, ix, iy, 2);
      const openN = edgeOpenDir(world, ix, iy, 3);
      // Require an actual intersection of horizontal + vertical paved avenues
      if (!((openE || openW) && (openN || openS))) continue;
      const hy = roadHalfY(world, iy);
      const cx = ix * P;
      const cy = iy * P;

      ctx.fillStyle = 'rgba(232, 236, 244, 0.65)';
      const stripesX = Math.max(2, Math.floor((hx - 12) / 14));
      const stripesY = Math.max(2, Math.floor((hy - 12) / 14));

      if (openN) {
        for (let q = -stripesX; q <= stripesX; q++) ctx.fillRect(cx + q * 13 - 3.5, cy - hy - 14, 7, 12);
      }
      if (openS) {
        for (let q = -stripesX; q <= stripesX; q++) ctx.fillRect(cx + q * 13 - 3.5, cy + hy + 2, 7, 12);
      }
      if (openW) {
        for (let q = -stripesY; q <= stripesY; q++) ctx.fillRect(cx - hx - 14, cy + q * 13 - 3.5, 12, 7);
      }
      if (openE) {
        for (let q = -stripesY; q <= stripesY; q++) ctx.fillRect(cx + hx + 2, cy + q * 13 - 3.5, 12, 7);
      }

      // Corner streetlamp warm pool on asphalt
      const lx = cx - hx - 4;
      const ly = cy - hy - 4;
      const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, 44);
      grad.addColorStop(0, 'rgba(255, 206, 120, 0.22)');
      grad.addColorStop(1, 'rgba(255, 206, 120, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lx, ly, 44, 0, TAU);
      ctx.fill();
    }
  }
}

export function drawPonds25D(
  ctx: CanvasRenderingContext2D,
  ponds: PondZone[],
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  dayPhase: DayPhase = 'Day'
) {
  for (const pn of ponds) {
    if (pn.x + pn.rx < x0 - 60 || pn.x - pn.rx > x1 + 60 || pn.y + pn.ry < y0 - 60 || pn.y - pn.ry > y1 + 60) continue;

    // 1. Soft mossy pebble shoreline rim
    ctx.fillStyle = dayPhase === 'Night' ? '#2c3d32' : '#5f6f52';
    ctx.beginPath();
    ctx.ellipse(pn.x, pn.y, pn.rx + 12, pn.ry + 10, 0, 0, TAU);
    ctx.fill();

    // 2. Shallow translucent teal shelf
    ctx.fillStyle = dayPhase === 'Night' ? '#134254' : '#1f7a8c';
    ctx.beginPath();
    ctx.ellipse(pn.x, pn.y, pn.rx, pn.ry, 0, 0, TAU);
    ctx.fill();

    // 3. Deeper emerald-blue pond center
    ctx.fillStyle = dayPhase === 'Night' ? '#0a293a' : '#13576b';
    ctx.beginPath();
    ctx.ellipse(pn.x, pn.y + 4, pn.rx * 0.74, pn.ry * 0.72, 0, 0, TAU);
    ctx.fill();

    // 4. Animated concentric water ripples
    const rip = (time * 0.55 + pn.x * 0.01) % 1;
    ctx.strokeStyle = `rgba(186, 230, 253, ${((1 - rip) * 0.34).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(pn.x - pn.rx * 0.12, pn.y + pn.ry * 0.06, 12 + rip * pn.rx * 0.42, 8 + rip * pn.ry * 0.36, 0, 0, TAU);
    ctx.stroke();

    // 5. Floating lily pads & lotus blossoms
    const pads = Math.max(5, Math.min(10, Math.floor(pn.rx / 18)));
    for (let k = 0; k < pads; k++) {
      const ang = (k / pads) * TAU + 0.4;
      const distF = 0.45 + ((k * 37) % 30) / 100;
      const lx = pn.x + Math.cos(ang) * pn.rx * distF;
      const ly = pn.y + Math.sin(ang) * pn.ry * distF;
      const bob = Math.sin(time * 2.1 + k * 1.4) * 1.5;
      ctx.fillStyle = '#2d7a46';
      ctx.beginPath();
      ctx.arc(lx, ly + bob, 6.5, 0.25, TAU - 0.25);
      ctx.lineTo(lx, ly + bob);
      ctx.closePath();
      ctx.fill();
      if (k % 3 === 0) {
        ctx.fillStyle = k % 6 === 0 ? '#fbcfe8' : '#fef3c7';
        ctx.beginPath();
        ctx.arc(lx + 1, ly + bob - 1, 2.4, 0, TAU);
        ctx.fill();
      }
    }

    // 6. Swaying 2.5D shoreline cattails & reeds
    for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * TAU + 0.15;
      const rx = pn.x + Math.cos(ang) * (pn.rx + 4);
      const ry = pn.y + Math.sin(ang) * (pn.ry + 3);
      const sway = Math.sin(time * 2.6 + k) * 2.5;
      ctx.strokeStyle = '#3f7d43';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + sway, ry - 15);
      ctx.stroke();
      if (k % 2 === 0) {
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(rx + sway - 1.5, ry - 16, 3, 5);
      }
    }
  }
}

export function drawHauntedHouseEffects25D(
  ctx: CanvasRenderingContext2D,
  hh: HauntedHouseLayout,
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  const b = hh.bounds;
  if (b.x + b.w < x0 - 220 || b.x > x1 + 220 || b.y + b.h < y0 - 220 || b.y > y1 + 220) return;

  // 1. Wrought-iron perimeter fence with Gothic stone pillars (open South front gate)
  const gateHalf = 36;
  const gcx = b.x + b.w * 0.5;
  ctx.strokeStyle = '#1e242b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  // North, West, East fences
  ctx.moveTo(b.x + 8, b.y + 8);
  ctx.lineTo(b.x + b.w - 8, b.y + 8);
  ctx.lineTo(b.x + b.w - 8, b.y + b.h - 8);
  ctx.lineTo(gcx + gateHalf, b.y + b.h - 8);
  ctx.moveTo(gcx - gateHalf, b.y + b.h - 8);
  ctx.lineTo(b.x + 8, b.y + b.h - 8);
  ctx.closePath();
  ctx.stroke();

  // Iron fence vertical spikes & corner stone posts
  ctx.fillStyle = '#334155';
  for (const [px, py] of [
    [b.x + 8, b.y + 8],
    [b.x + b.w - 8, b.y + 8],
    [b.x + 8, b.y + b.h - 8],
    [b.x + b.w - 8, b.y + b.h - 8],
    [gcx - gateHalf, b.y + b.h - 8],
    [gcx + gateHalf, b.y + b.h - 8]
  ]) {
    ctx.fillRect(px - 5, py - 18, 10, 22);
    // Flickering amber/violet wrought-iron gate lanterns
    const flick = 0.55 + Math.sin(time * 7 + px) * 0.25;
    ctx.fillStyle = `rgba(192, 132, 252, ${(flick * 0.38).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py - 20, 14, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e9d5ff';
    ctx.beginPath();
    ctx.arc(px, py - 20, 2.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#334155';
  }

  // 2. Drifting ghostly ground fog clouds across the Blackwood Hollow clearing
  for (let k = 0; k < 5; k++) {
    const fx = b.x + b.w * 0.5 + Math.sin(time * 0.35 + k * 1.4) * (b.w * 0.42);
    const fy = b.y + b.h * 0.5 + Math.cos(time * 0.28 + k * 1.9) * (b.h * 0.38);
    const r = 68 + (k % 3) * 26;
    const rg = ctx.createRadialGradient(fx, fy, 8, fx, fy, r);
    rg.addColorStop(0, 'rgba(186, 204, 226, 0.20)');
    rg.addColorStop(1, 'rgba(186, 204, 226, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, TAU);
    ctx.fill();
  }

  // 3. Spectral translucent ghosts drifting around the haunted yard
  const hcx = hh.manorRect.x + hh.manorRect.w * 0.5;
  const hcy = hh.manorRect.y + hh.manorRect.h * 0.5;
  for (let g = 0; g < 3; g++) {
    const ga = time * 0.48 + g * (TAU / 3);
    const gx = hcx + Math.cos(ga) * (120 + g * 28);
    const gy = hcy + Math.sin(ga * 1.3) * (95 + g * 18);
    const hover = Math.sin(time * 3.1 + g * 2.1) * 7;
    const alpha = 0.32 + Math.sin(time * 2.4 + g) * 0.16;
    ctx.save();
    ctx.translate(gx, gy - 18 - hover);
    ctx.globalAlpha = clamp(alpha, 0.14, 0.58);
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(0, -10, 7, Math.PI, TAU);
    ctx.lineTo(7, 8);
    ctx.quadraticCurveTo(3.5, 4, 0, 8);
    ctx.quadraticCurveTo(-3.5, 4, -7, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.arc(-2.4, -10, 1.3, 0, TAU);
    ctx.arc(2.4, -10, 1.3, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

export function drawTree25D(ctx: CanvasRenderingContext2D, t: Tree, time: number) {
  const sway = Math.sin(time * 1.45 + t.x * 0.014 + t.y * 0.011) * 2.8;
  const kind = t.kind || 'oak';
  const r = Math.max(15, t.r);

  if (kind === 'dead') {
    // Tall gnarled haunted dead tree rising 75-96px in true 50° 2.5D with long cast shadow
    const h = r * 4.1;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(t.x + r * 1.35, t.y + r * 0.45, r * 1.65, r * 0.56, 0.22, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(t.x + 2, t.y + 2, r * 0.55, r * 0.26, 0, 0, TAU);
    ctx.fill();

    // Flared dark roots & 3D shaded twisting trunk
    ctx.fillStyle = '#251e1c';
    ctx.beginPath();
    ctx.moveTo(t.x - 10, t.y + 3);
    ctx.quadraticCurveTo(t.x - 5, t.y - h * 0.35, t.x - 3, t.y - h * 0.72);
    ctx.lineTo(t.x + 4, t.y - h * 0.72);
    ctx.quadraticCurveTo(t.x + 6, t.y - h * 0.35, t.x + 11, t.y + 3);
    ctx.closePath();
    ctx.fill();
    // Sunlit west bark rim
    ctx.strokeStyle = '#534540';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(t.x - 6, t.y);
    ctx.quadraticCurveTo(t.x - 4, t.y - h * 0.38, t.x - 2, t.y - h * 0.72);
    ctx.stroke();

    // Dramatic crooked 2.5D branches & twigs
    ctx.strokeStyle = '#2d2421';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(t.x - 1, t.y - h * 0.44);
    ctx.lineTo(t.x - r * 1.15, t.y - h * 0.68);
    ctx.lineTo(t.x - r * 1.65, t.y - h * 0.82);
    ctx.moveTo(t.x + 2, t.y - h * 0.52);
    ctx.lineTo(t.x + r * 1.1, t.y - h * 0.78);
    ctx.lineTo(t.x + r * 1.55, t.y - h * 0.94);
    ctx.moveTo(t.x + 1, t.y - h * 0.70);
    ctx.lineTo(t.x - r * 0.45, t.y - h * 1.04);
    ctx.stroke();

    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(t.x - r * 0.78, t.y - h * 0.60);
    ctx.lineTo(t.x - r * 0.95, t.y - h * 0.92);
    ctx.moveTo(t.x + r * 0.75, t.y - h * 0.68);
    ctx.lineTo(t.x + r * 0.48, t.y - h * 1.02);
    ctx.stroke();
    return;
  }

  if (kind === 'pine') {
    // Towering volumetric 50° 2.5D pine tree (~85-138px tall!) with long SE shadow & 5 sculpted bough tiers
    const h = r * 4.45;
    // 1. Long southeast directional cast shadow + dark root AO
    ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
    ctx.beginPath();
    ctx.ellipse(t.x + r * 1.45, t.y + r * 0.55, r * 1.85, r * 0.74, 0.26, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.40)';
    ctx.beginPath();
    ctx.ellipse(t.x + 2, t.y + 3, r * 0.85, r * 0.42, 0, 0, TAU);
    ctx.fill();

    // 2. Sculpted 3D cylindrical bark trunk with root flare
    const trunkH = Math.max(24, r * 1.32);
    ctx.fillStyle = '#3d2515';
    ctx.beginPath();
    ctx.moveTo(t.x - 8, t.y + 3);
    ctx.lineTo(t.x - 5, t.y - trunkH);
    ctx.lineTo(t.x + 5, t.y - trunkH);
    ctx.lineTo(t.x + 9, t.y + 3);
    ctx.closePath();
    ctx.fill();
    // Sunlit west bark strip + shadowed east bark strip
    ctx.fillStyle = '#684329';
    ctx.fillRect(t.x - 5, t.y - trunkH, 4.2, trunkH + 1);
    ctx.fillStyle = '#25150b';
    ctx.fillRect(t.x + 1.5, t.y - trunkH, 3.8, trunkH + 1);

    // 3. Five deeply layered volumetric bough skirts (dark underside -> rich mid cone -> bright NW sunlit crown!)
    const tiers = [
      { yBase: t.y - trunkH * 0.65, w: r * 1.62, th: h * 0.30, dark: '#0c2618', mid: t.tone > 0.5 ? '#143d27' : '#18472e', hi: '#236640' },
      { yBase: t.y - trunkH * 0.65 - h * 0.16, w: r * 1.40, th: h * 0.29, dark: '#0f2f1e', mid: t.tone > 0.5 ? '#1a4c31' : '#1f5739', hi: '#2c784d' },
      { yBase: t.y - trunkH * 0.65 - h * 0.32, w: r * 1.15, th: h * 0.28, dark: '#123723', mid: t.tone > 0.5 ? '#205c3b' : '#266844', hi: '#378c5b' },
      { yBase: t.y - trunkH * 0.65 - h * 0.47, w: r * 0.86, th: h * 0.26, dark: '#16422a', mid: t.tone > 0.5 ? '#276d46' : '#2e7c51', hi: '#46a36c' },
      { yBase: t.y - trunkH * 0.65 - h * 0.61, w: r * 0.54, th: h * 0.24, dark: '#1a4d32', mid: t.tone > 0.5 ? '#308254' : '#38915f', hi: '#5ec085' }
    ];
    for (let idx = 0; idx < tiers.length; idx++) {
      const tr = tiers[idx];
      const sw = sway * (0.28 + idx * 0.24);
      const swB = sw * 0.45;
      // Dark shadowed under-bough ellipse (creates real 3D shelf overhang!)
      ctx.fillStyle = tr.dark;
      ctx.beginPath();
      ctx.ellipse(t.x + swB + 2, tr.yBase + 2, tr.w * 0.96, tr.w * 0.32, 0, 0, TAU);
      ctx.fill();
      // Main volumetric pine bough cone with curved lower skirt
      ctx.fillStyle = tr.mid;
      ctx.beginPath();
      ctx.moveTo(t.x + sw, tr.yBase - tr.th);
      ctx.quadraticCurveTo(t.x - tr.w * 0.65 + swB, tr.yBase - tr.th * 0.22, t.x - tr.w + swB, tr.yBase);
      ctx.quadraticCurveTo(t.x + swB, tr.yBase + tr.w * 0.28, t.x + tr.w + swB, tr.yBase);
      ctx.quadraticCurveTo(t.x + tr.w * 0.65 + swB, tr.yBase - tr.th * 0.22, t.x + sw, tr.yBase - tr.th);
      ctx.closePath();
      ctx.fill();
      // Sunlit northwest needle highlight plane
      ctx.fillStyle = tr.hi;
      ctx.beginPath();
      ctx.moveTo(t.x + sw, tr.yBase - tr.th);
      ctx.quadraticCurveTo(t.x - tr.w * 0.58 + swB, tr.yBase - tr.th * 0.24, t.x - tr.w * 0.92 + swB, tr.yBase - 1);
      ctx.quadraticCurveTo(t.x - tr.w * 0.22 + swB, tr.yBase + tr.w * 0.14, t.x + tr.w * 0.12 + swB, tr.yBase - 2);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  // Towering volumetric 50° 2.5D deciduous oak tree (~80-124px tall!)
  const trunkH = Math.max(32, r * 1.75);
  const crownR = r * 1.62;
  // 1. Long southeast directional cast shadow + root AO
  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(t.x + r * 1.5, t.y + r * 0.52, crownR * 1.15, crownR * 0.56, 0.22, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(t.x + 2, t.y + 3, r * 0.82, r * 0.38, 0, 0, TAU);
  ctx.fill();

  // 2. Sculpted 3D cylindrical oak trunk with flared roots & forking Y-limbs
  ctx.fillStyle = '#472d19';
  ctx.beginPath();
  ctx.moveTo(t.x - 10, t.y + 4);
  ctx.quadraticCurveTo(t.x - 6, t.y - trunkH * 0.4, t.x - 6, t.y - trunkH);
  ctx.lineTo(t.x + 6, t.y - trunkH);
  ctx.quadraticCurveTo(t.x + 6, t.y - trunkH * 0.4, t.x + 11, t.y + 4);
  ctx.closePath();
  ctx.fill();
  // Sunlit west bark + dark east shadow side
  ctx.fillStyle = '#754c2c';
  ctx.fillRect(t.x - 6, t.y - trunkH, 4.6, trunkH + 1);
  ctx.fillStyle = '#2a190d';
  ctx.fillRect(t.x + 1.8, t.y - trunkH, 4.4, trunkH + 1);
  // Forked upper boughs supporting the massive 2.5D canopy
  ctx.strokeStyle = '#4a2e1a';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(t.x - 2, t.y - trunkH + 6);
  ctx.lineTo(t.x - crownR * 0.46, t.y - trunkH - crownR * 0.35);
  ctx.moveTo(t.x + 2, t.y - trunkH + 6);
  ctx.lineTo(t.x + crownR * 0.44, t.y - trunkH - crownR * 0.32);
  ctx.stroke();

  // 3. Deep 6-lobe volumetric 3D canopy (dark shaded base -> lush mid-lobes -> bright NW sunlit crown!)
  const cy = t.y - trunkH - crownR * 0.48;
  const darkCol = t.tone > 0.5 ? '#123822' : '#164228';
  const midCol = t.tone > 0.5 ? '#1e5735' : '#24663f';
  const hiCol = t.tone > 0.5 ? '#317c4c' : '#3a8f58';
  const sunCol = t.tone > 0.5 ? '#4ca368' : '#58b876';

  // Deep underside shadow hemisphere
  ctx.fillStyle = darkCol;
  ctx.beginPath();
  ctx.ellipse(t.x + 4 + sway * 0.45, cy + crownR * 0.24, crownR * 1.06, crownR * 0.78, 0, 0, TAU);
  ctx.fill();
  // Left, right & center sculpted foliage lobes
  ctx.fillStyle = midCol;
  ctx.beginPath();
  ctx.ellipse(t.x - crownR * 0.48 + sway * 0.6, cy + crownR * 0.04, crownR * 0.68, crownR * 0.62, 0, 0, TAU);
  ctx.ellipse(t.x + crownR * 0.46 + sway * 0.6, cy + crownR * 0.08, crownR * 0.66, crownR * 0.58, 0, 0, TAU);
  ctx.ellipse(t.x + sway * 0.72, cy - crownR * 0.22, crownR * 0.84, crownR * 0.76, 0, 0, TAU);
  ctx.fill();
  // Lit upper-left foliage puffs
  ctx.fillStyle = hiCol;
  ctx.beginPath();
  ctx.ellipse(t.x - crownR * 0.34 + sway * 0.82, cy - crownR * 0.34, crownR * 0.58, crownR * 0.50, 0, 0, TAU);
  ctx.ellipse(t.x + crownR * 0.20 + sway * 0.82, cy - crownR * 0.38, crownR * 0.50, crownR * 0.44, 0, 0, TAU);
  ctx.fill();
  // Bright sunlit top-northwest leaf crown highlight
  ctx.fillStyle = sunCol;
  ctx.beginPath();
  ctx.ellipse(t.x - crownR * 0.24 + sway * 0.95, cy - crownR * 0.54, crownR * 0.36, crownR * 0.28, -0.2, 0, TAU);
  ctx.ellipse(t.x + crownR * 0.14 + sway * 0.92, cy - crownR * 0.58, crownR * 0.24, crownR * 0.20, 0.15, 0, TAU);
  ctx.fill();
}

export function drawAnimal25D(ctx: CanvasRenderingContext2D, a: Animal, time: number) {
  const fx = Math.cos(a.a);
  const fy = Math.sin(a.a);
  const facingRight = fx >= 0 ? 1 : -1;
  const stride = Math.sin(a.stride);
  const hop = Math.abs(Math.cos(a.stride));
  const flash = (a.hitFlash ?? 0) > 0;
  const baseCol = flash ? '#ffffff' : a.col.startsWith('#') ? a.col : '#9a6b42';
  const darkCol = flash ? '#cbd5e1' : shadeHex(baseCol, 0.58);
  const midDark = flash ? '#e2e8f0' : shadeHex(baseCol, 0.78);
  const hiCol = flash ? '#ffffff' : shadeHex(baseCol, 1.24);

  if (a.species === 'bird') {
    // Soaring sculpted 2.5D hawk/bird with distant ground shadow & animated feathered wings
    const alt = a.altitude || 88;
    const flap = Math.sin(time * 8.5 + a.uid) * 8.5;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(a.x + 18, a.y + 10, 10, 4.4, a.a, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.translate(a.x, a.y - alt);
    ctx.rotate(a.a);
    // Feathered wings with upper sunlit edge
    ctx.fillStyle = darkCol;
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.quadraticCurveTo(1, -10 - flap * 0.45, -10, -14 + flap);
    ctx.lineTo(-6, -2);
    ctx.lineTo(-10, 14 - flap);
    ctx.quadraticCurveTo(1, 10 + flap * 0.45, 7, 0);
    ctx.closePath();
    ctx.fill();
    // Fanned tail + sunlit fuselage
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(2, 0, 6.5, 2.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(8, -1.2);
    ctx.lineTo(11.5, 0);
    ctx.lineTo(8, 1.2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(a.x, a.y);
  // Knocked-down / fallen animal when struck by a car or bike!
  if (a.state === 'down' || (a.koT ?? 0) > 0) {
    const fade = Math.max(0.25, 1 - (a.koT ?? 0) * 0.25);
    ctx.globalAlpha = fade;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 15, 7, 0, 0, TAU);
    ctx.fill();
    ctx.rotate(facingRight * 1.48);
    ctx.scale(1.02, 0.72);
  } else {
    // Realistic 50° 2.5D wildlife proportions relative to humans & vehicles
    ctx.scale(1.02, 1.18);
  }
  // Hostile dog alert indicator when attacking/biting back
  if (a.species === 'dog' && a.hostile && a.state !== 'down') {
    ctx.strokeStyle = `rgba(239, 68, 68, ${(0.55 + Math.sin(time * 16) * 0.35).toFixed(2)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 6.5, 0, 0, TAU);
    ctx.stroke();
  }

  if (a.species === 'duck') {
    // Sculpted 3D floating mallard duck with dual animated pond wake ripples
    const bob = Math.sin(time * 4 + a.uid) * 1.1;
    const rip = ((time * 1.1 + a.uid) % 1);
    ctx.strokeStyle = `rgba(224, 242, 254, ${(0.45 * (1 - rip)).toFixed(2)})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 1.5, 8 + rip * 7, 4 + rip * 3.5, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 9.8, 5.2, 0, 0, TAU);
    ctx.stroke();

    ctx.scale(facingRight, 1);
    // Water reflection shadow
    ctx.fillStyle = 'rgba(6, 26, 38, 0.36)';
    ctx.beginPath();
    ctx.ellipse(1, 1.2, 7.6, 3.6, 0, 0, TAU);
    ctx.fill();
    // 3D Shaded body (dark waterline belly -> mid flank -> sunlit wing)
    ctx.fillStyle = darkCol;
    ctx.beginPath();
    ctx.ellipse(0, -1.6 + bob, 7.2, 4.0, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.ellipse(-0.3, -2.5 + bob, 6.8, 3.4, -0.08, 0, TAU);
    ctx.fill();
    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.ellipse(-1.2, -3.4 + bob, 4.4, 2.0, -0.1, 0, TAU);
    ctx.fill();
    // Tail tip
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-6.2, -2.8 + bob);
    ctx.lineTo(-9.5, -5.0 + bob);
    ctx.lineTo(-5.5, -0.8 + bob);
    ctx.fill();
    // Neck white ring + glossy iridescent emerald mallard head
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(3.6, -4.8 + bob, 2.8, 1.4);
    ctx.fillStyle = '#0c5234';
    ctx.beginPath();
    ctx.arc(5.4, -7.2 + bob, 3.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#198754';
    ctx.beginPath();
    ctx.arc(4.8, -8.2 + bob, 1.8, 0, TAU);
    ctx.fill();
    // Eye & orange bill
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(6.2, -7.8 + bob, 1.1, 1.1);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(9.2, -6.9 + bob, 2.6, 1.2, 0.1, 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Long southeast directional 2.5D cast shadow matching trees & characters!
  ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
  ctx.beginPath();
  ctx.ellipse(5.5, 2.8, a.species === 'deer' ? 14 : a.species === 'rabbit' ? 6.8 : 10.5, 4.6, 0.18, 0, TAU);
  ctx.fill();

  ctx.scale(facingRight, 1);

  if (a.species === 'deer') {
    const legA = stride * 4.8;
    const by = -12.5 - hop * 1.6;
    // 1. FAR legs drawn BEHIND body in darker shaded tone
    ctx.strokeStyle = darkCol;
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5.5, by + 2.5);
    ctx.lineTo(-6.8 - legA, 0.8);
    ctx.moveTo(4.2, by + 2.5);
    ctx.lineTo(5.2 + legA, 0.8);
    ctx.stroke();

    // 2. Sculpted 3D shaded stag torso (dark belly -> rich fawn mid-flank -> sunlit back + cream spots!)
    ctx.fillStyle = darkCol;
    ctx.beginPath();
    ctx.ellipse(0, by + 1.2, 10.2, 5.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.ellipse(0, by, 10.0, 4.9, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.ellipse(-0.6, by - 2.1, 7.6, 2.4, -0.05, 0, TAU);
    ctx.fill();
    // Subtle dappled deer back spots
    ctx.fillStyle = 'rgba(254, 243, 199, 0.58)';
    ctx.beginPath();
    ctx.arc(-4, by - 1.8, 0.95, 0, TAU);
    ctx.arc(-1, by - 2.3, 1.0, 0, TAU);
    ctx.arc(2.2, by - 1.7, 0.9, 0, TAU);
    ctx.fill();
    // Crisp white tail tuft
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(-10.2, by - 1.2, 2.6, 1.9, -0.4, 0, TAU);
    ctx.fill();

    // 3. NEAR legs drawn IN FRONT of body in brighter sunlit tone + dark hooves
    ctx.strokeStyle = midDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-3.2, by + 2.4);
    ctx.lineTo(-2.4 + legA, 1.4);
    ctx.moveTo(6.6, by + 2.4);
    ctx.lineTo(7.8 - legA, 1.4);
    ctx.stroke();
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-3.6 + legA, 0.6, 2.4, 1.6);
    ctx.fillRect(6.6 - legA, 0.6, 2.4, 1.6);

    // 4. Muscular arched 3D neck + sculpted head + ear + ivory branching antlers
    ctx.strokeStyle = darkCol;
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.moveTo(6.8, by - 0.5);
    ctx.lineTo(10.0, by - 10.2);
    ctx.stroke();
    ctx.strokeStyle = baseCol;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(6.2, by - 1.0);
    ctx.lineTo(9.4, by - 10.6);
    ctx.stroke();
    // Head + snout + eye + ear
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.ellipse(11.6, by - 11.4, 4.6, 2.9, 0.16, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(15.6, by - 10.8, 1.2, 0, TAU);
    ctx.arc(12.2, by - 12.0, 0.9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.ellipse(8.2, by - 13.8, 1.6, 2.8, -0.5, 0, TAU);
    ctx.fill();
    // 3D Ivory antlers
    ctx.strokeStyle = '#e7dac2';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(9.8, by - 13.8);
    ctx.lineTo(7.2, by - 21.8);
    ctx.moveTo(8.5, by - 17.6);
    ctx.lineTo(12.4, by - 21.2);
    ctx.moveTo(10.8, by - 13.8);
    ctx.lineTo(11.8, by - 20.6);
    ctx.stroke();
  } else if (a.species === 'fox' || a.species === 'wolf' || a.species === 'dog') {
    const legA = stride * 3.8;
    const isWolf = a.species === 'wolf';
    const isFox = a.species === 'fox';
    const sc = isWolf ? 1.18 : isFox ? 0.96 : 1.0;
    ctx.scale(sc, sc);
    const by = -9.2 - hop * 1.1;

    // 1. FAR legs behind body (darker)
    ctx.strokeStyle = isFox ? '#171412' : darkCol;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5.2, by + 2.2);
    ctx.lineTo(-6.2 - legA, 0.8);
    ctx.moveTo(3.8, by + 2.2);
    ctx.lineTo(4.8 + legA, 0.8);
    ctx.stroke();

    // 2. Sculpted bushy tail (wagging for dogs, plush white-tipped for foxes!)
    const wag = a.species === 'dog' ? Math.sin(time * 11 + a.uid) * 3.2 : Math.sin(time * 3.2 + a.uid) * 1.4;
    ctx.strokeStyle = darkCol;
    ctx.lineWidth = isFox ? 5.2 : 3.6;
    ctx.beginPath();
    ctx.moveTo(-7.0, by + 0.5);
    ctx.quadraticCurveTo(-11.5, by - 1.5 + wag * 0.5, -14.8, by - 3.6 + wag);
    ctx.stroke();
    ctx.strokeStyle = baseCol;
    ctx.lineWidth = isFox ? 3.8 : 2.6;
    ctx.beginPath();
    ctx.moveTo(-7.0, by - 0.2);
    ctx.quadraticCurveTo(-11.2, by - 2.2 + wag * 0.5, -14.6, by - 4.0 + wag);
    ctx.stroke();
    if (isFox) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(-14.6, by - 4.0 + wag, 2.3, 0, TAU);
      ctx.fill();
    }

    // 3. Sculpted 3D shaded body (dark belly -> rich flank -> sunlit back + chest ruff!)
    ctx.fillStyle = darkCol;
    ctx.beginPath();
    ctx.ellipse(0, by + 1.0, 8.2, 4.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.ellipse(0, by, 8.0, 4.0, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.ellipse(-0.4, by - 1.8, 6.0, 1.9, 0, 0, TAU);
    ctx.fill();
    if (isFox || isWolf) {
      // Fluffy pale chest ruff
      ctx.fillStyle = isFox ? '#fef3c7' : '#cbd5e1';
      ctx.beginPath();
      ctx.ellipse(5.8, by + 0.4, 2.8, 3.0, 0.2, 0, TAU);
      ctx.fill();
    }

    // 4. NEAR legs in front of body (brighter)
    ctx.strokeStyle = isFox ? '#292524' : midDark;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-2.4, by + 2.2);
    ctx.lineTo(-1.4 + legA, 1.3);
    ctx.moveTo(6.2, by + 2.2);
    ctx.lineTo(7.2 - legA, 1.3);
    ctx.stroke();

    // Red collar + gold tag for neighborhood dogs
    if (a.species === 'dog') {
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(4.8, by - 2.6);
      ctx.lineTo(7.4, by - 0.4);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(7.4, by + 0.2, 1.1, 0, TAU);
      ctx.fill();
    }

    // 5. Sculpted head, pointed ears, snout & eyes
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.arc(7.8, by - 4.0, 4.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.arc(7.2, by - 5.2, 2.3, 0, TAU);
    ctx.fill();
    // Back & front pointed ears
    ctx.fillStyle = darkCol;
    ctx.beginPath();
    ctx.moveTo(5.2, by - 6.8);
    ctx.lineTo(4.0, by - 11.4);
    ctx.lineTo(7.6, by - 7.4);
    ctx.fill();
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.moveTo(7.0, by - 7.0);
    ctx.lineTo(6.6, by - 11.6);
    ctx.lineTo(9.4, by - 7.2);
    ctx.fill();
    // Snout, nose & eyes
    ctx.fillStyle = isFox ? '#f8fafc' : midDark;
    ctx.beginPath();
    ctx.ellipse(11.4, by - 3.4, 2.8, 1.6, 0.08, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(13.8, by - 3.6, 1.0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = isWolf ? '#fef08a' : '#0f172a';
    ctx.fillRect(8.6, by - 5.2, 1.5, 1.4);
  } else {
    // Plump sculpted 2.5D Hopping Rabbit with pink-lined ears & cotton tail
    const bounce = hop * 5.2;
    const by = -5.0 - bounce;
    ctx.fillStyle = darkCol;
    ctx.beginPath();
    ctx.ellipse(0, by + 1.0, 5.5, 3.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.ellipse(0, by, 5.3, 3.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.ellipse(-0.6, by - 1.5, 3.5, 1.6, 0, 0, TAU);
    ctx.fill();
    // Head + upright ears with pink inner lining
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.arc(4.8, by - 2.6, 3.0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = darkCol;
    ctx.fillRect(2.6, by - 9.8, 1.8, 6.2);
    ctx.fillStyle = baseCol;
    ctx.fillRect(4.8, by - 9.4, 1.9, 5.8);
    ctx.fillStyle = '#f9a8d4';
    ctx.fillRect(5.2, by - 8.4, 0.9, 4.0);
    // Eye & fluffy white bobtail
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(6.0, by - 3.4, 1.1, 1.1);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5.4, by - 0.8, 2.2, 0, TAU);
    ctx.fill();
  }

  void fy;
  ctx.restore();

  // Subtle hunting HP bar when a wild animal has been wounded
  if (a.hp !== undefined && a.maxhp && a.hp < a.maxhp && a.hp > 0) {
    const bw = 24;
    const pct = clamp(a.hp / a.maxhp, 0, 1);
    ctx.fillStyle = 'rgba(10, 14, 20, 0.72)';
    ctx.fillRect(a.x - bw / 2, a.y - 34, bw, 4);
    ctx.fillStyle = pct > 0.45 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(a.x - bw / 2 + 1, a.y - 33, (bw - 2) * pct, 2);
  }
}

export function drawWaterfrontPaths25D(
  ctx: CanvasRenderingContext2D,
  world: CityWorld,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  for (const wp of world.promenades) {
    if (wp.x + wp.w < x0 - 40 || wp.x > x1 + 40 || wp.y + wp.h < y0 - 40 || wp.y > y1 + 40) continue;
    // Water drop shadow beneath boardwalk deck
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.fillRect(wp.x + 3, wp.y + 5, wp.w, wp.h);
    // Warm timber & stone coastal walk path
    ctx.fillStyle = '#5c4d3e';
    ctx.fillRect(wp.x, wp.y, wp.w, wp.h);
    ctx.fillStyle = '#73614e';
    ctx.fillRect(wp.x + 2, wp.y + 2, Math.max(2, wp.w - 4), Math.max(2, wp.h - 4));

    // Boardwalk wooden plank seams
    const wpHoriz = wp.side === 'n' || wp.side === 's';
    ctx.strokeStyle = 'rgba(25, 20, 14, 0.28)';
    ctx.lineWidth = 1;
    if (wpHoriz) {
      for (let px = wp.x + 12; px < wp.x + wp.w - 4; px += 14) {
        ctx.beginPath();
        ctx.moveTo(px, wp.y + 2);
        ctx.lineTo(px, wp.y + wp.h - 2);
        ctx.stroke();
      }
      // Waterside iron bollards & safety rail
      ctx.fillStyle = '#94a3b8';
      for (let bx = wp.x + 24; bx < wp.x + wp.w - 16; bx += 68) {
        ctx.fillRect(bx - 2, wp.y + 2, 4, 4);
        ctx.fillRect(bx - 2, wp.y + wp.h - 6, 4, 4);
      }
    } else {
      for (let py = wp.y + 12; py < wp.y + wp.h - 4; py += 14) {
        ctx.beginPath();
        ctx.moveTo(wp.x + 2, py);
        ctx.lineTo(wp.x + wp.w - 2, py);
        ctx.stroke();
      }
      ctx.fillStyle = '#94a3b8';
      for (let by = wp.y + 24; by < wp.y + wp.h - 16; by += 68) {
        ctx.fillRect(wp.x + 2, by - 2, 4, 4);
        ctx.fillRect(wp.x + wp.w - 6, by - 2, 4, 4);
      }
    }
  }
}

export function drawBridges25D(
  ctx: CanvasRenderingContext2D,
  world: CityWorld,
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  layer: 'under' | 'deck' = 'deck'
) {
  const ELEV = 8;
  const RAMP = 56; // Smooth tapered asphalt-to-deck abutment ramps at both shorelines!
  for (const br of world.bridges) {
    if (br.x + br.w < x0 - 120 || br.x > x1 + 120 || br.y + br.h < y0 - 120 || br.y > y1 + 120) continue;
    const brHoriz = br.axis === 'h';

    if (layer === 'under') {
      // 1. Deep multi-stop atmospheric underpass shadow smoothly grading onto road/water below
      const shGrad = brHoriz
        ? ctx.createLinearGradient(br.x, br.y - 6, br.x, br.y + br.h + 34)
        : ctx.createLinearGradient(br.x - 6, br.y, br.x + br.w + 34, br.y);
      shGrad.addColorStop(0, 'rgba(4, 10, 20, 0.14)');
      shGrad.addColorStop(0.25, 'rgba(4, 10, 20, 0.56)');
      shGrad.addColorStop(0.75, 'rgba(4, 10, 20, 0.52)');
      shGrad.addColorStop(1, 'rgba(4, 10, 20, 0.04)');
      ctx.fillStyle = shGrad;
      ctx.fillRect(br.x - 4, br.y - 4, br.w + 16, br.h + 24);

      // 2. Concrete abutment retaining wing-walls & yellow/black underpass clearance stripes at road approaches!
      const drawClearanceStripe = (sx: number, sy: number, sw: number, sh: number) => {
        ctx.fillStyle = '#334155';
        ctx.fillRect(sx, sy, sw, sh);
        ctx.fillStyle = '#facc15';
        const steps = Math.max(2, Math.floor(Math.max(sw, sh) / 14));
        for (let k = 0; k < steps; k += 2) {
          if (sw > sh) ctx.fillRect(sx + k * 14, sy, 8, sh);
          else ctx.fillRect(sx, sy + k * 14, sw, 8);
        }
      };
      if (brHoriz) {
        drawClearanceStripe(br.x - RAMP + 4, br.y - 4, RAMP, 6);
        drawClearanceStripe(br.x - RAMP + 4, br.y + br.h - 2, RAMP, 6);
        drawClearanceStripe(br.x + br.w - 4, br.y - 4, RAMP, 6);
        drawClearanceStripe(br.x + br.w - 4, br.y + br.h - 2, RAMP, 6);
        // Tapered reinforced concrete arch piers + warm underpass sodium light pools
        for (let px = br.x + 150; px <= br.x + br.w - 150; px += 260) {
          ctx.fillStyle = '#384659';
          fillRoundedRect(ctx, px - 14, br.y + 2, 28, 17, 4);
          fillRoundedRect(ctx, px - 14, br.y + br.h - 19, 28, 17, 4);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(px - 10, br.y + 4, 20, 3);
          ctx.fillRect(px - 10, br.y + br.h - 17, 20, 3);
          ctx.strokeStyle = 'rgba(203, 238, 255, 0.28)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(px, br.y + 11, 18, 10, 0, 0, TAU);
          ctx.ellipse(px, br.y + br.h - 10, 18, 10, 0, 0, TAU);
          ctx.stroke();
        }
      } else {
        drawClearanceStripe(br.x - 4, br.y - RAMP + 4, 6, RAMP);
        drawClearanceStripe(br.x + br.w - 2, br.y - RAMP + 4, 6, RAMP);
        drawClearanceStripe(br.x - 4, br.y + br.h - 4, 6, RAMP);
        drawClearanceStripe(br.x + br.w - 2, br.y + br.h - 4, 6, RAMP);
        for (let py = br.y + 150; py <= br.y + br.h - 150; py += 260) {
          ctx.fillStyle = '#384659';
          fillRoundedRect(ctx, br.x + 2, py - 14, 17, 28, 4);
          fillRoundedRect(ctx, br.x + br.w - 19, py - 14, 17, 28, 4);
          ctx.strokeStyle = 'rgba(203, 238, 255, 0.28)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(br.x + 11, py, 10, 18, 0, 0, TAU);
          ctx.ellipse(br.x + br.w - 10, py, 10, 18, 0, 0, TAU);
          ctx.stroke();
        }
      }
      continue;
    }

    // DECK LAYER — smooth gradual elevation transition & realistic civil engineering!
    const dy = brHoriz ? -ELEV : 0;
    const dx = brHoriz ? 0 : -ELEV * 0.5;
    const bx = br.x + dx;
    const by = br.y + dy;
    const walkW = 15;

    // Smooth shoreline approach ramps blending ground road seamlessly into elevated bridge deck!
    if (brHoriz) {
      // West tapered approach ramp
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(br.x - RAMP, br.y + 2);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx, by + br.h);
      ctx.lineTo(br.x - RAMP, br.y + br.h - 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#242a35';
      ctx.beginPath();
      ctx.moveTo(br.x - RAMP, br.y + walkW);
      ctx.lineTo(bx, by + walkW);
      ctx.lineTo(bx, by + br.h - walkW);
      ctx.lineTo(br.x - RAMP, br.y + br.h - walkW);
      ctx.closePath();
      ctx.fill();
      // East tapered approach ramp
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(bx + br.w, by);
      ctx.lineTo(br.x + br.w + RAMP, br.y + 2);
      ctx.lineTo(br.x + br.w + RAMP, br.y + br.h - 2);
      ctx.lineTo(bx + br.w, by + br.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#242a35';
      ctx.beginPath();
      ctx.moveTo(bx + br.w, by + walkW);
      ctx.lineTo(br.x + br.w + RAMP, br.y + walkW);
      ctx.lineTo(br.x + br.w + RAMP, br.y + br.h - walkW);
      ctx.lineTo(bx + br.w, by + br.h - walkW);
      ctx.closePath();
      ctx.fill();

      // Concrete south girder fascia
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx, by + br.h, br.w, ELEV);
      ctx.fillStyle = '#334155';
      ctx.fillRect(bx, by + br.h, br.w, 2.5);
    } else {
      // North tapered approach ramp
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(br.x + 2, br.y - RAMP);
      ctx.lineTo(br.x + br.w - 2, br.y - RAMP);
      ctx.lineTo(bx + br.w, by);
      ctx.lineTo(bx, by);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#242a35';
      ctx.beginPath();
      ctx.moveTo(br.x + walkW, br.y - RAMP);
      ctx.lineTo(br.x + br.w - walkW, br.y - RAMP);
      ctx.lineTo(bx + br.w - walkW, by);
      ctx.lineTo(bx + walkW, by);
      ctx.closePath();
      ctx.fill();
      // South tapered approach ramp
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(bx, by + br.h);
      ctx.lineTo(bx + br.w, by + br.h);
      ctx.lineTo(br.x + br.w - 2, br.y + br.h + RAMP);
      ctx.lineTo(br.x + 2, br.y + br.h + RAMP);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#242a35';
      ctx.beginPath();
      ctx.moveTo(bx + walkW, by + br.h);
      ctx.lineTo(bx + br.w - walkW, by + br.h);
      ctx.lineTo(br.x + br.w - walkW, br.y + br.h + RAMP);
      ctx.lineTo(br.x + walkW, br.y + br.h + RAMP);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx + br.w, by, ELEV * 0.5, br.h);
    }

    // Pedestrian concrete walkways & subtle joint seams
    ctx.fillStyle = '#64748b';
    ctx.fillRect(bx, by, br.w, br.h);
    ctx.fillStyle = '#242a35';
    if (brHoriz) {
      ctx.fillRect(bx, by + walkW, br.w, br.h - walkW * 2);
      // Expansion joints across deck
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(bx + 2, by + walkW, 3, br.h - walkW * 2);
      ctx.fillRect(bx + br.w - 5, by + walkW, 3, br.h - walkW * 2);
      // Crisp white lane edges + double amber centerline extending smoothly onto approach ramps
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(br.x - RAMP + 8, br.y + walkW + 3);
      ctx.lineTo(bx, by + walkW + 3);
      ctx.lineTo(bx + br.w, by + walkW + 3);
      ctx.lineTo(br.x + br.w + RAMP - 8, br.y + walkW + 3);
      ctx.moveTo(br.x - RAMP + 8, br.y + br.h - walkW - 3);
      ctx.lineTo(bx, by + br.h - walkW - 3);
      ctx.lineTo(bx + br.w, by + br.h - walkW - 3);
      ctx.lineTo(br.x + br.w + RAMP - 8, br.y + br.h - walkW - 3);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(245, 198, 52, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(br.x - RAMP + 6, br.y + br.h / 2 - 2.2);
      ctx.lineTo(bx, by + br.h / 2 - 2.2);
      ctx.lineTo(bx + br.w, by + br.h / 2 - 2.2);
      ctx.lineTo(br.x + br.w + RAMP - 6, br.y + br.h / 2 - 2.2);
      ctx.moveTo(br.x - RAMP + 6, br.y + br.h / 2 + 2.2);
      ctx.lineTo(bx, by + br.h / 2 + 2.2);
      ctx.lineTo(bx + br.w, by + br.h / 2 + 2.2);
      ctx.lineTo(br.x + br.w + RAMP - 6, br.y + br.h / 2 + 2.2);
      ctx.stroke();
    } else {
      ctx.fillRect(bx + walkW, by, br.w - walkW * 2, br.h);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(bx + walkW, by + 2, br.w - walkW * 2, 3);
      ctx.fillRect(bx + walkW, by + br.h - 5, br.w - walkW * 2, 3);

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(br.x + walkW + 3, br.y - RAMP + 8);
      ctx.lineTo(bx + walkW + 3, by);
      ctx.lineTo(bx + walkW + 3, by + br.h);
      ctx.lineTo(br.x + walkW + 3, br.y + br.h + RAMP - 8);
      ctx.moveTo(br.x + br.w - walkW - 3, br.y - RAMP + 8);
      ctx.lineTo(bx + br.w - walkW - 3, by);
      ctx.lineTo(bx + br.w - walkW - 3, by + br.h);
      ctx.lineTo(br.x + br.w - walkW - 3, br.y + br.h + RAMP - 8);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(245, 198, 52, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(br.x + br.w / 2 - 2.2, br.y - RAMP + 6);
      ctx.lineTo(bx + br.w / 2 - 2.2, by);
      ctx.lineTo(bx + br.w / 2 - 2.2, by + br.h);
      ctx.lineTo(br.x + br.w / 2 - 2.2, br.y + br.h + RAMP - 6);
      ctx.moveTo(br.x + br.w / 2 + 2.2, br.y - RAMP + 6);
      ctx.lineTo(bx + br.w / 2 + 2.2, by);
      ctx.lineTo(bx + br.w / 2 + 2.2, by + br.h);
      ctx.lineTo(br.x + br.w / 2 + 2.2, br.y + br.h + RAMP - 6);
      ctx.stroke();
    }

    // Sleek Guardrails, Cable-Stayed Arch Spans & Warm Bridge Streetlamps
    if (brHoriz) {
      for (const gy of [by + 2, by + br.h - 2]) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(bx, gy - 5, br.w, 5);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(bx, gy - 8, br.w, 2.2);
        // Smooth curved steel suspension cable sweeping between lamp pylons
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 1.6;
        for (let px = bx + 48; px < bx + br.w - 96; px += 120) {
          ctx.beginPath();
          ctx.moveTo(px, gy - 26);
          ctx.quadraticCurveTo(px + 60, gy - 11, px + 120, gy - 26);
          ctx.stroke();
        }
        for (let px = bx + 48; px < bx + br.w - 24; px += 120) {
          ctx.fillStyle = '#475569';
          ctx.fillRect(px - 3, gy - 28, 6, 25);
          // Warm bridge lamp halo on deck
          ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
          ctx.beginPath();
          ctx.arc(px, gy + (gy < by + 20 ? 18 : -18), 26, 0, TAU);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(px, gy - 28, 3.0, 0, TAU);
          ctx.fill();
        }
      }
    } else {
      for (const gx of [bx + 2, bx + br.w - 2]) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(gx - 3, by, 6, br.h);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(gx - 1.5, by, 3, br.h);
        for (let py = by + 48; py < by + br.h - 24; py += 120) {
          ctx.fillStyle = '#475569';
          ctx.fillRect(gx - 4, py - 24, 8, 24);
          ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
          ctx.beginPath();
          ctx.arc(gx + (gx < bx + 20 ? 18 : -18), py, 24, 0, TAU);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(gx, py - 24, 3.0, 0, TAU);
          ctx.fill();
        }
      }
    }
  }
}

export function drawFlyovers25D(
  ctx: CanvasRenderingContext2D,
  world: CityWorld,
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  layer: 'under' | 'deck'
) {
  const ELEV = 14;
  for (const fo of world.flyovers) {
    if (fo.x + fo.w < x0 - 80 || fo.x > x1 + 80 || fo.y + fo.h < y0 - 80 || fo.y > y1 + 80) continue;
    const isH = fo.axis === 'h';

    if (layer === 'under') {
      // Smooth realistic under-flyover shadow & recessed underpass road lighting so coming out from under bridges feels cinematic!
      const shG = isH
        ? ctx.createLinearGradient(fo.x, fo.y - 6, fo.x, fo.y + fo.h + 26)
        : ctx.createLinearGradient(fo.x - 6, fo.y, fo.x + fo.w + 26, fo.y);
      shG.addColorStop(0, 'rgba(4, 8, 16, 0.12)');
      shG.addColorStop(0.22, 'rgba(4, 8, 16, 0.56)');
      shG.addColorStop(0.78, 'rgba(4, 8, 16, 0.52)');
      shG.addColorStop(1, 'rgba(4, 8, 16, 0.05)');
      ctx.fillStyle = shG;
      ctx.fillRect(fo.x - 4, fo.y - 4, fo.w + 22, fo.h + 22);

      // Reinforced concrete support columns with yellow/black road clearance reflectors
      if (isH) {
        for (let px = fo.x + fo.rampLen; px <= fo.x + fo.w - fo.rampLen; px += 220) {
          ctx.fillStyle = '#475569';
          fillRoundedRect(ctx, px - 10, fo.y + 4, 20, 16, 3);
          fillRoundedRect(ctx, px - 10, fo.y + fo.h - 20, 20, 16, 3);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(px - 8, fo.y + 16, 16, 3);
          ctx.fillRect(px - 8, fo.y + fo.h - 20, 16, 3);
          // Warm underpass road lamp glow beneath flyover
          const lg = ctx.createRadialGradient(px, fo.y + fo.h * 0.5, 4, px, fo.y + fo.h * 0.5, 46);
          lg.addColorStop(0, 'rgba(253, 224, 71, 0.16)');
          lg.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(px, fo.y + fo.h * 0.5, 46, 0, TAU);
          ctx.fill();
        }
      } else {
        for (let py = fo.y + fo.rampLen; py <= fo.y + fo.h - fo.rampLen; py += 220) {
          ctx.fillStyle = '#475569';
          fillRoundedRect(ctx, fo.x + 4, py - 10, 16, 20, 3);
          fillRoundedRect(ctx, fo.x + fo.w - 20, py - 10, 16, 20, 3);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(fo.x + 16, py - 8, 3, 16);
          ctx.fillRect(fo.x + fo.w - 20, py - 8, 3, 16);
          const lg = ctx.createRadialGradient(fo.x + fo.w * 0.5, py, 4, fo.x + fo.w * 0.5, py, 46);
          lg.addColorStop(0, 'rgba(253, 224, 71, 0.16)');
          lg.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(fo.x + fo.w * 0.5, py, 46, 0, TAU);
          ctx.fill();
        }
      }
      continue;
    }

    // Elevated deck layer shifted upward along screen -Y
    const dx = fo.x;
    const dy = fo.y - ELEV;

    // 2.5D concrete viaduct side fascia (visible vertical drop beneath elevated slab)
    ctx.fillStyle = '#334155';
    ctx.fillRect(dx, dy + fo.h - 2, fo.w, ELEV + 2);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(dx, dy + fo.h + ELEV - 3, fo.w, 3);

    // Main elevated highway asphalt deck
    ctx.fillStyle = '#262d3a';
    ctx.fillRect(dx, dy, fo.w, fo.h);

    // Concrete Jersey barrier rails on outer edges
    if (isH) {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(dx, dy, fo.w, 8);
      ctx.fillRect(dx, dy + fo.h - 8, fo.w, 8);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(dx, dy, fo.w, 2.5);
      ctx.fillRect(dx, dy + fo.h - 8, fo.w, 2.5);

      // Double yellow centerline + dashed white lane markers
      ctx.strokeStyle = 'rgba(245, 196, 56, 0.9)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(dx + 14, dy + fo.h / 2 - 2.5);
      ctx.lineTo(dx + fo.w - 14, dy + fo.h / 2 - 2.5);
      ctx.moveTo(dx + 14, dy + fo.h / 2 + 2.5);
      ctx.lineTo(dx + fo.w - 14, dy + fo.h / 2 + 2.5);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.36)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([18, 18]);
      ctx.beginPath();
      ctx.moveTo(dx + 24, dy + fo.h * 0.27);
      ctx.lineTo(dx + fo.w - 24, dy + fo.h * 0.27);
      ctx.moveTo(dx + 24, dy + fo.h * 0.73);
      ctx.lineTo(dx + fo.w - 24, dy + fo.h * 0.73);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ramp approach markings at both ends
      ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.fillRect(dx + 2, dy + 10, 12, fo.h - 20);
      ctx.fillRect(dx + fo.w - 14, dy + 10, 12, fo.h - 20);

      // Overhead highway light poles
      for (let lx = dx + 140; lx < dx + fo.w - 100; lx += 220) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(lx - 2, dy - 18, 4, 20);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(lx, dy - 18, 3.2, 0, TAU);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(dx, dy, 8, fo.h);
      ctx.fillRect(dx + fo.w - 8, dy, 8, fo.h);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(dx, dy, 2.5, fo.h);
      ctx.fillRect(dx + fo.w - 8, dy, 2.5, fo.h);

      ctx.strokeStyle = 'rgba(245, 196, 56, 0.9)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(dx + fo.w / 2 - 2.5, dy + 14);
      ctx.lineTo(dx + fo.w / 2 - 2.5, dy + fo.h - 14);
      ctx.moveTo(dx + fo.w / 2 + 2.5, dy + 14);
      ctx.lineTo(dx + fo.w / 2 + 2.5, dy + fo.h - 14);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.36)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([18, 18]);
      ctx.beginPath();
      ctx.moveTo(dx + fo.w * 0.27, dy + 24);
      ctx.lineTo(dx + fo.w * 0.27, dy + fo.h - 24);
      ctx.moveTo(dx + fo.w * 0.73, dy + 24);
      ctx.lineTo(dx + fo.w * 0.73, dy + fo.h - 24);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.fillRect(dx + 10, dy + 2, fo.w - 20, 12);
      ctx.fillRect(dx + 10, dy + fo.h - 14, fo.w - 20, 12);

      for (let ly = dy + 140; ly < dy + fo.h - 100; ly += 220) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(dx - 2, ly - 16, 4, 18);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(dx, ly - 16, 3.2, 0, TAU);
        ctx.fill();
      }
    }

    // Highway overhead gantry badge
    const pulse = 0.78 + Math.sin(time * 1.8) * 0.1;
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const mx = dx + fo.w / 2;
    const my = dy + fo.h / 2;
    const label = `${fo.name.toUpperCase()} ▲`;
    const tw = ctx.measureText(label).width + 12;
    ctx.fillStyle = `rgba(12, 18, 28, ${pulse})`;
    ctx.fillRect(mx - tw / 2, my - 9, tw, 18);
    ctx.fillStyle = '#fde047';
    ctx.fillText(label, mx, my + 0.5);
  }
}

export function drawMilitaryCrates25D(
  ctx: CanvasRenderingContext2D,
  crates: MilitaryCrate[],
  lootedIds: Set<string>,
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  for (const cr of crates) {
    if (cr.x < x0 - 60 || cr.x > x1 + 60 || cr.y < y0 - 60 || cr.y > y1 + 60) continue;
    const isLooted = lootedIds.has(cr.id);
    const pulse = 0.65 + Math.sin(time * 4.5 + cr.x) * 0.3;

    ctx.save();
    ctx.translate(cr.x, cr.y);

    // Cast shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    fillRoundedRect(ctx, -17, -9, 38, 24, 3);

    // 2.5D vertical crate body
    ctx.fillStyle = isLooted ? '#293026' : '#3d4a34';
    fillRoundedRect(ctx, -18, -10, 36, 20, 2);

    // Raised 2.5D armored lid
    ctx.fillStyle = isLooted ? '#384034' : '#536647';
    fillRoundedRect(ctx, -18, -18, 36, 18, 2);

    // Reinforcement ribs + yellow hazard clasps
    ctx.strokeStyle = isLooted ? '#475569' : '#a3e635';
    ctx.lineWidth = isLooted ? 1 : 1.8;
    ctx.strokeRect(-17, -17, 34, 16);
    if (!isLooted) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-12, -3, 6, 4);
      ctx.fillRect(6, -3, 6, 4);
      // Pulsing tactical ring
      ctx.strokeStyle = `rgba(163, 230, 53, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -4, 24 + Math.sin(time * 4) * 3, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();

    if (!isLooted) {
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const txt = `[E] ${cr.label}`;
      const tw = ctx.measureText(txt).width + 10;
      ctx.fillStyle = 'rgba(10, 14, 10, 0.88)';
      fillRoundedRect(ctx, cr.x - tw / 2, cr.y - 38, tw, 15, 3);
      ctx.fillStyle = cr.surpriseKind ? '#fbbf24' : '#bef264';
      ctx.fillText(txt, cr.x, cr.y - 30.5);
    }
  }
}

export function drawFortMorrowWalls25D(
  ctx: CanvasRenderingContext2D,
  world: CityWorld,
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  const fl = world.fortLayout;
  if (fl.bounds.x + fl.bounds.w < x0 - 120 || fl.bounds.x > x1 + 120 || fl.bounds.y + fl.bounds.h < y0 - 120 || fl.bounds.y > y1 + 120) {
    return;
  }

  const drawBlastWall = (w: Rect, isOuter: boolean) => {
    if (w.x + w.w < x0 - 80 || w.x > x1 + 80 || w.y + w.h < y0 - 80 || w.y > y1 + 80) return;
    const hLift = isOuter ? 24 : 18;
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.46)';
    ctx.fillRect(w.x + 8, w.y + 10, w.w, w.h);
    // Vertical extruded armored wall front face
    ctx.fillStyle = isOuter ? '#2c3629' : '#374133';
    ctx.fillRect(w.x, w.y - hLift + w.h, w.w, hLift);
    // Top cap
    ctx.fillStyle = isOuter ? '#4d5c46' : '#586950';
    ctx.fillRect(w.x, w.y - hLift, w.w, w.h);
    // Hazard yellow-lime security rail stripe
    ctx.strokeStyle = isOuter ? '#a3e635' : '#eab308';
    ctx.lineWidth = 2;
    ctx.strokeRect(w.x + 1, w.y - hLift + 1, w.w - 2, w.h - 2);
  };

  for (const w of fl.perimeterWalls) drawBlastWall(w, true);
  for (const w of fl.dividerWalls) drawBlastWall(w, false);

  // Layer Checkpoint Gate ground chevrons & callout badges
  const pulse = 0.65 + Math.sin(time * 4) * 0.25;
  for (const lay of fl.layers) {
    const gx = lay.gatePos.x;
    const gy = lay.gatePos.y;
    if (gx < x0 - 200 || gx > x1 + 200 || gy < y0 - 200 || gy > y1 + 200) continue;
    ctx.fillStyle = `rgba(163, 230, 53, ${(0.22 * pulse).toFixed(2)})`;
    ctx.fillRect(gx - 95, gy - 20, 190, 40);
    ctx.strokeStyle = lay.layer === 1 ? '#a3e635' : '#facc15';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(gx - 95, gy - 20, 190, 40);

    ctx.font = '800 11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = lay.layer === 1 ? '▲ FORT MAIN GATE (ONLY ENTRY) ▲' : `▲ ${lay.name} ▲`;
    const tw = ctx.measureText(label).width + 14;
    ctx.fillStyle = 'rgba(10, 14, 10, 0.88)';
    fillRoundedRect(ctx, gx - tw / 2, gy - 10, tw, 20, 3);
    ctx.fillStyle = lay.layer === 1 ? '#bef264' : '#fde047';
    ctx.fillText(label, gx, gy + 0.5);
  }
}

export function drawAlienIsland25D(
  ctx: CanvasRenderingContext2D,
  world: CityWorld,
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  const ai = world.alienIsland;
  if (ai.bounds.x + ai.bounds.w < x0 - 120 || ai.bounds.x > x1 + 120 || ai.bounds.y + ai.bounds.h < y0 - 120 || ai.bounds.y > y1 + 120) {
    return;
  }

  // Draw glowing obsidian perimeter cliffs & Crystal Maze walls in 2.5D
  const drawObsidian = (r: Rect, isMaze: boolean) => {
    if (r.x + r.w < x0 - 80 || r.x > x1 + 80 || r.y + r.h < y0 - 80 || r.y > y1 + 80) return;
    const hLift = isMaze ? 22 : 30;
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.fillRect(r.x + 9, r.y + 11, r.w, r.h);
    ctx.fillStyle = isMaze ? '#0f2740' : '#111b2b';
    ctx.fillRect(r.x, r.y - hLift + r.h, r.w, hLift);
    ctx.fillStyle = isMaze ? '#164e63' : '#1e293b';
    ctx.fillRect(r.x, r.y - hLift, r.w, r.h);
    ctx.strokeStyle = isMaze ? '#22d3ee' : '#38bdf8';
    ctx.lineWidth = isMaze ? 2.2 : 1.8;
    ctx.strokeRect(r.x + 1, r.y - hLift + 1, r.w - 2, r.h - 2);
  };

  for (const w of ai.perimeterWalls) drawObsidian(w, false);
  for (const w of ai.mazeWalls) drawObsidian(w, true);

  // Single West Beach Opening energy gateway
  const gx = ai.coveEntry.x + 48;
  const gy = ai.coveEntry.y;
  if (gx >= x0 - 200 && gx <= x1 + 200 && gy >= y0 - 200 && gy <= y1 + 200) {
    const pulse = 0.65 + Math.sin(time * 4.5) * 0.3;
    ctx.strokeStyle = `rgba(34, 211, 238, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(gx - 30, gy - 130, 60, 260);
    ctx.font = '800 11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(6, 15, 28, 0.9)';
    fillRoundedRect(ctx, gx - 98, gy - 10, 196, 20, 3);
    ctx.fillStyle = '#67e8f9';
    ctx.fillText('SECTOR-0 SINGLE ENTRY →', gx, gy + 3);
  }
}

export function drawSupplyCrates25D(
  ctx: CanvasRenderingContext2D,
  crates: SupplyCrate[],
  lootedIds: Set<string>,
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  for (const cr of crates) {
    if (lootedIds.has(cr.id)) continue;
    if (cr.x < x0 - 60 || cr.x > x1 + 60 || cr.y < y0 - 60 || cr.y > y1 + 60) continue;
    const col =
      cr.kind === 'med'
        ? '#22c55e'
        : cr.kind === 'armor'
          ? '#38bdf8'
          : cr.kind === 'fuel'
            ? '#f97316'
            : cr.kind === 'alien_relic'
              ? '#22d3ee'
              : '#fbbf24';
    const pulse = 0.55 + Math.sin(time * 4.2 + cr.x) * 0.3;
    ctx.save();
    ctx.translate(cr.x, cr.y);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    fillRoundedRect(ctx, -12, -6, 26, 16, 3);
    ctx.fillStyle = '#1e293b';
    fillRoundedRect(ctx, -12, -8, 24, 14, 2);
    ctx.fillStyle = '#334155';
    fillRoundedRect(ctx, -12, -14, 24, 13, 2);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(-11, -13, 22, 11);
    ctx.strokeStyle = col;
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(0, -4, 18, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawTunnels25D(
  ctx: CanvasRenderingContext2D,
  tunnels: TunnelEntrance[],
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  for (const tn of tunnels) {
    if (tn.x < x0 - 80 || tn.x > x1 + 80 || tn.y < y0 - 80 || tn.y > y1 + 80) continue;
    const pulse = 0.7 + Math.sin(time * 3.5) * 0.25;
    ctx.save();
    ctx.translate(tn.x, tn.y);
    ctx.fillStyle = '#0f172a';
    fillRoundedRect(ctx, -20, -14, 40, 28, 4);
    ctx.strokeStyle = `rgba(245, 158, 11, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-19, -13, 38, 26);
    // Steel ladder rungs descending into tunnel
    ctx.fillStyle = '#94a3b8';
    for (let y = -8; y <= 8; y += 5) ctx.fillRect(-9, y, 18, 2);
    ctx.restore();
  }
}

export function drawTrafficLights25D(
  ctx: CanvasRenderingContext2D,
  world: CityWorld,
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  for (const tl of world.trafficLights) {
    if (tl.x < x0 - 90 || tl.x > x1 + 90 || tl.y < y0 - 90 || tl.y > y1 + 90) continue;
    const state = getTrafficLightState(tl, time);
    const hx = tl.roadWX * 0.5;
    const hy = tl.roadWY * 0.5;

    // Draw two diagonal corner 2.5D signal gantries:
    // NW pole controls NS traffic; SE pole controls EW traffic
    const drawPole = (px: number, py: number, armDx: number, armDy: number, colState: 'green' | 'amber' | 'red') => {
      // Pole shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.fillRect(px + 2, py + 2, 12, 4);
      // Vertical 2.5D steel post rising along -y
      ctx.fillStyle = '#334155';
      ctx.fillRect(px - 2.5, py - 26, 5, 28);
      // Cantilever signal arm
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, py - 24);
      ctx.lineTo(px + armDx, py - 24 + armDy);
      ctx.stroke();

      // Signal housing box
      const bx = px + armDx - 5;
      const by = py - 24 + armDy - 12;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx, by, 10, 22);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, 10, 22);

      // Red / Amber / Green lenses
      const lenses: [number, 'red' | 'amber' | 'green', string, string][] = [
        [by + 4, 'red', '#ef4444', 'rgba(239, 68, 68, 0.32)'],
        [by + 11, 'amber', '#fbbf24', 'rgba(251, 191, 36, 0.32)'],
        [by + 18, 'green', '#22c55e', 'rgba(34, 197, 94, 0.32)']
      ];
      for (const [ly, key, onCol, glowCol] of lenses) {
        const isOn = colState === key;
        if (isOn) {
          ctx.fillStyle = glowCol;
          ctx.beginPath();
          ctx.arc(bx + 5, ly, 9, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = isOn ? onCol : '#1e293b';
        ctx.beginPath();
        ctx.arc(bx + 5, ly, 2.6, 0, TAU);
        ctx.fill();
      }
    };

    drawPole(tl.x - hx - 4, tl.y - hy - 4, 24, 0, state.ns);
    drawPole(tl.x + hx + 4, tl.y + hy + 4, -24, 0, state.ew);
  }
}

export function drawBuilding25D(
  ctx: CanvasRenderingContext2D,
  b: Building,
  camX: number,
  camY: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  time: number,
  showLabels = true,
  onlyPartIdx?: number
) {
  if (b.water) return;
  if (b.x > x1 + 180 || b.y > y1 + 260 || b.x + b.w < x0 - 180 || b.y + b.h < y0 - 220) return;

  const partsToDraw = onlyPartIdx !== undefined ? (b.parts[onlyPartIdx] ? [b.parts[onlyPartIdx]] : []) : b.parts;
  if (partsToDraw.length === 0) return;
  const drawGlobalDecor = onlyPartIdx === undefined || onlyPartIdx === 0;

  // True ~50° 2.5D Oblique + Perspective Extrusion (tall front-facing south walls + roof depth!)
  const k = b.hgt * 0.00058;
  const parX = clamp((b.x + b.w / 2 - camX) * k, -42, 42);
  const parY = clamp((b.y + b.h / 2 - camY) * k, -34, 34);
  const liftY = Math.min(-Math.max(16, b.hgt * 0.42), -b.hgt * 0.62 + parY);
  const liftX = -b.hgt * 0.14 + parX;

  // 1. Cast ground shadows
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  for (const p of partsToDraw) {
    ctx.fillRect(p.x + 12, p.y + 14, p.w, p.h);
  }

  // 2. Glowing enterable doorway mat if building is enterable (drawn on matching part or part 0)
  if (b.door) {
    const doorOnThisPart = partsToDraw.some(
      (p) => b.door!.x >= p.x - 16 && b.door!.x <= p.x + p.w + 16 && b.door!.y >= p.y - 16 && b.door!.y <= p.y + p.h + 18
    );
    if (doorOnThisPart || (onlyPartIdx === undefined)) {
      const pulse = 0.65 + Math.sin(time * 4) * 0.25;
      ctx.fillStyle =
        b.special === 'haunted'
          ? `rgba(192, 132, 252, ${0.42 * pulse})`
          : b.special === 'military' || b.special === 'armory'
            ? `rgba(132, 204, 22, ${0.46 * pulse})`
            : b.special === 'police'
              ? `rgba(59, 130, 246, ${0.45 * pulse})`
              : `rgba(251, 191, 36, ${0.42 * pulse})`;
      if (b.door.side === 's') {
        ctx.fillRect(b.door.x - 16, b.door.y - 2, 32, 12);
      } else {
        ctx.fillRect(b.door.x - 10, b.door.y - 16, 12, 32);
      }
    }
  }

  // 3. Extruded 50° 2.5D vertical walls (every face of each non-rectangular part)
  for (const p of partsToDraw) {
    const bc: [number, number][] = [
      [p.x, p.y],
      [p.x + p.w, p.y],
      [p.x + p.w, p.y + p.h],
      [p.x, p.y + p.h]
    ];
    for (let e = 0; e < 4; e++) {
      const a = bc[e];
      const c = bc[(e + 1) % 4];
      ctx.fillStyle = e === 2 ? b.wallSouth : e === 1 ? b.wallEast : shadeHex(b.col, 0.34);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(c[0] + liftX, c[1] + liftY);
      ctx.lineTo(a[0] + liftX, a[1] + liftY);
      ctx.closePath();
      ctx.fill();

      // Subtle architectural floor cornice bands along south wall for 50° multi-story depth
      if (e === 2 && b.hgt >= 64) {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
        ctx.lineWidth = 1.4;
        const bands = Math.min(5, Math.floor(b.hgt / 36));
        for (let bi = 1; bi <= bands; bi++) {
          const bf = bi / (bands + 1);
          ctx.beginPath();
          ctx.moveTo(a[0] + liftX * bf, a[1] + liftY * bf);
          ctx.lineTo(c[0] + liftX * bf, c[1] + liftY * bf);
          ctx.stroke();
        }
      }

      // Illuminated 50° 2.5D facade window bands on south (e===2) & east (e===1) walls
      if (b.windows && (e === 2 || e === 1)) {
        const edgeLen = Math.hypot(c[0] - a[0], c[1] - a[1]);
        const cols = Math.floor(edgeLen / 20);
        const rows = clamp(Math.floor(b.hgt / 21), 2, 7);
        for (let r = 0; r < rows; r++) {
          const rf = (r + 0.28) / (rows + 0.18);
          for (let col = 0; col < cols; col++) {
            const cf = (col + 0.24) / cols;
            const cf2 = (col + 0.72) / cols;
            const hash = ((Math.floor(p.x) * 13 + Math.floor(p.y) * 7 + r * 31 + col * 17) & 7);
            if (b.special !== 'haunted' && (hash === 0 || hash === 3)) continue;
            if (b.special === 'haunted') {
              // Flickering eerie candlelight in Blackwood Hollow Manor windows
              const flick = Math.sin(time * 5.2 + col * 2.1 + r) > -0.2;
              if (!flick && hash % 2 === 0) continue;
              ctx.fillStyle = hash % 3 === 0 ? 'rgba(192, 132, 252, 0.62)' : 'rgba(251, 191, 36, 0.56)';
            } else {
              ctx.fillStyle =
                b.special === 'police'
                  ? 'rgba(147, 197, 253, 0.58)'
                  : b.special === 'military'
                    ? 'rgba(190, 242, 100, 0.48)'
                    : hash === 1 || hash === 5
                      ? 'rgba(255, 214, 128, 0.58)'
                      : 'rgba(140, 200, 230, 0.38)';
            }

            const wx1 = a[0] + (c[0] - a[0]) * cf + liftX * rf;
            const wy1 = a[1] + (c[1] - a[1]) * cf + liftY * rf;
            const wx2 = a[0] + (c[0] - a[0]) * cf2 + liftX * rf;
            const wy2 = a[1] + (c[1] - a[1]) * cf2 + liftY * rf;
            const dh = 0.125;
            ctx.beginPath();
            ctx.moveTo(wx1, wy1);
            ctx.lineTo(wx2, wy2);
            ctx.lineTo(wx2 + liftX * dh, wy2 + liftY * dh);
            ctx.lineTo(wx1 + liftX * dh, wy1 + liftY * dh);
            ctx.closePath();
            ctx.fill();
          }
        }
      }

      // Ground-floor storefront awning / entrance porch on south face
      if (e === 2 && b.door && b.door.side === 's' && b.door.x >= p.x - 16 && b.door.x <= p.x + p.w + 16 && Math.abs(b.door.y - (p.y + p.h)) <= 22) {
        const ax = b.door.x;
        const ay = b.door.y;
        ctx.fillStyle = b.special === 'haunted' ? '#1f1629' : '#111827';
        ctx.fillRect(ax - 12, ay - 22, 24, 22);
        ctx.fillStyle = b.accent || '#d97706';
        ctx.fillRect(ax - 16, ay - 26, 32, 5);
      }
    }
  }

  // 4. Rooftop deck for each part (with Gothic Pitched Slate Roof for Haunted House!)
  for (const p of partsToDraw) {
    const rx = p.x + liftX;
    const ry = p.y + liftY;
    if (b.special === 'haunted') {
      // Gothic Victorian pitched slate roof + steep gables + spires
      ctx.fillStyle = '#1f2533';
      ctx.fillRect(rx - 4, ry - 4, p.w + 8, p.h + 8);
      const peakX = rx + p.w / 2;
      const peakY = ry + p.h * 0.42 - 34;
      ctx.fillStyle = '#283044';
      ctx.beginPath();
      ctx.moveTo(rx - 4, ry + p.h + 4);
      ctx.lineTo(rx + p.w + 4, ry + p.h + 4);
      ctx.lineTo(peakX, peakY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1a202e';
      ctx.beginPath();
      ctx.moveTo(rx - 4, ry - 4);
      ctx.lineTo(rx + p.w + 4, ry - 4);
      ctx.lineTo(peakX, peakY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx - 4, ry + p.h + 4);
      ctx.lineTo(peakX, peakY);
      ctx.lineTo(rx + p.w + 4, ry + p.h + 4);
      ctx.stroke();
      // Wrought-iron gothic rooftop spire
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(peakX, peakY);
      ctx.lineTo(peakX, peakY - 22);
      ctx.stroke();
      continue;
    }

    ctx.fillStyle = b.col;
    ctx.fillRect(rx, ry, p.w, p.h);

    // Inner recessed roof tar deck
    ctx.fillStyle = shadeHex(b.col, 0.84);
    ctx.fillRect(rx + 4, ry + 4, Math.max(2, p.w - 8), Math.max(2, p.h - 8));

    // Parapet highlight edge
    ctx.strokeStyle = b.accent || 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = b.accent ? 2.5 : 1.5;
    ctx.strokeRect(rx + 1, ry + 1, p.w - 2, p.h - 2);
  }

  // 5. Roof architectural props (HVAC, skylights, helipads, antennas, penthouses)
  for (const prop of b.props) {
    if (onlyPartIdx !== undefined) {
      const p0 = partsToDraw[0];
      const cxp = prop.x + prop.w * 0.5;
      const cyp = prop.y + prop.h * 0.5;
      const insideThis = cxp >= p0.x && cxp <= p0.x + p0.w && cyp >= p0.y && cyp <= p0.y + p0.h;
      if (!insideThis) continue;
    }
    const px = prop.x + liftX;
    const py = prop.y + liftY;
    if (prop.kind === 'helipad') {
      const r = Math.min(prop.w, prop.h) * 0.48;
      const cx = px + prop.w / 2;
      const cy = py + prop.h / 2;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 18px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('H', cx, cy + 1);
    } else if (prop.kind === 'skylight') {
      ctx.fillStyle = '#244b66';
      ctx.fillRect(px, py, prop.w, prop.h);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, py, prop.w, prop.h);
    } else if (prop.kind === 'penthouse') {
      ctx.fillStyle = shadeHex(b.col, 0.65);
      ctx.fillRect(px + 2, py + 4, prop.w, prop.h);
      ctx.fillStyle = shadeHex(b.col, 1.08);
      ctx.fillRect(px, py - 4, prop.w, prop.h);
    } else if (prop.kind === 'antenna') {
      const cx = px + prop.w / 2;
      const cy = py + prop.h / 2;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - 26);
      ctx.stroke();
      const blink = Math.floor(time * 2.5) % 2 === 0;
      ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
      ctx.beginPath();
      ctx.arc(cx, cy - 26, 3, 0, TAU);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(px + 2, py + 2, prop.w, prop.h);
      ctx.fillStyle = prop.kind === 'tank' ? '#525b66' : '#3a414d';
      ctx.fillRect(px, py, prop.w, prop.h);
    }
  }

  // 6. All floating roof & shop text removed for clean cinematic realism!
  void showLabels;
  void drawGlobalDecor;
}

export function drawVehicle25D(ctx: CanvasRenderingContext2D, c: Vehicle, time: number, hasPlayerInside: boolean) {
  const M = VEHICLE_MODELS[c.m] || VEHICLE_MODELS.mako;
  const L = M.L;
  const Wd = M.Wd;
  const h = L / 2;
  const w = Wd / 2;
  const tint = c.mods.tint || 0;
  const glass = ['#1e2b3d', '#131b29', '#0a0f18', '#05070c'][tint] || '#1e2b3d';
  const bodyCol = c.hitFlash > 0 ? '#ffffff' : c.hp < c.maxhp * 0.28 ? '#4c525e' : c.col;
  const bodyHex = bodyCol.startsWith('#') ? bodyCol : '#7f8c9a';
  const bodyDark = c.hitFlash > 0 ? '#cbd5e1' : shadeHex(bodyHex, 0.56);
  const bodyMid = c.hitFlash > 0 ? '#e2e8f0' : shadeHex(bodyHex, 0.78);
  const bodyRoof = c.hitFlash > 0 ? '#ffffff' : shadeHex(bodyHex, 1.12);
  const flyLift = (c.flyZ || 0) * 1.18;
  const baseLift = (c.elevated ? 14 : 0) + flyLift;

  const vehScale = M.isBike ? 0.80 : M.isBoat ? 1.28 : 1.42; // Compact realistic bikes (~26px), boats, and ~3:1 sedans (~64px) vs ~21px people

  // Detached ground shadow beneath an airborne flying bike!
  if (flyLift > 2) {
    ctx.save();
    ctx.translate(c.x, c.y + 4);
    ctx.rotate(c.a);
    const shScale = Math.max(0.45, 1 - flyLift / 160);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0, h * vehScale * shScale, w * vehScale * 0.9 * shScale, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Helper: draws a horizontal slice at vertical 50° 2.5D height `z * 1.45` (rises cleanly along screen -Y!)
  const drawSlice = (z: number, fn: () => void, ox = 0, oy = 0) => {
    ctx.save();
    ctx.translate(c.x + ox, c.y - baseLift - z * 1.48 + oy);
    ctx.scale(vehScale, vehScale);
    ctx.rotate(c.a);
    fn();
    ctx.restore();
  };

  // Headlight glow cones on wet asphalt when occupied
  if (c.drv !== 'none') {
    drawSlice(1, () => {
      const grad = ctx.createLinearGradient(h, 0, h + (M.isBike ? 72 : 98), 0);
      grad.addColorStop(0, 'rgba(255, 241, 185, 0.28)');
      grad.addColorStop(1, 'rgba(255, 241, 185, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(h, -w + 2);
      ctx.lineTo(h + (M.isBike ? 72 : 98), -w - 22);
      ctx.lineTo(h + (M.isBike ? 72 : 98), w + 22);
      ctx.lineTo(h, w - 2);
      ctx.closePath();
      ctx.fill();
    });
  }

  /* ==================== 1. 2.5D VOLUMETRIC BOATS ==================== */
  if (M.isBoat) {
    const spd = Math.abs(c.v);
    drawSlice(0, () => {
      if (spd > 14) {
        const wakeLen = Math.min(78, 18 + spd * 0.26);
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.48)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-h, -w * 0.65);
        ctx.lineTo(-h - wakeLen, -w * 1.9);
        ctx.moveTo(-h, w * 0.65);
        ctx.lineTo(-h - wakeLen, w * 1.9);
        ctx.stroke();
        ctx.fillStyle = 'rgba(186, 230, 253, 0.24)';
        ctx.beginPath();
        ctx.moveTo(-h, -w * 0.5);
        ctx.lineTo(-h - wakeLen * 0.85, -w * 1.3);
        ctx.lineTo(-h - wakeLen * 0.85, w * 1.3);
        ctx.lineTo(-h, w * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      // Deep water shadow
      ctx.fillStyle = 'rgba(4, 15, 28, 0.46)';
      ctx.beginPath();
      ctx.moveTo(h + 4, 4);
      ctx.lineTo(h * 0.25, -w + 4);
      ctx.lineTo(-h, -w * 0.85 + 4);
      ctx.lineTo(-h, w * 0.85 + 4);
      ctx.lineTo(h * 0.25, w + 4);
      ctx.closePath();
      ctx.fill();
    });

    // Lower hull freeboard (2.5D extruded side)
    drawSlice(2.5, () => {
      ctx.fillStyle = bodyDark;
      ctx.beginPath();
      ctx.moveTo(h + 2, 0);
      ctx.lineTo(h * 0.25, -w);
      ctx.lineTo(-h, -w * 0.85);
      ctx.lineTo(-h, w * 0.85);
      ctx.lineTo(h * 0.25, w);
      ctx.closePath();
      ctx.fill();
    });

    // Upper gunwale & recessed deck
    drawSlice(6, () => {
      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.moveTo(h + 2, 0);
      ctx.lineTo(h * 0.25, -w);
      ctx.lineTo(-h, -w * 0.85);
      ctx.lineTo(-h, w * 0.85);
      ctx.lineTo(h * 0.25, w);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = M.shape === 'tugboat' ? '#334155' : M.shape === 'patrolboat' ? '#1e293b' : '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(h * 0.72, 0);
      ctx.lineTo(h * 0.18, -w * 0.72);
      ctx.lineTo(-h * 0.86, -w * 0.64);
      ctx.lineTo(-h * 0.86, w * 0.64);
      ctx.lineTo(h * 0.18, w * 0.72);
      ctx.closePath();
      ctx.fill();

      // Outboard motor
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-h - 4, -4, 5, 8);
    });

    // Raised 2.5D boat wheelhouse / windshield / seated pilot
    drawSlice(10.5, () => {
      if (M.shape === 'tugboat') {
        ctx.fillStyle = '#e2e8f0';
        fillRoundedRect(ctx, -6, -w * 0.52, 20, w * 1.04, 3);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(6, -w * 0.42, 5, w * 0.84);
      } else if (M.shape === 'patrolboat') {
        ctx.fillStyle = '#0f172a';
        fillRoundedRect(ctx, -8, -w * 0.52, 22, w * 1.04, 3);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(4, -w * 0.4, 6, w * 0.8);
        const f = Math.floor(time * 8) % 2;
        ctx.fillStyle = f ? '#ef4444' : '#3b82f6';
        ctx.fillRect(-3, -5, 4, 5);
        ctx.fillStyle = f ? '#3b82f6' : '#ef4444';
        ctx.fillRect(-3, 0, 4, 5);
      } else if (M.shape === 'yacht') {
        // Luxury twin-deck cruiser flybridge & panoramic tinted saloon
        ctx.fillStyle = '#f8fafc';
        fillRoundedRect(ctx, -h * 0.64, -w * 0.64, L * 0.68, w * 1.28, 5);
        ctx.fillStyle = '#0f172a';
        fillRoundedRect(ctx, -h * 0.12, -w * 0.52, L * 0.36, w * 1.04, 3);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(-h * 0.62, -w * 0.44, L * 0.22, w * 0.88); // aft teak sun lounge
      } else if (M.shape === 'jetski') {
        ctx.fillStyle = '#0f172a';
        fillRoundedRect(ctx, -h * 0.5, -w * 0.42, L * 0.56, w * 0.84, 3);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(h * 0.18, -w * 0.72);
        ctx.lineTo(h * 0.18, w * 0.72);
        ctx.stroke();
      } else {
        ctx.fillStyle = M.accent || '#0ea5e9';
        ctx.fillRect(-h * 0.58, -2.5, L * 0.54, 5);
        ctx.fillStyle = '#0f172a';
        fillRoundedRect(ctx, 2, -w * 0.48, 8, w * 0.96, 2);
      }

      if (c.drv !== 'none') {
        ctx.fillStyle = hasPlayerInside ? '#ff3d81' : '#334155';
        ctx.beginPath();
        ctx.arc(-5, 0, 5.5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#e5bfa3';
        ctx.beginPath();
        ctx.arc(-4, -1, 3.6, 0, TAU);
        ctx.fill();
      }
    });
    return;
  }

  /* ==================== 2. TRUE 2.5D VOLUMETRIC MOTORCYCLES ==================== */
  if (M.isBike) {
    const leanOff = clamp(c.lean, -0.45, 0.45) * 5.5;
    // Slice 0: Ground shadow + optional neon underglow + wide rubber tires
    const bikeNeonLvl = c.mods?.neon || 0;
    drawSlice(0, () => {
      if (bikeNeonLvl > 0) {
        const nc =
          bikeNeonLvl === 1
            ? 'rgba(34, 211, 238, 0.42)'
            : bikeNeonLvl === 2
              ? 'rgba(232, 121, 249, 0.46)'
              : `rgba(251, 191, 36, ${(0.34 + Math.sin(time * 6) * 0.14).toFixed(2)})`;
        ctx.fillStyle = nc;
        fillRoundedRect(ctx, -h - 3, -w - 5, L + 6, Wd + 10, 7);
      }
      if (c.nitroActive) {
        const fl = 14 + Math.sin(time * 42) * 5;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(-h, -2.5);
        ctx.lineTo(-h - fl, 0);
        ctx.lineTo(-h, 2.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
      fillRoundedRect(ctx, -h + 3, -w + 5.5, L + 1, Wd + 2, 4);
      ctx.fillStyle = '#0d1016';
      fillRoundedRect(ctx, h - 8.5, -3.4, 9.5, 6.8, 2);
      fillRoundedRect(ctx, -h - 1, -3.8, 9.5, 7.6, 2);
    });

    // Slice 1: Lower engine block, swingarm & dual chrome exhausts
    drawSlice(2.6, () => {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-h + 2, w - 1.6, L * 0.56, 2.0);
      ctx.fillRect(-h + 2, -w - 0.4, L * 0.56, 2.0);
      ctx.fillStyle = '#1e293b';
      fillRoundedRect(ctx, -7, -w + 1.5, 14, Wd - 3, 2);
      ctx.fillStyle = bodyDark;
      fillRoundedRect(ctx, -h + 5, -w + 1 + leanOff * 0.4, L - 10, Wd - 2, 4);
    });

    // Slice 2: Sculpted 2.5D fairing / teardrop fuel tank + front forks & handlebars
    drawSlice(5.8, () => {
      ctx.fillStyle = bodyCol;
      fillRoundedRect(ctx, -h + 6, -w + 1.2 + leanOff * 0.4, L - 12, Wd - 2.4, 4);
      // Specular top tank highlight
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      fillRoundedRect(ctx, -2, -2.2 + leanOff * 0.4, 11, 3.2, 2);
      if (M.accent) {
        ctx.fillStyle = M.accent;
        ctx.fillRect(-4, -1.6 + leanOff * 0.4, 12, 3.2);
      }
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(h - 7, -w - 1.8 + leanOff * 0.5);
      ctx.lineTo(h - 7, w + 1.8 + leanOff * 0.5);
      ctx.stroke();

      if (M.police) {
        const f = Math.floor(time * 8) % 2;
        ctx.fillStyle = f ? '#ef4444' : '#3b82f6';
        ctx.fillRect(-h + 2, -3, 4, 6);
      }
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(h - 1, -2.0, 2.6, 4.0);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-h - 1, -2.0, 2.2, 4.0);
    });

    // Slice 3: Elevated 2.5D seated leaning rider
    if (c.drv !== 'none') {
      drawSlice(9.4, () => {
        const rx = -3;
        const ry = leanOff;
        ctx.fillStyle = hasPlayerInside ? '#ff3d81' : c.kind === 'cop' ? '#1e3a8a' : '#2d3748';
        fillRoundedRect(ctx, rx - 4.8, ry - 5.3, 9.8, 10.6, 3.5);
        ctx.strokeStyle = hasPlayerInside ? '#ff3d81' : '#334155';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(rx + 2, ry - 4.2);
        ctx.lineTo(h - 7, -w - 0.6 + leanOff * 0.5);
        ctx.moveTo(rx + 2, ry + 4.2);
        ctx.lineTo(h - 7, w + 0.6 + leanOff * 0.5);
        ctx.stroke();
        ctx.fillStyle = hasPlayerInside ? '#181c28' : c.kind === 'cop' ? '#f8fafc' : '#e2e8f0';
        ctx.beginPath();
        ctx.arc(rx + 1, ry, 4.8, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(rx + 3.6, ry, 2.3, -0.9, 0.9);
        ctx.fill();
      });
    }
    return;
  }

  /* ==================== 3. TRUE 2.5D EXTRUDED 4/6-WHEEL VEHICLES, TANKS & FUEL TANKERS ==================== */
  const sh = M.shape;
  const rCorner = sh === 'van' || sh === 'util' || sh === 'truck' || sh === 'apc' || sh === 'swat' || sh === 'tank' || sh === 'tanker' ? 3 : 5.5;
  const isTall = sh === 'truck' || sh === 'van' || sh === 'swat' || sh === 'apc' || sh === 'ambulance' || sh === 'tank' || sh === 'tanker';

  // Dedicated 2.5D MAIN BATTLE TANK ('tank') renderer!
  if (sh === 'tank') {
    // Shadow + heavy steel caterpillar treads
    drawSlice(0, () => {
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      fillRoundedRect(ctx, -h + 5, -w + 7, L + 2, Wd + 3, 3);
      ctx.fillStyle = '#181a18';
      fillRoundedRect(ctx, -h, -w - 2, L, 7.5, 2);
      fillRoundedRect(ctx, -h, w - 5.5, L, 7.5, 2);
      ctx.fillStyle = '#3f453d';
      for (let tx = -h + 4; tx < h - 4; tx += 8) {
        ctx.fillRect(tx, -w - 1.5, 4, 6.5);
        ctx.fillRect(tx, w - 5, 4, 6.5);
      }
    });
    // Lower reactive armor hull
    drawSlice(4, () => {
      ctx.fillStyle = bodyDark;
      fillRoundedRect(ctx, -h + 2, -w + 2, L - 4, Wd - 4, 3);
    });
    // Upper armored glacis deck
    drawSlice(8.5, () => {
      ctx.fillStyle = bodyCol;
      fillRoundedRect(ctx, -h + 3, -w + 3, L - 6, Wd - 6, 3);
      ctx.fillStyle = '#252f22';
      ctx.fillRect(-h + 7, -w + 7, 14, Wd - 14); // engine louvers
      ctx.fillStyle = '#bef264';
      ctx.font = '800 9px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('★', h - 13, 3);
    });
    // Elevated 2.5D Octagonal Turret + Long 120mm Main Cannon!
    drawSlice(14.5, () => {
      ctx.fillStyle = '#243020';
      fillRoundedRect(ctx, -14, -11, 28, 22, 5);
      ctx.fillStyle = '#42553c';
      fillRoundedRect(ctx, -12, -9.5, 24, 19, 4);
      ctx.strokeStyle = '#84cc16';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-11, -8.5, 22, 17);
      // Commander cupola hatch
      ctx.fillStyle = '#1e271c';
      ctx.beginPath();
      ctx.arc(-4, -3, 4.5, 0, TAU);
      ctx.fill();
      // Heavy 120mm Cannon Barrel + fume extractor + muzzle brake
      ctx.fillStyle = '#1b2419';
      ctx.fillRect(11, -3, 34, 6);
      ctx.fillStyle = '#4d5d42';
      ctx.fillRect(22, -4, 9, 8);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(43, -3.5, 5, 7);
    });
    return;
  }

  // Dedicated 2.5D MILITARY FUEL TANKER RIG ('tanker') renderer!
  if (sh === 'tanker') {
    drawSlice(0, () => {
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      fillRoundedRect(ctx, -h + 5, -w + 6, L + 2, Wd + 2, 3);
      ctx.fillStyle = '#0f1117';
      for (const wx of [h - 12, -2, -h + 8, -h + 19]) {
        ctx.fillRect(wx, -w - 2, 8, 3.5);
        ctx.fillRect(wx, w - 1.5, 8, 3.5);
      }
    });
    drawSlice(3.5, () => {
      ctx.fillStyle = '#27272a';
      fillRoundedRect(ctx, -h, -w + 1, L, Wd - 2, 3);
    });
    drawSlice(8.5, () => {
      // Heavy military cab in front
      ctx.fillStyle = '#44403c';
      fillRoundedRect(ctx, h - 22, -w + 1, 22, Wd - 2, 3);
      ctx.fillStyle = glass;
      fillRoundedRect(ctx, h - 10, -w + 3, 7, Wd - 6, 2);
      // Lower cylindrical pressurized JP-8 tank body
      ctx.fillStyle = '#78716c';
      fillRoundedRect(ctx, -h + 1, -w + 2, L - 26, Wd - 4, 8);
    });
    drawSlice(14.5, () => {
      // Cab roof
      ctx.fillStyle = '#57534e';
      fillRoundedRect(ctx, h - 20, -w + 3, 14, Wd - 6, 2);
      // Elevated rounded metallic pressurized fuel cylinder + amber hazard bands!
      ctx.fillStyle = '#d6d3d1';
      fillRoundedRect(ctx, -h + 2, -w + 3, L - 28, Wd - 6, 7);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(-h + 6, -w + 5, L - 36, 3.2);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-h + 10, -w + 3, 6, Wd - 6);
      ctx.fillRect(h - 36, -w + 3, 6, Wd - 6);
      ctx.fillStyle = '#dc2626';
      ctx.font = '800 8px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('JP-8', -11, 0.5);
    });
    return;
  }

  // SLICE 0 (z=0): Optional Neon Underglow + Nitrous Exhaust Jets + Cast ground shadow + tires
  const neonLvl = c.mods?.neon || 0;
  const exhaustLvl = c.mods?.exhaust || 0;
  const suspLift = sh === 'monster' ? 4 : sh === 'lowrider' ? -1.4 : (c.mods?.susp || 0) >= 2 ? -0.8 : 0;
  drawSlice(0, () => {
    if (neonLvl > 0) {
      const neonCol =
        neonLvl === 1
          ? 'rgba(34, 211, 238, 0.36)'
          : neonLvl === 2
            ? 'rgba(232, 121, 249, 0.40)'
            : `rgba(250, 204, 21, ${(0.32 + Math.sin(time * 5.5 + c.uid) * 0.14).toFixed(2)})`;
      ctx.fillStyle = neonCol;
      fillRoundedRect(ctx, -h - 6, -w - 6, L + 12, Wd + 12, rCorner + 5);
    }

    // Live Nitrous Oxide twin jet flames (and sport exhaust backfire pops!)
    if (c.nitroActive) {
      const jetLen = 16 + Math.sin(time * 48 + c.uid) * 6;
      for (const ey of [-w + 5.5, w - 5.5]) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.beginPath();
        ctx.moveTo(-h, ey - 3.2);
        ctx.lineTo(-h - jetLen, ey);
        ctx.lineTo(-h, ey + 3.2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.moveTo(-h, ey - 1.4);
        ctx.lineTo(-h - jetLen * 0.55, ey);
        ctx.lineTo(-h, ey + 1.4);
        ctx.closePath();
        ctx.fill();
      }
    } else if (exhaustLvl > 0 && Math.abs(c.v) > 220 && Math.sin(time * 24 + c.uid) > 0.78) {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(-h - 4, -w + 5.5, 3, 0, TAU);
      ctx.arc(-h - 4, w - 5.5, 3, 0, TAU);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    fillRoundedRect(ctx, -h + 4, -w + 6, L + 1, Wd + 2, rCorner);

    const tireL = sh === 'monster' ? 13 : 9;
    const tireW = sh === 'monster' ? 6.2 : 3.5;
    ctx.fillStyle = '#0f1117';
    ctx.fillRect(h - 13, -w - tireW * 0.65, tireL, tireW);
    ctx.fillRect(h - 13, w - tireW * 0.35, tireL, tireW);
    ctx.fillRect(-h + 4, -w - tireW * 0.65, tireL, tireW);
    ctx.fillRect(-h + 4, w - tireW * 0.35, tireL, tireW);
    if (sh === 'apc' || sh === 'truck' || sh === 'limo') {
      ctx.fillRect(-4, -w - 2, 9, 3.5);
      ctx.fillRect(-4, w - 1.5, 9, 3.5);
    }
  });

  // SLICE 1 (z=3.2): Lower 2.5D chassis side skirt (punchier vertical depth!)
  drawSlice(3.2 + suspLift, () => {
    ctx.fillStyle = bodyDark;
    fillRoundedRect(ctx, -h, -w, L, Wd, rCorner);
    ctx.fillStyle = '#111827';
    ctx.fillRect(h - 2, -w + 2, 2.5, Wd - 4);
    ctx.fillRect(-h - 0.5, -w + 2, 2.5, Wd - 4);
  });

  // SLICE 2 (z=6.6): Mid body, hood, trunk, fenders, headlights & brake lights
  drawSlice(6.6 + suspLift, () => {
    ctx.fillStyle = bodyMid;
    fillRoundedRect(ctx, -h, -w, L, Wd, rCorner);
    ctx.fillStyle = bodyCol;
    fillRoundedRect(ctx, -h + 1, -w + 1, L - 2, Wd - 2, Math.max(2, rCorner - 1));

    if (c.kind === 'cop' && sh !== 'swat') {
      ctx.fillStyle = '#141824';
      ctx.fillRect(-7, -w, 15, Wd);
    }
    if (M.key === 'red' || M.key === 'kestrel' || sh === 'hypercar') {
      ctx.fillStyle = M.accent || 'rgba(255,255,255,0.72)';
      ctx.fillRect(-h + 3, -2.2, L - 6, 4.4);
    }
    if (sh === 'hypercar') {
      // Sculpted aerodynamic side intake vents & splitter
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-4, -w + 1, 12, 2.6);
      ctx.fillRect(-4, w - 3.6, 12, 2.6);
      ctx.fillRect(h - 3, -w + 1, 3.5, Wd - 2);
    } else if (sh === 'lowrider') {
      // Gold chrome side trim rails
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-h + 3, -w + 1.5, L - 6, 1.8);
      ctx.fillRect(-h + 3, w - 3.3, L - 6, 1.8);
    } else if (sh === 'buggy') {
      // Exposed tubular roll cage chassis
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.strokeRect(-h + 5, -w + 3, L - 10, Wd - 6);
    }
    if (sh === 'coupe' && !M.police && M.key !== 'asterion') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(-h + 1, -w + 2, 3.8, Wd - 4);
    }
    if (sh === 'swat') {
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(-h + 3, -w + 1.5, L - 10, 2.5);
      ctx.fillRect(-h + 3, w - 4, L - 10, 2.5);
    }

    // Crisp headlights & brake lights on mid-body fascia
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(h - 2, -w + 2, 2.5, 4.2);
    ctx.fillRect(h - 2, w - 6.2, 2.5, 4.2);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-h - 0.5, -w + 2, 2.2, 4.2);
    ctx.fillRect(-h - 0.5, w - 6.2, 2.2, 4.2);
  });

  // SLICE 3 (z=9.8 .. 11.0): Sloped greenhouse / windshields / pillar band
  drawSlice(isTall ? 11.0 : 9.6, () => {
    ctx.fillStyle = glass;
    if (sh === 'truck') {
      // Tall cargo box mid-wall + cab windshield
      ctx.fillStyle = bodyMid;
      fillRoundedRect(ctx, -h, -w, L * 0.66, Wd, 2);
      ctx.fillStyle = glass;
      fillRoundedRect(ctx, h - L * 0.3, -w + 2, L * 0.28, Wd - 4, 2);
    } else if (sh === 'apc') {
      ctx.fillStyle = '#2c3728';
      fillRoundedRect(ctx, -h + 2, -w + 1.5, L - 5, Wd - 3, 3);
      ctx.fillStyle = glass;
      ctx.fillRect(h - 11, -w + 4.5, 5, Wd - 9);
    } else if (sh === 'van' || sh === 'ambulance' || sh === 'swat') {
      fillRoundedRect(ctx, -h + 3, -w + 2, L - 7, Wd - 4, 2.5);
    } else if (sh === 'miljeep') {
      fillRoundedRect(ctx, -h + 4, -w + 2.5, L * 0.62, Wd - 5, 2);
    } else if (sh === 'suv') {
      fillRoundedRect(ctx, -h * 0.72, -w + 2.5, L * 0.68, Wd - 5, 3);
    } else {
      fillRoundedRect(ctx, -h * 0.66, -w + 2.5, L * 0.62, Wd - 5, 3.5);
    }
  });

  // SLICE 4 (z=12.6 .. 15.2): Elevated 2.5D Cabin Roof, Specular Highlight, Siren Lightbar & Turret
  drawSlice(isTall ? 15.0 : 12.6, () => {
    if (sh === 'truck') {
      // Elevated corrugated trailer roof + cab roof
      ctx.fillStyle = bodyRoof;
      fillRoundedRect(ctx, -h + 1, -w + 1, L * 0.64, Wd - 2, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      for (let k = 0; k < 5; k++) ctx.fillRect(-h + 5 + k * 9, -w + 3, 2, Wd - 6);
      ctx.fillStyle = bodyMid;
      fillRoundedRect(ctx, h - L * 0.28, -w + 3, L * 0.19, Wd - 6, 2);
    } else if (sh === 'apc') {
      ctx.fillStyle = '#384633';
      fillRoundedRect(ctx, -h + 5, -w + 3, L - 12, Wd - 6, 2.5);
      // 2.5D raised turret cupola + autocannon barrel
      ctx.fillStyle = '#232c20';
      ctx.beginPath();
      ctx.arc(-2, 0, 8.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#65a30d';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#141a12';
      ctx.fillRect(4, -2, 17, 4);
    } else if (sh === 'miljeep') {
      ctx.fillStyle = '#374431';
      fillRoundedRect(ctx, -h + 5, -w + 3, L * 0.48, Wd - 6, 2);
      ctx.fillStyle = '#bef264';
      ctx.font = '700 8px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', -5, 0.5);
    } else if (sh === 'ambulance') {
      ctx.fillStyle = '#f8fafc';
      fillRoundedRect(ctx, -h + 3, -w + 2.5, L - 11, Wd - 5, 2.5);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-h + 7, -2, 14, 4);
      ctx.fillRect(-h + 12, -7, 4, 14);
    } else if (sh === 'swat') {
      ctx.fillStyle = '#1e293b';
      fillRoundedRect(ctx, -h + 4, -w + 3, L - 12, Wd - 6, 2.5);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-h + 6, -w + 4.5, L - 16, Wd - 9);
    } else {
      // Elevated roof panel smaller than greenhouse -> crisp visible 2.5D windshield & rear glass!
      const roofX =
        sh === 'van'
          ? -h + 4
          : sh === 'limo'
            ? -h * 0.74
            : sh === 'suv' || sh === 'monster'
              ? -h * 0.62
              : sh === 'hypercar'
                ? -h * 0.42
                : -h * 0.48;
      const roofL =
        sh === 'van'
          ? L - 14
          : sh === 'limo'
            ? L * 0.62
            : sh === 'suv' || sh === 'monster'
              ? L * 0.5
              : sh === 'hypercar'
                ? L * 0.36
                : L * 0.42;
      ctx.fillStyle = c.kind === 'cop' ? '#f8fafc' : sh === 'buggy' ? '#1e293b' : bodyRoof;
      fillRoundedRect(ctx, roofX, -w + 3.5, roofL, Wd - 7, 3);
      // Specular metallic top highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(roofX + 2, -w + 4.5, roofL - 4, 2.2);

      // Visible 2.5D Rear Carbon Aero Spoiler (installed mod OR stock hypercar wing!)
      const spoilerLvl = c.mods?.spoiler || (sh === 'hypercar' ? 2 : 0);
      if (spoilerLvl > 0) {
        const wingW = spoilerLvl >= 2 ? Wd + 3 : Wd - 1;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-h - 1.5, -wingW / 2, 5.2, wingW);
        ctx.fillStyle = spoilerLvl >= 2 ? '#38bdf8' : '#94a3b8';
        ctx.fillRect(-h - 1.5, -wingW / 2, 5.2, 2);
        ctx.fillRect(-h - 1.5, wingW / 2 - 2, 5.2, 2);
      }

      if (sh === 'taxi') {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-4, -4.5, 8, 9);
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-2, -2.5, 4, 5);
      }
      if (sh === 'util') {
        const f = Math.floor(time * 5) % 2;
        ctx.fillStyle = f ? '#ff9f1c' : '#78350f';
        ctx.fillRect(-2, -3, 5, 6);
      }
    }

    // Elevated roof siren lightbar + bloom
    if (M.police || sh === 'ambulance') {
      const f = Math.floor(time * 8) % 2;
      const c1 = f ? '#ef4444' : '#3b82f6';
      const c2 = f ? '#3b82f6' : '#ef4444';
      ctx.fillStyle = c1;
      ctx.fillRect(-4, -7, 4, 7);
      ctx.fillStyle = c2;
      ctx.fillRect(-4, 0, 4, 7);
      if (c.drv !== 'none') {
        ctx.fillStyle = f ? 'rgba(239, 68, 68, 0.18)' : 'rgba(59, 130, 246, 0.18)';
        ctx.beginPath();
        ctx.arc(-2, 0, 32, 0, TAU);
        ctx.fill();
      }
    }
  });
}

export function drawHuman25D(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    a: number;
    jacketCol: string;
    hairCol: string;
    pantsCol: string;
    hat?: 'cap' | 'helmet' | 'beanie' | 'visor' | 'none';
    stride: number;
    scale?: number;
    weaponId?: string | null;
    isPlayer?: boolean;
    hitFlash?: number;
    koT?: number;
    windupPct?: number;
    hpPct?: number;
    showHpBar?: boolean;
    label?: string;
    labelCol?: string;
    hasLoot?: boolean;
    punchT?: number;
    punchCombo?: number;
    isAlien?: boolean;
    alienBossId?: 'krell' | 'vexis' | 'hyperion';
    alienBossPhase?: 1 | 2;
    npcActivity?: 'walk' | 'chat' | 'phone' | 'umbrella' | 'cover';
    gender?: 'female' | 'male';
    hairStyle?: 'short' | 'long' | 'ponytail' | 'bob' | 'bun';
    skirt?: boolean;
    hasPurse?: boolean;
    inPond?: boolean;
    wetPct?: number;
    pitchComp?: number;
    time?: number;
  }
) {
  const t = opts.time ?? 0;
  const isBoss = !!opts.alienBossId;
  const isFemale = opts.gender === 'female' && !opts.isAlien && !isBoss;
  const inPond = !!opts.inPond;
  const wetPct = clamp(opts.wetPct ?? 0, 0, 1);
  const pitchComp = opts.pitchComp ?? 1;
  // Realistic human scale (~21px tall vs ~64px long cars = ~3:1 real-world ratio!) with crisp 50° 2.5D proportions
  const sc = (opts.scale ?? 1) * (isBoss ? (opts.alienBossId === 'hyperion' ? 1.28 : 1.12) : 0.78);
  const ko = opts.koT ?? 0;
  const facingX = Math.cos(opts.a);
  const facingY = Math.sin(opts.a);
  const punchT = opts.punchT ?? 0;
  const breathe = Math.sin(t * 2.8 + opts.x * 0.03) * 0.55;

  ctx.save();
  ctx.translate(opts.x, opts.y);

  // Attack windup telegraph ring & sightline on ground
  if ((opts.windupPct ?? 0) > 0 && ko <= 0) {
    const wp = opts.windupPct!;
    ctx.save();
    ctx.strokeStyle = isBoss ? `rgba(232, 121, 249, ${0.45 + wp * 0.55})` : `rgba(251, 146, 60, ${0.4 + wp * 0.6})`;
    ctx.lineWidth = isBoss ? 2.8 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, (isBoss ? 22 : 12) + (1 - wp) * 10, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = isBoss ? `rgba(34, 211, 238, ${0.4 + wp * 0.5})` : `rgba(239, 68, 68, ${0.35 + wp * 0.55})`;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(facingX * 10, -10 + facingY * 10);
    ctx.lineTo(facingX * (isBoss ? 210 : 135), -10 + facingY * (isBoss ? 210 : 135));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Long southeast directional 2.5D cast shadow (or underwater refraction shadow when wading in a pond!)
  if (inPond) {
    const r1 = ((t * 1.15) % 1);
    const r2 = ((t * 1.15 + 0.5) % 1);
    ctx.fillStyle = 'rgba(6, 26, 38, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 1.5 * sc, 9.5 * sc, 5.2 * sc, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(186, 230, 253, ${(0.62 * (1 - r1)).toFixed(2)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0.5, (9 + r1 * 18) * sc, (4.8 + r1 * 9.5) * sc, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = `rgba(224, 242, 254, ${(0.52 * (1 - r2)).toFixed(2)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0.5, (9 + r2 * 18) * sc, (4.8 + r2 * 9.5) * sc, 0, 0, TAU);
    ctx.stroke();
  } else {
    ctx.fillStyle = isBoss ? 'rgba(6, 18, 36, 0.55)' : 'rgba(0, 0, 0, 0.30)';
    ctx.beginPath();
    ctx.ellipse(5.4 * sc, 3.0 * sc, (isBoss ? 14.5 : 10.6) * sc, (isBoss ? 6.8 : 4.8) * sc, 0.24, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0.6 * sc, 1.5 * sc, (isBoss ? 9.5 : 6.4) * sc, (isBoss ? 4.8 : 3.2) * sc, 0, 0, TAU);
    ctx.fill();
  }

  // Animated Alien Boss ground energy halo (Phase 1 cyan / Phase 2 crimson-magenta overdrive!)
  if (isBoss && ko <= 0) {
    const p2 = opts.alienBossPhase === 2;
    const auraCol = p2 ? 'rgba(244, 63, 94, 0.34)' : 'rgba(34, 211, 238, 0.28)';
    const ringCol = p2 ? '#f43f5e' : '#22d3ee';
    const rPulse = 18 * sc + Math.sin(t * 5.2) * 3;
    ctx.fillStyle = auraCol;
    ctx.beginPath();
    ctx.ellipse(0, 0, rPulse, rPulse * 0.55, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = ringCol;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.ellipse(0, 0, rPulse * 1.15, rPulse * 0.62, 0, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // KO topple sideways onto street
  if (ko > 0) {
    const p = clamp(ko / 0.4, 0, 1);
    ctx.globalAlpha = clamp(1.3 - p * 0.85, 0.15, 1);
    ctx.rotate(p * 1.55);
    ctx.scale(sc, sc * pitchComp);
  } else {
    ctx.scale(sc, sc * pitchComp);
  }

  // ==================== DEDICATED 2.5D ANIMATED ALIEN BOSS RENDERER ====================
  if (isBoss) {
    const hover = Math.sin(t * 3.6 + opts.x) * 2.8;
    const p2 = opts.alienBossPhase === 2;
    const hit = (opts.hitFlash ?? 0) > 0;
    const armorMain = hit
      ? '#ffffff'
      : opts.alienBossId === 'hyperion'
        ? '#1e1b4b'
        : opts.alienBossId === 'vexis'
          ? '#3b0764'
          : '#0f2f3f';
    const armorTrim = hit ? '#e2e8f0' : p2 ? '#fb7185' : '#22d3ee';
    const coreGlow = p2 ? '#f43f5e' : '#38bdf8';

    // Animated hovering bioluminescent tendrils / energy legs
    for (let k = -2; k <= 2; k++) {
      const sway = Math.sin(t * 5.2 + k * 1.1) * 3.2;
      ctx.strokeStyle = k === 0 ? coreGlow : '#164e63';
      ctx.lineWidth = k === 0 ? 3 : 2.2;
      ctx.beginPath();
      ctx.moveTo(k * 3, -9 - hover);
      ctx.quadraticCurveTo(k * 4 + sway, -3, k * 4.5 + sway * 1.2, 2);
      ctx.stroke();
    }

    // Broad armored exo-torso & spiked pauldrons
    const bTop = -24 - hover;
    ctx.fillStyle = armorMain;
    fillRoundedRect(ctx, -9.5, bTop, 19, 15.5, 4.5);
    ctx.strokeStyle = armorTrim;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-9, bTop + 0.5, 18, 14.5);
    // Shoulder pauldrons
    ctx.fillStyle = '#0f172a';
    fillRoundedRect(ctx, -12.5, bTop - 1, 5.2, 7.5, 2.2);
    fillRoundedRect(ctx, 7.3, bTop - 1, 5.2, 7.5, 2.2);
    ctx.fillStyle = armorTrim;
    ctx.fillRect(-11.5, bTop + 0.5, 3.2, 2);
    ctx.fillRect(8.3, bTop + 0.5, 3.2, 2);

    // Pulsing chest plasma reactor core
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(0, bTop + 7.5, 3.2 + Math.sin(t * 8) * 0.6, 0, TAU);
    ctx.fill();

    // Articulated plasma weapon arm pointing toward target
    const gx = facingX * 13;
    const gy = facingY * 8;
    ctx.strokeStyle = armorMain;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(facingX >= 0 ? 7 : -7, bTop + 5);
    ctx.lineTo(gx, bTop + 5 + gy);
    ctx.stroke();
    ctx.strokeStyle = coreGlow;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx, bTop + 5 + gy);
    ctx.lineTo(gx + facingX * 16, bTop + 5 + gy + facingY * 10);
    ctx.stroke();

    // Orbiting energy orbs around Boss
    for (let o = 0; o < (opts.alienBossId === 'hyperion' ? 3 : 2); o++) {
      const oa = t * (p2 ? 4.4 : 2.6) + (o * TAU) / (opts.alienBossId === 'hyperion' ? 3 : 2);
      const ox = Math.cos(oa) * 14;
      const oy = bTop + 6 + Math.sin(oa) * 5;
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(ox, oy, 2.3, 0, TAU);
      ctx.fill();
    }

    // Crowned Alien Boss Head & glowing multi-eyes
    const hY = bTop - 6.5;
    ctx.fillStyle = hit ? '#ffffff' : '#2dd4bf';
    ctx.beginPath();
    ctx.ellipse(0, hY, 6.2, 7.2, 0, 0, TAU);
    ctx.fill();
    // Sovereign crest / horns
    ctx.fillStyle = armorTrim;
    ctx.beginPath();
    ctx.moveTo(-6, hY - 3);
    ctx.lineTo(-9, hY - 11);
    ctx.lineTo(-2, hY - 6);
    ctx.moveTo(6, hY - 3);
    ctx.lineTo(9, hY - 11);
    ctx.lineTo(2, hY - 6);
    ctx.fill();
    // Glowing triple eyes
    ctx.fillStyle = p2 ? '#fda4af' : '#67e8f9';
    ctx.beginPath();
    ctx.arc(-2.5 + facingX * 1.4, hY, 1.3, 0, TAU);
    ctx.arc(2.5 + facingX * 1.4, hY, 1.3, 0, TAU);
    ctx.arc(facingX * 1.5, hY - 2.6, 1.0, 0, TAU);
    ctx.fill();

    ctx.restore();

    if (ko <= 0 && opts.label) {
      ctx.font = '800 10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(opts.label).width + 12;
      ctx.fillStyle = 'rgba(8, 12, 22, 0.9)';
      fillRoundedRect(ctx, opts.x - tw / 2, opts.y - 54 * sc, tw, 16, 3);
      ctx.fillStyle = opts.alienBossPhase === 2 ? '#fb7185' : '#67e8f9';
      ctx.fillText(opts.label, opts.x, opts.y - 46 * sc);
    }
    return;
  }

  // ==================== UPGRADED ARTICULATED 50° 2.5D HUMANOID & ALIEN SOLDIER ====================
  const legSwing = Math.sin(opts.stride) * (inPond ? 2.6 : 4.8);
  const bob = Math.abs(Math.cos(opts.stride)) * (inPond ? 0.7 : 1.6) + breathe;
  const wetDarken = 1 - wetPct * 0.26;
  const baseJacketHex = opts.jacketCol.startsWith('#') ? opts.jacketCol : '#334155';
  const basePantsHex = opts.pantsCol.startsWith('#') ? opts.pantsCol : '#1e293b';
  const jacket = (opts.hitFlash ?? 0) > 0 ? '#ffffff' : wetPct > 0.05 ? shadeHex(baseJacketHex, wetDarken) : opts.jacketCol;
  const jacketDark = (opts.hitFlash ?? 0) > 0 ? '#e2e8f0' : shadeHex(baseJacketHex, 0.58 * wetDarken);
  const jacketHi = (opts.hitFlash ?? 0) > 0 ? '#ffffff' : shadeHex(baseJacketHex, 1.24 * wetDarken);
  const pantsLit = wetPct > 0.05 ? shadeHex(basePantsHex, wetDarken) : opts.pantsCol;
  const pantsDark = shadeHex(basePantsHex, 0.64 * wetDarken);
  const punchProg = punchT > 0 ? Math.sin(clamp(punchT / 0.24, 0, 1) * Math.PI) : 0;
  const lungeX = facingX * punchProg * 5.8;
  const lungeY = facingY * punchProg * 3.6;

  // 1. Articulated Stepping Legs, Knees & Boots (submerged knee-deep beneath pond water when inPond!)
  const lLift = Math.max(0, -legSwing * 0.44);
  const rLift = Math.max(0, legSwing * 0.44);
  if (inPond) {
    // Only upper thighs visible above turquoise waterline
    ctx.fillStyle = pantsDark;
    fillRoundedRect(ctx, -4.6 + legSwing * 0.35, -8.4, 3.8, 4.8, 1.5);
    fillRoundedRect(ctx, 0.8 - legSwing * 0.35, -8.4, 3.8, 4.8, 1.5);
    // Shimmering pond water collar & white foam crescent wrapping wading legs!
    ctx.fillStyle = 'rgba(24, 128, 152, 0.68)';
    ctx.beginPath();
    ctx.ellipse(0, -2.6, 8.6, 3.6, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.82)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -2.8, 7.6, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else {
    // Far leg shaded slightly darker behind near leg for crisp 3/4 2.5D depth
    ctx.fillStyle = pantsDark;
    fillRoundedRect(ctx, -4.7 + legSwing * 0.46, -8.6 + lLift, 4.0, 8.8, 1.6);
    fillRoundedRect(ctx, 0.7 - legSwing * 0.46, -8.6 + rLift, 4.0, 8.8, 1.6);
    ctx.fillStyle = pantsLit;
    fillRoundedRect(ctx, -4.4 + legSwing * 0.46, -8.8 + lLift, 2.7, 6.2, 1.3);
    fillRoundedRect(ctx, 1.0 - legSwing * 0.46, -8.8 + rLift, 2.7, 6.2, 1.3);
    // Sculpted boots with toe highlight
    ctx.fillStyle = '#0f172a';
    fillRoundedRect(ctx, -5.0 + legSwing * 0.46, -1.2 + lLift, 4.6, 2.7, 1.1);
    fillRoundedRect(ctx, 0.4 - legSwing * 0.46, -1.2 + rLift, 4.6, 2.7, 1.1);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(-4.5 + legSwing * 0.46, -0.8 + lLift, 2.2, 0.8);
    ctx.fillRect(0.9 - legSwing * 0.46, -0.8 + rLift, 2.2, 0.8);
  }

  // 2. Sculpted 3D 2.5D Layered Torso / Coat (sunlit west plane + shaded east plane + back seam when facing north!)
  const torsoTop = -19.2 - bob + (inPond ? 2.6 : 0);
  if (isFemale) {
    const tw = 11.6;
    ctx.fillStyle = jacketDark;
    fillRoundedRect(ctx, -tw / 2 - 0.5 + lungeX * 0.4, torsoTop + 1.4 + lungeY * 0.4, tw + 1.2, 11.4, 3.8);
    ctx.fillStyle = jacket;
    fillRoundedRect(ctx, -tw / 2 + lungeX * 0.4, torsoTop + lungeY * 0.4, tw - 1.2, 10.2, 3.2);
    // Sunlit top-left shoulder highlight
    ctx.fillStyle = jacketHi;
    fillRoundedRect(ctx, -tw / 2 + 0.6 + lungeX * 0.4, torsoTop + 0.5 + lungeY * 0.4, tw * 0.65, 2.4, 1.3);
    // Flared 3D pleated A-line dress / skirt hem
    if (opts.skirt) {
      ctx.fillStyle = jacketDark;
      ctx.beginPath();
      ctx.moveTo(-4.8 + lungeX * 0.4, torsoTop + 9.0 + lungeY * 0.4);
      ctx.lineTo(4.8 + lungeX * 0.4, torsoTop + 9.0 + lungeY * 0.4);
      ctx.lineTo(7.5 + lungeX * 0.4, torsoTop + 15.6 + lungeY * 0.4);
      ctx.lineTo(-7.5 + lungeX * 0.4, torsoTop + 15.6 + lungeY * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = jacket;
      ctx.beginPath();
      ctx.moveTo(-4.4 + lungeX * 0.4, torsoTop + 9.0 + lungeY * 0.4);
      ctx.lineTo(2.6 + lungeX * 0.4, torsoTop + 9.0 + lungeY * 0.4);
      ctx.lineTo(3.8 + lungeX * 0.4, torsoTop + 15.0 + lungeY * 0.4);
      ctx.lineTo(-6.6 + lungeX * 0.4, torsoTop + 15.0 + lungeY * 0.4);
      ctx.closePath();
      ctx.fill();
    }
    // Delicate waist sash / belt
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-5.2 + lungeX * 0.4, torsoTop + 8.8 + lungeY * 0.4, 10.4, 1.5);
    // Optional crossbody handbag / tote
    if (opts.hasPurse) {
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-4.2 + lungeX * 0.4, torsoTop + 1 + lungeY * 0.4);
      ctx.lineTo(5.6 + lungeX * 0.4, torsoTop + 10.6 + lungeY * 0.4);
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      fillRoundedRect(ctx, 4.4 + lungeX * 0.4, torsoTop + 9.6 + lungeY * 0.4, 4.5, 5.0, 1.2);
    }
  } else {
    // East/bottom shaded 3D coat depth volume
    ctx.fillStyle = jacketDark;
    fillRoundedRect(ctx, -6.8 + lungeX * 0.4, torsoTop + 1.5 + lungeY * 0.4, 14.0, 12.2, 3.8);
    // Main lit coat body shifted slightly toward NW sun
    ctx.fillStyle = jacket;
    fillRoundedRect(ctx, -6.5 + lungeX * 0.4, torsoTop + lungeY * 0.4, 11.4, 10.8, 3.4);
    // Broadened NW sunlit shoulder bevel
    ctx.fillStyle = jacketHi;
    fillRoundedRect(ctx, -5.8 + lungeX * 0.4, torsoTop + 0.5 + lungeY * 0.4, 8.6, 2.7, 1.4);
    // Belt & metallic buckle at waist
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-6.0 + lungeX * 0.4, torsoTop + 10.0 + lungeY * 0.4, 12.0, 1.7);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-1.3 + lungeX * 0.4, torsoTop + 10.0 + lungeY * 0.4, 2.6, 1.7);
    // Inner shirt V-collar when facing front, or sculpted coat back seam when facing north!
    if (facingY > -0.35 && !opts.isAlien) {
      ctx.fillStyle = opts.isPlayer ? '#f1f5f9' : 'rgba(226, 232, 240, 0.48)';
      ctx.beginPath();
      ctx.moveTo(-2.3 + lungeX * 0.4, torsoTop + 0.8 + lungeY * 0.4);
      ctx.lineTo(2.3 + lungeX * 0.4, torsoTop + 0.8 + lungeY * 0.4);
      ctx.lineTo(0 + lungeX * 0.4, torsoTop + 4.8 + lungeY * 0.4);
      ctx.closePath();
      ctx.fill();
    } else if (!opts.isAlien) {
      // Coat center-back seam & shoulder yoke
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lungeX * 0.4, torsoTop + 2.5 + lungeY * 0.4);
      ctx.lineTo(lungeX * 0.4, torsoTop + 9.8 + lungeY * 0.4);
      ctx.stroke();
    }
  }

  // Player signature crimson-pink courier messenger strap across chest
  if (opts.isPlayer) {
    ctx.strokeStyle = '#ff3d81';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-4.8 + lungeX * 0.4, torsoTop + 1 + lungeY * 0.4);
    ctx.lineTo(4.4 + lungeX * 0.4, torsoTop + 10.4 + lungeY * 0.4);
    ctx.stroke();
  }

  // 3. Articulated Arms + Weapon / Punch / Phone / Umbrella
  const hasGun = !!opts.weaponId && opts.weaponId !== 'fists';
  const armBaseY = torsoTop + 3.2 + lungeY * 0.4;
  if (punchProg > 0.05) {
    const punchHandX = lungeX + facingX * (8 + punchProg * 11.5);
    const punchHandY = armBaseY + lungeY + facingY * (5 + punchProg * 9);
    ctx.strokeStyle = jacket;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo((opts.punchCombo ?? 0) % 2 === 0 ? 4.5 : -4.5, armBaseY);
    ctx.lineTo(punchHandX, punchHandY);
    ctx.stroke();

    ctx.fillStyle = '#f1c7a7';
    ctx.beginPath();
    ctx.arc(punchHandX, punchHandY, 2.9, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = `rgba(251, 191, 36, ${0.85 * punchProg})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(lungeX, armBaseY, 15 + punchProg * 5, opts.a - 0.85, opts.a + 0.85);
    ctx.stroke();
  } else if (hasGun) {
    const gx = facingX * 10.5;
    const gy = facingY * 6.5;
    ctx.strokeStyle = jacket;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(facingX >= 0 ? 4.5 : -4.5, armBaseY);
    ctx.lineTo(gx, armBaseY + gy);
    ctx.stroke();

    const wid = opts.weaponId!;
    const wLen =
      wid === 'alien_laser'
        ? 23
        : wid === 'mil_rail' || wid === 'mil_amr'
          ? 22
          : wid === 'sniper'
            ? 18
            : wid === 'mil_lmg'
              ? 17
              : wid === 'mil_carbine'
                ? 16
                : wid === 'rifle'
                  ? 14
                  : wid === 'shotgun'
                    ? 13
                    : wid === 'smg'
                      ? 10
                      : 8;

    ctx.strokeStyle =
      wid === 'alien_laser'
        ? '#0891b2'
        : wid === 'mil_rail'
          ? '#d97706'
          : wid.startsWith('mil_')
            ? '#263122'
            : '#181c24';
    ctx.lineWidth = wid === 'alien_laser' || wid === 'mil_rail' || wid === 'mil_lmg' || wid === 'mil_amr' ? 3.8 : wid === 'shotgun' ? 3.2 : 2.5;
    ctx.beginPath();
    ctx.moveTo(gx - facingX * 2, armBaseY + gy - facingY * 1.2);
    ctx.lineTo(gx + facingX * wLen, armBaseY + gy + facingY * (wLen * 0.72));
    ctx.stroke();

    if (wid === 'alien_laser' || wid === 'mil_rail') {
      ctx.fillStyle = wid === 'alien_laser' ? '#67e8f9' : '#fde047';
      ctx.beginPath();
      ctx.arc(gx + facingX * (wLen - 2), armBaseY + gy + facingY * ((wLen - 2) * 0.72), 2.8, 0, TAU);
      ctx.fill();
    } else if (wid === 'mil_carbine') {
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.arc(gx + facingX * 6, armBaseY + gy + facingY * 4.2 - 1.5, 1.4, 0, TAU);
      ctx.fill();
    } else if (wid === 'mil_lmg') {
      ctx.fillStyle = '#4d5d42';
      ctx.fillRect(gx + facingX * 4 - 2.5, armBaseY + gy + facingY * 2.5 + 1, 5, 4);
    } else if (wid === 'mil_amr') {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(gx + facingX * (wLen - 1) - 1.8, armBaseY + gy + facingY * ((wLen - 1) * 0.72) - 1.8, 3.6, 3.6);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(gx + facingX * 5, armBaseY + gy + facingY * 3.5 - 2, 1.5, 0, TAU);
      ctx.fill();
    }
  } else {
    const armSwing = Math.cos(opts.stride) * 3.0;
    ctx.fillStyle = jacketDark;
    fillRoundedRect(ctx, -8.8, armBaseY - 0.5 + armSwing * 0.45, 3.0, 7.8, 1.4);
    fillRoundedRect(ctx, 5.8, armBaseY - 0.5 - armSwing * 0.45, 3.0, 7.8, 1.4);
    ctx.fillStyle = opts.isAlien ? '#5eead4' : '#e5bfa3';
    ctx.beginPath();
    ctx.arc(-7.3, armBaseY + 7.4 + armSwing * 0.45, 1.8, 0, TAU);
    ctx.arc(7.3, armBaseY + 7.4 - armSwing * 0.45, 1.8, 0, TAU);
    ctx.fill();

    // Advanced NPC activity: checking glowing smartphone or gesturing in conversation!
    if (opts.npcActivity === 'phone' && !opts.isAlien) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(5.2, armBaseY + 2.8, 2.8, 4.2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      ctx.arc(6.5, armBaseY + 4.5, 6, 0, TAU);
      ctx.fill();
    } else if (opts.npcActivity === 'chat' && !opts.isAlien) {
      const gesture = Math.sin((opts.time ?? 0) * 6 + opts.x * 0.1) * 2.4;
      ctx.fillStyle = '#e5bfa3';
      ctx.beginPath();
      ctx.arc(7.8, armBaseY + 2.5 + gesture, 2.1, 0, TAU);
      ctx.fill();
    }
  }

  // 4. Elevated 3D-shaded Upright Head (Neck + Directional Jawline + Ears + Hair/Gear)
  const headX = lungeX * 0.55;
  const headY = torsoTop - 4.6 + lungeY * 0.45;
  if (opts.isAlien) {
    ctx.fillStyle = (opts.hitFlash ?? 0) > 0 ? '#ffffff' : '#2dd4bf';
    ctx.beginPath();
    ctx.ellipse(headX, headY - 1, 5.4, 6.6, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(headX - 2 + facingX * 1.4, headY, 1.6, 2.3, -0.25, 0, TAU);
    ctx.ellipse(headX + 2 + facingX * 1.4, headY, 1.6, 2.3, 0.25, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(headX - 2 + facingX * 1.6, headY - 0.4, 0.8, 0, TAU);
    ctx.arc(headX + 2 + facingX * 1.6, headY - 0.4, 0.8, 0, TAU);
    ctx.fill();
  } else {
    // Neck stem
    ctx.fillStyle = '#cfa282';
    ctx.fillRect(headX - 2.1, torsoTop - 2.2, 4.2, 3.2);
    // Head sphere + warm directional jaw shading
    ctx.fillStyle = '#e8c3a8';
    ctx.beginPath();
    ctx.arc(headX, headY, 5.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(120, 72, 48, 0.24)';
    ctx.beginPath();
    ctx.arc(headX, headY + 1.5, 4.8, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.fill();

    if (facingY > -0.65) {
      const ex = headX + facingX * 2.3;
      const ey = headY + 0.4 + facingY * 1.1;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(ex - 2.2, ey - 0.9, 1.4, 1.6);
      ctx.fillRect(ex + 0.9, ey - 0.9, 1.4, 1.6);
    }

    if (opts.hat === 'helmet') {
      ctx.fillStyle = '#3f4f38';
      ctx.beginPath();
      ctx.arc(headX, headY - 1.2, 5.8, Math.PI, TAU);
      ctx.fill();
      ctx.fillRect(headX - 5.8, headY - 2, 11.6, 2.6);
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(headX - 3, headY - 4.8, 4.2, 1.6);
    } else if (opts.hat === 'cap') {
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.arc(headX, headY - 1.4, 5.5, Math.PI, TAU);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(headX - 4.4 + facingX * 2.2, headY - 2.2, 8.8, 2.3);
    } else if (opts.hat === 'visor') {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(headX, headY - 1.2, 5.7, Math.PI, TAU);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(headX - 3.8 + facingX * 1.5, headY - 1.4, 7.6, 2.5);
    } else if (opts.hat === 'beanie') {
      ctx.fillStyle = opts.hairCol;
      ctx.beginPath();
      ctx.arc(headX, headY - 1.6, 5.6, Math.PI, TAU);
      ctx.fill();
      ctx.fillRect(headX - 5.4, headY - 2.6, 10.8, 2);
    } else {
      ctx.fillStyle = opts.hairCol;
      const hs = opts.hairStyle || (isFemale ? 'long' : 'short');
      if (isFemale && hs === 'long') {
        // Long flowing hair framing shoulders & back
        const sway = Math.sin(opts.stride * 0.7) * 1.1;
        fillRoundedRect(ctx, headX - 6.2 + sway * 0.3, headY - 2.2, 3.0, 11.2, 1.6);
        fillRoundedRect(ctx, headX + 3.2 + sway * 0.3, headY - 2.2, 3.0, 11.2, 1.6);
        ctx.beginPath();
        ctx.arc(headX, headY - 1.6, 5.7, Math.PI * 0.88, TAU * 1.06);
        ctx.fill();
        if (facingY < -0.3) {
          fillRoundedRect(ctx, headX - 5.6, headY - 2, 11.2, 10.6, 3);
        }
      } else if (isFemale && hs === 'ponytail') {
        ctx.beginPath();
        ctx.arc(headX, headY - 1.5, 5.5, Math.PI * 0.9, TAU * 1.05);
        ctx.fill();
        // Swaying ponytail trailing opposite facing direction
        const px = headX - facingX * 4.8;
        const py = headY - 1.2 + Math.sin(opts.stride) * 1.3;
        ctx.beginPath();
        ctx.ellipse(px, py + 3.2, 2.3, 5.0, -facingX * 0.35, 0, TAU);
        ctx.fill();
      } else if (isFemale && hs === 'bob') {
        fillRoundedRect(ctx, headX - 5.9, headY - 2, 2.6, 7.2, 1.4);
        fillRoundedRect(ctx, headX + 3.3, headY - 2, 2.6, 7.2, 1.4);
        ctx.beginPath();
        ctx.arc(headX, headY - 1.6, 5.6, Math.PI * 0.9, TAU * 1.05);
        ctx.fill();
      } else if (isFemale && hs === 'bun') {
        ctx.beginPath();
        ctx.arc(headX, headY - 1.5, 5.5, Math.PI * 0.9, TAU * 1.05);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(headX - facingX * 1.4, headY - 6.8, 3.0, 0, TAU);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(headX, headY - 1.5, 5.4, Math.PI * 0.9, TAU * 1.05);
        ctx.fill();
        if (facingY < -0.4) {
          ctx.beginPath();
          ctx.arc(headX, headY - 0.4, 5.3, 0, TAU);
          ctx.fill();
        }
      }
    }
  }

  // Soaked Wet Sheen & Animated Falling Cyan Water Droplets when wet from a pond!
  if (wetPct > 0.05 && ko <= 0) {
    ctx.fillStyle = `rgba(186, 230, 253, ${(0.34 * wetPct).toFixed(2)})`;
    fillRoundedRect(ctx, -5.2 + lungeX * 0.4, torsoTop + 0.6 + lungeY * 0.4, 5.4, 2.0, 1);
    ctx.beginPath();
    ctx.arc(headX - 1.6, headY - 3.6, 2.2, 0, TAU);
    ctx.fill();
    // 3 animated dripping cyan water droplets sliding off sleeves & hem
    ctx.fillStyle = `rgba(125, 211, 252, ${(0.88 * wetPct).toFixed(2)})`;
    for (let d = 0; d < 3; d++) {
      const phase = (t * 2.1 + d * 0.37) % 1;
      const dx = (d - 1) * 5.4 + Math.sin(d * 2.3) * 1.1;
      const dy = torsoTop + 5 + phase * 15;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 0.9, 1.7, 0, 0, TAU);
      ctx.fill();
    }
  }

  // Advanced NPC Rain Umbrella canopy!
  if (opts.npcActivity === 'umbrella' && ko <= 0 && !opts.isAlien && !hasGun) {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(4, armBaseY + 2);
    ctx.lineTo(1, headY - 12);
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(1, headY - 12, 11.5, 6.2, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Advanced NPC Chat subtle speech-wave & Tactical Cover rim!
  if (opts.npcActivity === 'chat' && ko <= 0 && !opts.isAlien && !hasGun) {
    const waveY = headY - 10 + Math.sin((opts.time ?? 0) * 5 + opts.x) * 1.4;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    fillRoundedRect(ctx, headX - 8, waveY - 4, 16, 7, 3);
    ctx.fillStyle = '#e2e8f0';
    for (let di = -1; di <= 1; di++) {
      const dotPulse = 0.9 + Math.max(0, Math.sin((opts.time ?? 0) * 7 - di * 0.9)) * 0.7;
      ctx.beginPath();
      ctx.arc(headX + di * 4, waveY - 0.5, dotPulse, 0, TAU);
      ctx.fill();
    }
  } else if (opts.npcActivity === 'cover' && ko <= 0 && hasGun) {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -10, 10.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  if (opts.hasLoot) {
    ctx.fillStyle = '#5ee49b';
    ctx.fillRect(-10, -14, 5.5, 6);
  }

  ctx.restore();

  // Upright world-space HP bar or Story NPC nameplate above elevated 2.5D head
  if (ko <= 0 && opts.showHpBar && (opts.hpPct ?? 1) < 1) {
    const bw = 26 * sc;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(opts.x - bw / 2, opts.y - 33 * sc, bw, 3.6);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(opts.x - bw / 2, opts.y - 33 * sc, bw * clamp(opts.hpPct ?? 0, 0, 1), 3.6);
  }

  if (ko <= 0 && opts.label) {
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(opts.label).width + 10;
    ctx.fillStyle = 'rgba(10, 13, 20, 0.86)';
    fillRoundedRect(ctx, opts.x - tw / 2, opts.y - 43 * sc, tw, 15, 3);
    ctx.fillStyle = opts.labelCol || '#fbbf24';
    ctx.fillText(opts.label, opts.x, opts.y - 35.5 * sc);
  }
}

export function drawPaperPickup25D(ctx: CanvasRenderingContext2D, node: WorldPaperNode, time: number) {
  const pulse = 1 + Math.sin(time * 5) * 0.14;
  ctx.save();
  ctx.translate(node.x, node.y);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 0, 18 * pulse, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Crisp folded dossier icon
  ctx.rotate(-0.18);
  ctx.fillStyle = '#f5f0e1';
  ctx.fillRect(-7, -9, 14, 18);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(-5, -6, 6, 2);
  ctx.fillStyle = '#475569';
  ctx.fillRect(-5, -2, 10, 1.5);
  ctx.fillRect(-5, 1.5, 9, 1.5);
  ctx.fillRect(-5, 5, 7, 1.5);
  ctx.restore();

  ctx.font = '700 10px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10, 12, 18, 0.82)';
  ctx.fillRect(node.x - 42, node.y - 31, 84, 14);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('EVIDENCE FILE', node.x, node.y - 21);
}

export function drawHiddenCheckpointGlint(ctx: CanvasRenderingContext2D, cp: HiddenCpNode, time: number) {
  const pulse = 0.55 + Math.sin(time * 4.5) * 0.35;
  ctx.save();
  ctx.translate(cp.x, cp.y);
  ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 10 + Math.sin(time * 3) * 2.5, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = `rgba(224, 242, 254, ${pulse})`;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(5, 0);
  ctx.lineTo(0, 6);
  ctx.lineTo(-5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawPoisPass(
  ctx: CanvasRenderingContext2D,
  pois: Poi[],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  time: number,
  pass: 0 | 1
) {
  for (const q of pois) {
    if (q.hidden) continue;
    if (q.x < x0 - 90 || q.x > x1 + 90 || q.y < y0 - 50 || q.y > y1 + 50) continue;
    if (pass === 0) {
      const pu = 1 + Math.sin(time * 3.2 + q.x * 0.02) * 0.08;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.beginPath();
      ctx.arc(q.x + 2, q.y + 3, 12.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = POI_COL[q.type];
      ctx.beginPath();
      ctx.arc(q.x, q.y, 11.5 * pu, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#0f131a';
      ctx.font = '800 13px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(POI_SYM[q.type], q.x, q.y + 0.5);
    }
    // Pass 1 floating text above shops intentionally removed for a clean, immersive world!
  }
}

export function drawInterior25D(
  ctx: CanvasRenderingContext2D,
  interior: InteriorDef,
  time: number,
  player: { x: number; y: number; a: number; stride: number; weaponId: string | null; hitFlash: number; punchT?: number; punchCombo?: number; hidden?: boolean },
  peds: Ped[],
  paper: WorldPaperNode | null,
  hiddenCp: HiddenCpNode | null,
  targets: RenderTarget[],
  usedPropIds?: Set<string>,
  extras?: { metroAnim?: MetroTrainAnim | null; storedVehicles?: StoredVehicle[] }
) {
  // Dark exterior void
  ctx.fillStyle = '#0a0c12';
  ctx.fillRect(-400, -400, interior.w + 800, interior.h + 800);

  // Outer building floor drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(14, 16, interior.w, interior.h);

  // Realistic Architectural Indoor Floor Materials (Marble, Hardwood Planks, Brushed Concrete, Tile, Carpet, Airport Terrazzo!)
  ctx.fillStyle = interior.floorCol;
  ctx.fillRect(0, 0, interior.w, interior.h);
  const fStyle =
    interior.floorStyle ||
    (interior.id === 'airport'
      ? 'airport'
      : interior.id === 'casino' || interior.id === 'lantern'
        ? 'carpet'
        : interior.id === 'bank' || interior.id === 'meridian' || interior.id === 'police'
          ? 'marble'
          : interior.id === 'food' || interior.id === 'clinic' || interior.id === 'store'
            ? 'tile'
            : interior.id === 'archive' || interior.id === 'pawn' || interior.id === 'gun'
              ? 'wood'
              : 'concrete');

  if (fStyle === 'wood') {
    const plankH = 22;
    const plankW = 92;
    for (let y = 0; y < interior.h; y += plankH) {
      const rowOff = (Math.floor(y / plankH) % 2) * (plankW * 0.5);
      for (let x = -rowOff; x < interior.w; x += plankW) {
        const shade = ((Math.abs(Math.floor(x * 0.13 + y * 0.27)) % 5) - 2) * 0.025;
        ctx.fillStyle = shade > 0 ? `rgba(255, 224, 180, ${shade.toFixed(3)})` : `rgba(0, 0, 0, ${(-shade).toFixed(3)})`;
        ctx.fillRect(x, y, plankW - 1, plankH - 1);
      }
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.fillRect(0, y, interior.w, 1);
    }
  } else if (fStyle === 'marble' || fStyle === 'airport') {
    const t = fStyle === 'airport' ? 56 : 64;
    for (let x = 0; x < interior.w; x += t) {
      for (let y = 0; y < interior.h; y += t) {
        const alt = ((Math.floor(x / t) + Math.floor(y / t)) % 2) === 0;
        ctx.fillStyle = alt ? interior.floorCol : interior.floorAlt;
        ctx.fillRect(x, y, t, t);
        // Subtle specular marble vein diagonal reflection
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 8, y + t - 10);
        ctx.lineTo(x + t - 10, y + 8);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.lineWidth = 1;
    for (let x = t; x < interior.w; x += t) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, interior.h);
      ctx.stroke();
    }
    for (let y = t; y < interior.h; y += t) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(interior.w, y);
      ctx.stroke();
    }
  } else if (fStyle === 'tile') {
    const t = 36;
    for (let x = 0; x < interior.w; x += t) {
      for (let y = 0; y < interior.h; y += t) {
        if (((Math.floor(x / t) + Math.floor(y / t)) % 2) === 1) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
          ctx.fillRect(x, y, t, t);
        }
      }
    }
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.lineWidth = 1;
    for (let x = t; x < interior.w; x += t) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, interior.h);
      ctx.stroke();
    }
    for (let y = t; y < interior.h; y += t) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(interior.w, y);
      ctx.stroke();
    }
  } else if (fStyle === 'carpet') {
    ctx.fillStyle = interior.floorAlt;
    ctx.fillRect(26, 26, interior.w - 52, interior.h - 52);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, interior.w - 72, interior.h - 72);
    // Subtle ornamental diamond carpet weave
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.lineWidth = 1;
    for (let x = 48; x < interior.w - 48; x += 56) {
      for (let y = 48; y < interior.h - 48; y += 56) {
        ctx.beginPath();
        ctx.moveTo(x, y - 14);
        ctx.lineTo(x + 14, y);
        ctx.lineTo(x, y + 14);
        ctx.lineTo(x - 14, y);
        ctx.closePath();
        ctx.stroke();
      }
    }
  } else {
    // Realistic brushed industrial concrete slabs with expansion joints & subtle wear
    const slab = 80;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.26)';
    ctx.lineWidth = 1.4;
    for (let x = slab; x < interior.w; x += slab) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, interior.h);
      ctx.stroke();
    }
    for (let y = slab; y < interior.h; y += slab) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(interior.w, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    for (let x = 20; x < interior.w - 40; x += 140) {
      for (let y = 20; y < interior.h - 40; y += 140) {
        ctx.fillRect(x, y, 52, 24);
      }
    }
  }

  // Dedicated Realistic Multi-Zone Airport Terminal Architecture (Gates, Carpeted Lounges, Moving Walkways, TSA Lanes, Runway Panorama!)
  if (interior.id === 'airport') {
    // North glass concourse panorama window overlooking the active runway!
    const winGrad = ctx.createLinearGradient(0, 0, 0, 44);
    winGrad.addColorStop(0, '#0ea5e9');
    winGrad.addColorStop(1, 'rgba(14, 165, 233, 0.1)');
    ctx.fillStyle = winGrad;
    ctx.fillRect(20, 6, 950, 38);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    for (let gx = 80; gx < 960; gx += 120) {
      ctx.beginPath();
      ctx.moveTo(gx, 6);
      ctx.lineTo(gx, 44);
      ctx.stroke();
    }
    // Plush dark-navy departure gate carpets (Gates A1, A2, A3)
    ctx.fillStyle = 'rgba(15, 36, 62, 0.72)';
    fillRoundedRect(ctx, 52, 130, 860, 140, 10);
    // VIP First-Class plush burgundy lounge carpet (SW concourse)
    ctx.fillStyle = 'rgba(74, 24, 42, 0.55)';
    fillRoundedRect(ctx, 32, 325, 340, 210, 10);
    // Moving walkway travelator strip leading from TSA checkpoint to Gates
    ctx.fillStyle = '#18212c';
    ctx.fillRect(722, 275, 76, 250);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(722, 275, 76, 250);
    const beltOff = (time * 36) % 24;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    for (let by = 280 + beltOff; by < 520; by += 24) {
      ctx.beginPath();
      ctx.moveTo(732, by);
      ctx.lineTo(760, by - 8);
      ctx.lineTo(788, by);
      ctx.stroke();
    }
    // TSA security checkpoint floor guide lanes
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 10]);
    ctx.strokeRect(610, 588, 300, 118);
    ctx.setLineDash([]);
    // Classified Hangar 7 / ATC Ops industrial epoxy floor (East Wing)
    ctx.fillStyle = 'rgba(24, 30, 40, 0.88)';
    ctx.fillRect(1002, 16, interior.w - 1018, 540);
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1012, 24, interior.w - 1038, 524);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
    ctx.font = '800 22px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RESTRICTED · HANGAR 7 OPS & CARGO VAULT', 1255, 365);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.fillText('DEPARTURE CONCOURSE · GATES A1 – A3', 480, 254);
    ctx.fillText('CHECK-IN HALL & TSA SECURITY', 760, 668);
  } else if (interior.id === 'airport_f2') {
    // North glass Skybridge Observation Deck overlooking Runway 07L/25R
    const deckGrad = ctx.createLinearGradient(0, 0, 0, 56);
    deckGrad.addColorStop(0, '#0284c7');
    deckGrad.addColorStop(1, 'rgba(2, 132, 199, 0.08)');
    ctx.fillStyle = deckGrad;
    ctx.fillRect(24, 6, 956, 48);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    for (let gx = 90; gx < 970; gx += 110) {
      ctx.beginPath();
      ctx.moveTo(gx, 6);
      ctx.lineTo(gx, 54);
      ctx.stroke();
    }
    // Skyview Bistro warm wood dining terrace & Executive Lounge carpet
    ctx.fillStyle = 'rgba(120, 72, 42, 0.42)';
    fillRoundedRect(ctx, 48, 410, 440, 280, 10);
    ctx.fillStyle = 'rgba(30, 58, 138, 0.36)';
    fillRoundedRect(ctx, 516, 410, 440, 280, 10);
    // East Wing ATC Command Tower & Diplomatic Safe high-security floor
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.fillRect(1010, 16, interior.w - 1026, interior.h - 32);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(1018, 24, interior.w - 1042, interior.h - 48);
    // Live sweeping ATC radar circle stenciled in East Wing
    const rcx = 1265;
    const rcy = 340;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.lineWidth = 1.5;
    for (const rr of [46, 88, 130]) {
      ctx.beginPath();
      ctx.arc(rcx, rcy, rr, 0, TAU);
      ctx.stroke();
    }
    const sweep = (time * 1.35) % TAU;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.beginPath();
    ctx.moveTo(rcx, rcy);
    ctx.lineTo(rcx + Math.cos(sweep) * 130, rcy + Math.sin(sweep) * 130);
    ctx.stroke();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.font = '800 20px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ATC COMMAND DECK & DIPLOMATIC VAULT', 1265, 515);
    ctx.fillText('RUNWAY OBSERVATION DECK · FLOOR 2', 490, 240);
    ctx.fillText('SKYVIEW BISTRO & EXECUTIVE LOUNGE', 490, 725);
  }

  // Soft overhead architectural ceiling light pools + perimeter wall ambient occlusion
  const lightCols = Math.max(2, Math.round(interior.w / 340));
  const lightRows = Math.max(2, Math.round(interior.h / 280));
  for (let lx = 0; lx < lightCols; lx++) {
    for (let ly = 0; ly < lightRows; ly++) {
      const px = ((lx + 0.5) / lightCols) * interior.w;
      const py = ((ly + 0.5) / lightRows) * interior.h;
      const lg = ctx.createRadialGradient(px, py, 10, px, py, 170);
      lg.addColorStop(0, 'rgba(255, 246, 224, 0.085)');
      lg.addColorStop(1, 'rgba(255, 246, 224, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(px, py, 170, 0, TAU);
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, interior.w - 22, interior.h - 22);

  // Live Sweeping Indoor Security Cameras (visual stealth triggers!)
  if (interior.cameras?.length) {
    for (const cam of interior.cameras) {
      const disabled = !!cam.disabled;
      const ang = cam.baseAngle + Math.sin(time * cam.speed) * cam.sweep;
      ctx.save();
      ctx.translate(cam.x, cam.y);
      if (!disabled) {
        const cg = ctx.createRadialGradient(0, 0, 8, 0, 0, cam.range);
        cg.addColorStop(0, 'rgba(244, 63, 94, 0.24)');
        cg.addColorStop(0.7, 'rgba(251, 146, 60, 0.11)');
        cg.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, cam.range, ang - 0.34, ang + 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, TAU);
      ctx.fill();
      ctx.fillStyle = disabled ? '#22c55e' : Math.floor(time * 4) % 2 === 0 ? '#ef4444' : '#f97316';
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 4, Math.sin(ang) * 4, 2.5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  // VEYRA UNDERCITY — Subterranean Neon Metro-City Hydro-Canal, Steel Bridges, Subway Rails & District Plazas!
  if (interior.id === 'underground_tunnel') {
    // Subterranean paved avenues connecting all 4 UnderCity quarters
    ctx.fillStyle = '#1b222e';
    ctx.fillRect(740, 0, 260, interior.h);
    ctx.fillRect(1250, 0, 250, interior.h);
    ctx.fillRect(0, 560, interior.w, 130);
    ctx.fillRect(0, 848, interior.w, 120);

    // Subtle yellow subterranean road lane dashes
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([18, 16]);
    ctx.beginPath();
    ctx.moveTo(40, 625);
    ctx.lineTo(interior.w - 40, 625);
    ctx.moveTo(40, 908);
    ctx.lineTo(interior.w - 40, 908);
    ctx.stroke();
    ctx.setLineDash([]);

    // Northern Subway Rail Trench (NW Concourse)
    ctx.fillStyle = '#090d14';
    ctx.fillRect(16, 16, 540, 112);
    ctx.fillStyle = '#332920';
    for (let tx = 28; tx < 548; tx += 22) ctx.fillRect(tx, 34, 7, 76);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(16, 46, 540, 3.5);
    ctx.fillRect(16, 98, 540, 3.5);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(16, 128, 540, 8);

    // Glowing Subterranean Hydro-Canal (y = 708..830) spanning the entire UnderCity!
    const canalGrad = ctx.createLinearGradient(0, 708, 0, 830);
    canalGrad.addColorStop(0, '#072434');
    canalGrad.addColorStop(0.5, '#0e4c64');
    canalGrad.addColorStop(1, '#072434');
    ctx.fillStyle = canalGrad;
    ctx.fillRect(0, 708, interior.w, 122);
    // Shimmering underground water caustics
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 1.6;
    for (let cx = 20; cx < interior.w; cx += 68) {
      const ox = ((time * 24 + cx) % (interior.w + 80)) - 40;
      ctx.beginPath();
      ctx.moveTo(ox, 742 + Math.sin(cx * 0.05 + time * 2) * 8);
      ctx.lineTo(ox + 34, 742 + Math.sin(cx * 0.05 + time * 2) * 8);
      ctx.moveTo(ox + 16, 796 + Math.cos(cx * 0.04 + time * 2) * 8);
      ctx.lineTo(ox + 48, 796 + Math.cos(cx * 0.04 + time * 2) * 8);
      ctx.stroke();
    }

    // Twin Steel Pedestrian & Cart Bridges crossing the Hydro-Canal (x=740..1000 & x=1250..1500)
    for (const bx of [740, 1250]) {
      ctx.fillStyle = '#2c3646';
      ctx.fillRect(bx, 686, 260, 166);
      ctx.fillStyle = '#384457';
      for (let py = 696; py < 842; py += 16) ctx.fillRect(bx + 8, py, 244, 6);
      // Glowing cyan bridge side rails
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(bx + 2, 686, 4, 166);
      ctx.fillRect(bx + 254, 686, 4, 166);
    }

    // Warm Neon District Lighting Pools & Subtle Stenciled Floor Sector Titles
    const neonPools: [number, number, string, number, string][] = [
      [850, 260, 'rgba(245, 158, 11, 0.14)', 180, 'NEON NIGHT-MARKET'],
      [1200, 260, 'rgba(34, 211, 238, 0.12)', 170, 'CYBER STALLS'],
      [340, 1100, 'rgba(251, 113, 133, 0.12)', 190, 'UNDERGROUND CHOP SHOP'],
      [1000, 1120, 'rgba(168, 85, 247, 0.14)', 200, 'THE UNDERTOW SPEAKEASY'],
      [1820, 1100, 'rgba(234, 179, 8, 0.12)', 190, 'BLACK MARKET VAULT']
    ];
    for (const [nx, ny, col, rad, label] of neonPools) {
      const rg = ctx.createRadialGradient(nx, ny, 10, nx, ny, rad);
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(nx, ny, rad, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(226, 232, 240, 0.16)';
      ctx.font = '800 18px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, nx, ny + 88);
    }
  }

  // Metro Station recessed subway track pit + live animated 2.5D train!
  if (interior.id === 'metro_station') {
    ctx.fillStyle = '#0b1019';
    ctx.fillRect(16, 16, interior.w - 32, 168);
    ctx.fillStyle = '#332920';
    for (let tx = 28; tx < interior.w - 28; tx += 22) ctx.fillRect(tx, 54, 8, 92);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(16, 68, interior.w - 32, 4);
    ctx.fillRect(16, 128, interior.w - 32, 4);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(16, 184, interior.w - 32, 12);
    ctx.fillStyle = '#1e293b';
    for (let sx = 24; sx < interior.w - 24; sx += 28) ctx.fillRect(sx, 184, 12, 12);

    const ma = extras?.metroAnim;
    const trainX = ma?.active ? ma.trainX : 420;
    const doors = ma?.active ? ma.doorsOpen : 0.25;
    const drawCar = (cx: number, lead: boolean) => {
      ctx.save();
      ctx.translate(cx, 102);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      fillRoundedRect(ctx, -128, -42, 260, 88, 10);
      ctx.fillStyle = '#334155';
      fillRoundedRect(ctx, -130, -46, 260, 84, 10);
      ctx.fillStyle = '#cbd5e1';
      fillRoundedRect(ctx, -126, -54, 252, 74, 8);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-124, -10, 248, 8);
      ctx.fillStyle = '#bae6fd';
      for (let wx = -104; wx <= 76; wx += 44) fillRoundedRect(ctx, wx, -36, 28, 18, 3);
      const gap = doors * 18;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-26, 14, 52, 16);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-26 - gap * 0.5, 14, 26 - gap * 0.45, 16);
      ctx.fillRect(gap * 0.45, 14, 26 - gap * 0.45, 16);
      if (lead) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(122, -32, 6, 14);
        ctx.fillRect(122, -6, 6, 14);
      }
      ctx.restore();
    };
    drawCar(trainX - 274, false);
    drawCar(trainX, true);
    drawCar(trainX + 274, false);
  }

  // Exit glowing portal mat
  const exPulse = 0.65 + Math.sin(time * 4) * 0.22;
  ctx.fillStyle = `rgba(34, 197, 94, ${0.22 * exPulse})`;
  ctx.fillRect(interior.exitX - 46, interior.exitY - 15, 92, 34);
  ctx.strokeStyle = '#5ee49b';
  ctx.lineWidth = 2;
  ctx.strokeRect(interior.exitX - 46, interior.exitY - 15, 92, 34);
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '700 11px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXIT [E]', interior.exitX, interior.exitY + 2);

  // Clean, Realistic 2.5D Interior Furniture & Interactive Stations (no cluttered floating text on every box!)
  for (const pr of interior.props) {
    // Skip non-interactive purely decorative floor clutter for cleaner open rooms (keep essential furniture like bars, sofas, carbays, cells, lifts, tables)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    fillRoundedRect(ctx, pr.x + 5, pr.y + 7, pr.w, pr.h, 4);

    let topCol = '#475569';
    let sideCol = '#283242';
    if (pr.kind === 'desk' || pr.kind === 'table' || pr.kind === 'counter' || pr.kind === 'bar') {
      topCol = '#714f38';
      sideCol = '#432c1e';
    } else if (pr.kind === 'sofa') {
      topCol = '#7f242e';
      sideCol = '#471219';
    } else if (pr.kind === 'bed' || pr.kind === 'bunk') {
      topCol = '#cbd5e1';
      sideCol = '#475569';
    } else if (pr.kind === 'server' || pr.kind === 'terminal') {
      topCol = '#1e293b';
      sideCol = '#0f172a';
    } else if (pr.kind === 'carbay') {
      // Painted garage parking bay lines instead of heavy blocky slab
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(pr.x, pr.y, pr.w, pr.h);
      ctx.fillStyle = 'rgba(30, 41, 59, 0.45)';
      ctx.fillRect(pr.x + 3, pr.y + 3, pr.w - 6, pr.h - 6);
      continue;
    } else if (pr.kind === 'lift') {
      // Sleek illuminated floor hatch / staircase portal
      ctx.fillStyle = '#1e293b';
      fillRoundedRect(ctx, pr.x, pr.y, pr.w, pr.h, 6);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(pr.x + 2, pr.y + 2, pr.w - 4, pr.h - 4);
      // Ladder rungs
      ctx.fillStyle = '#94a3b8';
      for (let rx = pr.x + 18; rx < pr.x + pr.w - 18; rx += 18) ctx.fillRect(rx, pr.y + 10, 4, pr.h - 20);
      if (pr.label) {
        ctx.font = '700 9.5px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#bae6fd';
        ctx.fillText(pr.label, pr.x + pr.w / 2, pr.y - 8);
      }
      continue;
    } else if (pr.kind === 'cell') {
      topCol = '#2b3240';
      sideCol = '#181d26';
    } else if (pr.kind === 'crate') {
      topCol = '#785a3a';
      sideCol = '#4e3821';
    } else if (pr.kind === 'vault') {
      topCol = '#64748b';
      sideCol = '#334155';
    } else if (pr.kind === 'vending') {
      topCol = '#1e3a8a';
      sideCol = '#172554';
    } else if (pr.kind === 'display') {
      topCol = '#334155';
      sideCol = '#1e293b';
    }

    // Rounded realistic 2.5D furniture body + beveled top surface
    ctx.fillStyle = sideCol;
    fillRoundedRect(ctx, pr.x, pr.y, pr.w, pr.h, 4);
    ctx.fillStyle = topCol;
    fillRoundedRect(ctx, pr.x, pr.y - 6, pr.w, pr.h - 3, 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(pr.x + 3, pr.y - 5, pr.w - 6, 3);

    if (pr.kind === 'sofa') {
      // Cushioned backrest & stitched seat cushions
      ctx.fillStyle = shadeHex(topCol, 0.72);
      fillRoundedRect(ctx, pr.x + 4, pr.y - 6, pr.w - 8, 12, 3);
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 1;
      for (let cx = pr.x + pr.w / 3; cx < pr.x + pr.w - 10; cx += pr.w / 3) {
        ctx.beginPath();
        ctx.moveTo(cx, pr.y + 6);
        ctx.lineTo(cx, pr.y + pr.h - 10);
        ctx.stroke();
      }
    } else if (pr.kind === 'bar' || pr.kind === 'counter') {
      // Polished wood bar lip + subtle stools along front edge
      ctx.fillStyle = 'rgba(254, 243, 199, 0.15)';
      ctx.fillRect(pr.x + 4, pr.y + pr.h - 14, pr.w - 8, 4);
      if (pr.kind === 'bar') {
        ctx.fillStyle = '#334155';
        for (let sx = pr.x + 24; sx < pr.x + pr.w - 20; sx += 36) {
          ctx.beginPath();
          ctx.arc(sx, pr.y + pr.h + 12, 7, 0, TAU);
          ctx.fill();
        }
      }
    } else if (pr.kind === 'cell') {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      for (let bx = pr.x + 14; bx < pr.x + pr.w - 8; bx += 16) {
        ctx.beginPath();
        ctx.moveTo(bx, pr.y + pr.h - 8);
        ctx.lineTo(bx, pr.y + pr.h);
        ctx.stroke();
      }
    } else if (pr.kind === 'server' || pr.kind === 'terminal') {
      // Glowing monitor screens
      ctx.fillStyle = '#0ea5e9';
      fillRoundedRect(ctx, pr.x + 10, pr.y - 1, Math.max(24, pr.w - 20), Math.max(12, pr.h * 0.42), 3);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
      ctx.fillRect(pr.x + 14, pr.y + 2, Math.max(14, pr.w - 42), 3);
    } else if (pr.kind === 'vault') {
      const vx = pr.x + pr.w / 2;
      const vy = pr.y + pr.h / 2 - 4;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(vx, vy, Math.min(pr.w, pr.h) * 0.28, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(vx, vy, 3.8, 0, TAU);
      ctx.fill();
    } else if (pr.kind === 'display') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      fillRoundedRect(ctx, pr.x + 5, pr.y - 2, pr.w - 10, pr.h - 12, 3);
      ctx.fillStyle = '#fbbf24';
      for (let jx = pr.x + 16; jx < pr.x + pr.w - 14; jx += 24) ctx.fillRect(jx, pr.y + pr.h / 2 - 6, 6, 4);
    } else if (pr.kind === 'vending') {
      ctx.fillStyle = '#93c5fd';
      fillRoundedRect(ctx, pr.x + 8, pr.y - 2, pr.w - 16, pr.h * 0.48, 2);
    } else if (pr.kind === 'bed' || pr.kind === 'bunk') {
      ctx.fillStyle = '#e2e8f0';
      fillRoundedRect(ctx, pr.x + 8, pr.y - 3, pr.w - 16, 14, 3);
      ctx.fillStyle = '#334155';
      fillRoundedRect(ctx, pr.x + 8, pr.y + 13, pr.w - 16, Math.max(12, pr.h - 24), 3);
    }

    // Subtle glowing ring ONLY on usable interactive props + clean proximity-only label (eliminates messy indoor text soup!)
    const isUsed = pr.id && usedPropIds?.has(pr.id);
    if (pr.action && !isUsed) {
      const pulse = 0.5 + Math.sin(time * 4.5 + pr.x) * 0.3;
      const ringCol =
        pr.action === 'loot_military_crate'
          ? `rgba(163, 230, 53, ${pulse})`
          : pr.action === 'rob_vault' || pr.action === 'rob_register'
            ? `rgba(251, 191, 36, ${pulse})`
            : pr.action === 'hack_terminal'
              ? `rgba(56, 189, 248, ${pulse})`
              : `rgba(94, 228, 155, ${pulse})`;
      ctx.strokeStyle = ringCol;
      ctx.lineWidth = 2;
      ctx.strokeRect(pr.x - 2, pr.y - 8, pr.w + 4, pr.h + 2);

      // Show crisp floating label ONLY when Arin walks within 220px of an interactive station!
      const dToPl = Math.hypot(player.x - (pr.x + pr.w * 0.5), player.y - (pr.y + pr.h * 0.5));
      if (pr.label && dToPl < 220) {
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(pr.label).width + 14;
        ctx.fillStyle = 'rgba(10, 14, 22, 0.86)';
        fillRoundedRect(ctx, pr.x + pr.w / 2 - tw / 2, pr.y - 26, tw, 17, 4);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(pr.label, pr.x + pr.w / 2, pr.y - 17);
      }
    }
  }

  // Interior walls (2.5D extruded)
  const drawWall = (r: Rect) => {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(r.x + 4, r.y + 6, r.w, r.h);
    ctx.fillStyle = shadeHex(interior.wallCol, 0.65);
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = interior.wallCol;
    ctx.fillRect(r.x, r.y - 12, r.w, r.h);
    ctx.strokeStyle = interior.accentCol;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x, r.y - 12, r.w, r.h);
  };

  // Perimeter thick walls
  drawWall({ x: -16, y: -16, w: interior.w + 32, h: 16 });
  drawWall({ x: -16, y: 0, w: 16, h: interior.h + 16 });
  drawWall({ x: interior.w, y: 0, w: 16, h: interior.h + 16 });
  drawWall({ x: 0, y: interior.h, w: interior.exitX - 44, h: 16 });
  drawWall({ x: interior.exitX + 44, y: interior.h, w: interior.w - (interior.exitX + 44), h: 16 });
  for (const w of interior.walls) drawWall(w);

  // Targets inside interior (frame exit mat cleanly instead of overlapping EXIT text)
  for (const t of targets) {
    const pu = 1 + Math.sin(time * 5) * 0.06;
    ctx.strokeStyle = t.col;
    ctx.lineWidth = 3;
    if (Math.hypot(t.x - interior.exitX, t.y - interior.exitY) < 30) {
      const pad = 6 * pu;
      ctx.strokeRect(interior.exitX - 46 - pad, interior.exitY - 15 - pad, 92 + pad * 2, 34 + pad * 2);
    } else {
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r * pu, 0, TAU);
      ctx.stroke();
    }
  }

  // Hidden checkpoint inside interior
  if (hiddenCp) drawHiddenCheckpointGlint(ctx, hiddenCp, time);

  // Paper evidence inside interior
  if (paper) drawPaperPickup25D(ctx, paper, time);

  // Draw stored vehicles visually parked inside Personal 6-Bay Garage bays!
  if (interior.id === 'player_garage' && extras?.storedVehicles?.length) {
    const bays = interior.props.filter((p) => p.kind === 'carbay');
    extras.storedVehicles.slice(0, bays.length).forEach((sv, idx) => {
      const bay = bays[idx];
      const fakeVeh: Vehicle = {
        uid: 9000 + idx,
        x: bay.x + bay.w / 2,
        y: bay.y + bay.h / 2,
        a: Math.PI / 2,
        v: 0,
        lean: 0,
        dir: 1,
        kind: 'civ',
        drv: 'none',
        m: sv.m,
        col: sv.col,
        hp: sv.hp,
        maxhp: sv.maxhp,
        fuel: sv.fuel,
        maxFuel: sv.maxFuel,
        last: '',
        r: 16,
        t: 0,
        stuck: 0,
        life: 0,
        mods: sv.mods,
        hitFlash: 0
      };
      drawVehicle25D(ctx, fakeVeh, time, false);
    });
  }

  // Depth-sorted 2.5D interior NPCs + player (draw lower Y first so closer figures overlap naturally)
  const actors: { y: number; draw: () => void }[] = [];
  for (const p of peds) {
    const isAlien = p.st === 'alien';
    actors.push({
      y: p.y,
      draw: () =>
        drawHuman25D(ctx, {
          x: p.x,
          y: p.y,
          a: p.a,
          jacketCol: p.col,
          hairCol: p.hairCol,
          pantsCol: p.pantsCol,
          hat: p.hat,
          stride: p.stride,
          scale: p.boss ? 1.32 : isAlien ? 1.12 : 1.05,
          weaponId: isAlien
            ? 'alien_laser'
            : p.st === 'thug' || p.st === 'officer' || p.st === 'soldier' || p.st === 'guard'
              ? 'pistol'
              : null,
          hitFlash: p.hitFlash,
          koT: p.koT,
          hpPct: p.hp / Math.max(1, p.maxhp),
          showHpBar: isAlien || p.st === 'thug' || p.st === 'soldier' || p.st === 'officer' || p.st === 'guard',
          label: p.displayName,
          labelCol: isAlien ? '#22d3ee' : p.st === 'storyNpc' ? '#fbbf24' : p.st === 'officer' || p.st === 'guard' ? '#93c5fd' : '#94a3b8',
          isAlien,
          alienBossId: p.alienBossId,
          alienBossPhase: p.alienBossPhase,
          npcActivity: p.npcActivity,
          gender: p.gender,
          hairStyle: p.hairStyle,
          skirt: p.skirt,
          hasPurse: p.hasPurse,
          time
        })
    });
  }
  if (!player.hidden) {
    actors.push({
      y: player.y,
      draw: () =>
        drawHuman25D(ctx, {
          x: player.x,
          y: player.y,
          a: player.a,
          jacketCol: '#2d3748',
          hairCol: '#1a1a24',
          pantsCol: '#1e293b',
          hat: 'none',
          stride: player.stride,
          scale: 1.08,
          weaponId: player.weaponId,
          isPlayer: true,
          hitFlash: player.hitFlash,
          punchT: player.punchT,
          punchCombo: player.punchCombo,
          time
        })
    });
  }
  actors.sort((a, b) => a.y - b.y);
  for (const a of actors) a.draw();
}

export function drawGpsRoute25D(
  ctx: CanvasRenderingContext2D,
  route: { x: number; y: number }[],
  time: number,
  color = '#38bdf8'
) {
  if (route.length < 2) return;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft outer road-surface GPS glow
  ctx.strokeStyle = color === '#38bdf8' ? 'rgba(56, 189, 248, 0.24)' : 'rgba(251, 191, 36, 0.24)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(route[0].x, route[0].y);
  for (let i = 1; i < route.length; i++) ctx.lineTo(route[i].x, route[i].y);
  ctx.stroke();

  // Animated flowing directional dash right along the road centerline
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.5;
  ctx.setLineDash([18, 12]);
  ctx.lineDashOffset = -time * 54;
  ctx.beginPath();
  ctx.moveTo(route[0].x, route[0].y);
  for (let i = 1; i < route.length; i++) ctx.lineTo(route[i].x, route[i].y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Turn junction chevrons along route
  ctx.fillStyle = '#f8fafc';
  for (let i = 1; i < route.length - 1; i++) {
    const a = route[i];
    const b = route[i + 1];
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(-4, -5);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawDayNightOverlay(
  ctx: CanvasRenderingContext2D,
  vw: number,
  vh: number,
  darknessAlpha: number,
  tintColor: string
) {
  ctx.save();
  if (tintColor) {
    ctx.fillStyle = tintColor;
    ctx.fillRect(0, 0, vw, vh);
  }
  if (darknessAlpha > 0.01) {
    // Soft radial streetlight-friendly night veil (brighter around center player, deeper edges)
    const rg = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.18, vw / 2, vh / 2, Math.max(vw, vh) * 0.72);
    rg.addColorStop(0, `rgba(6, 12, 28, ${(darknessAlpha * 0.42).toFixed(3)})`);
    rg.addColorStop(1, `rgba(4, 9, 22, ${(darknessAlpha * 0.96).toFixed(3)})`);
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, vw, vh);
  }
  ctx.restore();
}

export function drawWeatherOverlay(
  ctx: CanvasRenderingContext2D,
  vw: number,
  vh: number,
  time: number,
  weather: WeatherKind,
  lightningFlash = 0
) {
  if (weather === 'Clear') return;
  ctx.save();
  if (weather === 'Cloudy') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.fillRect(0, 0, vw, vh);
  } else if (weather === 'Fog') {
    ctx.fillStyle = 'rgba(195, 212, 228, 0.2)';
    ctx.fillRect(0, 0, vw, vh);
    for (let i = 0; i < 4; i++) {
      const fx = ((time * (18 + i * 7) + i * 310) % (vw + 420)) - 210;
      const fy = vh * (0.18 + i * 0.22);
      const rg = ctx.createRadialGradient(fx, fy, 40, fx, fy, 280);
      rg.addColorStop(0, 'rgba(226, 238, 248, 0.22)');
      rg.addColorStop(1, 'rgba(226, 238, 248, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(fx - 280, fy - 180, 560, 360);
    }
  } else if (weather === 'Rain' || weather === 'Storm') {
    const heavy = weather === 'Storm';
    ctx.fillStyle = heavy ? 'rgba(8, 16, 32, 0.22)' : 'rgba(12, 24, 44, 0.1)';
    ctx.fillRect(0, 0, vw, vh);
    ctx.strokeStyle = heavy ? 'rgba(196, 228, 255, 0.28)' : 'rgba(186, 220, 250, 0.17)';
    ctx.lineWidth = heavy ? 1.35 : 1;
    const drops = heavy ? 125 : 70;
    const slant = heavy ? 11 : 6;
    const len = heavy ? 26 : 18;
    ctx.beginPath();
    for (let i = 0; i < drops; i++) {
      const rx = ((i * 173.7 + time * (heavy ? 290 : 190)) % (vw + 100)) - 50;
      const ry = ((i * 97.3 + time * (heavy ? 820 : 560)) % (vh + 100)) - 50;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - slant, ry + len);
    }
    ctx.stroke();

    if (heavy && lightningFlash > 0.02) {
      ctx.fillStyle = `rgba(224, 242, 254, ${(lightningFlash * 0.55).toFixed(3)})`;
      ctx.fillRect(0, 0, vw, vh);
    }
  }
  ctx.restore();
}

/**
 * Compact Overhead Speech Bubbles (used for chasing mission contact, story mission dialogue
 * waiting on [SPACE] for Arin's reply, brawler carjacking, and 0.5-star police chatting!).
 */
export function drawSpeechBubbles25D(
  ctx: CanvasRenderingContext2D,
  bubbles: SpeechBubble[],
  time: number
) {
  if (!bubbles.length) return;
  ctx.save();
  for (const b of bubbles) {
    ctx.font = '600 10.5px "Space Mono", monospace';
    const maxLineW = 232;
    const words = b.text.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxLineW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    const trimmed = lines.slice(0, 4);
    let boxW = Math.max(118, ctx.measureText(b.speaker.toUpperCase()).width + 28);
    for (const ln of trimmed) {
      boxW = Math.max(boxW, ctx.measureText(ln).width + 24);
    }
    const hintH = b.awaitSpace ? 14 : 0;
    const boxH = 20 + trimmed.length * 13.5 + hintH + 8;
    const bx = b.x - boxW * 0.5;
    const by = b.y - 38 - boxH;
    const r = 11;
    const tailHalf = 7;
    const tailTipY = by + boxH + 9;
    const borderCol = b.color || '#f59e0b';

    // Unified Speech Balloon Path (rounded balloon + seamless downward tail pointing at speaker's head)
    ctx.beginPath();
    ctx.moveTo(bx + r, by);
    ctx.lineTo(bx + boxW - r, by);
    ctx.quadraticCurveTo(bx + boxW, by, bx + boxW, by + r);
    ctx.lineTo(bx + boxW, by + boxH - r);
    ctx.quadraticCurveTo(bx + boxW, by + boxH, bx + boxW - r, by + boxH);
    ctx.lineTo(b.x + tailHalf, by + boxH);
    ctx.lineTo(b.x, tailTipY);
    ctx.lineTo(b.x - tailHalf, by + boxH);
    ctx.lineTo(bx + r, by + boxH);
    ctx.quadraticCurveTo(bx, by + boxH, bx, by + boxH - r);
    ctx.lineTo(bx, by + r);
    ctx.quadraticCurveTo(bx, by, bx + r, by);
    ctx.closePath();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = 'rgba(8, 13, 24, 0.94)';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.7;
    ctx.stroke();

    // Speaker name tag
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = borderCol;
    ctx.font = '700 9px "Space Mono", monospace';
    ctx.fillText(b.speaker.toUpperCase(), bx + 11, by + 6);

    // Spoken text
    ctx.fillStyle = '#f8fafc';
    ctx.font = '500 10.5px "Space Mono", monospace';
    for (let i = 0; i < trimmed.length; i++) {
      ctx.fillText(trimmed[i], bx + 11, by + 20 + i * 13.5);
    }

    if (b.awaitSpace) {
      const pulse = 0.65 + Math.sin(time * 5) * 0.35;
      ctx.fillStyle = `rgba(251, 191, 36, ${pulse.toFixed(2)})`;
      ctx.font = '700 8.5px "Space Mono", monospace';
      ctx.fillText('[SPACE] REPLY', bx + 11, by + 20 + trimmed.length * 13.5 + 2);
    }
  }
  ctx.restore();
}

/**
 * Diegetic 5-Second Witness Phone Call Indicator above calling witnesses (shoot/KO within 5s to silence!).
 */
export function drawWitnessCallIndicators25D(
  ctx: CanvasRenderingContext2D,
  calls: WitnessCallState[],
  isIndoor: boolean,
  time: number
) {
  ctx.save();
  for (const wc of calls) {
    if (wc.indoor !== isIndoor) continue;
    const pct = clamp(1 - wc.timer / 5.0, 0, 1);
    const pulse = 1 + Math.sin(time * 10) * 0.12;
    const cy = wc.y - 34;
    if (wc.phase === 'calling') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.arc(wc.x, cy, 13 * pulse, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = wc.targetStars === 0.5 ? '#fbbf24' : '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(wc.x, cy, 13 * pulse, -Math.PI / 2, -Math.PI / 2 + TAU * pct);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 9px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.ceil(wc.timer)}s`, wc.x, cy);
      ctx.fillStyle = wc.targetStars === 0.5 ? '#fde047' : '#fca5a5';
      ctx.font = '700 8.5px "Space Mono", monospace';
      ctx.fillText('CALLING VPD', wc.x, cy - 18);
    } else {
      ctx.fillStyle = 'rgba(30, 58, 138, 0.9)';
      fillRoundedRect(ctx, wc.x - 42, cy - 10, 84, 18, 4);
      ctx.fillStyle = '#93c5fd';
      ctx.font = '700 8.5px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`VPD ETA ${Math.ceil(wc.timer)}s`, wc.x, cy - 1);
    }
  }
  ctx.restore();
}

export function drawForestCamps25D(
  ctx: CanvasRenderingContext2D,
  camps: ForestCamp[],
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  dayPhase: DayPhase
) {
  if (!camps || camps.length === 0) return;
  for (const camp of camps) {
    if (camp.x < x0 - 110 || camp.x > x1 + 110 || camp.y < y0 - 110 || camp.y > y1 + 110) continue;
    ctx.save();
    ctx.translate(camp.x, camp.y);

    // Warm compacted earth clearing
    ctx.fillStyle = 'rgba(92, 70, 48, 0.58)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 52, 34, 0, 0, TAU);
    ctx.fill();

    // Stone firepit ring + animated crackling campfire!
    ctx.fillStyle = '#475569';
    for (let s = 0; s < 8; s++) {
      const ang = (s / 8) * TAU;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 9, Math.sin(ang) * 6.5, 2.8, 0, TAU);
      ctx.fill();
    }
    const glowR = 36 + Math.sin(time * 9 + camp.x) * 4;
    const fireGrad = ctx.createRadialGradient(0, -2, 2, 0, -2, glowR);
    fireGrad.addColorStop(0, 'rgba(251, 146, 60, 0.55)');
    fireGrad.addColorStop(0.55, 'rgba(249, 115, 22, 0.16)');
    fireGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = fireGrad;
    ctx.beginPath();
    ctx.arc(0, -2, glowR, 0, TAU);
    ctx.fill();

    const flick = Math.sin(time * 16 + camp.y) * 2.5;
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(-6, 1);
    ctx.quadraticCurveTo(-2, -13 - flick, 0, -15 - flick);
    ctx.quadraticCurveTo(4, -10, 6, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.quadraticCurveTo(0, -9 - flick * 0.6, 3, 0);
    ctx.closePath();
    ctx.fill();

    // Wooden log bench
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-26, 14, 24, 6);
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(-26, 14, 24, 2.2);

    // Canvas A-frame camper tent
    ctx.save();
    ctx.translate(22, -12);
    ctx.rotate(camp.tentAngle * 0.3);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(2, 10, 18, 9, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.lineTo(0, -14);
    ctx.lineTo(16, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(16, 8);
    ctx.lineTo(4, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-5, 8);
    ctx.lineTo(0, -3);
    ctx.lineTo(5, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Lootable woodland supply crate (glows softly until collected)
    if (camp.hasCrate && !camp.crateLooted) {
      const pu = 0.7 + Math.sin(time * 5) * 0.3;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-30, -14, 14, 11);
      ctx.strokeStyle = `rgba(250, 204, 21, ${pu.toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-30, -14, 14, 11);
    }

    // Floating woodland fireflies at Dusk/Night!
    if (dayPhase === 'Dusk' || dayPhase === 'Night') {
      for (let f = 0; f < 5; f++) {
        const fx = Math.sin(time * 1.2 + f * 2.1 + camp.x) * 42;
        const fy = Math.cos(time * 1.5 + f * 1.7 + camp.y) * 28 - 10;
        const a = 0.35 + Math.sin(time * 6 + f * 3) * 0.35;
        ctx.fillStyle = `rgba(250, 255, 160, ${Math.max(0.05, a).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, TAU);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}

export function drawWaterFeatures25D(
  ctx: CanvasRenderingContext2D,
  features: WaterFeature[],
  time: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  if (!features || features.length === 0) return;
  for (const wf of features) {
    if (wf.collected) continue;
    if (wf.x < x0 - 120 || wf.x > x1 + 120 || wf.y < y0 - 120 || wf.y > y1 + 120) continue;
    ctx.save();
    ctx.translate(wf.x, wf.y);
    const bob = Math.sin(time * 2.6 + wf.x * 0.02) * 2.2;

    if (wf.kind === 'buoy') {
      // Ripple ring
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 3, 12 + (time * 6 + wf.x) % 8, 6 + ((time * 6 + wf.x) % 8) * 0.5, 0, 0, TAU);
      ctx.stroke();
      // Red/white navigation buoy
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.ellipse(0, bob, 8.5, 5.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-3, -12 + bob, 6, 11);
      // Blinking harbour beacon top light
      const blink = Math.sin(time * 4.5 + wf.y) > 0.2;
      ctx.fillStyle = blink ? '#fde047' : '#78350f';
      ctx.beginPath();
      ctx.arc(0, -14 + bob, blink ? 4.2 : 2.5, 0, TAU);
      ctx.fill();
    } else if (wf.kind === 'salvage') {
      // Collectible floating maritime salvage crate!
      const pulse = 0.55 + Math.sin(time * 5 + wf.x) * 0.35;
      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 2, 18, 10, 0, 0, TAU);
      ctx.stroke();
      ctx.rotate(Math.sin(time * 1.5 + wf.y) * 0.18);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-10, -8 + bob, 20, 14);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-10, -8 + bob, 20, 14);
      ctx.fillStyle = '#fef08a';
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, -1 + bob);
    } else if (wf.kind === 'fish_ring') {
      // Animated jumping fish & expanding surface ripples!
      const cyc = (time * 0.85 + wf.x * 0.01) % 2.4;
      if (cyc < 1.3) {
        const p = cyc / 1.3;
        ctx.strokeStyle = `rgba(224, 242, 254, ${(0.65 * (1 - p)).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 6 + p * 22, 3 + p * 12, 0, 0, TAU);
        ctx.stroke();
        if (p < 0.55) {
          const arcY = -Math.sin((p / 0.55) * Math.PI) * 16;
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.ellipse((p - 0.25) * 18, arcY, 5.5, 2.3, -0.35 + p * 1.2, 0, TAU);
          ctx.fill();
        }
      }
    } else if (wf.kind === 'islet') {
      // Tiny scenic mossy sea rock islet with sea foam
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.34)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 2, wf.r + 4 + Math.sin(time * 2 + wf.x) * 2, wf.r * 0.62 + 3, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.ellipse(0, 0, wf.r, wf.r * 0.58, 0.15, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.ellipse(-4, -5, wf.r * 0.65, wf.r * 0.36, -0.1, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#3f6212';
      ctx.beginPath();
      ctx.ellipse(6, -6, wf.r * 0.34, wf.r * 0.2, 0, 0, TAU);
      ctx.fill();
    } else if (wf.kind === 'lighthouse') {
      // Rocky beacon base + white/red coastal lighthouse with sweeping spotlight beam!
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(0, 4, 26, 15, 0, 0, TAU);
      ctx.fill();
      // Rotating light beam
      const beamA = time * 1.15 + wf.x * 0.01;
      ctx.save();
      ctx.translate(0, -34);
      ctx.rotate(beamA);
      const grad = ctx.createLinearGradient(0, 0, 140, 0);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(140, -24);
      ctx.lineTo(140, 24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Tower
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-8, -32, 16, 34);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-8, -22, 16, 9);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-9, -37, 18, 6);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, -34, 4, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  }
}

