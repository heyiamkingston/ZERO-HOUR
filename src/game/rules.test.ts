import test from 'node:test';
import assert from 'node:assert/strict';
import {
  boatCollide,
  COAST_BUFFER,
  countDeadEndRoadNodes,
  edgeH,
  edgeV,
  findNearestShoreMooring,
  generateCityWorld,
  isInsideSecretAirportZone,
  isRestrictedZone,
  isSolidPoint,
  isWaterPoint,
  NX,
  NY,
  raycastInteriorWalls,
  raycastWalls,
  stepBridgeAndFlyoverElevation,
  WORLD_H,
  WORLD_W,
  worldCollide
} from './world';
import { searchVeyraBrowser } from './browser';
import { MISSIONS } from './data/missions';
import { SIDE_MISSIONS } from './data/sideMissions';
import { GARAGE_MODS, PAINT_SWATCHES, VEHICLE_MODELS } from './data/vehicles';
import { CHARACTERS } from './data/characters';
import { getInteriorForPoi, INTERIORS } from './data/interiors';
import {
  getAnimalHurtSfxKind,
  getEnemyShotSfxKind,
  getVehicleEngineProfile,
  getWeaponSfxKind,
  VEHICLE_ENGINE_CONFIGS
} from './audioProfiles';
import {
  addWantedHeat,
  applyChoiceEffects,
  canDisplayHeldWeapon,
  computeBikeCrashLaunch,
  computeOverallProgressPct,
  computeSpeechBalloonPosition,
  computeTaxiFare,
  consumeVehicleFuel,
  createInitialStoryState,
  decayWantedHeat,
  evaluateHiddenWantedStars,
  getPhoneContacts,
  getVisibleCharacters,
  isOutsideVisibleViewport,
  nextWeatherKind,
  planPostTalkScene,
  POLICE_REACH_SECONDS,
  pushOutVehicleOBB,
  resolveContactPhoneCall,
  resolveMissionDialogueSpeaker,
  resolvePoliceInvestigationVerdict,
  restartActiveMissionAtCheckpoint,
  restartActiveMissionFromStart,
  revealCharacterIds,
  wantedStarsFromHeat,
  WEAPON_BY_ID,
  WEAPONS,
  WITNESS_CALL_SECONDS
} from './rules';

test('5x bigger 138x144 archipelago world includes Silverbrook River, ponds, lush forests, hidden Haunted House, Fort Morrow, and isolated Sector-0', () => {
  const world = generateCityWorld(424242);

  assert.equal(NX, 138);
  assert.equal(NY, 144);
  assert.ok(WORLD_W >= 65000 && WORLD_H >= 68000, '5x expanded organic world must span ~69,000 x 72,000 px');
  assert.equal(COAST_BUFFER, 96, 'COAST_BUFFER must separate water from roads with promenade + sand beach');

  // Natural features: Silverbrook River, lush forests, scenic ponds
  assert.ok(world.riverCount >= 80, `Expected winding Silverbrook River (>= 80 cells), got ${world.riverCount}`);
  assert.ok(world.forestCount >= 200, `Expected lush forests (>= 200 cells), got ${world.forestCount}`);
  assert.ok(world.ponds.length >= 6, `Expected >= 6 scenic ponds, got ${world.ponds.length}`);

  // Hidden Haunted House tucked inside Misty Hollow Woods
  assert.ok(world.hauntedHouse, 'Hidden Haunted House layout must exist');
  assert.equal(world.hauntedHouse.discovered, false, 'Haunted House must start undiscovered');
  const hauntedPoi = world.pois.find((p) => p.id === 'haunted_house');
  assert.ok(hauntedPoi && hauntedPoi.type === 'haunted', 'Haunted House POI must exist');
  assert.equal(hauntedPoi.hidden, true, 'Haunted House POI must start hidden from map and radar');
  const hauntedInterior = getInteriorForPoi('haunted_house', 'haunted', 'Blackwood Hollow Manor');
  assert.ok(hauntedInterior && hauntedInterior.id === 'haunted_house', 'Haunted House must have a custom enterable interior');

  // Verify all 12 expanded locations exist in world.locPos
  const newLocations = [
    'airport',
    'casino',
    'racetrack',
    'quarry',
    'beachclub',
    'observatory',
    'container_port',
    'ironwood',
    'hospital_coast',
    'prison',
    'nightclub',
    'customs_east'
  ];
  for (const locId of newLocations) {
    assert.ok(world.locPos[locId], `Expected new location "${locId}" in world.locPos`);
  }
  assert.ok(world.airportRunway && world.airportRunway.w > 800, 'Veyra International Airport runway must exist');
  assert.ok(world.prisonBounds && world.prisonBounds.w > 400, 'Blackwater Penitentiary compound must exist');

  // Varied road widths
  const uniqueWidths = new Set([...world.roadWX, ...world.roadWY]);
  assert.ok(uniqueWidths.size >= 6, `Expected varied road widths, got ${uniqueWidths.size}`);

  // Non-rectangular buildings
  let nonRectCount = 0;
  for (const bl of world.blocks) {
    if (bl.water || bl.park || bl.forest) continue;
    for (const b of bl.bs) {
      if (b.shape !== 'rect' && b.parts.length >= 2) nonRectCount++;
    }
  }
  assert.ok(nonRectCount > 30, `Expected many non-rectangular buildings, found ${nonRectCount}`);

  // Core + Restricted compounds
  assert.ok(world.pois.find((p) => p.id === 'police' && p.type === 'police'));
  assert.ok(world.pois.find((p) => p.id === 'military' && p.type === 'military'));
  assert.ok(world.pois.find((p) => p.id === 'military_armory' && p.type === 'military'));
  assert.ok(world.pois.find((p) => p.id === 'player_garage' && p.type === 'garage_home'));
  assert.ok(world.pois.find((p) => p.id === 'alien_citadel' && p.type === 'alien_citadel'));

  const milBlocks = world.blocks.filter((bl) => bl.compound === 'military');
  assert.equal(milBlocks.length, 130, `Expected 13x10 = 130 military compound blocks, got ${milBlocks.length}`);
  assert.equal(world.fortLayout.layers.length, 5, 'Fort Morrow must have 5 security layers');
  assert.ok(world.fortLayout.mainGate.w > 0, 'Fort Morrow must have ONE South Main Gate');
  assert.ok(world.fortLayout.perimeterWalls.length >= 5, 'Fort Morrow must have solid perimeter blast walls');
  assert.ok(world.fortLayout.dividerWalls.length >= 8, 'Fort Morrow must have 4 internal layer divider walls');

  // Tanks & Fuel Tankers inside Fort Morrow
  const tanks = world.fortLayout.tankSpawns.filter((s) => s.model === 'tank');
  const tankers = world.fortLayout.tankSpawns.filter((s) => s.model === 'tanker');
  assert.ok(tanks.length >= 4, `Expected >= 4 Battle Tanks in Fort Morrow, got ${tanks.length}`);
  assert.ok(tankers.length >= 4, `Expected >= 4 Fuel Tankers in Fort Morrow, got ${tankers.length}`);

  // Crates, beaches, tunnels, hidden places
  assert.ok(world.militaryCrates.length >= 12, `Expected >= 12 Fort Morrow crates, got ${world.militaryCrates.length}`);
  assert.ok(world.militaryCrates.some((c) => c.weaponId === 'mil_rail'), 'Fort Morrow Layer 5 must hold X-7 Railgun');
  assert.ok(world.militaryCrates.some((c) => c.surpriseKind === 'gold'), 'Fort Morrow must include surprising loot crates');
  assert.ok(world.beaches.length >= 40, `Expected wide golden beaches on coastlines, got ${world.beaches.length}`);
  assert.ok(world.supplyCrates.length >= 12, `Expected >= 12 city supply crates, got ${world.supplyCrates.length}`);
  assert.ok(world.tunnels.length >= 4, `Expected >= 4 underground tunnel entrances, got ${world.tunnels.length}`);
  assert.ok(world.hiddenPlaces.length >= 7, `Expected >= 7 hidden places (including Haunted House), got ${world.hiddenPlaces.length}`);

  // Isolated Sector-0 Alien Island: ZERO bridges touch its bounds
  const ab = world.alienIsland.bounds;
  for (const br of world.bridges) {
    const overlapsAlien =
      br.x < ab.x + ab.w + 300 &&
      br.x + br.w > ab.x - 300 &&
      br.y < ab.y + ab.h + 300 &&
      br.y + br.h > ab.y - 300;
    assert.equal(overlapsAlien, false, `Bridge ${br.id} must NOT connect to isolated Sector-0 Alien Island`);
  }
});

