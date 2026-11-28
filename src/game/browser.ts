import { VEHICLE_MODELS } from './data/vehicles';
import type { Poi, PondZone } from './types';

export interface ActiveRentalInfo {
  modelKey: string;
  name: string;
  hourlyRate: number;
  hoursTotal: number;
  expiresAtMin: number;
}

export interface BrowserAction {
  kind: 'rent_boat' | 'buy_boat' | 'rent_car' | 'buy_car' | 'gps_poi' | 'gps_xy' | 'summon_car' | 'summon_boat';
  label: string;
  tone?: 'primary' | 'secondary' | 'emerald' | 'sky';
  modelKey?: string;
  hours?: number;
  cost?: number;
  poiId?: string;
  x?: number;
  y?: number;
  name?: string;
}

export interface BrowserCard {
  id: string;
  title: string;
  subtitle: string;
  priceLabel: string;
  meta: string;
  badge?: string;
  owned?: boolean;
  rented?: boolean;
  actions: BrowserAction[];
}

export interface BrowserSection {
  id: string;
  title: string;
  badge: string;
  items: BrowserCard[];
}

export interface BrowserSearchResult {
  query: string;
  url: string;
  headline: string;
  summary: string;
  sections: BrowserSection[];
}

export interface BrowserSearchContext {
  playerX: number;
  playerY: number;
  cash: number;
  worldMinutes: number;
  pois: Poi[];
  ponds: PondZone[];
  ownedCars: string[];
  ownedBoats: string[];
  carRental: ActiveRentalInfo | null;
  boatRental: ActiveRentalInfo | null;
  myCarPos: { x: number; y: number; name: string } | null;
  myBoatPos: { x: number; y: number; name: string } | null;
}

export interface RentalOffer {
  modelKey: string;
  hourlyRate: number;
  threeHourRate: number;
  dockLabel: string;
}

export const BOAT_RENTAL_OFFERS: RentalOffer[] = [
  { modelKey: 'skiff', hourlyRate: 40, threeHourRate: 105, dockLabel: 'Harbour Marina & Silverbrook River Docks' },
  { modelKey: 'jetski', hourlyRate: 65, threeHourRate: 175, dockLabel: 'Siren Bay Beach Club & Marina Pier' },
  { modelKey: 'speedboat', hourlyRate: 110, threeHourRate: 295, dockLabel: 'Harbour Marina & Seafront Yacht Pier' },
  { modelKey: 'tugboat', hourlyRate: 90, threeHourRate: 240, dockLabel: 'Harbour Marina Pier' },
  { modelKey: 'yacht', hourlyRate: 240, threeHourRate: 640, dockLabel: 'Seafront Yacht Pier & Grand Casino Dock' }
];

export const CAR_RENTAL_OFFERS: RentalOffer[] = [
  { modelKey: 'mako', hourlyRate: 35, threeHourRate: 90, dockLabel: 'Curbside Instant Delivery · Veyra Auto' },
  { modelKey: 'scrambler', hourlyRate: 45, threeHourRate: 115, dockLabel: 'Curbside Instant Delivery · Street Bike' },
  { modelKey: 'ko82', hourlyRate: 75, threeHourRate: 195, dockLabel: 'Veyra Auto Exchange · Muscle Class' },
  { modelKey: 'cinder', hourlyRate: 110, threeHourRate: 290, dockLabel: 'Veyra Auto Exchange · Sports GT' },
  { modelKey: 'hyperion', hourlyRate: 260, threeHourRate: 690, dockLabel: 'Veyra Auto Exchange · Exotic Hypercar' }
];

export const BROWSER_QUICK_TOPICS = [
  { label: 'Boats', query: 'boat' },
  { label: 'Cars', query: 'car' },
  { label: 'Rentals', query: 'rent' },
  { label: 'Garages', query: 'garage' },
  { label: 'Guns', query: 'gun' },
  { label: 'Clinics', query: 'clinic' },
  { label: 'Nature', query: 'river' }
];

