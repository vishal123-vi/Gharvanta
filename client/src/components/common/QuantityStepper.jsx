import { Minus, Plus } from 'lucide-react';

export function QuantityStepper({ quantity, max = 50, onChange, size = 'md' }) {
  const btnSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  return (
    <div className="inline-flex items-center overflow-hidden rounded-xl border border-[#D1D5DB] bg-white">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        aria-label="Decrease quantity"
        className={`flex ${btnSize} items-center justify-center text-[#166534] hover:bg-[#E8F5E9]`}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-[2.2rem] text-center text-sm font-bold text-[#1C1F1A]">
        {quantity}
      </span>
      <button
        type="button"
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
        aria-label="Increase quantity"
        className={`flex ${btnSize} items-center justify-center text-[#166534] hover:bg-[#E8F5E9] disabled:opacity-40`}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