test('isRestrictedZone strictly blocks Fort Morrow, Sector-0, VPD HQ, and Blackwater Prison while allowing public landmarks', () => {
  const world = generateCityWorld(424242);

  const fortPt = {
    x: world.fortLayout.bounds.x + world.fortLayout.bounds.w * 0.5,
    y: world.fortLayout.bounds.y + world.fortLayout.bounds.h * 0.5
  };
  assert.equal(isRestrictedZone(world, fortPt.x, fortPt.y).restricted, true, 'Fort Morrow must be restricted');

  const alienPt = {
    x: world.alienIsland.bounds.x + world.alienIsland.bounds.w * 0.5,
    y: world.alienIsland.bounds.y + world.alienIsland.bounds.h * 0.5
  };
  assert.equal(isRestrictedZone(world, alienPt.x, alienPt.y).restricted, true, 'Sector-0 must be restricted');

  const vpd = world.locPos.police;
  assert.equal(isRestrictedZone(world, vpd.x, vpd.y).restricted, true, 'VPD HQ must be restricted');

  const prison = world.locPos.prison;
  assert.equal(isRestrictedZone(world, prison.x, prison.y).restricted, true, 'Blackwater Prison must be restricted');

  const mira = world.locPos.mira;
  assert.equal(isRestrictedZone(world, mira.x, mira.y).restricted, false, 'Vale Repairs must be public');

  const casino = world.locPos.casino;
  assert.equal(isRestrictedZone(world, casino.x, casino.y).restricted, false, 'Azure Crown Casino must be public');
});

test('walls strictly stop all bullets outdoors (buildings & fort walls) and indoors (room walls & solid interior props)', () => {
  const world = generateCityWorld(424242);

  // Exterior Fort Morrow blast wall stops bullet raycast
  const wall = world.fortLayout.perimeterWalls[0];
  assert.ok(wall, 'Fort Morrow perimeter wall must exist');
  const cx = wall.x + wall.w * 0.5;
  const cy = wall.y + wall.h * 0.5;
  const hitWall = raycastWalls(world, cx, wall.y - 120, cx, wall.y + wall.h + 120);
  assert.equal(hitWall.hit, true, 'Exterior blast wall must stop bullets');
  assert.ok(hitWall.y <= cy + 4, 'Bullet must stop at or before the exterior wall face');

  // Interior walls AND solid interior props stop bullets
  const casinoPoi = world.pois.find((p) => p.id === 'casino')!;
  const interior = getInteriorForPoi(casinoPoi.id, casinoPoi.type, casinoPoi.name);
  assert.ok(interior && interior.walls.length > 0 && interior.props.length > 0);
  const iw = interior.walls[0];
  const hitIntWall = raycastInteriorWalls(
    interior,
    iw.x + iw.w * 0.5,
    iw.y - 80,
    iw.x + iw.w * 0.5,
    iw.y + iw.h + 80
  );
  assert.equal(hitIntWall.hit, true, 'Interior structural wall must stop bullets');

  const solidProp = interior.props.find((p) => p.solid);
  assert.ok(solidProp, 'Casino interior must contain solid props');
  const hitProp = raycastInteriorWalls(
    interior,
    solidProp.x - 40,
    solidProp.y + solidProp.h * 0.5,
    solidProp.x + solidProp.w + 40,
    solidProp.y + solidProp.h * 0.5
  );
  assert.equal(hitProp.hit, true, 'Solid interior cover/props must also stop bullets');
});

