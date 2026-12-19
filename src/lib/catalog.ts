import type { Listing, Variant } from './types';

export interface Category {
  id: string;
  label: string;
  name: string;
  sub: string;
  image: string;
}

export const CATEGORIES: Category[] = [
  { id: 'ALL', label: 'All', name: 'Everything on CHICHO', sub: 'All livestock & products', image: '/images/hub.jpg' },
  { id: 'CHICHO', label: 'CHICHO Chicken', name: 'CHICHO Chicken', sub: 'Kienyeji · broiler · Kenbro', image: '/images/rooster.jpg' },
  { id: 'GIGO', label: 'GIGO Goats', name: 'GIGO Goats', sub: 'Boer · Galla · kids', image: '/images/goats.jpg' },
  { id: 'DIDO', label: 'DIDO Ducks', name: 'DIDO Ducks', sub: 'Muscovy · Pekin', image: '/images/ducks.jpg' },
  { id: 'TITO', label: 'TITO Turkey', name: 'TITO Turkey', sub: 'Bronze · Holland · pairs', image: '/images/turkey.jpg' },
  { id: 'EGGS', label: 'Eggs', name: 'Eggs', sub: 'Layer · kienyeji · fertile', image: '/images/eggs.jpg' },
  { id: 'CHICKS', label: 'Day-old Chicks', name: 'Day-old Chicks', sub: 'Broiler · Kuroiler · Kenbro', image: '/images/chicks.jpg' },
  { id: 'CUTS', label: 'Dressed & Cuts', name: 'Dressed & Cuts', sub: 'Chilled, labelled, weighed', image: '/images/dressed-chicken.jpg' },
  { id: 'OFFICIAL', label: 'Official Store', name: 'CHICHO Official Store', sub: 'Reared or sourced by CHICHO', image: '/images/weigh.jpg' },
];

export const categoryById = (id?: string | null): Category => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
export const speciesLabel = (id: string): string => categoryById(id).label;

export const HUBS = ['Kiambu hub', 'Ruiru hub', 'Thika hub', 'Limuru hub', 'Naivasha hub', 'Kajiado hub', 'Athi River hub'];
export const COUNTIES = ['Kiambu', 'Nairobi', 'Machakos', 'Kajiado', 'Nakuru', "Murang'a", 'Nyeri', 'Embu'];
export const BUYER_TYPES = ['Occasion', 'Broker', 'Hotel & Large Buyer', 'Home'];

export const ROOMS = [
  { id: 'Prices', label: 'Prices', sub: 'What the hub is paying today' },
  { id: 'Poultry', label: 'Poultry', sub: 'Chicken, ducks, turkeys' },
  { id: 'Goats', label: 'Goats', sub: 'GIGO talk' },
  { id: 'Vets', label: 'Vets', sub: 'Health & vaccination' },
  { id: 'Messages', label: 'My Messages', sub: 'Direct to your yard' },
];

export interface SellType {
  type: string;
  rate: number;
  unit: string;
  variant: 'live' | 'dressed' | 'eggs' | 'chicks' | 'pair' | 'pack';
  image: string;
  kgDefault: number;
}

