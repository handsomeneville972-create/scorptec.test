// Demo data + in-memory fallback used when Supabase env vars are not configured.
// This keeps the CHICHO prototype browsable (and every image visible) on preview deployments.

const nowIso = () => new Date().toISOString();
const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();
const daysAgo = (d) => new Date(Date.now() - d * 86400 * 1000);

const STORE_ROWS = [
  {
    id: 1,
    slug: 'chicho-official',
    name: 'CHICHO Official Store',
    ownerName: 'CHICHO',
    county: 'Kiambu',
    location: 'Kiambu',
    phone: '0700 000 001',
    rating: 5.0,
    sold: 12480,
    verified: true,
    founding: true,
    official: true,
    since: '2024',
    bio: 'Reared by CHICHO or sourced from verified yards — hub-dressed, hub-weighed, guaranteed.',
    avatar: '/images/chicho-emblem.png',
    cover: '/images/dressed-chicken.jpg',
  },
  {
    id: 2,
    slug: 'wanjirus-yard',
    name: "Wanjiru's Yard",
    ownerName: 'Wanjiru Mwangi',
    county: 'Kiambu',
    location: 'Ruiru, Kiambu',
    phone: '0712 345 678',
    rating: 4.9,
    sold: 862,
    verified: true,
    founding: true,
    official: false,
    since: '2024',
    bio: 'Free-range kienyeji chickens, ducks and goats reared at home in Ruiru. Every bird is weighed at Ruiru hub before it travels.',
    avatar: '/images/farmer2.jpg',
    cover: '/images/chickens.jpg',
  },
  {
    id: 3,
    slug: 'kariukis-poultry',
    name: "Kariuki's Poultry",
    ownerName: 'Peter Kariuki',
    county: 'Kiambu',
    location: 'Limuru, Kiambu',
    phone: '0723 456 789',
    rating: 4.8,
    sold: 530,
    verified: true,
    founding: true,
    official: false,
    since: '2025',
    bio: 'Broiler, kienyeji and turkey batches raised on a family farm in Limuru. Weighed at Limuru and Thika hubs.',
    avatar: '/images/farmer3.jpg',
    cover: '/images/turkey.jpg',
  },
  {
    id: 4,
    slug: 'mwikalis-farm',
    name: "Mwikali's Farm",
    ownerName: 'Mwikali Mutua',
    county: 'Machakos',
    location: 'Athi River, Machakos',
    phone: '0734 567 890',
    rating: 4.8,
    sold: 344,
    verified: true,
    founding: true,
    official: false,
    since: '2025',
    bio: 'Ducks, chicks and goats from Athi River. Vaccinated flocks, every lot weighed on the hub scale.',
    avatar: '/images/farmer4.jpg',
    cover: '/images/ducks.jpg',
  },
];

const storeById = (id) => STORE_ROWS.find((s) => s.id === Number(id)) ?? null;