test('2-way ramp-only bridges & flyovers let boats sail underneath and prevent side entry', () => {
  const world = generateCityWorld(424242);
  const br = world.bridges.find((b) => b.axis === 'h') || world.bridges[0];
  assert.ok(br, 'At least one bridge must exist');

  const boatEnt = { x: br.x + br.w * 0.5, y: br.y + br.h * 0.5, elevated: true };
  stepBridgeAndFlyoverElevation(world, boatEnt, 18, true);
  assert.equal(boatEnt.elevated, false, 'Boats must sail UNDER bridges (elevated=false)');

  const fo = world.flyovers.find((f) => f.axis === 'h') || world.flyovers[0];
  assert.ok(fo, 'At least one flyover must exist');
  const sideEnt = { x: fo.x + fo.w * 0.5, y: fo.y + fo.h * 0.5, elevated: false };
  stepBridgeAndFlyoverElevation(world, sideEnt, 16, false);
  assert.equal(sideEnt.elevated, false, 'Ground vehicle crossing under a flyover mid-span stays underneath');

  const rampEnt = {
    x: fo.axis === 'h' ? fo.x + 28 : fo.x + fo.w * 0.5,
    y: fo.axis === 'h' ? fo.y + fo.h * 0.5 : fo.y + 28,
    elevated: false
  };
  stepBridgeAndFlyoverElevation(world, rampEnt, 16, false);
  assert.equal(rampEnt.elevated, true, 'Ground vehicle entering from end ramp must elevate onto deck');

  const railEnt = {
    x: fo.axis === 'h' ? fo.x + fo.w * 0.5 : fo.x - 2,
    y: fo.axis === 'h' ? fo.y - 2 : fo.y + fo.h * 0.5,
    elevated: true
  };
  const railRes = stepBridgeAndFlyoverElevation(world, railEnt, 16, false);
  assert.equal(railEnt.elevated, true);
  assert.ok(railRes.hitRail, 'Mid-span guardrails must keep elevated cars on the deck');
});

test('progressive wanted heat system is harder to rise on minor hits and decays smoothly', () => {
  let heat = 0;
  heat = addWantedHeat(heat, 28).heatPts;
  assert.equal(wantedStarsFromHeat(heat), 0, 'Minor bump must not immediately trigger a wanted star');

  heat = addWantedHeat(heat, 80).heatPts;
  assert.equal(wantedStarsFromHeat(heat), 1, 'Heat >= 100 reaches 1 star');

  heat = addWantedHeat(heat, 950).heatPts;
  assert.equal(wantedStarsFromHeat(heat), 5, 'High heat caps at 5 stars');

  const decayed = decayWantedHeat(heat, false, 10).heatPts;
  assert.ok(decayed < heat, 'Heat must decay when evading police');
});

test('63 episodes span all 7 chapters (exact 9 per chapter) with zero uses of the word "twist"', () => {
  assert.equal(MISSIONS.length, 63, 'Expanded campaign has 63 multi-stage Episode Missions (9 per chapter)');

  for (let chap = 0; chap < 7; chap++) {
    const inChap = MISSIONS.filter((m) => m.chap === chap);
    assert.equal(inChap.length, 9, `Chapter ${chap + 1} must have exactly 9 missions, got ${inChap.length}`);
  }

  for (let i = 0; i < MISSIONS.length; i++) {
    assert.equal(MISSIONS[i].num, i + 1, `Mission index ${i} must have sequential num ${i + 1}`);
  }

  for (const m of MISSIONS) {
    assert.ok(m.hiddenCheckpoint && m.hiddenCheckpoint.id, `Mission ${m.id} must have a hidden checkpoint`);
    const serialized = JSON.stringify(m).toLowerCase();
    assert.equal(/\btwist\b/.test(serialized), false, `Mission ${m.id} must not contain the word "twist"`);
  }
});

test('27 characters remain hidden until revealed in story progression and phone contacts exclude Arin', () => {
  const story = createInitialStoryState();
  const initialVisible = getVisibleCharacters(story);
  assert.deepEqual(
    initialVisible.map((c) => c.id),
    ['arin', 'mira', 'rook']
  );
  const contacts = getPhoneContacts(story);
  assert.equal(contacts.some((c) => c.id === 'arin'), false);
  assert.equal(CHARACTERS.length, 27, 'Expanded cast has 27 characters');

  const added = revealCharacterIds(story, ['niko', 'mira', 'leena']);
  assert.deepEqual(added, ['niko', 'leena']);
  assert.equal(getVisibleCharacters(story).length, 5);
});

test('strict gun visibility, 4 Fort Morrow military firearms, and Sector-0 Floor 5 X-99 Laser Cannon', () => {
  const milWeapons = WEAPONS.filter((w) => w.militaryOnly);
  assert.deepEqual(
    milWeapons.map((w) => w.id),
    ['mil_carbine', 'mil_lmg', 'mil_amr', 'mil_rail']
  );

  const laser = WEAPON_BY_ID.alien_laser;
  assert.ok(laser && laser.alienOnly && laser.laser, 'X-99 Hyperion Laser Cannon must exist as alienOnly laser');
  assert.ok(laser.dmg >= 140, 'X-99 Hyperion Laser Cannon must be the most powerful firearm');

  assert.equal(canDisplayHeldWeapon(WEAPON_BY_ID.fists, { fists: true, pistol: true }), false);
  assert.equal(canDisplayHeldWeapon(WEAPON_BY_ID.mil_amr, { fists: true, pistol: true }), false);
  assert.equal(canDisplayHeldWeapon(WEAPON_BY_ID.pistol, { fists: true, pistol: true }), true);
  assert.equal(canDisplayHeldWeapon(WEAPON_BY_ID.alien_laser, { fists: true, alien_laser: true }), true);
});