export const SELL_TYPES: Record<string, SellType[]> = {
  CHICHO: [
    { type: 'Mature kienyeji, live', rate: 1250, unit: 'bird', variant: 'live', image: '/images/rooster.jpg', kgDefault: 2.1 },
    { type: 'Kienyeji cockerel, live', rate: 1250, unit: 'bird', variant: 'live', image: '/images/rooster.jpg', kgDefault: 2.1 },
    { type: 'Kienyeji hen, live', rate: 1450, unit: 'bird', variant: 'live', image: '/images/chickens.jpg', kgDefault: 1.9 },
    { type: 'Broiler, live', rate: 210, unit: 'kg live', variant: 'live', image: '/images/broiler.jpg', kgDefault: 1.8 },
    { type: 'Kenbro, live', rate: 520, unit: 'kg live', variant: 'live', image: '/images/chickens.jpg', kgDefault: 2.2 },
    { type: 'Broiler, dressed', rate: 450, unit: 'kg dressed', variant: 'dressed', image: '/images/dressed-chicken.jpg', kgDefault: 1.6 },
    { type: 'Kenbro, dressed', rate: 650, unit: 'kg dressed', variant: 'dressed', image: '/images/chicken-cuts.jpg', kgDefault: 2.0 },
  ],
  GIGO: [
    { type: 'Goat, ready', rate: 13500, unit: 'head', variant: 'live', image: '/images/goats.jpg', kgDefault: 32 },
    { type: 'Galla goat, ready', rate: 12200, unit: 'head', variant: 'live', image: '/images/goats.jpg', kgDefault: 29 },
    { type: 'Goat kid, weaned', rate: 7500, unit: 'head', variant: 'live', image: '/images/goat-kid.jpg', kgDefault: 14 },
    { type: 'Breeding doe', rate: 14800, unit: 'head', variant: 'live', image: '/images/goats.jpg', kgDefault: 24 },
  ],
  DIDO: [
    { type: 'Muscovy duck, live', rate: 1800, unit: 'bird', variant: 'live', image: '/images/ducks.jpg', kgDefault: 2.8 },
    { type: 'Pekin duck, live', rate: 1450, unit: 'bird', variant: 'live', image: '/images/ducks.jpg', kgDefault: 2.4 },
    { type: 'Duck breeding pair', rate: 2400, unit: 'pair', variant: 'pair', image: '/images/ducks.jpg', kgDefault: 0 },
  ],
  TITO: [
    { type: 'Turkey meat, dressed', rate: 750, unit: 'kg dressed', variant: 'dressed', image: '/images/turkey-dressed.jpg', kgDefault: 6 },
    { type: 'Turkey, live', rate: 4200, unit: 'bird', variant: 'live', image: '/images/turkey.jpg', kgDefault: 7.2 },
    { type: 'Turkey breeding pair', rate: 5500, unit: 'pair', variant: 'pair', image: '/images/turkey.jpg', kgDefault: 0 },
  ],
  EGGS: [
    { type: 'Layer eggs, tray of 30', rate: 465, unit: 'tray', variant: 'eggs', image: '/images/eggs.jpg', kgDefault: 0 },
    { type: 'Kienyeji eggs, tray of 30', rate: 650, unit: 'tray', variant: 'eggs', image: '/images/eggs.jpg', kgDefault: 0 },
    { type: 'Fertile eggs, tray of 30', rate: 820, unit: 'tray', variant: 'eggs', image: '/images/eggs.jpg', kgDefault: 0 },
  ],
  CHICKS: [
    { type: 'Day-old broiler chicks', rate: 95, unit: 'chick', variant: 'chicks', image: '/images/chicks.jpg', kgDefault: 0 },
    { type: 'Day-old improved kienyeji chicks', rate: 120, unit: 'chick', variant: 'chicks', image: '/images/chicks.jpg', kgDefault: 0 },
    { type: 'Day-old Kenbro chicks', rate: 130, unit: 'chick', variant: 'chicks', image: '/images/chicks.jpg', kgDefault: 0 },
  ],
  CUTS: [
    { type: 'Dressed broiler, whole', rate: 450, unit: 'kg dressed', variant: 'dressed', image: '/images/dressed-chicken.jpg', kgDefault: 1.6 },
    { type: 'Dressed Kenbro, whole', rate: 650, unit: 'kg dressed', variant: 'dressed', image: '/images/dressed-chicken.jpg', kgDefault: 2.0 },
    { type: 'Broiler cuts, mixed', rate: 560, unit: 'kg dressed', variant: 'dressed', image: '/images/chicken-cuts.jpg', kgDefault: 1 },
    { type: 'Goat carcass, whole', rate: 780, unit: 'kg dressed', variant: 'dressed', image: '/images/goat-meat.jpg', kgDefault: 16 },
  ],
};

export const SELL_SPECIES = ['CHICHO', 'GIGO', 'DIDO', 'TITO', 'EGGS', 'CHICKS', 'CUTS'];

export function variantsFor(l: Pick<Listing, 'unit' | 'price'>): Variant[] {
  if (l.unit === 'tray') {
    return [{ name: 'Tray of 30', adj: 0 }, { name: 'Half tray · 15 eggs', adj: -Math.round(l.price / 2) }];
  }
  if (l.unit === 'pack') {
    return [{ name: 'Pack as listed', adj: 0 }, { name: 'Pack + tray of 30 eggs', adj: 450 }];
  }
  if (l.unit.startsWith('kg live')) {
    return [{ name: 'Live — as reared', adj: 0 }, { name: 'Dressed at hub', adj: 180 }];
  }
  if (l.unit.startsWith('kg dressed')) {
    return [{ name: 'Dressed — chilled', adj: 0 }, { name: 'Live from the yard', adj: -180 }];
  }
  if (l.unit === 'bird') {
    return [{ name: 'Live — as reared', adj: 0 }, { name: 'Dressed at hub', adj: 300 }];
  }
  if (l.unit === 'head') {
    return [{ name: 'Live — as reared', adj: 0 }, { name: 'Slaughtered & dressed at hub', adj: 1200 }];
  }
  if (l.unit === 'pair') {
    return [{ name: 'Live pair', adj: 0 }, { name: 'Dressed pair at hub', adj: 600 }];
  }
  if (l.unit === 'chick') {
    return [{ name: 'As listed', adj: 0 }, { name: 'With starter feed 2kg', adj: 240 }];
  }
  return [{ name: 'As listed', adj: 0 }];
}
