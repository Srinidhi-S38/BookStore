import React from 'react';
import { Star, StarHalf } from 'lucide-react';

const Rating = ({ value, text, color = 'text-amber-400' }) => {
  const stars = [];

  for (let i = 1; i <= 5; i++) {
    if (value >= i) {
      stars.push(<Star key={i} className={`w-4 h-4 fill-current ${color}`} />);
    } else if (value >= i - 0.5) {
      stars.push(<StarHalf key={i} className={`w-4 h-4 fill-current ${color}`} />);
    } else {
      stars.push(
        <Star key={i} className="w-4 h-4 text-slate-300 dark:text-slate-600" />
      );
    }
  }

  return (
    <div className="flex items-center space-x-1">
      <div className="flex space-x-0.5">{stars}</div>
      {text && (
        <span className="text-xs text-slate-500 dark:text-slate-400 ml-1 font-medium">
          {text}
        </span>
      )}
    </div>
  );
};

export default Rating;
