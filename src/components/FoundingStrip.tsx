export default function FoundingStrip({ count, onUpload }: { count: number; onUpload: () => void }) {
  const capped = Math.min(count, 100);
  const left = Math.max(0, 100 - count);

  return (
    <section className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-lg bg-night px-4 py-3.5 text-[#EDE3C8] shadow-sm" aria-label="Founding 100">
      <div className="min-w-[190px]">
        <p className="font-display text-[22px] font-extrabold uppercase leading-none tracking-wide text-gold-bright">Founding 100</p>
        <p className="mt-1 text-xs leading-snug text-[#CFC4A8]">
          {capped} of 100 founding listings live — seeded founding sellers plus every upload.
        </p>
      </div>
      <div
        className="min-w-[170px] flex-1"
        role="progressbar"
        aria-valuenow={capped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Founding listings progress"
      >
        <div className="h-2.5 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold to-gold-bright transition-all duration-500"
            style={{ width: `${capped}%` }}
          />
        </div>
        <p className="mt-1 font-mono text-[11px] font-semibold text-[#CFC4A8] tnum">
          {capped}% there · {left} spots left
        </p>
      </div>
      <button
        type="button"
        onClick={onUpload}
        className="shrink-0 rounded-full bg-gold px-4 py-2 text-[13px] font-extrabold text-black transition hover:bg-gold-bright"
      >
        Upload yours →
      </button>
    </section>
  );
}