test('GTA-style mission checkpoint retry resets current wave while preserving earlier steps', () => {
  const active = {
    def: MISSIONS[0],
    isStory: true,
    stepIndex: 4,
    checkpointStepIndex: 4,
    kills: 10,
    needKills: 15,
    timeLeft: 12,
    attempts: 0,
    hiddenFoundThisRun: false
  };

  const atCheckpoint = restartActiveMissionAtCheckpoint(active);
  assert.equal(atCheckpoint.stepIndex, 4);
  assert.equal(atCheckpoint.kills, 0);
  assert.equal(atCheckpoint.attempts, 1);

  const fullRestart = restartActiveMissionFromStart(atCheckpoint);
  assert.equal(fullRestart.stepIndex, 0);
  assert.equal(fullRestart.checkpointStepIndex, 0);
});

test('vehicle catalog includes 12 new rides, 10 garage mods, 12 paints, tank, tanker, bikes, and boats', () => {
  const list = Object.values(VEHICLE_MODELS);
  assert.ok(list.length >= 30, `Expected >= 30 vehicle models, got ${list.length}`);
  assert.ok(VEHICLE_MODELS.hyperion && VEHICLE_MODELS.hyperion.shape === 'hypercar');
  assert.ok(VEHICLE_MODELS.yacht && VEHICLE_MODELS.yacht.shape === 'yacht');
  assert.ok(VEHICLE_MODELS.jetski && VEHICLE_MODELS.jetski.shape === 'jetski');
  assert.ok(VEHICLE_MODELS.tank && VEHICLE_MODELS.tank.military, 'Battle Tank model must exist');
  assert.ok(VEHICLE_MODELS.tanker && VEHICLE_MODELS.tanker.military, 'Fuel Tanker model must exist');
  assert.equal(GARAGE_MODS.length, 10, 'Expected 10 vehicle modification categories');
  assert.equal(PAINT_SWATCHES.length, 12, 'Expected 12 paint swatches');
  assert.ok(list.filter((v) => v.isBike).length >= 5);
  assert.ok(list.filter((v) => v.isBoat).length >= 6);

  assert.notEqual(nextWeatherKind('Clear', 0.5), 'Clear');
  const shortFare = computeTaxiFare(500);
  const longFare = computeTaxiFare(15000);
  assert.ok(shortFare >= 18 && longFare > shortFare && longFare <= 75);
});

test('choice effects and overall progress calculation work deterministically', () => {
  const story = createInitialStoryState();
  const summary = applyChoiceEffects(story, 'ev+2,fv+1,civ-1,end:open+3');
  assert.equal(story.ev, 2);
  assert.equal(story.rep.fv, 1);
  assert.equal(story.civ, 4);
  assert.equal(story.end.open, 3);
  assert.ok(summary.length >= 3);

  story.completedMissions.push(MISSIONS[0].id, MISSIONS[1].id);
  story.foundCheckpoints.push(MISSIONS[0].hiddenCheckpoint.id);
  const pct = computeOverallProgressPct(story, 2);
  assert.ok(pct > 0 && pct < 100);
});

test('14 side contracts span new locations and include all 6 new contract kinds with valid world locIds', () => {
  const world = generateCityWorld(424242);
  assert.equal(SIDE_MISSIONS.length, 14, 'Expected 14 side contracts across Veyra');

  const expectedNewKinds = [
    'casino_vip',
    'apex_time_trial',
    'airport_contraband',
    'crimson_bouncer',
    'observatory_signal',
    'alien_boss_bounty'
  ];
  for (const kind of expectedNewKinds) {
    assert.ok(
      SIDE_MISSIONS.some((sm) => sm.kind === kind),
      `Expected side contract kind "${kind}" to exist`
    );
  }

  const seenIds = new Set<string>();
  for (const sm of SIDE_MISSIONS) {
    assert.equal(seenIds.has(sm.id), false, `Duplicate side contract id "${sm.id}"`);
    seenIds.add(sm.id);
    assert.ok(world.locPos[sm.locId], `Side contract "${sm.id}" locId "${sm.locId}" must exist in world.locPos`);
    assert.ok(sm.reward > 0, `Side contract "${sm.id}" must have positive cash reward`);
  }
});

test('VeyraNet Phone Browser returns boat hourly rentals, purchase prices, live docks, and car options', () => {
  const world = generateCityWorld(424242);
  const ctx = {
    playerX: world.locPos.mira.x,
    playerY: world.locPos.mira.y,
    cash: 15000,
    worldMinutes: 1200,
    pois: world.pois,
    ponds: world.ponds,
    ownedCars: ['mako'],
    ownedBoats: [],
    carRental: null,
    boatRental: null,
    myCarPos: { x: world.locPos.mira.x + 80, y: world.locPos.mira.y, name: 'Mako GT' },
    myBoatPos: null
  };

  const boatRes = searchVeyraBrowser('boat', ctx);
  const rentSec = boatRes.sections.find((s) => s.id === 'boat_rentals');
  const buySec = boatRes.sections.find((s) => s.id === 'boat_buy');
  const locSec = boatRes.sections.find((s) => s.id === 'boat_locations');
  assert.ok(rentSec && rentSec.items.length >= 4, 'Boat search must show hourly rental offers');
  assert.ok(rentSec.items[0].priceLabel.includes('/hr'), 'Boat rentals must show per-hour pricing');
  assert.ok(buySec && buySec.items.length >= 4, 'Boat search must show permanent purchase prices');
  assert.ok(locSec && locSec.items.length >= 2, 'Boat search must show where boats are docked');

  const carRes = searchVeyraBrowser('car', ctx);
  assert.ok(carRes.sections.some((s) => s.id === 'car_rentals'), 'Car search must include hourly car rentals');
  assert.ok(carRes.sections.some((s) => s.id === 'car_buy'), 'Car search must include car purchases');
});

