import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDownRight, ArrowUpRight, BadgeCheck, BookOpen, ChevronDown, Flame, Heart,
  MessageCircle, Radio, Reply, Send, ShieldCheck, Sparkles, TrendingUp, Users,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { ROOMS } from '../lib/catalog';
import { kes, num, timeAgo } from '../lib/format';
import type { Message, PricePoint, PriceReport } from '../lib/types';
import PriceChart from '../components/PriceChart';
import SokoBoard, { TickerTape, symbolFor } from '../components/SokoBoard';
import { ErrorCard, Spinner } from '../components/ui';

const REPORT_SPECIES: Array<{ species: string; unit: string; hint: string; series: string }> = [
  { species: 'Broiler', unit: 'kg live', hint: '210', series: 'broiler' },
  { species: 'Kienyeji', unit: 'bird', hint: '1250', series: 'kienyeji' },
  { species: 'Goat', unit: 'head', hint: '13500', series: 'goat' },
  { species: 'Eggs', unit: 'tray', hint: '465', series: 'eggs' },
  { species: 'Duck', unit: 'bird', hint: '1800', series: 'duck' },
  { species: 'Turkey', unit: 'kg dressed', hint: '750', series: 'turkey' },
];

const VOTE_KEY = 'chicho.live.votes.v1';
type VoteMap = Record<string, Record<number, 1 | -1>>;

function readVotes(): VoteMap {
  try {
    const raw = window.localStorage.getItem(VOTE_KEY);
    return raw ? (JSON.parse(raw) as VoteMap) : {};
  } catch { return {}; }
}

function initials(name: string) {
  return name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';
}

const AVATAR_BG = ['bg-night text-gold-bright', 'bg-leaf text-white', 'bg-gold text-black', 'bg-[#7A4A12] text-[#FBEBC0]', 'bg-[#2F5D50] text-[#DFF5EA]'];
const avatarBg = (name: string) => AVATAR_BG[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_BG.length];

