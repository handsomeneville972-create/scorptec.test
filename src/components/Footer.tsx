import { useNavigate } from 'react-router-dom';

export default function Footer() {
  const navigate = useNavigate();

  const cols: Array<{ head: string; links: Array<[string, () => void]> }> = [
    {
      head: 'Shop',
      links: [
        ['CHICHO Chicken', () => navigate('/category/CHICHO')],
        ['GIGO Goats', () => navigate('/category/GIGO')],
        ['DIDO Ducks', () => navigate('/category/DIDO')],
        ['TITO Turkey', () => navigate('/category/TITO')],
        ['Eggs & day-old chicks', () => navigate('/category/EGGS')],
        ['Dressed & cuts', () => navigate('/category/CUTS')],
      ],
    },
    {
      head: 'Sell & earn',
      links: [
        ['Sell on CHICHO', () => navigate('/sell')],
        ['My Yard dashboard', () => navigate('/yard')],
        ['Orders & drop-offs', () => navigate('/yard?tab=orders')],
        ['Wallet & escrow', () => navigate('/yard')],
        ['Founding 100', () => navigate('/sell')],
      ],
    },
    {
      head: 'Trust',
      links: [
        ['CHICHO Choice', () => navigate('/?choice=1')],
        ['Official Store', () => navigate('/official')],
        ['Live Floor prices', () => navigate('/live')],
        ['Ask a vet', () => navigate('/live?room=Vets')],
        ['Community chat', () => navigate('/live')],
      ],
    },
  ];

  return (
    <footer className="mt-8 border-t border-gold/30 bg-night pb-24 text-[#D8CCAA] lg:pb-0">
      <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-6 px-4 py-8 text-[13px] sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-1">
          <span className="inline-flex rounded-lg bg-white px-3 py-2.5 ring-1 ring-gold/50">
            <img src="/images/chicho-logo.png" alt="CHICHO — Chicken In. Chicken Out." className="h-24 w-auto sm:h-28" />
          </span>
          <p className="mt-3 leading-relaxed text-[#B8AC8E]">
            CHICHO chicken · GIGO goat · DIDO duck · TITO turkey. Rear at home, upload here, drop at the hub, pick your money.
          </p>
          <p className="mt-3 font-display text-xl font-bold uppercase tracking-wide text-gold-bright">Weighed. Not guessed.</p>
        </div>
        {cols.map((col) => (
          <div key={col.head}>
            <p className="font-extrabold text-white">{col.head}</p>
            <ul className="mt-2 space-y-1.5">
              {col.links.map(([label, fn]) => (
                <li key={label}>
                  <button type="button" onClick={fn} className="text-left text-[#B8AC8E] transition hover:text-gold-bright hover:underline">
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 px-4 py-3.5 text-center text-[11px] text-[#8E8266]">
        CHICHO · Weighed, not guessed · Escrow protected · Prototype marketplace — no real payments move
      </div>
    </footer>
  );
}