test('irregular roads reduce road count by >= 20%, airport tarmac is huge & unobstructed, ponds never push players, and UnderCity is expanded', () => {
  const world = generateCityWorld(424242);

  // 1. Irregular road count must be reduced by >= 20% compared to legacy dense c%3===0/r%3===0 grid
  let vRoads = 0;
  let hRoads = 0;
  for (let j = 0; j < NY; j++) {
    for (let i = 0; i < NX; i++) {
      if (edgeV(world, i, j)) vRoads++;
      if (edgeH(world, i, j)) hRoads++;
    }
  }
  const legacyGridEstimate = Math.floor(NX / 3) * NY + Math.floor(NY / 3) * NX; // ~13,248 segments
  const actualRoadSegments = vRoads + hRoads;
  assert.ok(
    actualRoadSegments < legacyGridEstimate * 0.78,
    `Expected >= 22% fewer road segments than legacy uniform grid (${legacyGridEstimate}), got ${actualRoadSegments}`
  );

  // 2. Massive unobstructed Veyra International Airport tarmac + runway
  assert.ok(world.airportBounds && world.airportBounds.w >= 4800 && world.airportBounds.h >= 2400, 'Airport compound must be large');
  assert.ok(world.airportRunway && world.airportRunway.w >= 3800, 'Airport runway must be expansive');
  const airportBlocks = world.blocks.filter((bl) => bl.compound === 'airport');
  assert.ok(airportBlocks.length >= 60, `Expected >= 60 airport compound blocks, got ${airportBlocks.length}`);
  for (const bl of airportBlocks) {
    assert.equal(bl.water, false, 'Airport tarmac block must never be water');
    assert.equal(bl.trees.length, 0, 'Airport tarmac block must have zero trees');
  }

  // 3. Push-free ponds: standing inside any pond must NOT push player back out
  for (const pn of world.ponds) {
    const ent = { x: pn.x, y: pn.y };
    worldCollide(world, ent, 12);
    const drift = Math.hypot(ent.x - pn.x, ent.y - pn.y);
    assert.ok(drift < 1, `Pond "${pn.name}" must not push player out (drifted ${drift.toFixed(1)}px)`);
  }

  // 4. Expanded subterranean Veyra UnderCity
  const underCity = getInteriorForPoi('tunnel_west', 'tunnel', 'Veyra UnderCity');
  assert.ok(underCity && underCity.w >= 2000 && underCity.h >= 1400, 'Veyra UnderCity must be a massive subterranean city');
  assert.ok(underCity.ambientNpcs && underCity.ambientNpcs.length >= 5, 'Veyra UnderCity must be populated with subterranean citizens & vendors');
});

test('findNearestShoreMooring always places My Boat right at a reachable, walkable shoreline within boarding distance', () => {
  const world = generateCityWorld(424242);
  const testOrigins = [
    world.startPos,
    world.locPos.mira,
    world.locPos.airport,
    world.locPos.casino,
    world.locPos.marina
  ];
  for (const origin of testOrigins) {
    assert.ok(origin, 'Test origin must exist');
    const spot = findNearestShoreMooring(world, origin.x, origin.y);
    // Boat sits in water and does not get shoved away by boatCollide
    assert.equal(isWaterPoint(world, spot.boatX, spot.boatY), true, 'Moored boat must float in water');
    const boatProbe = { x: spot.boatX, y: spot.boatY };
    boatCollide(world, boatProbe, 17);
    assert.ok(
      Math.hypot(boatProbe.x - spot.boatX, boatProbe.y - spot.boatY) < 4,
      'Moored boat must not be pushed offshore by land collision'
    );
    // Shore boarding spot sits on walkable, non-restricted dry land
    assert.equal(isWaterPoint(world, spot.shoreX, spot.shoreY), false, 'Shoreline spot must be dry land');
    assert.equal(isSolidPoint(world, spot.shoreX, spot.shoreY), false, 'Shoreline spot must not be inside a building');
    assert.equal(isRestrictedZone(world, spot.shoreX, spot.shoreY).restricted, false, 'Shoreline spot must not be restricted');
    const playerProbe = { x: spot.shoreX, y: spot.shoreY };
    worldCollide(world, playerProbe, 7.5);
    const reachDist = Math.hypot(boatProbe.x - playerProbe.x, boatProbe.y - playerProbe.y);
    assert.ok(
      reachDist <= 85,
      `Moored boat must be easily reachable from shoreline (<= 85px, boarding reach is 135px), got ${reachDist.toFixed(1)}px`
    );
  }
});