function parseTags(text: string): string[] {
  return [...text.matchAll(/#(\p{L}[\p{L}\p{N}_-]*)/gu)].map((m) => m[1]).slice(0, 5);
}

function highlighted(text: string, query: string) {
  if (!query.trim()) return text;
  const q = query.trim().toLowerCase();
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return parts.map((p, i) => (p.toLowerCase() === q ? <mark key={i} className="rounded bg-gold/40 px-0.5">{p}</mark> : p));
}

type SortMode = 'hot' | 'new' | 'top';

export default function Live() {
  const [searchParams] = useSearchParams();
  const { profile, listings } = useShop();
  const { notify } = useToast();

  const [messages, setMessages] = useState<Message[]>([]);
  const [points, setPoints] = useState<PricePoint[]>([]);
  const [reports, setReports] = useState<PriceReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);

  const initialRoom = searchParams.get('room');
  const [room, setRoom] = useState(ROOMS.some((r) => r.id === initialRoom) ? (initialRoom as string) : 'Prices');
  const [text, setText] = useState(() => searchParams.get('draft') ?? '');
  const [posting, setPosting] = useState(false);
  const [sort, setSort] = useState<SortMode>('hot');
  const [query, setQuery] = useState('');
  const [showComposer, setShowComposer] = useState(true);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [votes, setVotes] = useState<VoteMap>(() => readVotes());
  const [seriesSel, setSeriesSel] = useState('broiler');

  const [rSpecies, setRSpecies] = useState('Broiler');
  const [rPrice, setRPrice] = useState('');
  const [rPlace, setRPlace] = useState('');
  const [rNote, setRNote] = useState('');
  const [reporting, setReporting] = useState(false);
  const [justPosted, setJustPosted] = useState<number | null>(null);

  const feedRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (quiet = false) => {
    if (!quiet) { setLoading(true); setError(null); } else setRefreshing(true);
    try {
      const [m, p, r] = await Promise.all([api.messages(), api.pricePoints(), api.priceReports()]);
      setMessages(m); setPoints(p); setReports(r);
      setLastSync(new Date()); setFeedError(null);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not load the Live Floor.';
      if (quiet) setFeedError(msg); else setError(msg);
    } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (profile) setRPlace((p) => p || profile.county);
  }, [profile]);

  useEffect(() => {
    try { window.localStorage.setItem(VOTE_KEY, JSON.stringify(votes)); } catch { /* ignore */ }
  }, [votes]);

  useEffect(() => {
    const t = setInterval(() => load(true), 30000);
    return () => clearInterval(t);
  }, [load]);

  const voteOf = useCallback((id: number) => votes[room]?.[id] ?? 0, [votes, room]);

  const castVote = (id: number, dir: 1 | -1) => {
    setVotes((prev) => {
      const roomVotes = { ...(prev[room] ?? {}) };
      if (roomVotes[id] === dir) delete roomVotes[id];
      else roomVotes[id] = dir;
      return { ...prev, [room]: roomVotes };
    });
  };

  const roomMsgs = useMemo(() => messages.filter((m) => m.room === room), [messages, room]);
  const members = useMemo(() => new Set(messages.map((m) => m.name.trim().toLowerCase())).size, [messages]);
  const todayCount = useMemo(() => {
    const now = new Date(); const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return messages.filter((m) => new Date(m.createdAt).getTime() >= start).length;
  }, [messages]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q ? roomMsgs.filter((m) => `${m.name} ${m.place} ${m.text}`.toLowerCase().includes(q)) : [...roomMsgs];
    const score = (m: Message) => {
      const ageHrs = Math.max(0.5, (Date.now() - new Date(m.createdAt).getTime()) / 3.6e6);
      return voteOf(m.id) + parseTags(m.text).length + 10 / ageHrs;
    };
    if (sort === 'hot') filtered.sort((a, b) => score(b) - score(a));
    if (sort === 'top') filtered.sort((a, b) => voteOf(b.id) - voteOf(a.id));
    if (sort === 'new') filtered.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    return filtered;
  }, [roomMsgs, query, sort, voteOf]);

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    messages.forEach((m) => parseTags(m.text).forEach((t) => counts.set(t.toLowerCase(), (counts.get(t.toLowerCase()) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [messages]);

  const topContributors = useMemo(() => {
    const counts = new Map<string, { name: string; place: string; n: number }>();
    roomMsgs.forEach((m) => {
      const cur = counts.get(m.name) ?? { name: m.name, place: m.place, n: 0 };
      cur.n += 1; counts.set(m.name, cur);
    });
    return [...counts.values()].sort((a, b) => b.n - a.n).slice(0, 5);
  }, [roomMsgs]);

  const sellTypesCount = useMemo(() => listings.length, [listings]);

  const postMessage = async (e?: FormEvent) => {
    e?.preventDefault();
    const body = text.trim();
    if (!body || posting) return;
    setPosting(true);
    try {
      const msg = await api.postMessage({ room, name: profile?.name || 'Farmer', place: profile?.county || 'the yard', text: body });
      setMessages((prev) => [...prev, msg]);
      setText('');
      setSort('new');
      notify('Posted to the yard.');
      requestAnimationFrame(() => feedRef.current?.scrollTo({ top: 0, behavior: 'smooth' }));
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Message not posted. Try again.', 'error');
    } finally { setPosting(false); }
  };

  const rSpec = REPORT_SPECIES.find((x) => x.species === rSpecies);
  const rUnit = rSpec?.unit ?? 'kg live';
  const rHint = rSpec?.hint ?? '';

  const postReport = async (e?: FormEvent) => {
    e?.preventDefault();
    const price = Number(rPrice);
    if (!(price > 0)) { notify('Enter the price you were paid.', 'error'); return; }
    setReporting(true);
    try {
      const rep = await api.postPriceReport({
        species: rSpecies, price, unit: rUnit,
        place: rPlace.trim() || profile?.county || 'Kiambu',
        name: profile?.name || 'Farmer', note: rNote.trim(),
      });
      setReports((prev) => [rep, ...prev]);
      setJustPosted(rep.id);
      setRPrice(''); setRNote('');
      if (rSpec) setSeriesSel(rSpec.series);
      notify('Price posted — it is on the Soko Board and the tape above.');
      window.setTimeout(() => setJustPosted(null), 8000);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Report not posted. Try again.', 'error');
    } finally { setReporting(false); }
  };

  const roomMeta = ROOMS.find((r) => r.id === room);
  const sortBtn = (mode: SortMode, icon: React.ReactNode, label: string) => (
    <button key={mode} type="button" onClick={() => setSort(mode)} aria-pressed={sort === mode}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold transition ${sort === mode ? 'bg-night text-gold-bright shadow-sm' : 'bg-white text-dim ring-1 ring-line hover:text-gold-dark'}`}>
      {icon} {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-[1320px] px-3 pb-8 sm:px-4">
      <div className="mt-3 rounded-lg bg-gradient-to-r from-night via-night to-[#33290F] px-4 py-4 text-[#F3EAD2] shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded bg-gold px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-black">
            <span className="live-dot h-2 w-2 rounded-full bg-black" /> Live
          </span>
          <h1 className="font-display text-[32px] font-extrabold uppercase leading-none tracking-wide">CHICHO Live Floor</h1>
          <p className="text-[13px] text-[#CFC4A8]">Today&apos;s hub prices and the yard talking — farmers, vets, brokers, hotels.</p>
          <span className="ml-auto hidden items-center gap-1.5 text-xs font-semibold text-[#CFC4A8] sm:flex">
            <MessageCircle size={15} className="text-gold-bright" /> {messages.length} posts on the board
          </span>
        </div>
        {lastSync && <p className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-[#8d8471]">Board updated {lastSync.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })} · refreshes every 30s</p>}
      </div>

      {loading ? (
        <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="skeleton h-[520px] w-full rounded-lg" />
          <div className="skeleton h-[520px] w-full rounded-lg" />
        </div>
      ) : error ? (
        <div className="mt-3"><ErrorCard message={error} onRetry={() => load()} /></div>
      ) : (
        <>
          <div className="mt-3"><TickerTape points={points} reports={reports} /></div>

          <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <div className="space-y-3">
              <SokoBoard points={points} reports={reports} selected={seriesSel} onSelect={setSeriesSel} />
              <section className="rounded-lg bg-white p-4 shadow-sm" aria-label="Live price chart">
                <PriceChart points={points} series={seriesSel} onSeriesChange={setSeriesSel} />
                <p className="mt-3 rounded-lg bg-bone px-3 py-2.5 text-[11.5px] leading-relaxed text-dim">
                  Hub index = what CHICHO&apos;s calibrated scale paid per unit at the hub over the last 30 days. Prices correct to
                  true weight on every order — this is the number to argue with your broker about. The Soko Board above reads the same numbers in plain language.
                </p>
              </section>

              <section className="rounded-lg bg-white p-4 shadow-sm" aria-label="Farmer price reports">
                <h2 className="flex items-center gap-2 font-display text-xl font-extrabold uppercase tracking-wide">
                  <TrendingUp size={18} className="text-gold-dark" /> Farmer price reports
                </h2>
                <p className="mt-1 text-xs text-dim">What farmers are getting at the hub today — posted by the yard, not by CHICHO. Newest fills move to the top of the Soko Board tape.</p>
                <div className="mt-3 space-y-2">
                  {reports.length === 0 ? (
                    <p className="rounded-lg bg-bone px-3 py-6 text-center text-sm text-dim">No reports yet. Be the first to post today&apos;s price.</p>
                  ) : reports.map((r) => (
                    <article key={r.id} className={`rounded-lg border p-3 transition ${justPosted === r.id ? 'border-gold bg-cream ring-2 ring-gold/50' : 'border-line'}`}>
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="rounded bg-night px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-gold-bright">{symbolFor(r.species)}</span>
                        <span className="rounded bg-bone px-1.5 py-0.5 text-[10px] font-bold uppercase text-dim ring-1 ring-line">{r.species}</span>
                        <span className="font-display text-2xl font-extrabold leading-none text-gold-dark tnum">{kes(r.price)}</span>
                        <span className="text-[11px] text-dim">/ {r.unit}</span>
                        {justPosted === r.id && <span className="rounded-full bg-leaf px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">Just posted by you</span>}
                        <span className="ml-auto text-[11px] text-dim">{timeAgo(r.createdAt)}</span>
                      </div>
                      {r.note && <p className="mt-1.5 text-[13px] leading-snug">{r.note}</p>}
                      <p className="mt-1 text-[11px] text-dim">{r.name} · {r.place}</p>
                    </article>
                  ))}
                </div>
              </section>

              <section className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-gold/40" aria-label="Post a price report">
                <h2 className="flex items-center gap-2 font-display text-xl font-extrabold uppercase tracking-wide">
                  <Radio size={18} className="text-gold-dark" /> Post today&apos;s price
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-dim">
                  Sold something at the hub? Put the number on the board so the next farmer knows what to expect. It lands instantly on the Soko Board, the ticker tape above, and the report feed.
                </p>
                <form onSubmit={postReport} className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-bold text-dim">What did you sell?</span>
                    <select value={rSpecies} onChange={(e) => setRSpecies(e.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm">
                      {REPORT_SPECIES.map((x) => <option key={x.species}>{x.species}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-dim">Price (KES / {rUnit})</span>
                    <input type="number" min="1" value={rPrice} onChange={(e) => setRPrice(e.target.value)} placeholder={rHint} inputMode="numeric"
                      className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm font-bold text-gold-dark tnum" />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-dim">Where</span>
                    <input value={rPlace} onChange={(e) => setRPlace(e.target.value)} placeholder="Kiambu" className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm" />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-dim">Note (optional)</span>
                    <input value={rNote} onChange={(e) => setRNote(e.target.value)} placeholder="Graded at hub this morning" className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-sm" />
                  </label>
                  <button type="submit" disabled={reporting}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-night px-6 py-3 text-sm font-extrabold text-gold-bright transition hover:bg-night2 disabled:opacity-50 sm:col-span-2">
                    {reporting && <Spinner />} {reporting ? 'Posting…' : 'Post price report →'}
                  </button>
                </form>
              </section>
            </div>

            <section className="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-line lg:sticky lg:top-4" aria-label="Community chat">
              <div className="border-b border-line bg-gradient-to-br from-[#FDFBF5] to-cream px-4 pb-3 pt-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-night font-display text-xl font-extrabold text-gold-bright ring-2 ring-gold/50">C</span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-display text-[22px] font-extrabold uppercase leading-none tracking-wide">
                      r/{roomMeta?.label ?? room} <BadgeCheck size={16} className="shrink-0 text-leaf" aria-label="Verified community" />
                    </p>
                    <p className="mt-1 text-[11.5px] leading-snug text-dim">{roomMeta?.sub} · posts appear instantly, no approval queue.</p>
                  </div>
                  <button type="button" onClick={() => setShowComposer((s) => !s)} aria-expanded={showComposer}
                    className="ml-auto shrink-0 rounded-full bg-night px-3.5 py-1.5 text-[12px] font-extrabold text-gold-bright transition hover:bg-night2">
                    {showComposer ? 'Hide post box' : 'New post'}
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-dim">
                  <span className="inline-flex items-center gap-1"><Users size={12} className="text-gold-dark" /> <b className="text-ink tnum">{num(members)}</b> farmers talking</span>
                  <span className="inline-flex items-center gap-1"><span className="live-dot h-1.5 w-1.5 rounded-full bg-leaf" /> <b className="text-ink tnum">{num(todayCount)}</b> posts today</span>
                  <span className="inline-flex items-center gap-1"><Sparkles size={12} className="text-gold-dark" /> {num(listings.length)} birds on the market</span>
                </div>
              </div>

              <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-line bg-bone/60 px-3 py-2.5" role="tablist" aria-label="Chat rooms">
                {ROOMS.map((r) => {
                  const count = messages.filter((m) => m.room === r.id).length;
                  return (
                    <button key={r.id} type="button" role="tab" aria-selected={room === r.id} onClick={() => setRoom(r.id)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold transition ${room === r.id ? 'bg-night text-gold-bright shadow-sm' : 'bg-white/70 text-dim ring-1 ring-line hover:text-gold-dark'}`}>
                      r/{r.label}<span className="ml-1 font-mono text-[10px] opacity-70 tnum">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 border-b border-line/70 bg-white px-3 py-2">
                {sortBtn('hot', <Flame size={13} />, 'Hot')}
                {sortBtn('new', <Sparkles size={13} />, 'New')}
                {sortBtn('top', <TrendingUp size={13} />, 'Top')}
                <label className="relative ml-auto min-w-[130px] flex-1 sm:max-w-[190px]">
                  <span className="sr-only">Search this room</span>
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search r/${roomMeta?.label ?? room}…`} className="w-full rounded-full border border-line bg-bone/60 px-3.5 py-1.5 text-[12.5px]" />
                </label>
                <button type="button" onClick={() => load(true)} disabled={refreshing} aria-label="Refresh feed"
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1.5 text-[12px] font-bold text-dim ring-1 ring-line transition hover:text-gold-dark disabled:opacity-50">
                  {refreshing ? <Spinner className="h-3 w-3" /> : '↻'} <span className="hidden sm:inline">Refresh</span>
                </button>
              </div>

              {feedError && (
                <div className="flex items-center gap-2 border-b border-flash/20 bg-[#FFF5F4] px-3 py-2 text-[12px] font-semibold text-flash" role="alert">
                  <span className="flex-1">{feedError}</span>
                  <button type="button" onClick={() => load(true)} className="rounded-full bg-flash px-2.5 py-1 text-white">Retry</button>
                </div>
              )}

              {showComposer && (
                <form onSubmit={postMessage} className="border-b border-line bg-bone/50 p-3">
                  <div className="flex items-start gap-2.5">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ring-1 ring-line ${avatarBg(profile?.name ?? 'Farmer')}`}>{initials(profile?.name ?? 'Farmer')}</span>
                    <div className="min-w-0 flex-1">
                      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={600}
                        placeholder={`Post to r/${roomMeta?.label ?? room} — price, question or tip for the yard…`}
                        aria-label={`Post to ${roomMeta?.label ?? room}`}
                        className="w-full resize-none rounded-xl border border-line bg-white px-3.5 py-2.5 text-[13px] leading-relaxed focus:border-gold focus:outline-none" />
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className="text-[11px] text-faint">{profile ? `${profile.name} · ${profile.county}` : 'Posting as Farmer'}</span>
                        <span className="ml-auto font-mono text-[10px] tnum text-faint">{text.length}/600</span>
                        <button type="submit" disabled={!text.trim() || posting}
                          className="inline-flex items-center gap-1.5 rounded-full bg-night px-4 py-2 text-[12.5px] font-extrabold text-gold-bright transition hover:bg-night2 disabled:opacity-40">
                          {posting ? <Spinner className="h-3 w-3" /> : <Send size={13} />} Post
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              )}

              <div ref={feedRef} className="max-h-[34rem] flex-1 space-y-2.5 overflow-y-auto bg-[#FDFBF5] px-3 py-3" aria-live="polite">
                {visible.length === 0 ? (
                  <div className="flex h-44 flex-col items-center justify-center gap-1.5 text-center">
                    <MessageCircle size={24} className="text-faint" />
                    <p className="font-display text-lg font-extrabold uppercase tracking-wide text-dim">Quiet in r/{roomMeta?.label ?? room}</p>
                    <p className="max-w-[240px] text-[12.5px] text-dim">{query ? `Nothing matches “${query}”. Try another word, or clear the search.` : 'No posts yet. Say the first word above.'}</p>
                    {query && <button type="button" onClick={() => setQuery('')} className="mt-1 rounded-full bg-night px-3 py-1.5 text-[12px] font-bold text-gold-bright">Clear search</button>}
                  </div>
                ) : visible.map((m) => {
                  const v = voteOf(m.id);
                  const open = !!expanded[m.id];
                  const tags = parseTags(m.text);
                  const long = m.text.length > 280;
                  const shown = long && !open ? m.text.slice(0, 280) : m.text;
                  return (
                    <article key={m.id} className="flex gap-2 rounded-lg border border-line/80 bg-white p-2.5 shadow-[0_1px_2px_rgba(20,18,14,0.04)]">
                      <div className="flex shrink-0 flex-col items-center gap-0.5 pt-0.5" aria-label={`Vote on post by ${m.name}`}>
                        <button type="button" onClick={() => castVote(m.id, 1)} aria-pressed={v === 1} aria-label="Upvote — helpful"
                          className={`rounded-md p-1 transition ${v === 1 ? 'bg-leaf/15 text-leaf' : 'text-faint hover:bg-bone hover:text-leaf'}`}><ArrowUpRight size={16} /></button>
                        <span className={`font-mono text-[11px] font-extrabold tnum ${v > 0 ? 'text-leaf' : v < 0 ? 'text-flash' : 'text-dim'}`}>{v > 0 ? `+${v}` : v}</span>
                        <button type="button" onClick={() => castVote(m.id, -1)} aria-pressed={v === -1} aria-label="Downvote"
                          className={`rounded-md p-1 transition ${v === -1 ? 'bg-flash/10 text-flash' : 'text-faint hover:bg-bone hover:text-flash'}`}><ArrowDownRight size={16} /></button>
                      </div>
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ring-1 ring-line ${avatarBg(m.name)}`}>{initials(m.name)}</span>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-baseline gap-x-1.5 text-[11.5px] text-dim">
                          <span className="font-bold text-ink">u/{m.name.replace(/\s+/g, '')}</span>
                          <span className="rounded-full bg-bone px-1.5 py-px text-[10px] font-bold ring-1 ring-line">{m.place}</span>
                          <span className="text-faint">· {timeAgo(m.createdAt)} · {m.time}</span>
                          {v === 1 && <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-leaf"><Heart size={10} className="fill-leaf" /> you found this helpful</span>}
                        </p>
                        <p className="mt-1 text-[13.5px] leading-relaxed [overflow-wrap:anywhere]">{highlighted(shown, query)}{long && !open ? '…' : ''}</p>
                        {tags.length > 0 && (
                          <p className="mt-1.5 flex flex-wrap gap-1">
                            {tags.map((t) => <button key={t} type="button" onClick={() => setQuery(t)} className="rounded-full bg-cream px-2 py-0.5 text-[10.5px] font-bold text-gold-dark ring-1 ring-gold/30 transition hover:bg-gold/20">#{t}</button>)}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-[11.5px] font-bold text-dim">
                          <button type="button" onClick={() => { setText(`@${m.name.replace(/\s+/g, '')} `); setShowComposer(true); }} className="inline-flex items-center gap-1 transition hover:text-gold-dark"><Reply size={13} /> Reply</button>
                          <button type="button" onClick={() => setExpanded((e) => ({ ...e, [m.id]: !open }))} className="inline-flex items-center gap-0.5 transition hover:text-gold-dark">
                            {long ? (open ? <>Show less <ChevronDown size={12} className="rotate-180" /></> : <>Read more <ChevronDown size={12} /></>) : <><MessageCircle size={13} /> {room === 'Messages' ? 'Direct to your yard' : 'Discuss'}</>}
                          </button>
                          <span className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] tnum text-faint">post #{m.id}</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {topTags.length > 0 && (
                <div className="border-t border-line bg-white px-3 py-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-faint">Trending in the yard</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {topTags.map(([tag, n]) => (
                      <button key={tag} type="button" onClick={() => setQuery(tag)} className="rounded-full bg-bone px-2.5 py-1 text-[11.5px] font-bold text-gold-dark ring-1 ring-line transition hover:ring-gold">
                        #{tag} <span className="font-mono text-[10px] tnum text-faint">{n}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {topContributors.length > 0 && (
                <div className="border-t border-line bg-white px-3 py-2.5">
                  <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-faint"><ShieldCheck size={12} className="text-leaf" /> Top voices in r/{roomMeta?.label ?? room}</p>
                  <div className="mt-1.5 space-y-1">
                    {topContributors.map((c, i) => (
                      <div key={c.name} className="flex items-center gap-2 text-[12px]">
                        <span className="w-4 font-display text-sm font-extrabold text-gold-dark tnum">{i + 1}</span>
                        <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-extrabold ring-1 ring-line ${avatarBg(c.name)}`}>{initials(c.name)}</span>
                        <span className="font-bold text-ink">u/{c.name.replace(/\s+/g, '')}</span>
                        <span className="text-faint">{c.place}</span>
                        <span className="ml-auto font-mono text-[10px] tnum text-dim">{c.n} post{c.n === 1 ? '' : 's'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2 border-t border-line bg-bone/50 px-3 py-2.5 text-[11px] leading-relaxed text-dim">
                <BookOpen size={14} className="mt-0.5 shrink-0 text-gold-dark" />
                <p><b className="text-ink">Yard rules:</b> real prices, real places. No broker rumours dressed as hub prices — the scale decides. Be straight with fellow farmers.</p>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
