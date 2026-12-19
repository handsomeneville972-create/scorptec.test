import { Home, LayoutGrid, Radio, ShoppingCart, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useShop();
  const p = location.pathname;

  const items = [
    { to: '/', label: 'Home', icon: Home, active: p === '/' || p.startsWith('/category') || p.startsWith('/product') || p.startsWith('/store') || p.startsWith('/official') },
    { to: '/categories', label: 'Categories', icon: LayoutGrid, active: p === '/categories' },
    { to: '/live', label: 'Live', icon: Radio, active: p === '/live' },
    { to: '/cart', label: 'Cart', icon: ShoppingCart, active: p === '/cart' || p === '/checkout', badge: cartCount },
    { to: '/yard', label: 'My Yard', icon: User, active: p === '/yard' || p.startsWith('/orders') },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-gold/30 bg-night pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(0,0,0,0.25)] lg:hidden"
      aria-label="Mobile navigation"
    >
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <button
            key={it.to}
            type="button"
            onClick={() => navigate(it.to)}
            aria-current={it.active ? 'page' : undefined}
            aria-label={it.badge ? `${it.label}, ${it.badge} items` : it.label}
            className={`relative flex flex-col items-center gap-0.5 px-2 py-2 text-[10.5px] font-semibold leading-none transition ${
              it.active ? 'text-gold-bright' : 'text-[#CFC4A8] hover:text-gold-bright'
            }`}
          >
            <Icon size={21} />
            {it.label}
            {it.badge !== undefined && it.badge > 0 && (
              <span className="absolute right-[22%] top-1 min-w-[18px] rounded-full bg-gold px-1 text-center font-mono text-[10px] font-bold leading-[18px] text-black tnum">
                {it.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
