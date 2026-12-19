export interface Store {
  id: number;
  slug: string;
  name: string;
  ownerName: string;
  county: string;
  location: string;
  phone: string;
  rating: number;
  sold: number;
  verified: boolean;
  founding: boolean;
  official: boolean;
  since: string;
  bio: string;
  avatar: string;
  cover: string;
}

export interface Listing {
  id: number;
  species: string;
  breed: string;
  title: string;
  qty: number;
  avgKg: number | null;
  price: number;
  unit: string;
  oldPrice: number | null;
  discount: number;
  location: string;
  county: string;
  hub: string;
  readyDate: string;
  age: string;
  details: string;
  variant: string;
  image: string;
  gallery: string[];
  rating: number;
  sold: number;
  badges: string[];
  flash: boolean;
  choice: boolean;
  official: boolean;
  founding: boolean;
  storeId: number;
  store: Store | null;
  intents: string[];
  isUserUpload: boolean;
  status: string;
  createdAt: string;
}

export interface Variant {
  name: string;
  adj: number;
}

export interface CartItem {
  key: string;
  listingId: number;
  title: string;
  breed: string;
  species: string;
  image: string;
  variant: string;
  qty: number;
  unit: string;
  unitPrice: number;
  avgKg: number | null;
  storeName: string;
  storeId: number;
  location: string;
  hub: string;
}

export interface OrderItem {
  listingId: number | null;
  title: string;
  breed: string;
  species: string;
  image: string;
  variant: string;
  qty: number;
  unit: string;
  unitPrice: number;
  avgKg: number | null;
  estKg: number | null;
  storeName: string;
  storeId: number | null;
  location: string;
}

export interface TimelineStep {
  key: string;
  label: string;
  note: string;
  at: string;
  done: boolean;
}

export type OrderStatus = 'to_pay' | 'to_drop' | 'to_confirm' | 'completed';

export interface Order {
  id: number;
  orderNo: string;
  buyerName: string;
  buyerPhone: string;
  buyerType: string;
  hub: string;
  items: OrderItem[];
  subtotal: number;
  coupon: number;
  total: number;
  status: OrderStatus;
  dropOffPlace: string | null;
  dropOffTime: string | null;
  actualKg: number | null;
  adjustedTotal: number | null;
  payoutStatus: string;
  escrowDeposit: number | null;
  timeline: TimelineStep[];
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: number;
  room: string;
  name: string;
  place: string;
  text: string;
  time: string;
  createdAt: string;
}

export interface PricePoint {
  id: number;
  series: string;
  label: string;
  unit: string;
  dayIndex: number;
  price: number;
  recordedOn: string;
}

export interface PriceReport {
  id: number;
  species: string;
  price: number;
  unit: string;
  place: string;
  name: string;
  note: string;
  createdAt: string;
}

export interface Profile {
  id: number;
  name: string;
  storeName: string;
  county: string;
  phone: string;
  avatar: string;
  storeId: number;
  storeSlug: string | null;
  couponClaimed: boolean;
  joined: string;
  rating: number;
  store: Store | null;
}
