import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/ui';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-[700px] px-3 py-10 sm:px-4">
      <EmptyState icon={<Compass size={40} />} title="This page is not in the yard" text="The link may be old. The market is still full though.">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="rounded-full bg-gold px-5 py-2.5 text-[13px] font-extrabold text-black hover:bg-gold-bright"
        >
          Back to Market
        </button>
        <button
          type="button"
          onClick={() => navigate('/live')}
          className="rounded-full border border-ink px-5 py-2.5 text-[13px] font-bold hover:border-gold-dark hover:text-gold-dark"
        >
          Live Floor
        </button>
      </EmptyState>
    </div>
  );
}