test('zero dead-end roads, naturally curved roads, and fortified secret airport perimeter + 2-floor terminal', () => {
  const world = generateCityWorld(424242);

  // Zero dead-ends across the entire road network
  const deadEnds = countDeadEndRoadNodes(world);
  assert.equal(deadEnds, 0, `Expected ZERO dead-end road nodes across Veyra, found ${deadEnds}`);

  // Sweeping naturally curved roads
  assert.ok(world.curvedRoads.length >= 6, `Expected >= 6 curved road segments, got ${world.curvedRoads.length}`);
  for (const cr of world.curvedRoads) {
    assert.ok(cr.width >= 32, 'Curved road width must be drivable');
  }

  // Secret fortified airport perimeter & watchtowers
  assert.ok(world.airportFenceWalls.length >= 4, 'Secret airport perimeter must have security fence walls');
  assert.ok(world.airportWatchtowers.length >= 4, 'Secret airport must have >= 4 watchtowers with searchlights');
  const apCenterX = world.airportBounds.x + world.airportBounds.w * 0.5;
  const apCenterY = world.airportBounds.y + world.airportBounds.h * 0.5;
  assert.equal(isInsideSecretAirportZone(world, apCenterX, apCenterY), true, 'Airport interior must be detected as secret airport zone');
  assert.equal(isInsideSecretAirportZone(world, world.locPos.mira.x, world.locPos.mira.y), false, 'Public city district must not trigger secret airport zone');

  // Massive 2-floor Airport interior linked by escalators/stairs & equipped with security cameras
  const ap1 = INTERIORS.airport;
  const ap2 = INTERIORS.airport_f2;
  assert.ok(ap1 && ap1.w >= 1500 && ap1.h >= 900, 'Airport Floor 1 must be a large-scale terminal');
  assert.ok(ap2 && ap2.w >= 1500 && ap2.h >= 900, 'Airport Floor 2 must be a large-scale upper concourse');
  assert.ok(ap1.cameras && ap1.cameras.length >= 2, 'Airport Floor 1 must have live security cameras');
  assert.ok(ap2.cameras && ap2.cameras.length >= 2, 'Airport Floor 2 must have live security cameras');
  assert.ok(
    ap1.props.some((p) => p.action === 'interior_stairs' && p.targetInteriorId === 'airport_f2'),
    'Airport Floor 1 must have stairs/escalator leading to Floor 2'
  );
  assert.ok(
    ap2.props.some((p) => p.action === 'interior_stairs' && p.targetInteriorId === 'airport'),
    'Airport Floor 2 must have stairs/escalator returning to Floor 1'
  );
});

test('hidden 7-star wanted progression (0.5★ fight, 1★ murder/same-car/indoor, 2★ flee, +0.5★ per cop to 3★, 4★..7★ milestones), offscreen spawn rule, and phone call-and-response', () => {
  assert.equal(WITNESS_CALL_SECONDS, 5.0);
  assert.equal(POLICE_REACH_SECONDS, 5.0);

  // 0.5★ street fight direct
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 0, event: 'fight_witnessed', burnedCars: 0, copsKilled: 0 }),
    0.5
  );
  // 1★ confirmed murder, same-car kill, or indoor security alarm
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 0, event: 'murder_confirmed', burnedCars: 0, copsKilled: 0 }),
    1
  );
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 0, event: 'same_car_kill', burnedCars: 0, copsKilled: 0 }),
    1
  );
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 0, event: 'indoor_alarm', burnedCars: 0, copsKilled: 0 }),
    1
  );
  // 2★ fleeing police during active investigation
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 0.5, event: 'fled_investigation', burnedCars: 0, copsKilled: 0 }),
    2
  );
  // +0.5★ per police officer killed up to 3.0★
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 1, event: 'cop_killed', burnedCars: 0, copsKilled: 1 }),
    1.5
  );
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 2.5, event: 'cop_killed', burnedCars: 0, copsKilled: 4 }),
    3
  );
  // 4★..7★ hidden milestones (10/20/30/40 police killed OR 5/10/15/20 police cars burned)
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 3, event: 'cop_killed', burnedCars: 0, copsKilled: 10 }),
    4
  );
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 3, event: 'police_car_burned', burnedCars: 5, burnedPoliceCars: 5, copsKilled: 0 }),
    4
  );
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 4, event: 'cop_killed', burnedCars: 0, copsKilled: 20 }),
    5
  );
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 5, event: 'cop_killed', burnedCars: 0, copsKilled: 30 }),
    6
  );
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 6, event: 'cop_killed', burnedCars: 0, copsKilled: 40 }),
    7
  );
  assert.equal(
    evaluateHiddenWantedStars({ currentStars: 6, event: 'police_car_burned', burnedCars: 20, burnedPoliceCars: 20, copsKilled: 0 }),
    7
  );

  // Offscreen-only spawning check
  assert.equal(isOutsideVisibleViewport(1000, 1000, 1000, 1000, 1440, 900, 1.0, 160), false);
  assert.equal(isOutsideVisibleViewport(1600, 1000, 1000, 1000, 1440, 900, 1.0, 160), false);
  assert.equal(isOutsideVisibleViewport(2100, 1000, 1000, 1000, 1440, 900, 1.0, 160), true);

  // Phone call-and-response returns answered/missed + reply + main/side mission offers
  const story = createInitialStoryState();
  const miraCall = resolveContactPhoneCall({
    contactId: 'mira',
    story,
    activeMission: MISSIONS[0],
    pendingReportTo: null,
    completedSides: {},
    callCount: 0
  });
  assert.equal(miraCall.answered, true, 'Primary contact Mira must answer when called');
  assert.ok(miraCall.replyText.length > 12, 'Answered call must provide a natural spoken reply');
  assert.ok(miraCall.mainMission && miraCall.mainMission.id === MISSIONS[0].id, 'Mira call should surface active Main Mission');
  assert.ok(miraCall.sideMission && miraCall.sideMission.reward > 0, 'Mira call should offer an available Side Mission');

  // Non-mission contact occasionally goes to voicemail (deterministic hash === 3)
  let sawMissed = false;
  let sawAnswered = false;
  for (let i = 0; i < 6; i++) {
    const res = resolveContactPhoneCall({
      contactId: 'rook',
      story,
      activeMission: null,
      pendingReportTo: null,
      completedSides: {},
      callCount: i
    });
    if (res.answered) sawAnswered = true;
    else sawMissed = true;
  }
  assert.equal(sawAnswered, true, 'Ambient contact should sometimes answer');
  assert.equal(sawMissed, true, 'Ambient contact should sometimes go to voicemail');
});

