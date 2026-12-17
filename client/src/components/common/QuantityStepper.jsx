import { Minus, Plus } from 'lucide-react';

export function QuantityStepper({ quantity, max = 50, onChange, size = 'md' }) {
  const btnSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  return (
    <div className="inline-flex items-center rounded-xl border border-amber-300 bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        aria-label="Kam karein"
        className={`flex ${btnSize} items-center justify-center text-amber-800 hover:bg-amber-50 active:bg-amber-100`}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-[2.2rem] text-center text-sm font-bold text-stone-900">
        {quantity}
      </span>
      <button
        type="button"
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
        aria-label="Badhayein"
        className={`flex ${btnSize} items-center justify-center text-amber-800 hover:bg-amber-50 active:bg-amber-100 disabled:opacity-40`}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
