import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageCircle, Radio, Send, TrendingUp } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { ROOMS } from '../lib/catalog';
import { kes, timeAgo } from '../lib/format';
import type { Message, PricePoint, PriceReport } from '../lib/types';
import PriceChart from '../components/PriceChart';
import { ErrorCard, Spinner } from '../components/ui';

const REPORT_SPECIES: Array<{ species: string; unit: string; hint: string }> = [
  { species: 'Broiler', unit: 'kg live', hint: '210' },
  { species: 'Kienyeji', unit: 'bird', hint: '1250' },
  { species: 'Goat', unit: 'head', hint: '13500' },
  { species: 'Eggs', unit: 'tray', hint: '465' },
  { species: 'Duck', unit: 'bird', hint: '1800' },
  { species: 'Turkey', unit: 'kg dressed', hint: '750' },
];

export default function Live() {
  const [searchParams] = useSearchParams();
  const { profile } = useShop();
  const { notify } = useToast();

  const [messages, setMessages] = useState<Message[]>([]);
  const [points, setPoints] = useState<PricePoint[]>([]);
  const [reports, setReports] = useState<PriceReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const initialRoom = searchParams.get('room');
  const [room, setRoom] = useState(ROOMS.some((r) => r.id === initialRoom) ? (initialRoom as string) : 'Prices');
  const [name, setName] = useState('');
  const [text, setText] = useState(() => searchParams.get('draft') ?? '');
  const [posting, setPosting] = useState(false);

  const [rSpecies, setRSpecies] = useState('Broiler');
  const [rPrice, setRPrice] = useState('');
  const [rPlace, setRPlace] = useState('');
  const [rNote, setRNote] = useState('');
  const [reporting, setReporting] = useState(false);

  const chatRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [m, p, r] = await Promise.all([api.messages(), api.pricePoints(), api.priceReports()]);
      setMessages(m);
      setPoints(p);
      setReports(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the Live Floor.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (profile) {
      setName((n) => n || profile.name);
      setRPlace((p) => p || profile.county);
    }
  }, [profile]);

  const roomMsgs = useMemo(() => messages.filter((m) => m.room === room), [messages, room]);
  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [room, roomMsgs.length]);


  const postMessage = async (e?: FormEvent) => {
    e?.preventDefault();
    const body = text.trim();
    if (!body || posting) return;
    setPosting(true);
    try {
      const msg = await api.postMessage({
        room,
        name: name.trim() || 'Farmer',
        place: profile?.county || 'the yard',
        text: body,
      });
      setMessages((prev) => [...prev, msg]);
      setText('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Message not posted. Try again.', 'error');
    } finally {
      setPosting(false);
    }
  };

  const rUnit = REPORT_SPECIES.find((x) => x.species === rSpecies)?.unit ?? 'kg live';
  const rHint = REPORT_SPECIES.find((x) => x.species === rSpecies)?.hint ?? '';

  const postReport = async (e?: FormEvent) => {
    e?.preventDefault();
    const price = Number(rPrice);
    if (!(price > 0)) {
      notify('Enter the price you were paid.', 'error');
      return;
    }
    setReporting(true);
    try {
      const rep = await api.postPriceReport({
        species: rSpecies,
        price,
        unit: rUnit,
        place: rPlace.trim() || profile?.county || 'Kiambu',
        name: name.trim() || 'Farmer',
        note: rNote.trim(),
      });
      setReports((prev) => [rep, ...prev]);
      setRPrice('');
      setRNote('');
      notify('Price report posted to the yard.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Report not posted. Try again.', 'error');
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-3 pb-8 sm:px-4">
      {/* HEADER */}
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-gradient-to-r from-night via-night to-[#33290F] px-4 py-4 text-[#F3EAD2] shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded bg-gold px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-black">
          <span className="live-dot h-2 w-2 rounded-full bg-black" /> Live
        </span>
        <h1 className="font-display text-[32px] font-extrabold uppercase leading-none tracking-wide">CHICHO Live Floor</h1>
        <p className="text-[13px] text-[#CFC4A8]">
          Today's hub prices and the yard talking — farmers, vets, brokers, hotels.
        </p>
        <span className="ml-auto hidden items-center gap-1.5 text-xs font-semibold text-[#CFC4A8] sm:flex">
          <MessageCircle size={15} className="text-gold-bright" /> {messages.length} messages on the board
        </span>
      </div>

      {loading ? (
        <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <div className="skeleton h-[460px] w-full rounded-lg" />
          <div className="skeleton h-[460px] w-full rounded-lg" />
        </div>
      ) : error ? (
        <div className="mt-3">
          <ErrorCard message={error} onRetry={load} />
        </div>
      ) : (
        <>
          <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
            {/* PRICE INDEX */}
            <section className="rounded-lg bg-white p-4 shadow-sm" aria-label="Live price chart">
              <PriceChart points={points} />
              <p className="mt-3 rounded-lg bg-bone px-3 py-2.5 text-[11.5px] leading-relaxed text-dim">
                Hub index = what CHICHO's calibrated scale paid per unit at the hub over the last 30 days. Prices correct to
                true weight on every order — this is the number to argue with your broker about.
              </p>
            </section>

            {/* CHAT */}
            <section className="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-line" aria-label="Community chat">
              <div className="flex items-center gap-2 border-b border-line bg-night px-4 py-3">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="live-dot absolute inline-flex h-full w-full rounded-full bg-gold-bright" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold-bright" />
                </span>
                <h2 className="font-display text-lg font-extrabold uppercase tracking-wide text-[#F3EAD2]">
                  The yard talks
                </h2>
                <span className="ml-auto font-mono text-[11px] font-bold tnum text-gold-bright">
                  {roomMsgs.length} in {ROOMS.find((r) => r.id === room)?.label ?? room}
                </span>
              </div>

              <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-line bg-bone/60 px-3 py-2.5" role="tablist" aria-label="Chat rooms">
                {ROOMS.map((r) => {
                  const count = messages.filter((m) => m.room === r.id).length;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="tab"
                      aria-selected={room === r.id}
                      onClick={() => setRoom(r.id)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold transition ${
                        room === r.id
                          ? 'bg-night text-gold-bright shadow-sm'
                          : 'bg-white/70 text-dim ring-1 ring-line hover:text-gold-dark'
                      }`}
                    >
                      {r.label}
                      <span className="ml-1 font-mono text-[10px] opacity-70 tnum">{count}</span>
                    </button>
                  );
                })}
              </div>
              <p className="border-b border-line/60 bg-bone/40 px-4 py-1.5 text-[11px] text-dim">
                {ROOMS.find((r) => r.id === room)?.sub}
              </p>

              <div ref={chatRef} className="min-h-[16rem] max-h-[26rem] flex-1 space-y-1 overflow-y-auto bg-[#FDFBF5] px-3 py-2" aria-live="polite">
                {roomMsgs.length === 0 ? (
                  <div className="flex h-40 flex-col items-center justify-center gap-1.5 text-center">
                    <MessageCircle size={22} className="text-faint" />
                    <p className="text-sm text-dim">Quiet in {room} today. Say the first word.</p>
                  </div>
                ) : (
                  roomMsgs.map((m, i) => {
                    const prev = roomMsgs[i - 1];
                    const grouped = prev && prev.name === m.name && prev.place === m.place;
                    return (
                      <article key={m.id} className={`flex gap-2.5 ${grouped ? 'pt-0.5' : 'pt-2.5'} first:pt-1`}>
                        {grouped ? (
                          <span className="w-8 shrink-0" />
                        ) : (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-night text-xs font-extrabold text-gold-bright ring-1 ring-gold/40">
                            {m.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                        <div className={`min-w-0 flex-1 rounded-xl border border-line/70 bg-white px-3 py-1.5 ${grouped ? 'rounded-tl-sm' : ''}`}>
                          {!grouped && (
                            <p className="flex flex-wrap items-baseline gap-x-1.5 text-[11px] text-dim">
                              <span className="font-bold text-ink">{m.name}</span>
                              <span className="text-faint">·</span>
                              <span>{m.place}</span>
                              <span className="ml-auto font-mono text-[10px] tnum text-faint">{m.time}</span>
                            </p>
                          )}
                          <p className="text-[13px] leading-relaxed [overflow-wrap:anywhere]">{m.text}</p>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              <form onSubmit={postMessage} className="grid gap-2 border-t border-line bg-bone/50 p-3 sm:grid-cols-[120px_1fr_auto]">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  aria-label="Your name"
                  className="rounded-full border border-line bg-white px-3.5 py-2.5 text-[13px]"
                />
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={`Message ${ROOMS.find((r) => r.id === room)?.label ?? room}…`}
                  aria-label="Message"
                  className="min-w-0 rounded-full border border-line bg-white px-3.5 py-2.5 text-[13px]"
                />
                <button
                  type="submit"
                  disabled={!text.trim() || posting}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-night px-5 py-2.5 text-[13px] font-extrabold text-gold-bright transition hover:bg-night2 disabled:opacity-40"
                >
                  {posting ? <Spinner className="h-3 w-3" /> : <Send size={14} />} Post
                </button>
              </form>
            </section>
          </div>

          {/* PRICE REPORTS */}
          <div className="mt-3 grid items-start gap-3 lg:grid-cols-2">
            <section className="rounded-lg bg-white p-4 shadow-sm" aria-label="Farmer price reports">
              <h2 className="flex items-center gap-2 font-display text-xl font-extrabold uppercase tracking-wide">
                <TrendingUp size={18} className="text-gold-dark" /> Farmer price reports
              </h2>
              <p className="mt-1 text-xs text-dim">
                What farmers are getting at the hub today — posted by the yard, not by CHICHO.
              </p>
              <div className="mt-3 space-y-2">
                {reports.length === 0 ? (
                  <p className="rounded-lg bg-bone px-3 py-6 text-center text-sm text-dim">
                    No reports yet. Be the first to post today's price.
                  </p>
                ) : (
                  reports.map((r) => (
                    <article key={r.id} className="rounded-lg border border-line p-3">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="rounded bg-night px-1.5 py-0.5 text-[10px] font-bold uppercase text-gold-bright">
                          {r.species}
                        </span>
                        <span className="font-display text-2xl font-extrabold leading-none text-gold-dark tnum">
                          {kes(r.price)}
                        </span>
                        <span className="text-[11px] text-dim">/ {r.unit}</span>
                        <span className="ml-auto text-[11px] text-dim">{timeAgo(r.createdAt)}</span>
                      </div>
                      {r.note && <p className="mt-1.5 text-[13px] leading-snug">{r.note}</p>}
                      <p className="mt-1 text-[11px] text-dim">
                        {r.name} · {r.place}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-lg bg-white p-4 shadow-sm" aria-label="Post a price report">
              <h2 className="flex items-center gap-2 font-display text-xl font-extrabold uppercase tracking-wide">
                <Radio size={18} className="text-gold-dark" /> Post today's price
              </h2>
              <p className="mt-1 text-xs text-dim">
                Sold something at the hub? Put the number on the board so the next farmer knows what to expect.
              </p>
              <form onSubmit={postReport} className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-bold text-dim">What did you sell?</span>
                  <select
                    value={rSpecies}
                    onChange={(e) => setRSpecies(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
                  >
                    {REPORT_SPECIES.map((x) => (
                      <option key={x.species}>{x.species}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-dim">Price (KES / {rUnit})</span>
                  <input
                    type="number"
                    min="1"
                    value={rPrice}
                    onChange={(e) => setRPrice(e.target.value)}
                    placeholder={rHint}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm font-bold text-gold-dark tnum"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-dim">Where</span>
                  <input
                    value={rPlace}
                    onChange={(e) => setRPlace(e.target.value)}
                    placeholder="Kiambu"
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-dim">Note (optional)</span>
                  <input
                    value={rNote}
                    onChange={(e) => setRNote(e.target.value)}
                    placeholder="Graded at hub this morning"
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
                  />
                </label>
                <button
                  type="submit"
                  disabled={reporting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-night px-6 py-3 text-sm font-extrabold text-gold-bright transition hover:bg-night2 disabled:opacity-50 sm:col-span-2"
                >
                  {reporting && <Spinner />} {reporting ? 'Posting…' : 'Post price report →'}
                </button>
              </form>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