test('mission speech balloons anchor above speaker, clamp cleanly to viewport edges, and swap between NPC and Arin', () => {
  // Normal center speaker -> balloon sits directly above speaker's head with downward tail
  const center = computeSpeechBalloonPosition(640, 420, 360, 140, 1280, 720);
  assert.equal(center.flippedBelow, false);
  assert.ok(center.top + 140 < 420, 'Balloon should appear above speaker head');
  assert.equal(center.left + center.tailOffsetX, 640, 'Balloon tail must point straight at speaker X');

  // Near left edge -> balloon clamps to margin while tail still tracks speaker
  const leftEdge = computeSpeechBalloonPosition(60, 400, 360, 140, 1280, 720);
  assert.equal(leftEdge.left, 16);
  assert.equal(leftEdge.left + leftEdge.tailOffsetX, 60);

  // Near top edge -> balloon flips below speaker with upward tail so it never clips off-screen
  const topEdge = computeSpeechBalloonPosition(640, 70, 360, 160, 1280, 720);
  assert.equal(topEdge.flippedBelow, true);
  assert.ok(topEdge.top > 70, 'Balloon should flip cleanly below speaker when near top edge');

  // Dialogue speaker resolution swaps seamlessly between Mission NPC and Arin on choices
  const lineWithChoice = {
    speakerId: 'niko',
    speakerName: 'Niko Sen',
    text: 'Keep your head down, Arin.',
    choices: [
      {
        label: 'Press him for proof',
        arinLine: 'Show me the dispatch log right now.',
        replySpeakerId: 'niko',
        replySpeakerName: 'Niko Sen',
        replyText: 'Dropped it by the turnstile—grab it fast.'
      }
    ]
  };
  const step0 = resolveMissionDialogueSpeaker(lineWithChoice, 'none', null);
  assert.equal(step0.anchorSpeakerId, 'niko');
  assert.equal(step0.hasPendingChoices, true);

  const step1 = resolveMissionDialogueSpeaker(lineWithChoice, 'arin', lineWithChoice.choices[0]);
  assert.equal(step1.anchorSpeakerId, 'arin');
  assert.equal(step1.speakerName, 'Arin Vale');
  assert.equal(step1.hasPendingChoices, false);

  const step2 = resolveMissionDialogueSpeaker(lineWithChoice, 'reply', lineWithChoice.choices[0]);
  assert.equal(step2.anchorSpeakerId, 'niko');
  assert.equal(step2.text, 'Dropped it by the turnstile—grab it fast.');
});

test('post-talk character scenes prevent abrupt disappearance across indoor drop, resident linger, indoor exit, and street departure', () => {
  const nikoDrop = planPostTalkScene({
    charId: 'niko',
    indoor: true,
    interiorId: 'northgate',
    nextStepType: 'paper',
    sameInteriorNext: true
  });
  assert.equal(nikoDrop.kind, 'drop_and_exit');
  assert.ok(nikoDrop.speed > 50 && nikoDrop.partingLine.length > 10);

  const miraLinger = planPostTalkScene({
    charId: 'mira',
    indoor: true,
    interiorId: 'mira',
    nextStepType: 'drive',
    sameInteriorNext: false
  });
  assert.equal(miraLinger.kind, 'linger_work');
  assert.equal(miraLinger.shouldDespawnAtDoor, false);

  const indoorGuest = planPostTalkScene({
    charId: 'niko',
    indoor: true,
    interiorId: 'northgate',
    nextStepType: 'phone',
    sameInteriorNext: false
  });
  assert.equal(indoorGuest.kind, 'walk_to_exit');
  assert.equal(indoorGuest.shouldDespawnAtDoor, true);

  const streetAlly = planPostTalkScene({
    charId: 'rook',
    indoor: false,
    nextStepType: 'chase',
    sameInteriorNext: false
  });
  assert.equal(streetAlly.kind, 'street_depart');
  assert.equal(streetAlly.shouldDespawnAtDoor, false);
});

test('distinct sound profiles cover every weapon, vehicle class, animal species, police, bosses, and aliens', () => {
  // 1. Every single weapon in WEAPONS has its own unique SfxKind
  const weaponSfx = new Set<string>();
  for (const w of WEAPONS) {
    const sfx = getWeaponSfxKind(w.id);
    assert.equal(weaponSfx.has(sfx), false, `Weapon "${w.id}" must have a unique sound, duplicated "${sfx}"`);
    weaponSfx.add(sfx);
  }
  assert.equal(weaponSfx.size, WEAPONS.length, 'Every weapon must map to a distinct gunshot/punch SFX');

  // 2. Distinct vehicle engine profiles across bikes, cars, supercars, muscle, electric, trucks, tanks, police, boats
  const vehicleSamples: Array<[string, string]> = [
    ['volt', 'superbike'],
    ['scrambler', 'dirtbike'],
    ['chopper', 'chopper'],
    ['motocop', 'motocop'],
    ['mako', 'hatch'],
    ['cinder', 'sports'],
    ['solaris', 'supercar'],
    ['hyperion', 'supercar'],
    ['ko82', 'muscle'],
    ['asterion', 'electric'],
    ['boreal', 'suv'],
    ['hgv', 'truck'],
    ['tank', 'tank'],
    ['tanker', 'truck'],
    ['cop', 'emergency'],
    ['ambulance', 'emergency'],
    ['jetski', 'jetski'],
    ['speedboat', 'boat_fast'],
    ['tugboat', 'boat_heavy']
  ];
  const seenProfiles = new Set<string>();
  for (const [modelKey, expectedProfile] of vehicleSamples) {
    const spec = VEHICLE_MODELS[modelKey];
    assert.ok(spec, `Vehicle model "${modelKey}" must exist`);
    const actual = getVehicleEngineProfile(spec);
    assert.equal(actual, expectedProfile, `Vehicle "${modelKey}" should use "${expectedProfile}" engine profile`);
    assert.ok(VEHICLE_ENGINE_CONFIGS[actual], `Engine synth config must exist for "${actual}"`);
    seenProfiles.add(actual);
  }
  assert.ok(seenProfiles.size >= 15, `Expected >= 15 distinct vehicle engine profiles, got ${seenProfiles.size}`);

  // 3. Every animal species has its own unique hurt cry
  const speciesList = ['deer', 'wolf', 'fox', 'dog', 'duck', 'rabbit', 'bird'] as const;
  const animalSfx = new Set(speciesList.map((sp) => getAnimalHurtSfxKind(sp)));
  assert.equal(animalSfx.size, speciesList.length, 'All 7 animal species must have distinct hurt sounds');

  // 4. Bosses, aliens, snipers, soldiers, officers, and thugs each use distinct combat audio
  assert.equal(getEnemyShotSfxKind({ st: 'alien', boss: true, alienBossId: 'krell' }), 'boss_alien_beam');
  assert.equal(getEnemyShotSfxKind({ st: 'alien', boss: false }), 'alien_shot');
  assert.equal(getEnemyShotSfxKind({ st: 'thug', boss: true }), 'boss_human_shot');
  assert.equal(getEnemyShotSfxKind({ st: 'thug', boss: false, policy: 'sniper' }), 'gun_sniper');
  assert.equal(getEnemyShotSfxKind({ st: 'soldier', boss: false }), 'gun_rifle');
  assert.equal(getEnemyShotSfxKind({ st: 'officer', boss: false }), 'gun_pistol');
  assert.equal(getEnemyShotSfxKind({ st: 'thug', boss: false, policy: 'flanker' }), 'gun_smg');
});

