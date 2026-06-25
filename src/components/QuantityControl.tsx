interface QuantityControlProps {
  value: number;
  onChange: (value: number) => void;
  ariaLabel: string;
}

export function QuantityControl({ value, onChange, ariaLabel }: QuantityControlProps) {
  return (
    <div className="qtyControl" aria-label={ariaLabel}>
      <button type="button" onClick={() => onChange(Math.max(0, value - 1))} aria-label="Decrease quantity">
        -
      </button>
      <input
        aria-label={ariaLabel}
        type="number"
        min="0"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <button type="button" onClick={() => onChange(value + 1)} aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}
