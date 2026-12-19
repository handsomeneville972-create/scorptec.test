import { useEffect, useState } from 'react';

export function useCountdown(): [string, string, string] {
  const [left, setLeft] = useState(0);

  useEffect(() => {
    const tick = () => {
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      setLeft(Math.max(0, Math.floor((end.getTime() - Date.now()) / 1000)));
    };
    tick();
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
  }, []);

  const h = String(Math.floor(left / 3600)).padStart(2, '0');
  const m = String(Math.floor((left % 3600) / 60)).padStart(2, '0');
  const s = String(left % 60).padStart(2, '0');
  return [h, m, s];
}

export default function Countdown() {
  const [h, m, s] = useCountdown();
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Flash deals end in ${h} hours ${m} minutes ${s} seconds`}>
      {[h, m, s].map((v, i) => (
        <span key={i} className="flex items-center gap-1">
          <span className="rounded bg-night px-1.5 py-0.5 font-mono text-[13px] font-bold leading-tight text-white tnum">{v}</span>
          {i < 2 && <span className="font-bold text-ink">:</span>}
        </span>
      ))}
    </span>
  );
}
