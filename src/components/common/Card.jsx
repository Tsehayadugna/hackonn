import React from 'react';

export default function Card({
  children,
  className = '',
  hoverEffect = false,
  glow = false,
  padding = 'p-6',
  ...props
}) {
  return (
    <div
      className={`
        bg-white border border-border-subtle rounded-xl transition-all duration-200 shadow-card
        ${hoverEffect ? 'hover:shadow-card-hover hover:-translate-y-0.5' : ''}
        ${glow ? 'border-brand-200 shadow-warm-sm' : ''}
        ${padding}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