const LISTINGS = [
  {
    id: 101, species: 'CHICHO', breed: 'Mature kienyeji cockerel, live',
    title: 'Mature Kienyeji Cockerel Live — Free-Range, Maize-Finished Ruiru',
    qty: 38, avgKg: 2.1, price: 1250, unit: 'bird', oldPrice: 1450, discount: 14,
    location: 'Ruiru, Kiambu', county: 'Kiambu', hub: 'Ruiru hub', readyDate: 'Now', age: '7 months',
    details: 'Free-range, maize-finished, vaccinated', variant: 'live',
    image: '/images/rooster.jpg', gallery: ['/images/rooster.jpg', '/images/chickens.jpg', '/images/weigh.jpg'],
    rating: 4.9, sold: 214, badges: ['choice', 'founding'], flash: true, choice: true, official: false,
    founding: true, storeId: 2, store: storeById(2), intents: ['Occasion', 'Broker', 'Home'],
    isUserUpload: true, status: 'active', createdAt: daysAgo(6).toISOString(),
  },
  {
    id: 102, species: 'CHICHO', breed: 'Kienyeji hen, live',
    title: 'Kienyeji Hen Live — Healthy Layer, Ready for the Pot',
    qty: 26, avgKg: 1.9, price: 1450, unit: 'bird', oldPrice: 1650, discount: 12,
    location: 'Limuru, Kiambu', county: 'Kiambu', hub: 'Limuru hub', readyDate: 'Daily', age: '8 months',
    details: 'Free-range, vaccinated, well finished', variant: 'live',
    image: '/images/chickens.jpg', gallery: ['/images/chickens.jpg', '/images/rooster.jpg', '/images/weigh.jpg'],
    rating: 4.8, sold: 98, badges: ['choice', 'founding'], flash: true, choice: true, official: false,
    founding: true, storeId: 3, store: storeById(3), intents: ['Occasion', 'Home'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(5).toISOString(),
  },
  {
    id: 103, species: 'CHICHO', breed: 'Broiler, live',
    title: 'White Broiler Live — Farm-Reared, Ready This Week',
    qty: 240, avgKg: 1.8, price: 210, unit: 'kg live', oldPrice: 240, discount: 13,
    location: 'Athi River, Machakos', county: 'Machakos', hub: 'Athi River hub', readyDate: 'Now', age: '6 weeks',
    details: 'Open-house reared, vaccinated, uniform grade', variant: 'live',
    image: '/images/broiler.jpg', gallery: ['/images/broiler.jpg', '/images/weigh.jpg', '/images/chickens.jpg'],
    rating: 4.8, sold: 156, badges: ['choice', 'founding'], flash: true, choice: true, official: false,
    founding: true, storeId: 4, store: storeById(4), intents: ['Broker', 'Hotel & Large Buyer', 'Occasion'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(4).toISOString(),
  },
  {
    id: 104, species: 'CHICHO', breed: 'Dressed broiler, whole',
    title: 'Dressed Broiler Whole — Chilled, Hub-Weighed',
    qty: 120, avgKg: 1.6, price: 450, unit: 'kg dressed', oldPrice: 520, discount: 13,
    location: 'Kiambu', county: 'Kiambu', hub: 'Kiambu hub', readyDate: 'Daily', age: 'Chilled',
    details: 'Hub-dressed, chilled and labelled — weight guaranteed', variant: 'dressed',
    image: '/images/dressed-chicken.jpg',
    gallery: ['/images/dressed-chicken.jpg', '/images/chicken-cuts.jpg', '/images/weigh.jpg'],
    rating: 5.0, sold: 420, badges: ['official', 'choice'], flash: true, choice: true, official: true,
    founding: false, storeId: 1, store: storeById(1), intents: ['Occasion', 'Hotel & Large Buyer', 'Home'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(8).toISOString(),
  },
  {
    id: 105, species: 'GIGO', breed: 'Boer cross goat, ready',
    title: 'Boer Cross Goat — Ready for the Yard, Weighed Live',
    qty: 12, avgKg: 32, price: 13500, unit: 'head', oldPrice: 15500, discount: 13,
    location: 'Limuru, Kiambu', county: 'Kiambu', hub: 'Limuru hub', readyDate: 'Now', age: '14 months',
    details: 'Grazed on acacia pasture, dewormed and tagged', variant: 'live',
    image: '/images/goats.jpg', gallery: ['/images/goats.jpg', '/images/weigh.jpg'],
    rating: 4.9, sold: 64, badges: ['choice', 'founding'], flash: true, choice: true, official: false,
    founding: true, storeId: 3, store: storeById(3), intents: ['Occasion', 'Broker', 'Home'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(3).toISOString(),
  },
  {
    id: 106, species: 'GIGO', breed: 'Goat kid, weaned',
    title: 'Weaned Boer Goat Kid — Healthy, Ready for a New Home',
    qty: 8, avgKg: 14, price: 7500, unit: 'head', oldPrice: 8500, discount: 12,
    location: 'Ruiru, Kiambu', county: 'Kiambu', hub: 'Ruiru hub', readyDate: 'Daily', age: '4 months',
    details: 'Weaned, dewormed and ready to thrive', variant: 'live',
    image: '/images/goat-kid.jpg', gallery: ['/images/goat-kid.jpg', '/images/goats.jpg', '/images/weigh.jpg'],
    rating: 4.9, sold: 31, badges: ['choice', 'founding'], flash: false, choice: true, official: false,
    founding: true, storeId: 2, store: storeById(2), intents: ['Home', 'Broker'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(2).toISOString(),
  },
  {
    id: 107, species: 'DIDO', breed: 'Muscovy duck, live',
    title: 'Muscovy Duck Live — Healthy Breeder Pair Available',
    qty: 20, avgKg: 2.8, price: 1800, unit: 'bird', oldPrice: 2100, discount: 14,
    location: 'Athi River, Machakos', county: 'Machakos', hub: 'Athi River hub', readyDate: 'Now', age: '6 months',
    details: 'Pond-raised, free-range and vaccinated', variant: 'live',
    image: '/images/ducks.jpg', gallery: ['/images/ducks.jpg', '/images/weigh.jpg'],
    rating: 4.8, sold: 76, badges: ['choice', 'founding'], flash: true, choice: true, official: false,
    founding: true, storeId: 4, store: storeById(4), intents: ['Home', 'Occasion'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(2).toISOString(),
  },
  {
    id: 108, species: 'TITO', breed: 'Turkey, live',
    title: 'Bronze Turkey Live — Healthy Cockerel, Farm-Reared',
    qty: 14, avgKg: 7.2, price: 4200, unit: 'bird', oldPrice: 4800, discount: 13,
    location: 'Limuru, Kiambu', county: 'Kiambu', hub: 'Thika hub', readyDate: 'Daily', age: '8 months',
    details: 'Free-range bronze turkey, farm-reared', variant: 'live',
    image: '/images/turkey.jpg', gallery: ['/images/turkey.jpg', '/images/weigh.jpg'],
    rating: 4.8, sold: 42, badges: ['choice', 'founding'], flash: false, choice: true, official: false,
    founding: true, storeId: 3, store: storeById(3), intents: ['Occasion', 'Hotel & Large Buyer'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(2).toISOString(),
  },
  {
    id: 109, species: 'TITO', breed: 'Turkey meat, dressed',
    title: 'Dressed Turkey Meat — Whole, Chilled & Hub-Weighed',
    qty: 40, avgKg: 6, price: 750, unit: 'kg dressed', oldPrice: 850, discount: 12,
    location: 'Kiambu', county: 'Kiambu', hub: 'Kiambu hub', readyDate: 'Daily', age: 'Chilled',
    details: 'Hub-dressed and chilled for festive tables', variant: 'dressed',
    image: '/images/turkey-dressed.jpg', gallery: ['/images/turkey-dressed.jpg', '/images/turkey.jpg', '/images/weigh.jpg'],
    rating: 5.0, sold: 188, badges: ['official', 'choice'], flash: true, choice: true, official: true,
    founding: false, storeId: 1, store: storeById(1), intents: ['Occasion', 'Hotel & Large Buyer', 'Home'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(7).toISOString(),
  },
  {
    id: 110, species: 'EGGS', breed: 'Layer eggs, tray of 30',
    title: 'Fresh Layer Eggs — Tray of 30, Farm Collected Daily',
    qty: 160, avgKg: null, price: 465, unit: 'tray', oldPrice: 520, discount: 11,
    location: 'Ruiru, Kiambu', county: 'Kiambu', hub: 'Ruiru hub', readyDate: 'Daily', age: 'Fresh',
    details: 'Collected daily, graded and candled', variant: 'eggs',
    image: '/images/eggs.jpg', gallery: ['/images/eggs.jpg', '/images/weigh.jpg'],
    rating: 4.9, sold: 512, badges: ['choice', 'founding'], flash: true, choice: true, official: false,
    founding: true, storeId: 2, store: storeById(2), intents: ['Home', 'Hotel & Large Buyer', 'Occasion'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(1).toISOString(),
  },
  {
    id: 111, species: 'EGGS', breed: 'Kienyeji eggs, tray of 30',
    title: 'Kienyeji Eggs — Rich Yolk, Tray of 30',
    qty: 90, avgKg: null, price: 650, unit: 'tray', oldPrice: 720, discount: 10,
    location: 'Limuru, Kiambu', county: 'Kiambu', hub: 'Limuru hub', readyDate: 'Daily', age: 'Fresh',
    details: 'Free-range kienyeji eggs with rich golden yolks', variant: 'eggs',
    image: '/images/eggs.jpg', gallery: ['/images/eggs.jpg', '/images/weigh.jpg'],
    rating: 4.8, sold: 198, badges: ['choice', 'founding'], flash: false, choice: true, official: false,
    founding: true, storeId: 3, store: storeById(3), intents: ['Home', 'Hotel & Large Buyer'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(1).toISOString(),
  },
  {
    id: 112, species: 'CHICKS', breed: 'Day-old broiler chicks',
    title: 'Day-Old Broiler Chicks — Vaccinated, Ready for Collection',
    qty: 500, avgKg: null, price: 95, unit: 'chick', oldPrice: 110, discount: 14,
    location: 'Athi River, Machakos', county: 'Machakos', hub: 'Athi River hub', readyDate: 'Daily', age: '1 day',
    details: 'Hatchery vaccinated, strong uniform chicks', variant: 'chicks',
    image: '/images/chicks.jpg', gallery: ['/images/chicks.jpg', '/images/chickens.jpg'],
    rating: 4.9, sold: 1240, badges: ['choice', 'founding'], flash: true, choice: true, official: false,
    founding: true, storeId: 4, store: storeById(4), intents: ['Home', 'Broker', 'Occasion'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(1).toISOString(),
  },
  {
    id: 113, species: 'CHICKS', breed: 'Day-old improved kienyeji chicks',
    title: 'Improved Kienyeji Chicks — Day-Old, Vaccinated',
    qty: 300, avgKg: null, price: 120, unit: 'chick', oldPrice: null, discount: 0,
    location: 'Ruiru, Kiambu', county: 'Kiambu', hub: 'Ruiru hub', readyDate: 'Daily', age: '1 day',
    details: 'Hardy improved kienyeji genetics, vaccinated', variant: 'chicks',
    image: '/images/chicks.jpg', gallery: ['/images/chicks.jpg', '/images/chickens.jpg'],
    rating: 4.8, sold: 610, badges: ['choice', 'founding'], flash: false, choice: true, official: false,
    founding: true, storeId: 2, store: storeById(2), intents: ['Home', 'Broker'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(1).toISOString(),
  },
  {
    id: 114, species: 'CUTS', breed: 'Broiler cuts, mixed',
    title: 'Broiler Cuts Mixed — Drumsticks, Wings & Breast, Chilled',
    qty: 60, avgKg: 1, price: 560, unit: 'kg dressed', oldPrice: 640, discount: 13,
    location: 'Kiambu', county: 'Kiambu', hub: 'Kiambu hub', readyDate: 'Daily', age: 'Chilled',
    details: 'Chilled mixed cuts, labelled and hub-weighed', variant: 'dressed',
    image: '/images/chicken-cuts.jpg', gallery: ['/images/chicken-cuts.jpg', '/images/dressed-chicken.jpg', '/images/weigh.jpg'],
    rating: 5.0, sold: 276, badges: ['official', 'choice'], flash: true, choice: true, official: true,
    founding: false, storeId: 1, store: storeById(1), intents: ['Home', 'Hotel & Large Buyer', 'Occasion'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(6).toISOString(),
  },
  {
    id: 115, species: 'CUTS', breed: 'Goat carcass, whole',
    title: 'Goat Carcass Whole — Hub-Dressed & Weighed',
    qty: 6, avgKg: 16, price: 780, unit: 'kg dressed', oldPrice: null, discount: 0,
    location: 'Kajiado', county: 'Kajiado', hub: 'Kajiado hub', readyDate: 'Daily', age: 'Chilled',
    details: 'Hub-dressed goat, weighed on calibrated scale', variant: 'dressed',
    image: '/images/goat-meat.jpg', gallery: ['/images/goat-meat.jpg', '/images/goats.jpg', '/images/weigh.jpg'],
    rating: 4.9, sold: 58, badges: ['official', 'choice'], flash: false, choice: true, official: true,
    founding: false, storeId: 1, store: storeById(1), intents: ['Occasion', 'Hotel & Large Buyer'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(5).toISOString(),
  },
  {
    id: 116, species: 'CUTS', breed: 'Occasion pack — family celebration',
    title: 'Family Celebration Pack — 2 Dressed Chickens + Dressed Turkey',
    qty: 12, avgKg: null, price: 12500, unit: 'pack', oldPrice: 14500, discount: 14,
    location: 'Kiambu', county: 'Kiambu', hub: 'Kiambu hub', readyDate: 'Daily', age: 'Chilled',
    details: 'Two whole dressed chickens and a dressed turkey, hub-weighed', variant: 'pack',
    image: '/images/turkey-dressed.jpg',
    gallery: ['/images/turkey-dressed.jpg', '/images/dressed-chicken.jpg', '/images/turkey.jpg'],
    rating: 5.0, sold: 37, badges: ['official', 'choice'], flash: true, choice: true, official: true,
    founding: false, storeId: 1, store: storeById(1), intents: ['Occasion', 'Home'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(9).toISOString(),
  },
  {
    id: 117, species: 'GIGO', breed: 'Ruracio goat pack',
    title: 'Ruracio Goat Pack — 2 Whole Goats, Hub-Dressed & Weighed',
    qty: 8, avgKg: null, price: 32500, unit: 'pack', oldPrice: 37000, discount: 12,
    location: 'Kiambu', county: 'Kiambu', hub: 'Kiambu hub', readyDate: 'Daily', age: 'Chilled',
    details: 'Two whole goats for the ruracio table, hub-dressed and weighed', variant: 'pack',
    image: '/images/goats.jpg', gallery: ['/images/goats.jpg', '/images/goat-meat.jpg', '/images/weigh.jpg'],
    rating: 5.0, sold: 19, badges: ['official', 'choice'], flash: false, choice: true, official: true,
    founding: false, storeId: 1, store: storeById(1), intents: ['Occasion', 'Hotel & Large Buyer'],
    isUserUpload: false, status: 'active', createdAt: daysAgo(9).toISOString(),
  },
];

const PROFILE = {
  id: 1,
  name: 'Wanjiru Mwangi',
  storeName: "Wanjiru's Yard",
  county: 'Kiambu',
  phone: '0712 345 678',
  avatar: '/images/farmer2.jpg',
  storeId: 2,
  storeSlug: 'wanjirus-yard',
  couponClaimed: false,
  joined: '2024',
  rating: 4.9,
  store: storeById(2),
};

const MESSAGES = [
  { id: 1, room: 'Prices', name: 'Kariuki', place: 'Limuru', text: 'Broiler moving at 210/kg live at Limuru this morning. Feed has held steady.', time: '08:10', createdAt: hoursAgo(5) },
  { id: 2, room: 'Prices', name: 'Wanjiru', place: 'Ruiru', text: 'Kienyeji cockerels still strong at 1,250 a bird. Buyers are asking for 20+.', time: '08:42', createdAt: hoursAgo(4.5) },
  { id: 3, room: 'Prices', name: 'Mwikali', place: 'Athi River', text: 'Egg tray at 465 at the hub. Chicks 95 each, all vaccinated.', time: '09:15', createdAt: hoursAgo(4) },
  { id: 4, room: 'Poultry', name: 'Peter K.', place: 'Thika', text: 'Anyone using chick grower mash with 20% protein? My broilers are at 1.9kg in week five.', time: '09:30', createdAt: hoursAgo(3.5) },
  { id: 5, room: 'Poultry', name: 'Wanjiru', place: 'Ruiru', text: 'Yes, and keep the house dry. Mine hit 1.8kg at six weeks on that ratio.', time: '09:48', createdAt: hoursAgo(3) },
  { id: 6, room: 'Poultry', name: 'CHICHO Official', place: 'Kiambu hub', text: 'Dressed broiler and mixed cuts are fresh at the hub this morning. Order before noon for same-day weighing.', time: '10:05', createdAt: hoursAgo(2.5) },
  { id: 7, room: 'Goats', name: 'Kariuki', place: 'Limuru', text: 'Boer cross goats ready at 32kg average. Weighed live on the Limuru hub scale.', time: '10:20', createdAt: hoursAgo(2) },
  { id: 8, room: 'Vets', name: 'Dr. Njeri', place: 'Kiambu', text: 'Reminder: vaccinate day-old chicks against Newcastle at week one and keep the brooder dry.', time: '10:40', createdAt: hoursAgo(1.5) },
  { id: 9, room: 'Vets', name: 'Mwikali', place: 'Athi River', text: 'Thank you. We finished vaccinations yesterday and all chicks are lively.', time: '11:02', createdAt: hoursAgo(1) },
  { id: 10, room: 'Messages', name: 'CHICHO Official', place: 'Kiambu hub', text: 'Karibu CHICHO! Your yard is live. Reply here if you need help uploading a batch.', time: '11:20', createdAt: hoursAgo(0.8) },
];

const PRICE_SERIES = [
  { series: 'broiler', label: 'Broiler', unit: 'KES / kg live', start: 188, end: 210 },
  { series: 'kienyeji', label: 'Kienyeji', unit: 'KES / bird', start: 1080, end: 1250 },
  { series: 'goat', label: 'Goat', unit: 'KES / head', start: 11800, end: 13500 },
  { series: 'eggs', label: 'Eggs', unit: 'KES / tray', start: 410, end: 465 },
];

const PRICE_POINTS = [];
{
  let id = 1;
  const today = new Date();
  PRICE_SERIES.forEach((s, si) => {
    for (let d = 0; d < 30; d++) {
      const t = d / 29;
      const wobble = Math.sin((d + si * 3) * 0.9) * 0.018 + Math.sin((d + si) * 0.4) * 0.009;
      const raw = s.start + (s.end - s.start) * t;
      const price = s.series === 'goat' ? Math.round((raw * (1 + wobble)) / 50) * 50 : Math.round(raw * (1 + wobble));
      const date = new Date(today.getTime() - (29 - d) * 86400 * 1000);
      PRICE_POINTS.push({
        id: id++,
        series: s.series,
        label: s.label,
        unit: s.unit,
        dayIndex: d + 1,
        price: Math.max(1, price),
        recordedOn: date.toISOString().slice(0, 10),
      });
    }
  });
}

const PRICE_REPORTS = [
  { id: 1, species: 'Broiler', price: 210, unit: 'kg live', place: 'Limuru', name: 'Kariuki', note: 'Graded at hub this morning, average 1.8kg.', createdAt: hoursAgo(3) },
  { id: 2, species: 'Kienyeji', price: 1250, unit: 'bird', place: 'Ruiru', name: 'Wanjiru', note: 'Cockerels, maize-finished.', createdAt: hoursAgo(2.2) },
  { id: 3, species: 'Eggs', price: 465, unit: 'tray', place: 'Athi River', name: 'Mwikali', note: 'Tray of 30, farm collected today.', createdAt: hoursAgo(1.1) },
];

const round = (n) => Math.round(Number(n) || 0);
const isKg = (unit) => typeof unit === 'string' && unit.startsWith('kg');
const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('en-KE');
const lineEst = (it) => (isKg(it.unit) ? it.unitPrice * (Number(it.avgKg) || 0) * it.qty : it.unitPrice * it.qty);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function nairobiNow() {
  return new Date(Date.now() + 3 * 3600 * 1000);
}
function stamp() {
  const d = nairobiNow();
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} · ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}
function nextMorning() {
  const d = nairobiNow();
  d.setUTCDate(d.getUTCDate() + 1);
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} · 07:00`;
}
function nairobiTime() {
  const d = nairobiNow();
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

const STEP_DEFS = [
  ['paid', 'Paid into escrow'],
  ['dropoff', 'Drop-off instructed'],
  ['weighed', 'Weighed at hub'],
  ['payout', 'Money ready to pick'],
  ['completed', 'Completed'],
];

function buildTimeline(stage, info = {}) {
  return STEP_DEFS.map(([key, label], i) => ({
    key,
    label,
    note: info[key] || '',
    at: i < stage ? (info.at || '') : '',
    done: i < stage,
  }));
}

function mergeTimeline(prev, stage, info = {}) {
  const next = buildTimeline(stage, info);
  return next.map((step) => {
    const old = Array.isArray(prev) ? prev.find((p) => p.key === step.key) : null;
    if (step.done && old && old.done) {
      return { ...step, at: old.at || step.at, note: step.note || old.note || '' };
    }
    return step;
  });
}

const makeItem = (over = {}) => {
  const qty = Math.max(1, round(over.qty) || 1);
  const unit = String(over.unit || 'bird');
  const avgKg = over.avgKg === null || over.avgKg === undefined ? null : Number(over.avgKg);
  const unitPrice = Math.max(1, round(over.unitPrice));
  return {
    listingId: over.listingId ?? null,
    title: String(over.title || 'Listing').slice(0, 220),
    breed: String(over.breed || '').slice(0, 120),
    species: String(over.species || 'CHICHO'),
    image: String(over.image || '/images/weigh.jpg').slice(0, 400),
    variant: String(over.variant || 'As listed').slice(0, 60),
    qty,
    unit,
    unitPrice,
    avgKg,
    estKg: isKg(unit) ? Math.round((avgKg || 0) * qty * 10) / 10 : null,
    storeName: String(over.storeName || '').slice(0, 80),
    storeId: over.storeId ?? null,
    location: String(over.location || '').slice(0, 80),
  };
};

const ORDERS = [
  {
    id: 1001, orderNo: 'CH-2001', buyerName: 'Wanjiru M.', buyerPhone: '0712 345 678', buyerType: 'Occasion', hub: 'Ruiru hub',
    items: [makeItem({ listingId: 102, title: 'Kienyeji Hen Live — Healthy Layer, Ready for the Pot', breed: 'Kienyeji hen, live', species: 'CHICHO', image: '/images/chickens.jpg', variant: 'Live — as reared', qty: 2, unit: 'bird', unitPrice: 1450, avgKg: 1.9, storeName: "Kariuki's Poultry", storeId: 3, location: 'Limuru, Kiambu' })],
    subtotal: 2900, coupon: 0, total: 2900, status: 'completed', dropOffPlace: null, dropOffTime: null,
    actualKg: null, adjustedTotal: 2900, payoutStatus: 'picked', escrowDeposit: 870,
    timeline: buildTimeline(5, {
      at: '16 Dec · 09:10',
      paid: 'KES 870 held in escrow — 30% deposit (placeholder, no real money moved).',
      dropoff: 'Dropped at Ruiru hub and counted.',
      weighed: 'Count verified at the hub — 2 birds graded.',
      payout: 'KES 2,900 ready to pick at Ruiru hub.',
      completed: 'Buyer confirmed. KES 2,900 picked by the seller.',
    }),
    createdAt: daysAgo(3).toISOString(), updatedAt: daysAgo(2).toISOString(),
  },
  {
    id: 1002, orderNo: 'CH-2002', buyerName: 'Hotel Serena Kitchen', buyerPhone: '0720 111 222', buyerType: 'Hotel & Large Buyer', hub: 'Kiambu hub',
    items: [makeItem({ listingId: 103, title: 'White Broiler Live — Farm-Reared, Ready This Week', breed: 'Broiler, live', species: 'CHICHO', image: '/images/broiler.jpg', variant: 'Live — as reared', qty: 4, unit: 'kg live', unitPrice: 210, avgKg: 1.8, storeName: "Mwikali's Farm", storeId: 4, location: 'Athi River, Machakos' })],
    subtotal: 1512, coupon: 0, total: 1512, status: 'to_drop', dropOffPlace: 'Kiambu hub — CHICHO weighing bay, Gate B', dropOffTime: nextMorning(),
    actualKg: null, adjustedTotal: null, payoutStatus: 'held', escrowDeposit: 454,
    timeline: buildTimeline(2, {
      at: '18 Dec · 14:20',
      paid: 'KES 454 held in escrow — 30% deposit (placeholder, no real money moved).',
      dropoff: 'Drop at Kiambu hub. Bring 4 crates and quote CH-2002.',
    }),
    createdAt: daysAgo(1).toISOString(), updatedAt: hoursAgo(2),
  },
  {
    id: 1003, orderNo: 'CH-2003', buyerName: 'Wanjiku K.', buyerPhone: '0733 222 333', buyerType: 'Occasion', hub: 'Thika hub',
    items: [makeItem({ listingId: 109, title: 'Dressed Turkey Meat — Whole, Chilled & Hub-Weighed', breed: 'Turkey meat, dressed', species: 'TITO', image: '/images/turkey-dressed.jpg', variant: 'Dressed — chilled', qty: 1, unit: 'kg dressed', unitPrice: 750, avgKg: 6, storeName: 'CHICHO Official Store', storeId: 1, location: 'Kiambu' })],
    subtotal: 4500, coupon: 0, total: 4500, status: 'to_confirm', dropOffPlace: null, dropOffTime: null,
    actualKg: 5.8, adjustedTotal: 4350, payoutStatus: 'ready', escrowDeposit: 1350,
    timeline: buildTimeline(4, { at: '18 Dec · 10:05', paid: 'KES 1,350 held in escrow — 30% deposit (placeholder, no real money moved).', dropoff: 'Drop-off instructed at Thika hub.', weighed: 'Scale read 5.8kg against 6kg estimated. Short weight — KES 150 refunded to the buyer.', payout: 'KES 4,350 ready to pick at Thika hub.' }),
    createdAt: daysAgo(2).toISOString(), updatedAt: hoursAgo(5),
  },
  {
    id: 1004, orderNo: 'CH-2004', buyerName: 'James M.', buyerPhone: '0744 333 444', buyerType: 'Home', hub: 'Kajiado hub',
    items: [makeItem({ listingId: 106, title: 'Weaned Boer Goat Kid — Healthy, Ready for a New Home', breed: 'Goat kid, weaned', species: 'GIGO', image: '/images/goat-kid.jpg', variant: 'Live — as reared', qty: 1, unit: 'head', unitPrice: 7500, avgKg: 14, storeName: "Wanjiru's Yard", storeId: 2, location: 'Ruiru, Kiambu' })],
    subtotal: 7500, coupon: 300, total: 7200, status: 'to_pay', dropOffPlace: null, dropOffTime: null,
    actualKg: null, adjustedTotal: null, payoutStatus: 'pending', escrowDeposit: null,
    timeline: buildTimeline(0),
    createdAt: hoursAgo(2), updatedAt: hoursAgo(2),
  },
];

let nextListingId = 2001;
let nextOrderId = 1005;
let nextMessageId = 101;
let nextReportId = 101;

function orderView(o) {
  return { ...o, items: o.items.map((it) => ({ ...it })), timeline: o.timeline.map((s) => ({ ...s })) };
}

const demo = {
  getListings() {
    return LISTINGS.filter((l) => l.status === 'active').map((l) => ({ ...l, store: l.store ? { ...l.store } : null }));
  },

  createListing(body = {}) {
    const species = String(body.species || '').toUpperCase();
    if (!['CHICHO', 'GIGO', 'DIDO', 'TITO', 'EGGS', 'CHICKS', 'CUTS'].includes(species)) {
      return { status: 400, body: { error: 'Choose a valid species section.' } };
    }
    const title = String(body.title || '').trim();
    if (title.length < 8) return { status: 400, body: { error: 'Give the listing a descriptive title.' } };
    const price = Number(body.price);
    const qty = Math.round(Number(body.qty));
    if (!(price > 0)) return { status: 400, body: { error: 'Enter a price above zero.' } };
    if (!(qty >= 1)) return { status: 400, body: { error: 'Enter a quantity of at least 1.' } };
    const unit = String(body.unit || '').trim();
    if (!unit) return { status: 400, body: { error: 'Unit is required.' } };
    const store = STORE_ROWS.find((s) => s.id === Number(body.storeId));
    if (!store) return { status: 400, body: { error: 'Seller store not found.' } };
    const avgKg = body.avgKg === null || body.avgKg === undefined || body.avgKg === '' ? null : Number(body.avgKg);
    if (avgKg !== null && !(avgKg > 0)) return { status: 400, body: { error: 'Average weight must be above zero.' } };
    const suggested = Number(body.suggestedRate) || 0;
    let discount = 0;
    let oldPrice = null;
    let flash = false;
    if (suggested > price) {
      discount = Math.max(1, Math.round((1 - price / suggested) * 100));
      oldPrice = suggested;
      flash = discount >= 8;
    }
    const listing = {
      id: nextListingId++,
      species,
      breed: String(body.breed || title).slice(0, 120),
      title: title.slice(0, 220),
      qty,
      avgKg,
      price,
      unit: unit.slice(0, 30),
      oldPrice,
      discount,
      location: String(body.location || 'Kiambu').slice(0, 80),
      county: String(body.county || 'Kiambu').slice(0, 60),
      hub: String(body.hub || 'Kiambu hub').slice(0, 60),
      readyDate: String(body.readyDate || 'Now').slice(0, 30),
      age: String(body.age || '').slice(0, 40),
      details: String(body.details || '').slice(0, 400),
      variant: String(body.variant || 'live').slice(0, 20),
      image: String(body.image || '/images/weigh.jpg').slice(0, 2000000),
      gallery: Array.isArray(body.gallery) ? body.gallery.slice(0, 6).map((g) => String(g).slice(0, 2000000)) : [],
      rating: 5.0,
      sold: 0,
      badges: ['choice', 'founding'],
      flash,
      choice: true,
      official: false,
      founding: true,
      storeId: store.id,
      store: { ...store },
      intents: Array.isArray(body.intents) ? body.intents : [],
      isUserUpload: true,
      status: 'active',
      createdAt: nowIso(),
    };
    LISTINGS.unshift(listing);
    return { status: 201, body: listing };
  },

  deleteListing(id) {
    const idx = LISTINGS.findIndex((l) => l.id === Number(id));
    if (idx === -1) return { status: 404, body: { error: 'Listing not found.' } };
    if (!LISTINGS[idx].isUserUpload) return { status: 403, body: { error: 'Only your own uploads can be deleted.' } };
    LISTINGS.splice(idx, 1);
    return { status: 200, body: { ok: true } };
  },

  getProfile() {
    return { ...PROFILE, store: storeById(PROFILE.storeId) };
  },

  updateProfile(body = {}) {
    const patch = {};
    if (typeof body.name === 'string' && body.name.trim()) patch.name = body.name.trim().slice(0, 80);
    if (typeof body.storeName === 'string' && body.storeName.trim()) patch.storeName = body.storeName.trim().slice(0, 80);
    if (typeof body.county === 'string' && body.county.trim()) patch.county = body.county.trim().slice(0, 60);
    if (typeof body.phone === 'string' && body.phone.trim()) patch.phone = body.phone.trim().slice(0, 30);
    if (typeof body.couponClaimed === 'boolean') patch.couponClaimed = body.couponClaimed;
    if (!Object.keys(patch).length) return { status: 400, body: { error: 'Nothing to update.' } };
    Object.assign(PROFILE, patch);
    const store = STORE_ROWS.find((s) => s.id === PROFILE.storeId);
    if (store) {
      if (patch.storeName) store.name = patch.storeName;
      if (patch.county) {
        store.county = patch.county;
        store.location = patch.county;
        PROFILE.county = patch.county;
      }
    }
    return { status: 200, body: { ...PROFILE, store: store ? { ...store } : null } };
  },

  getStores() {
    return STORE_ROWS.map((s) => ({ ...s }));
  },

  getStore(slug) {
    const store = STORE_ROWS.find((s) => s.slug === slug);
    if (!store) return { status: 404, body: { error: 'Store not found.' } };
    return {
      status: 200,
      body: {
        store: { ...store },
        listings: LISTINGS.filter((l) => l.storeId === store.id && l.status === 'active').map((l) => ({ ...l, store: { ...store } })),
      },
    };
  },

  getMessages() {
    return MESSAGES.map((m) => ({ ...m }));
  },

  createMessage(body = {}) {
    const text = String(body.text || '').trim();
    if (!text) return { status: 400, body: { error: 'Write a message first.' } };
    if (text.length > 600) return { status: 400, body: { error: 'Keep messages under 600 characters.' } };
    const room = ['Prices', 'Poultry', 'Goats', 'Vets', 'Messages'].includes(body.room) ? body.room : 'Prices';
    const msg = {
      id: nextMessageId++,
      room,
      name: String(body.name || 'Farmer').trim().slice(0, 60) || 'Farmer',
      place: String(body.place || 'the yard').trim().slice(0, 60) || 'the yard',
      text,
      time: nairobiTime(),
      createdAt: nowIso(),
    };
    MESSAGES.push(msg);
    return { status: 201, body: { ...msg } };
  },

  getPricePoints() {
    return PRICE_POINTS.map((p) => ({ ...p }));
  },

  getPriceReports() {
    return PRICE_REPORTS.map((r) => ({ ...r }));
  },

  createPriceReport(body = {}) {
    const price = Number(body.price);
    if (!(price > 0)) return { status: 400, body: { error: 'Enter the price you were paid.' } };
    const report = {
      id: nextReportId++,
      species: String(body.species || 'Broiler').slice(0, 40),
      price,
      unit: String(body.unit || 'kg live').slice(0, 30),
      place: String(body.place || 'Kiambu').slice(0, 60),
      name: String(body.name || 'Farmer').slice(0, 60),
      note: String(body.note || '').slice(0, 240),
      createdAt: nowIso(),
    };
    PRICE_REPORTS.unshift(report);
    return { status: 201, body: { ...report } };
  },

  getOrders() {
    return ORDERS.map(orderView);
  },

  getOrder(id) {
    const o = ORDERS.find((x) => x.id === Number(id));
    if (!o) return { status: 404, body: { error: 'Order not found.' } };
    return { status: 200, body: orderView(o) };
  },

  createOrder(body = {}) {
    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (!rawItems.length) return { status: 400, body: { error: 'Your cart is empty.' } };
    const phone = String(body.buyerPhone || '');
    if (phone.replace(/\D/g, '').length < 9) return { status: 400, body: { error: 'Enter a phone number with at least 9 digits.' } };
    const buyerName = String(body.buyerName || '').trim();
    if (buyerName.length < 2) return { status: 400, body: { error: 'Tell us who is buying.' } };
    const hubs = ['Kiambu hub', 'Ruiru hub', 'Thika hub', 'Limuru hub', 'Naivasha hub', 'Kajiado hub', 'Athi River hub'];
    const buyers = ['Occasion', 'Broker', 'Hotel & Large Buyer', 'Home'];
    const hub = hubs.includes(body.hub) ? body.hub : hubs[0];
    const buyerType = buyers.includes(body.buyerType) ? body.buyerType : 'Home';
    const items = rawItems.map((it) => makeItem(it));
    const subtotal = round(items.reduce((a, it) => a + lineEst(it), 0));
    const coupon = Math.min(round(body.coupon), subtotal >= 2000 ? 300 : 0);
    const total = Math.max(0, subtotal - coupon);
    const id = nextOrderId++;
    const order = {
      id,
      orderNo: `CH-${1000 + id}`,
      buyerName: buyerName.slice(0, 80),
      buyerPhone: phone.slice(0, 30),
      buyerType,
      hub,
      items,
      subtotal,
      coupon,
      total,
      status: 'to_pay',
      dropOffPlace: null,
      dropOffTime: null,
      actualKg: null,
      adjustedTotal: null,
      payoutStatus: 'pending',
      escrowDeposit: null,
      timeline: buildTimeline(0),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    ORDERS.unshift(order);
    return { status: 201, body: orderView(order) };
  },

  updateOrder(body = {}) {
    const orderId = Number(body.id);
    if (!orderId) return { status: 400, body: { error: 'Order id is required.' } };
    const row = ORDERS.find((o) => o.id === orderId);
    if (!row) return { status: 404, body: { error: 'Order not found.' } };
    const { action, weights } = body;
    const items = row.items;
    const now = stamp();
    if (action === 'pay') {
      if (row.status !== 'to_pay') return { status: 400, body: { error: 'This order is already past payment.' } };
      const deposit = round(Number(row.total) * 0.3);
      const dropOffPlace = `${row.hub} — CHICHO weighing bay, Gate B`;
      const dropOffTime = nextMorning();
      const qty = items.reduce((a, it) => a + (it.qty || 0), 0);
      row.status = 'to_drop';
      row.payoutStatus = 'held';
      row.escrowDeposit = deposit;
      row.dropOffPlace = dropOffPlace;
      row.dropOffTime = dropOffTime;
      row.timeline = mergeTimeline(row.timeline, 2, {
        at: now,
        paid: `KES ${fmt(deposit)} held in escrow — 30% deposit (placeholder, no real money moved).`,
        dropoff: `Drop at ${row.hub}, ${dropOffTime}. Bring ${qty} head in crates and quote ${row.orderNo}.`,
      });
    } else if (action === 'weigh') {
      if (row.status !== 'to_drop') return { status: 400, body: { error: 'This order is not awaiting drop-off.' } };
      const list = Array.isArray(weights) ? weights : [];
      let adjusted = 0;
      let actualTotal = 0;
      let anyKg = false;
      items.forEach((it, i) => {
        if (isKg(it.unit)) {
          anyKg = true;
          const w = Number(list[i]);
          const kg = w > 0 ? w : (Number(it.avgKg) || 0) * (it.qty || 1);
          actualTotal += kg;
          adjusted += it.unitPrice * kg;
        } else {
          adjusted += it.unitPrice * (it.qty || 1);
        }
      });
      const adjustedTotal = Math.max(0, round(adjusted - (Number(row.coupon) || 0)));
      const estTotal = Number(row.total) || 0;
      const diff = adjustedTotal - estTotal;
      const diffNote = diff === 0 ? 'No change to the estimate.' : diff < 0 ? `Short weight — KES ${fmt(Math.abs(diff))} refunded to the buyer.` : `Over weight — buyer tops up KES ${fmt(diff)}.`;
      const estKgTotal = items.reduce((a, it) => a + (Number(it.estKg) || 0), 0);
      const qty = items.reduce((a, it) => a + (it.qty || 0), 0);
      const actualKg = anyKg ? Math.round(actualTotal * 10) / 10 : null;
      row.status = 'to_confirm';
      row.payoutStatus = 'ready';
      row.actualKg = actualKg;
      row.adjustedTotal = adjustedTotal;
      row.timeline = mergeTimeline(row.timeline, 4, {
        at: now,
        weighed: anyKg
          ? `Scale read ${actualKg}kg against ${estKgTotal}kg estimated. ${diffNote}`
          : `Count verified at the hub — ${qty} units graded. ${diffNote}`,
        payout: `KES ${fmt(adjustedTotal)} ready to pick at ${row.hub}. Show order ${row.orderNo} at the payout desk.`,
      });
    } else if (action === 'complete') {
      if (row.status !== 'to_confirm') return { status: 400, body: { error: 'This order is not awaiting confirmation.' } };
      const paid = Number(row.adjustedTotal ?? row.total) || 0;
      row.status = 'completed';
      row.payoutStatus = 'picked';
      row.timeline = mergeTimeline(row.timeline, 5, {
        at: now,
        completed: `Buyer confirmed. KES ${fmt(paid)} picked by the seller.`,
      });
    } else {
      return { status: 400, body: { error: 'Unknown order action.' } };
    }
    row.updatedAt = nowIso();
    return { status: 200, body: orderView(row) };
  },
};

export default demo;
