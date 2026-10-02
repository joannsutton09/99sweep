import React from 'react';
import { Star } from 'lucide-react';

export interface StarRatingProps {
  rating?: number;
  maxStars?: number;
  size?: number;
  className?: string;
  showNumeric?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating = 5,
  maxStars = 5,
  size = 13,
  className = '',
  showNumeric = false,
}) => {
  return (
    <div
      className={`inline-flex items-center gap-1 ${className}`}
      aria-label={`Rating: ${rating} out of ${maxStars} stars`}
    >
      <div className="flex items-center gap-0.5">
        {Array.from({ length: maxStars }).map((_, index) => {
          const isFilled = index < Math.round(rating);
          return (
            <Star
              key={index}
              style={{ width: size, height: size }}
              className={
                isFilled
                  ? 'fill-[var(--accent)] text-[var(--accent)]'
                  : 'fill-transparent text-white/20'
              }
              aria-hidden="true"
            />
          );
        })}
      </div>
      {showNumeric && (
        <span className="ml-1 text-xs font-semibold text-[var(--text-body)]">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};
