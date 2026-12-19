import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, Store, Trash2, Wallet } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { BUYER_TYPES, CATEGORIES, COUNTIES, HUBS, SELL_SPECIES, SELL_TYPES } from '../lib/catalog';
import { fileToBase64, formatReady, kes, num } from '../lib/format';
import type { Listing } from '../lib/types';
import ProductCard from '../components/ProductCard';
import { Spinner } from '../components/ui';

const COUNTY_HUB: Record<string, string> = {
  Kiambu: 'Kiambu hub',
  Nairobi: 'Ruiru hub',
  Machakos: 'Athi River hub',
  Kajiado: 'Kajiado hub',
  Nakuru: 'Naivasha hub',
  "Murang'a": 'Thika hub',
  Nyeri: 'Thika hub',
  Embu: 'Thika hub',
};

const field = 'mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm focus:border-gold';
const flabel = 'text-xs font-bold text-dim';

export default function Sell() {
  const navigate = useNavigate();
  const { profile, refreshListings } = useShop();
  const { notify } = useToast();

  const [species, setSpecies] = useState('CHICHO');
  const [mode, setMode] = useState<'live' | 'dressed'>('live');
  const [typeIdx, setTypeIdx] = useState(0);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [qty, setQty] = useState(40);
  const [age, setAge] = useState('7 months');
  const [kg, setKg] = useState(2.1);
  const [rate, setRate] = useState(1250);
  const [county, setCounty] = useState('Kiambu');
  const [town, setTown] = useState('Kiambu');
  const [hub, setHub] = useState('Kiambu hub');
  const [readyMode, setReadyMode] = useState('Now');
  const [readyDate, setReadyDate] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setCounty(profile.county);
      setTown(profile.county);
      setHub(COUNTY_HUB[profile.county] ?? 'Kiambu hub');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  const types = useMemo(() => {
    const all = SELL_TYPES[species] ?? [];
    return species === 'CHICHO' ? all.filter((t) => t.variant === mode) : all;
  }, [species, mode]);

  const t = types[Math.min(typeIdx, types.length - 1)] ?? SELL_TYPES.CHICHO[0];
  const kgEnabled = t.unit.startsWith('kg');

  const pickSpecies = (id: string) => {
    setSpecies(id);
    setMode('live');
    setTypeIdx(0);
    const first = SELL_TYPES[id][0];
    setRate(first.rate);
    setKg(first.kgDefault);
    setQty(id === 'EGGS' ? 40 : id === 'CHICKS' ? 100 : id === 'GIGO' ? 10 : 40);
    setAge(id === 'EGGS' || id === 'CHICKS' ? '1 day' : id === 'GIGO' ? '14 months' : id === 'DIDO' ? '6 months' : id === 'TITO' ? '8 months' : '7 months');
    setPhoto(null);
    setPhotoError('');
    setError('');
  };

  const pickMode = (m: 'live' | 'dressed') => {
    setMode(m);
    setTypeIdx(0);
    const first = SELL_TYPES.CHICHO.find((x) => x.variant === m);
    if (first) {
      setRate(first.rate);
      setKg(first.kgDefault);
    }
  };

  const pickType = (idx: number) => {
    setTypeIdx(idx);
    const tt = types[idx];
    if (tt) {
      setRate(tt.rate);
      setKg(tt.kgDefault);
    }
  };

  const pickCounty = (c: string) => {
    setCounty(c);
    setHub(COUNTY_HUB[c] ?? 'Kiambu hub');
  };

  const ready = readyMode === 'On a date' ? (readyDate ? formatReady(readyDate) : '') : readyMode;
  const location = town.trim() ? `${town.trim()}, ${county}` : county;
  const base = t.type.split(',')[0];
  const autoTitle = `${base} ${t.variant === 'live' ? 'Live' : t.variant === 'dressed' ? 'Dressed' : ''} ${
    kgEnabled ? `${kg}kg ` : ''
  }Farm Raised ${details.trim() || 'Quality Stock'} ${town.trim() || county} Kenya Ready ${ready || 'Now'}`
    .replace(/\s+/g, ' ')
    .trim();
  const finalTitle = title.trim() || autoTitle;

  const suggested = t.rate;
  const discount = rate < suggested ? Math.max(1, Math.round((1 - rate / suggested) * 100)) : 0;
  const oldPrice = discount > 0 ? suggested : null;
  const flash = discount >= 8;

  const unitValue = kgEnabled ? rate * kg : rate;
  const gross = Math.round(unitValue * qty);
  const fee = Math.round(gross * 0.03);
  const grading = t.unit === 'bird' || t.unit === 'head' || t.unit === 'pair' ? qty * 15 : 0;
  const payout = Math.max(0, gross - fee - grading);

  const preview: Listing = {
    id: 0,
    species,
    breed: t.type,
    title: finalTitle,
    qty,
    avgKg: kgEnabled ? kg : null,
    price: rate,
    unit: t.unit,
    oldPrice,
    discount,
    location,
    county,
    hub,
    readyDate: ready || 'Now',
    age,
    details: details.trim() || 'Reared at home, weighed at the hub.',
    variant: t.variant,
    image: photo || t.image,
    gallery: [],
    rating: 5.0,
    sold: 0,
    badges: ['choice', 'founding'],
    flash,
    choice: true,
    official: false,
    founding: true,
    storeId: profile?.storeId ?? 0,
    store: profile?.store ?? null,
    intents: [...BUYER_TYPES],
    isUserUpload: true,
    status: 'active',
    createdAt: '',
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    if (!file.type.startsWith('image/')) {
      setPhotoError('Choose an image file (JPG or PNG).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Image is larger than 5MB. Choose a smaller photo.');
      return;
    }
    setUploading(true);
    try {
      const base64 = await fileToBase64(file);
      const { url } = await api.upload({ fileName: file.name, fileBase64: base64, contentType: file.type });
      setPhoto(url);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Upload failed. Try again.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const publish = async () => {
    setError('');
    if (!profile?.storeId) {
      setError('Your seller profile is still loading. Wait a moment and try again.');
      return;
    }
    if (!(qty >= 1)) {
      setError('Quantity must be at least 1.');
      return;
    }
    if (!(rate >= 1)) {
      setError('Enter a price above zero.');
      return;
    }
    if (kgEnabled && !(kg >= 0.1)) {
      setError('Average weight must be at least 0.1kg.');
      return;
    }
    if (readyMode === 'On a date' && !readyDate) {
      setError('Pick the date the batch will be ready.');
      return;
    }
    setBusy(true);
    try {
      await api.createListing({
        species,
        breed: t.type,
        title: finalTitle,
        qty,
        avgKg: kgEnabled ? kg : null,
        price: rate,
        unit: t.unit,
        location,
        county,
        hub,
        readyDate: ready,
        age: age.trim() || '—',
        details: details.trim(),
        variant: t.variant,
        image: photo || t.image,
        gallery: photo ? [photo, '/images/weigh.jpg'] : [t.image, '/images/weigh.jpg'],
        intents: [...BUYER_TYPES],
        storeId: profile.storeId,
        suggestedRate: suggested,
      });
      await refreshListings();
      notify('Product published — live in Market and My Yard.');
      navigate('/yard?tab=listings');
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Not saved. The product did not publish — check the connection and press publish again.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-3 pb-8 sm:px-4">
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-night px-4 py-4 text-[#F3EAD2] shadow-sm">
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gold text-black">
          <Store size={22} />
        </span>
        <div className="min-w-0">
          <h1 className="font-display text-[30px] font-extrabold uppercase leading-none tracking-wide">Seller Center — upload a product</h1>
          <p className="mt-1 text-[13px] text-[#CFC4A8]">
            You rear them at home. Upload here; when it sells we tell you where to drop the animals and where to pick your money.
          </p>
        </div>
        <div className="ml-auto hidden gap-2 text-xs font-semibold text-[#CFC4A8] md:flex">
          <span className="rounded-full bg-white/10 px-3 py-1.5">1 · Product info</span>
          <span className="rounded-full bg-white/10 px-3 py-1.5">2 · Price & stock</span>
          <span className="rounded-full bg-gold px-3 py-1.5 font-extrabold text-black">3 · Publish</span>
        </div>
      </div>

      <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          {/* SPECIES */}
          <section className="rounded-lg bg-white p-4 shadow-sm">
            <h2 className="text-sm font-extrabold">Species</h2>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SELL_SPECIES.map((id) => {
                const c = CATEGORIES.find((x) => x.id === id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => pickSpecies(id)}
                    aria-pressed={species === id}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition ${
                      species === id ? 'border-gold bg-cream text-gold-dark' : 'border-line text-dim hover:border-gold/60'
                    }`}
                  >
                    <img src={c?.image} alt="" className="h-6 w-6 rounded-full object-cover" />
                    {c?.label ?? id}
                  </button>
                );
              })}
            </div>

            {species === 'CHICHO' && (
              <>
                <p className="mt-4 text-xs font-bold uppercase tracking-wide text-dim">Live or dressed</p>
                <div className="mt-1.5 flex gap-2">
                  {(['live', 'dressed'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => pickMode(m)}
                      aria-pressed={mode === m}
                      className={`rounded-lg border px-4 py-2 text-[13px] font-bold capitalize transition ${
                        mode === m ? 'border-gold bg-cream text-gold-dark' : 'border-line text-dim hover:border-gold/60'
                      }`}
                    >
                      {m === 'live' ? 'Live — as reared' : 'Dressed — at hub'}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={flabel}>Product type</span>
                <select value={typeIdx} onChange={(e) => pickType(Number(e.target.value))} className={field}>
                  {types.map((o, i) => (
                    <option key={o.type} value={i}>
                      {o.type} — {kes(o.rate)} / {o.unit}
                    </option>
                  ))}
                </select>
              </label>
              <div>
                <span className={flabel}>Your store</span>
                <div className="mt-1 flex items-center justify-between gap-2 rounded-lg border border-line bg-bone px-3 py-2.5 text-sm">
                  <span className="truncate font-semibold">{profile?.storeName ?? 'Loading…'}</span>
                  <button type="button" onClick={() => navigate('/yard')} className="shrink-0 text-xs font-bold text-gold-dark hover:underline">
                    Edit in My Yard
                  </button>
                </div>
              </div>
            </div>

            <label className="mt-3 block">
              <span className={flabel}>Product title (keyword-rich sells — leave blank and we write it)</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={autoTitle} className={field} />
            </label>

            <label className="mt-3 block">
              <span className={flabel}>How you reared them</span>
              <input
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Free-range, maize-finished, vaccinated…"
                className={field}
              />
            </label>

            <div className="mt-3">
              <p className={flabel}>Photo</p>
              {photo ? (
                <div className="mt-1.5 flex items-center gap-3 rounded-lg border border-line p-2.5">
                  <img src={photo} alt="Listing photo preview" className="h-20 w-20 rounded-md object-cover" />
                  <div className="min-w-0 flex-1 text-xs text-dim">
                    <p className="font-bold text-leaf">Photo uploaded</p>
                    <p>It becomes the cover of your listing and shows in Market.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPhoto(null)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[11px] font-bold text-dim transition hover:border-flash hover:text-flash"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              ) : (
                <label
                  className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gold/50 bg-cream/50 px-4 py-6 text-center transition hover:border-gold hover:bg-cream ${
                    uploading ? 'opacity-60' : ''
                  }`}
                >
                  <input type="file" accept="image/*" className="sr-only" onChange={onFile} disabled={uploading} />
                  {uploading ? <Spinner className="h-6 w-6 text-gold-dark" /> : <ImagePlus size={26} className="text-gold-dark" />}
                  <span className="mt-2 text-[13px] font-extrabold text-gold-dark">
                    {uploading ? 'Uploading photo…' : 'Upload a photo of your animals'}
                  </span>
                  <span className="mt-0.5 text-[11px] text-dim">
                    JPG or PNG, up to 5MB. Optional — without a photo we use the {CATEGORIES.find((c) => c.id === species)?.label} photo.
                  </span>
                </label>
              )}
              {photoError && (
                <p role="alert" className="mt-1.5 text-xs font-semibold text-flash">
                  {photoError}
                </p>
              )}
            </div>
          </section>

          {/* PRICE, STOCK & DROP-OFF */}
          <section className="rounded-lg bg-white p-4 shadow-sm">
            <h2 className="text-sm font-extrabold">Price, stock & drop-off</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <label className="block">
                <span className={flabel}>Price (KES / {t.unit})</span>
                <input
                  type="number"
                  min={1}
                  value={rate}
                  onChange={(e) => setRate(Math.max(1, Number(e.target.value) || 1))}
                  className={`${field} font-display text-xl font-extrabold text-gold-dark tnum`}
                />
              </label>
              <label className="block">
                <span className={flabel}>Stock quantity</span>
                <input
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Math.round(Number(e.target.value) || 1)))}
                  className={`${field} tnum`}
                />
              </label>
              <label className="block">
                <span className={flabel}>Avg kg each</span>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={kgEnabled ? kg : 0}
                  disabled={!kgEnabled}
                  onChange={(e) => setKg(Math.max(0.1, Number(e.target.value) || 0.1))}
                  className={`${field} tnum disabled:opacity-40`}
                />
              </label>
              <label className="block">
                <span className={flabel}>Age</span>
                <input value={age} onChange={(e) => setAge(e.target.value)} className={field} />
              </label>
              <label className="block">
                <span className={flabel}>County</span>
                <select value={county} onChange={(e) => pickCounty(e.target.value)} className={field}>
                  {COUNTIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={flabel}>Town / area</span>
                <input value={town} onChange={(e) => setTown(e.target.value)} placeholder="Ruiru" className={field} />
              </label>
              <label className="block">
                <span className={flabel}>Nearest hub (drop-off)</span>
                <select value={hub} onChange={(e) => setHub(e.target.value)} className={field}>
                  {HUBS.map((h) => (
                    <option key={h}>{h}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={flabel}>Ready</span>
                <select value={readyMode} onChange={(e) => setReadyMode(e.target.value)} className={field}>
                  {['Now', 'Daily', 'Fri', 'Sat', 'Sun', 'Mon', 'On a date'].map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              {readyMode === 'On a date' && (
                <label className="block">
                  <span className={flabel}>Ready date</span>
                  <input type="date" value={readyDate} onChange={(e) => setReadyDate(e.target.value)} className={field} />
                </label>
              )}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-dim">
              Suggested from today's hub index: <b className="text-ink">{kes(t.rate)} / {t.unit}</b>. Price under it and your
              listing gets the Flash Deal badge and a slashed old price.
            </p>

            {error && (
              <p role="alert" className="mt-3 rounded-lg bg-cream px-3 py-2.5 text-[13px] font-semibold text-gold-dark">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={publish}
              disabled={busy || uploading}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-sm font-extrabold text-black shadow transition hover:bg-gold-bright disabled:opacity-50 sm:w-auto sm:px-12"
            >
              {busy && <Spinner />} {busy ? 'Publishing…' : 'Publish product →'}
            </button>
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-44">
          <div className="rounded-lg bg-white p-3 shadow-sm">
            <p className="px-1 pb-2 text-xs font-extrabold uppercase tracking-wide text-dim">Buyer preview</p>
            <ProductCard l={preview} />
          </div>

          <div className="rounded-lg bg-white p-4 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-extrabold">
              <Wallet size={16} className="text-gold-dark" /> Money you pick
            </h2>
            <p className="mt-2 font-display text-[44px] font-extrabold leading-none text-gold-dark tnum">{num(payout)}</p>
            <p className="mt-1 text-xs text-dim">
              KES to you if all {qty.toLocaleString()} sell, estimated — corrected to true hub weight.
            </p>
            <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-[13px]">
              <p className="flex justify-between gap-2">
                <span className="text-dim">
                  {qty.toLocaleString()} × {kgEnabled ? `${kg}kg × ${kes(rate)}` : kes(rate)}
                </span>
                <span className="font-semibold tnum">{kes(gross)}</span>
              </p>
              <p className="flex justify-between gap-2">
                <span className="text-dim">CHICHO commission 3%</span>
                <span className="font-semibold tnum">− {kes(fee)}</span>
              </p>
              <p className="flex justify-between gap-2">
                <span className="text-dim">Hub grading KES 15/head</span>
                <span className="font-semibold tnum">{grading ? `− ${kes(grading)}` : kes(0)}</span>
              </p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-dim">
              Buyer pays into escrow first. You drop at {hub}, animals are weighed and graded, then you pick this money —
              corrected to true weight.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
