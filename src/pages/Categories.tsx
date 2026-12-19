import { useNavigate } from 'react-router-dom';
import { ChevronRight, Flame, Radio } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { CATEGORIES } from '../lib/catalog';

export default function Categories() {
  const navigate = useNavigate();
  const { listings, loading } = useShop();

  const countFor = (id: string) => {
    if (id === 'ALL') return listings.length;
    if (id === 'OFFICIAL') return listings.filter((l) => l.official).length;
    return listings.filter((l) => l.species === id).length;
  };

  return (
    <div className="mx-auto max-w-[760px] px-3 pb-8 sm:px-4">
      <h1 className="mt-4 font-display text-[34px] font-extrabold uppercase leading-none tracking-wide">Categories</h1>
      <p className="mt-1 text-[13px] text-dim">CHICHO chicken · GIGO goat · DIDO duck · TITO turkey · eggs · chicks · dressed & cuts.</p>

      <div className="mt-4 overflow-hidden rounded-lg bg-white shadow-sm">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => navigate(c.id === 'ALL' ? '/' : `/category/${c.id}`)}
            className="flex w-full items-center gap-3 border-b border-line/70 px-4 py-3.5 text-left transition last:border-0 hover:bg-cream"
          >
            <img src={c.image} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">{c.label}</span>
              <span className="block truncate text-xs text-dim">{c.sub}</span>
            </span>
            <span className="text-xs text-dim tnum">{loading ? '…' : `${countFor(c.id)} listing${countFor(c.id) === 1 ? '' : 's'}`}</span>
            <ChevronRight size={16} className="shrink-0 text-faint" />
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => navigate('/?flash=1')}
          className="flex items-center gap-2.5 rounded-lg bg-white p-4 text-left shadow-sm transition hover:shadow-md"
        >
          <Flame size={20} className="shrink-0 text-flash" />
          <span>
            <span className="block text-sm font-extrabold">Flash Deals</span>
            <span className="block text-xs text-dim">Today's slashed prices</span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/live')}
          className="flex items-center gap-2.5 rounded-lg bg-night p-4 text-left text-white shadow-sm transition hover:bg-night2"
        >
          <Radio size={20} className="shrink-0 text-gold-bright" />
          <span>
            <span className="block text-sm font-extrabold text-gold-bright">Live Floor</span>
            <span className="block text-xs text-[#CFC4A8]">Prices, chart, the yard talking</span>
          </span>
        </button>
      </div>
    </div>
  );
}
