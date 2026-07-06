import clsx from "clsx";
import { Star } from "lucide-react";
import { RATING_LABELS } from "@/lib/types";

interface StarRatingProps {
  value: number | null;
  max?: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  interactive?: boolean;
  onChange?: (stars: 1 | 2 | 3 | 4 | 5) => void;
}

export function StarRating({
  value,
  max = 5,
  size = "md",
  showLabel = false,
  interactive = false,
  onChange,
}: StarRatingProps) {
  const sizeClass = { sm: "h-3.5 w-3.5", md: "h-4 w-4", lg: "h-5 w-5" }[size];
  const displayValue = value ?? 0;
  const rounded = Math.round(displayValue);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }, (_, i) => {
          const starNum = (i + 1) as 1 | 2 | 3 | 4 | 5;
          const filled = i < rounded;
          return (
            <button
              key={i}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange?.(starNum)}
              className={clsx(
                interactive && "cursor-pointer hover:scale-110 transition-transform",
                !interactive && "cursor-default"
              )}
            >
              <Star
                className={clsx(
                  sizeClass,
                  filled ? "fill-gold-500 text-gold-500" : "text-navy-600"
                )}
              />
            </button>
          );
        })}
        {value !== null && (
          <span className="ml-1.5 text-sm text-navy-400">
            {value.toFixed(1)}
          </span>
        )}
      </div>
      {showLabel && rounded > 0 && (
        <span className="text-xs text-navy-400">{RATING_LABELS[rounded]}</span>
      )}
    </div>
  );
}
