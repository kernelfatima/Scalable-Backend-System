import React, { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, size = 16, color = '#FFC107', emptyColor = '#E0E0E0', onChange = null, interactive = false }) {
  const [hoverValue, setHoverValue] = useState(0);

  const displayRating = interactive ? hoverValue || rating : rating;

  return (
    <div style={{ display: 'inline-flex', gap: 2, alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= displayRating;
        const isHalf = !isFilled && star - 0.5 <= displayRating; // Basic decimal support for display only

        return (
          <div
            key={star}
            style={{ 
              cursor: interactive ? 'pointer' : 'default', 
              position: 'relative',
              width: size,
              height: size,
              transition: 'transform 0.1s ease',
              transform: interactive && hoverValue === star ? 'scale(1.15)' : 'scale(1)'
            }}
            onClick={() => interactive && onChange && onChange(star)}
            onMouseEnter={() => interactive && setHoverValue(star)}
            onMouseLeave={() => interactive && setHoverValue(0)}
            title={interactive ? `Rate ${star} stars` : `${rating} out of 5 stars`}
          >
            {/* Empty Star Background */}
            <Star 
              size={size} 
              color={emptyColor}
              fill={emptyColor}
              style={{ position: 'absolute', top: 0, left: 0 }} 
            />
            {/* Filled Star overlay */}
            {(isFilled || isHalf) && (
              <div 
                style={{ 
                  position: 'absolute', top: 0, left: 0, 
                  width: isHalf ? '50%' : '100%', 
                  overflow: 'hidden' 
                }}
              >
                <Star 
                  size={size} 
                  color={color}
                  fill={color}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