test('police investigation verdicts, 3x fuel mileage, solid vehicle OBB, bike launch physics, and curvy roads/walk paths/forest/water features', () => {
  // 1. Police Investigation Verdicts
  assert.equal(
    resolvePoliceInvestigationVerdict({ playerFled: true, crimeType: 'fight', aggressor: 'npc', playerInSameCrimeCar: false }),
    'fled_to_2_stars',
    'Fleeing police during investigation must immediately escalate to 2★'
  );
  assert.equal(
    resolvePoliceInvestigationVerdict({ playerFled: false, crimeType: 'fight', aggressor: 'npc', playerInSameCrimeCar: false }),
    'arrest_npc',
    'When an NPC started the fight, police must arrest the NPC and clear the player'
  );
  assert.equal(
    resolvePoliceInvestigationVerdict({ playerFled: false, crimeType: 'same_car_kill', aggressor: 'player', playerInSameCrimeCar: true }),
    'confirm_player_1_star',
    'Staying in the same vehicle used for a kill must confirm 1★'
  );
  assert.equal(
    resolvePoliceInvestigationVerdict({ playerFled: false, crimeType: 'same_car_kill', aggressor: 'player', playerInSameCrimeCar: false }),
    'clear_warning',
    'Switching away from the flagged vehicle before confirmation clears suspicion'
  );
  assert.equal(
    resolvePoliceInvestigationVerdict({ playerFled: false, crimeType: 'murder', aggressor: 'player', playerInSameCrimeCar: false }),
    'confirm_player_1_star',
    'Confirmed murder on scene must give 1★'
  );

  // 2. Fuel Efficiency x3 Miles Per Liter
  const after10s = consumeVehicleFuel(100, 1.5, 1, 1.0, 10);
  // Burn formula: (1.5 / 3) * (0.35 + 0.65 * 1.2) * 10 = 5.65 (1/3rd of previous 16.95)
  assert.ok(Math.abs(after10s - 94.35) < 0.01, `Expected 3x mileage fuel ~94.35 after 10s, got ${after10s}`);

  // 3. Solid Vehicle OBB blocks player on foot from passing through cars
  const playerPos = { x: 105, y: 100 };
  const car = { x: 100, y: 100, a: 0 };
  const pushed = pushOutVehicleOBB(playerPos, 8.5, car, 22, 11);
  assert.equal(pushed, true, 'Player overlapping a vehicle hull must be pushed outside');
  assert.ok(
    Math.abs(playerPos.x - car.x) >= 29 || Math.abs(playerPos.y - car.y) >= 18,
    'Player position after OBB resolution must lie cleanly outside vehicle bounds'
  );

  // 4. Bike-vs-Car collision launches bike flying based on impact speed
  const slowTap = computeBikeCrashLaunch(30, 10, 1, 0);
  assert.equal(slowTap.shouldLaunch, false, 'Low-speed bump should not launch bike airborne');
  const medHit = computeBikeCrashLaunch(140, 40, 1, 0);
  const fastHit = computeBikeCrashLaunch(290, 90, 1, 0);
  assert.equal(medHit.shouldLaunch, true);
  assert.equal(fastHit.shouldLaunch, true);
  assert.ok(fastHit.vx > medHit.vx && fastHit.vz > medHit.vz, 'Faster impact must launch bike farther and higher');

  // 5. World contains expanded curvy roads, pedestrian walk paths, forest camps, and water travel features
  const world = generateCityWorld(777);
  assert.ok(world.curvedRoads.length >= 12, `Expected >= 12 curved roads, got ${world.curvedRoads.length}`);
  assert.ok(world.walkPaths.length >= 10, `Expected >= 10 walk paths, got ${world.walkPaths.length}`);
  assert.ok(world.forestCamps.length >= 6, `Expected >= 6 forest camps, got ${world.forestCamps.length}`);
  assert.ok(world.waterFeatures.length >= 20, `Expected >= 20 water travel features, got ${world.waterFeatures.length}`);
  assert.ok(world.waterFeatures.some((w) => w.kind === 'salvage'), 'Water must include collectible salvage crates');
  assert.ok(world.waterFeatures.some((w) => w.kind === 'lighthouse'), 'Water must include coastal lighthouses');
});







