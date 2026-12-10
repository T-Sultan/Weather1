import type { Unit } from "../api/types";

interface Props {
  unit: Unit;
  onChange: (unit: Unit) => void;
}

export function UnitToggle({ unit, onChange }: Props) {
  return (
    <div className="segmented" role="radiogroup" aria-label="Temperature unit">
      {(["metric", "imperial"] as const).map((u) => (
        <button
          key={u}
          type="button"
          role="radio"
          aria-checked={unit === u}
          className={unit === u ? "on" : undefined}
          onClick={() => onChange(u)}
        >
          {u === "metric" ? "°C" : "°F"}
        </button>
      ))}
    </div>
  );
}