function metersBetween(x1: number, y1: number, x2: number, y2: number): number {
  return Math.round(Math.hypot(x2 - x1, y2 - y1) / 3.4);
}

function compassDir(fromX: number, fromY: number, toX: number, toY: number): string {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const dirs = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  const idx = Math.round(((Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8;
  return dirs[idx];
}

function formatRentalRemaining(rental: ActiveRentalInfo, worldMinutes: number): string {
  const minsLeft = Math.max(0, Math.round(rental.expiresAtMin - worldMinutes));
  const hrs = Math.floor(minsLeft / 60);
  const rem = minsLeft % 60;
  return hrs > 0 ? `${hrs}h ${rem}m left` : `${rem}m left`;
}

function buildBoatSections(ctx: BrowserSearchContext): BrowserSection[] {
  const sections: BrowserSection[] = [];
  const marinas = ctx.pois.filter(
    (p) => !p.hidden && (p.type === 'marina' || p.id === 'marina' || p.id === 'marina_s' || p.id === 'beachclub')
  );

  // 1. Live My Boat status (if owned or rented)
  if (ctx.boatRental || ctx.ownedBoats.length > 0 || ctx.myBoatPos) {
    const ownedNames = ctx.ownedBoats
      .map((k) => VEHICLE_MODELS[k]?.name || k)
      .filter(Boolean)
      .join(', ');
    const statusTitle = ctx.boatRental
      ? `Active Rental · ${ctx.boatRental.name}`
      : ctx.myBoatPos
      ? `My Boat · ${ctx.myBoatPos.name}`
      : `Owned Watercraft (${ctx.ownedBoats.length})`;
    const statusPrice = ctx.boatRental
      ? formatRentalRemaining(ctx.boatRental, ctx.worldMinutes)
      : 'OWNED';
    const distMeta = ctx.myBoatPos
      ? `Moored ${metersBetween(ctx.playerX, ctx.playerY, ctx.myBoatPos.x, ctx.myBoatPos.y)}m ${compassDir(
          ctx.playerX,
          ctx.playerY,
          ctx.myBoatPos.x,
          ctx.myBoatPos.y
        )}`
      : ownedNames || 'Ready to launch at nearest water';

    sections.push({
      id: 'my_boat_status',
      title: 'Your Active Watercraft',
      badge: 'MY BOAT',
      items: [
        {
          id: 'my_boat_card',
          title: statusTitle,
          subtitle: distMeta,
          priceLabel: statusPrice,
          meta: 'Summons your boat to the nearest river bank or marina pier and sets GPS.',
          owned: ctx.ownedBoats.length > 0,
          rented: !!ctx.boatRental,
          actions: [
            { kind: 'summon_boat', label: 'Summon My Boat', tone: 'sky' },
            ...(ctx.myBoatPos
              ? [{ kind: 'gps_xy' as const, label: 'GPS to Boat', tone: 'secondary' as const, x: ctx.myBoatPos.x, y: ctx.myBoatPos.y, name: ctx.myBoatPos.name }]
              : [])
          ]
        }
      ]
    });
  }

  // 2. Rent a Boat (Hourly Cost)
  sections.push({
    id: 'boat_rentals',
    title: 'Rent a Boat — Hourly Rates',
    badge: 'PER HOUR',
    items: BOAT_RENTAL_OFFERS.map((offer) => {
      const spec = VEHICLE_MODELS[offer.modelKey];
      const isRented = ctx.boatRental?.modelKey === offer.modelKey;
      return {
        id: `rent_boat_${offer.modelKey}`,
        title: spec.name,
        subtitle: `${spec.cls} · Top ${Math.round(spec.top * 0.22)} kt · Hull ${spec.hp}`,
        priceLabel: `$${offer.hourlyRate}/hr`,
        meta: `Pickup: ${offer.dockLabel} (delivered to nearest water)`,
        rented: isRented,
        actions: [
          {
            kind: 'rent_boat',
            label: `Rent 1h ($${offer.hourlyRate})`,
            tone: 'sky',
            modelKey: offer.modelKey,
            hours: 1,
            cost: offer.hourlyRate
          },
          {
            kind: 'rent_boat',
            label: `Rent 3h ($${offer.threeHourRate})`,
            tone: 'secondary',
            modelKey: offer.modelKey,
            hours: 3,
            cost: offer.threeHourRate
          }
        ]
      };
    })
  });

  // 3. Buy a Boat (Permanent Ownership)
  const buyableBoats = ['skiff', 'jetski', 'tugboat', 'speedboat', 'yacht'];
  const primaryMarina = marinas[0];
  sections.push({
    id: 'boat_buy',
    title: 'Buy a Boat — Permanent Ownership',
    badge: 'FOR SALE',
    items: buyableBoats.map((k) => {
      const spec = VEHICLE_MODELS[k];
      const owned = ctx.ownedBoats.includes(k);
      return {
        id: `buy_boat_${k}`,
        title: spec.name,
        subtitle: `${spec.cls} · ${spec.desc}`,
        priceLabel: owned ? 'OWNED' : `$${spec.price.toLocaleString()}`,
        meta: 'Sold at Harbour Marina Pier & Seafront Yacht Pier · Unlimited Summon via My Boat',
        owned,
        actions: owned
          ? [{ kind: 'summon_boat', label: 'Launch My Boat', tone: 'emerald', modelKey: k }]
          : [
              {
                kind: 'buy_boat',
                label: `Buy ($${spec.price.toLocaleString()})`,
                tone: 'emerald',
                modelKey: k,
                cost: spec.price
              },
              ...(primaryMarina
                ? [{ kind: 'gps_poi' as const, label: 'GPS to Marina', tone: 'secondary' as const, poiId: primaryMarina.id, name: primaryMarina.name }]
                : [])
            ]
      };
    })
  });

  // 4. Where Boats Are (Live Piers & Docks)
  const dockCards: BrowserCard[] = marinas.map((m) => {
    const d = metersBetween(ctx.playerX, ctx.playerY, m.x, m.y);
    const dir = compassDir(ctx.playerX, ctx.playerY, m.x, m.y);
    return {
      id: `dock_${m.id}`,
      title: m.name,
      subtitle: `${d}m ${dir} · Public boat slip, hourly charter desk & sales`,
      priceLabel: `${d}m`,
      meta: m.desc || 'Moored skiffs, speedboats, and yachts ready at the pier.',
      actions: [{ kind: 'gps_poi', label: 'Set GPS', tone: 'primary', poiId: m.id, name: m.name }]
    };
  });
  if (ctx.myBoatPos) {
    const d = metersBetween(ctx.playerX, ctx.playerY, ctx.myBoatPos.x, ctx.myBoatPos.y);
    dockCards.unshift({
      id: 'live_my_boat_loc',
      title: `My Boat Location · ${ctx.myBoatPos.name}`,
      subtitle: `${d}m ${compassDir(ctx.playerX, ctx.playerY, ctx.myBoatPos.x, ctx.myBoatPos.y)} from your position`,
      priceLabel: `${d}m`,
      meta: 'Live GPS beacon on your active watercraft.',
      actions: [
        { kind: 'gps_xy', label: 'GPS to Boat', tone: 'sky', x: ctx.myBoatPos.x, y: ctx.myBoatPos.y, name: ctx.myBoatPos.name },
        { kind: 'summon_boat', label: 'Bring Closer', tone: 'secondary' }
      ]
    });
  }
  if (dockCards.length > 0) {
    sections.push({
      id: 'boat_locations',
      title: 'Where Boats Are Docked',
      badge: 'LOCATIONS',
      items: dockCards
    });
  }

  return sections;
}

function buildCarSections(ctx: BrowserSearchContext): BrowserSection[] {
  const sections: BrowserSection[] = [];
  const dealer = ctx.pois.find((p) => p.type === 'dealer');
  const garages = ctx.pois.filter((p) => p.type === 'garage' || p.type === 'garage_home');

  // 1. My Car live card
  sections.push({
    id: 'my_car_status',
    title: 'Your Personal Car',
    badge: 'MY CAR',
    items: [
      {
        id: 'my_car_card',
        title: ctx.carRental
          ? `Rental · ${ctx.carRental.name}`
          : ctx.myCarPos
          ? `My Car · ${ctx.myCarPos.name}`
          : 'Personal Car Ready',
        subtitle: ctx.carRental
          ? `${formatRentalRemaining(ctx.carRental, ctx.worldMinutes)} · Curbside summon active`
          : ctx.myCarPos
          ? `Parked ${metersBetween(ctx.playerX, ctx.playerY, ctx.myCarPos.x, ctx.myCarPos.y)}m ${compassDir(
              ctx.playerX,
              ctx.playerY,
              ctx.myCarPos.x,
              ctx.myCarPos.y
            )}`
          : `${Math.max(1, ctx.ownedCars.length)} car(s) registered in your name`,
        priceLabel: ctx.carRental ? formatRentalRemaining(ctx.carRental, ctx.worldMinutes) : 'READY',
        meta: 'Deliver your car straight to your curb or locate it on GPS.',
        owned: true,
        actions: [
          { kind: 'summon_car', label: 'Summon My Car', tone: 'primary' },
          ...(ctx.myCarPos
            ? [{ kind: 'gps_xy' as const, label: 'GPS to Car', tone: 'secondary' as const, x: ctx.myCarPos.x, y: ctx.myCarPos.y, name: ctx.myCarPos.name }]
            : [])
        ]
      }
    ]
  });

  // 2. Hourly Car Rentals
  sections.push({
    id: 'car_rentals',
    title: 'Rent a Car — Hourly Rates',
    badge: 'PER HOUR',
    items: CAR_RENTAL_OFFERS.map((offer) => {
      const spec = VEHICLE_MODELS[offer.modelKey];
      return {
        id: `rent_car_${offer.modelKey}`,
        title: spec.name,
        subtitle: `${spec.cls} · Top ${Math.round(spec.top * 0.45)} km/h · Armor ${spec.hp}`,
        priceLabel: `$${offer.hourlyRate}/hr`,
        meta: offer.dockLabel,
        rented: ctx.carRental?.modelKey === offer.modelKey,
        actions: [
          {
            kind: 'rent_car',
            label: `Rent 1h ($${offer.hourlyRate})`,
            tone: 'primary',
            modelKey: offer.modelKey,
            hours: 1,
            cost: offer.hourlyRate
          },
          {
            kind: 'rent_car',
            label: `Rent 3h ($${offer.threeHourRate})`,
            tone: 'secondary',
            modelKey: offer.modelKey,
            hours: 3,
            cost: offer.threeHourRate
          }
        ]
      };
    })
  });

  // 3. Buy Cars
  const buyableCars = ['mako', 'scrambler', 'vanta', 'ko82', 'cinder', 'drift_rx', 'solaris', 'hyperion'];
  sections.push({
    id: 'car_buy',
    title: 'Buy Cars — Veyra Auto Exchange',
    badge: 'FOR SALE',
    items: buyableCars.map((k) => {
      const spec = VEHICLE_MODELS[k];
      const owned = ctx.ownedCars.includes(k);
      return {
        id: `buy_car_${k}`,
        title: spec.name,
        subtitle: `${spec.cls} · ${spec.desc}`,
        priceLabel: owned ? 'OWNED' : `$${spec.price.toLocaleString()}`,
        meta: 'Permanent fleet ownership + instant My Car curbside delivery.',
        owned,
        actions: owned
          ? [{ kind: 'summon_car', label: 'Deliver My Car', tone: 'emerald', modelKey: k }]
          : [
              {
                kind: 'buy_car',
                label: `Buy ($${spec.price.toLocaleString()})`,
                tone: 'emerald',
                modelKey: k,
                cost: spec.price
              },
              ...(dealer
                ? [{ kind: 'gps_poi' as const, label: 'GPS to Dealer', tone: 'secondary' as const, poiId: dealer.id, name: dealer.name }]
                : [])
            ]
      };
    })
  });

  // 4. Garages & Dealers
  if (dealer || garages.length > 0) {
    const spots = [...(dealer ? [dealer] : []), ...garages];
    sections.push({
      id: 'car_locations',
      title: 'Dealerships & Tuning Garages',
      badge: 'LOCATIONS',
      items: spots.map((p) => {
        const d = metersBetween(ctx.playerX, ctx.playerY, p.x, p.y);
        return {
          id: `car_poi_${p.id}`,
          title: p.name,
          subtitle: `${d}m ${compassDir(ctx.playerX, ctx.playerY, p.x, p.y)}`,
          priceLabel: `${d}m`,
          meta: p.desc || 'Buy, sell, store, and customize vehicles.',
          actions: [{ kind: 'gps_poi', label: 'Set GPS', tone: 'primary', poiId: p.id, name: p.name }]
        };
      })
    });
  }

  return sections;
}

export function searchVeyraBrowser(rawQuery: string, ctx: BrowserSearchContext): BrowserSearchResult {
  const query = rawQuery.trim();
  const q = query.toLowerCase();

  if (!q) {
    return {
      query: '',
      url: 'veyranet://home',
      headline: 'VeyraNet City Directory',
      summary: 'Search boats, cars, hourly rentals, dealerships, guns, clinics, or any landmark.',
      sections: [
        {
          id: 'featured_services',
          title: 'Popular City Services',
          badge: 'LIVE',
          items: [
            {
              id: 'home_boats',
              title: 'Boat Rental & Marina Sales',
              subtitle: 'Rent from $40/hr · Buy from $4,200 · Live Pier GPS',
              priceLabel: '$40+/hr',
              meta: 'Type "boat" to compare hourly charters, purchase prices, and docks.',
              actions: [{ kind: 'summon_boat', label: 'My Boat', tone: 'sky' }]
            },
            {
              id: 'home_cars',
              title: 'Car Rental & Auto Exchange',
              subtitle: 'Rent from $35/hr · Buy from $3,800 · Curbside Delivery',
              priceLabel: '$35+/hr',
              meta: 'Type "car" to rent per hour, buy exotics, or summon your car.',
              actions: [{ kind: 'summon_car', label: 'My Car', tone: 'primary' }]
            }
          ]
        }
      ]
    };
  }

  // Boat / Watercraft search
  if (/(boat|yacht|jetski|jet ski|skiff|water|marina|pier|dock|ship|sail|river boat)/.test(q)) {
    return {
      query,
      url: `veyranet://search?q=${encodeURIComponent(query)}`,
      headline: 'Veyra Boats — Rental, Buying & Docks',
      summary: 'Hourly boat rentals from $40/hr, permanent purchase at Marina Piers, and live dock GPS.',
      sections: buildBoatSections(ctx)
    };
  }

  // Combined "rent" search -> both Boat & Car hourly rentals!
  if (/(^rent|rental|hire|charter|per hour|hourly)/.test(q)) {
    const boatSec = buildBoatSections(ctx).find((s) => s.id === 'boat_rentals');
    const carSec = buildCarSections(ctx).find((s) => s.id === 'car_rentals');
    return {
      query,
      url: `veyranet://search?q=${encodeURIComponent(query)}`,
      headline: 'Veyra Hourly Vehicle & Boat Rentals',
      summary: 'Instant hourly rentals billed from cash — delivered straight to your curb or nearest dock.',
      sections: [boatSec, carSec].filter((s): s is BrowserSection => Boolean(s))
    };
  }

  // Car / Bike / Garage search
  if (/(car|auto|vehicle|bike|moto|supercar|hypercar|dealer|garage|mod|tune)/.test(q)) {
    return {
      query,
      url: `veyranet://search?q=${encodeURIComponent(query)}`,
      headline: 'Veyra Cars — Rental, Buying & Garages',
      summary: 'Hourly car rentals from $35/hr, Auto Exchange sales, and curbside My Car delivery.',
      sections: buildCarSections(ctx)
    };
  }

  // Nature / Forest / Pond / River search
  if (/(pond|river|forest|woods|nature|swim|wet|animal|deer|park)/.test(q)) {
    const pondItems: BrowserCard[] = ctx.ponds
      .filter((pn) => !pn.haunted)
      .map((pn) => {
        const d = metersBetween(ctx.playerX, ctx.playerY, pn.x, pn.y);
        return {
          id: `pond_${pn.id}`,
          title: pn.name,
          subtitle: `${d}m ${compassDir(ctx.playerX, ctx.playerY, pn.x, pn.y)} · Freshwater Pond (wadeable)`,
          priceLabel: `${d}m`,
          meta: 'Step into the shallow water to cool off — leaves wet footprints on land.',
          actions: [{ kind: 'gps_xy', label: 'Set GPS', tone: 'sky', x: pn.x, y: pn.y + pn.ry + 18, name: pn.name }]
        };
      });
    return {
      query,
      url: `veyranet://search?q=${encodeURIComponent(query)}`,
      headline: 'Veyra Nature, Ponds & Silverbrook River',
      summary: 'Freshwater ponds, pine forests, wildlife trails, and river valley views.',
      sections: [
        {
          id: 'nature_ponds',
          title: 'Freshwater Ponds',
          badge: 'NATURE',
          items: pondItems
        }
      ]
    };
  }

  // General POI & Directory Search across all visible POIs (guns, clinics, food, bank, casino, airport, etc.)
  const matches = ctx.pois
    .filter((p) => !p.hidden)
    .filter((p) => {
      const hay = `${p.name} ${p.type} ${p.desc || ''}`.toLowerCase();
      if (q.includes('gun') || q.includes('weapon') || q.includes('ammo')) return p.type === 'gun';
      if (q.includes('food') || q.includes('eat') || q.includes('diner') || q.includes('burger')) return p.type === 'food' || p.type === 'store';
      if (q.includes('clinic') || q.includes('heal') || q.includes('hospital') || q.includes('med')) return p.type === 'clinic';
      if (q.includes('fuel') || q.includes('gas')) return p.type === 'fuel';
      return hay.includes(q);
    })
    .map((p) => ({ poi: p, d: metersBetween(ctx.playerX, ctx.playerY, p.x, p.y) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 12);

  if (matches.length > 0) {
    return {
      query,
      url: `veyranet://search?q=${encodeURIComponent(query)}`,
      headline: `Results for "${query}"`,
      summary: `Found ${matches.length} verified location${matches.length === 1 ? '' : 's'} across Veyra.`,
      sections: [
        {
          id: 'poi_matches',
          title: 'Matching Locations',
          badge: `${matches.length} FOUND`,
          items: matches.map(({ poi, d }) => ({
            id: `poi_${poi.id}`,
            title: poi.name,
            subtitle: `${d}m ${compassDir(ctx.playerX, ctx.playerY, poi.x, poi.y)} · ${poi.type.toUpperCase()}`,
            priceLabel: `${d}m`,
            meta: poi.desc || 'Verified Veyra destination with live road GPS.',
            actions: [{ kind: 'gps_poi', label: 'Set GPS', tone: 'primary', poiId: poi.id, name: poi.name }]
          }))
        }
      ]
    };
  }

  return {
    query,
    url: `veyranet://search?q=${encodeURIComponent(query)}`,
    headline: `No exact match for "${query}"`,
    summary: 'Try searching "boat", "car", "rent", "garage", "gun", "clinic", "food", or "pond".',
    sections: []
  };
}
