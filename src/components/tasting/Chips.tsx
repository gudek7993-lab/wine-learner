"use client";

/** Single-choice chip row (radio group). Tapping the chosen chip again clears it. */
export function ChoiceChips({
  label,
  options,
  value,
  onChange,
  hint,
}: {
  label: string;
  options: string[];
  value?: string;
  onChange: (v: string | undefined) => void;
  hint?: string;
}) {
  return (
    <div className="grid gap-2 py-3 md:grid-cols-[8.5rem_1fr] md:gap-5">
      <div>
        <p className="text-sm font-semibold text-ink">{label}</p>
        {hint && <p className="mt-0.5 text-xs leading-snug text-ink-3">{hint}</p>}
      </div>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const on = value === opt;
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(on ? undefined : opt)}
              className={`min-h-10 rounded-full border px-3 text-sm transition-colors active:scale-[0.98] ${
                on ? "border-accent bg-accent text-on-accent font-semibold" : "border-line-strong bg-surface text-ink-2 hover:border-ink hover:text-ink"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Multi-choice chips. */
export function ToggleChips({
  options,
  values,
  onChange,
  label,
}: {
  options: { id: string; label: string; title?: string }[];
  values: string[];
  /** Receives a function of the latest selection, so quick taps don't overwrite each other. */
  onChange: (fn: (current: string[]) => string[]) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = values.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            title={o.title}
            onClick={() => onChange((cur) => (cur.includes(o.id) ? cur.filter((v) => v !== o.id) : [...cur, o.id]))}
            className={`min-h-10 rounded-full border px-3 text-sm transition-colors active:scale-[0.98] ${
              on ? "border-ink bg-ink text-paper font-semibold" : "border-line-strong bg-surface text-ink-2 hover:border-ink hover:text-ink"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
