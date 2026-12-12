import React from 'react';

export function Input({ label, error, helperText, icon: Icon, className = '', ...props }) {
  return (
    <div className="w-full">
      {label && <label className="block text-xs font-medium text-ink-secondary mb-1.5">{label}</label>}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink-muted">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          className={`
            w-full bg-white border border-border-subtle rounded-lg px-3.5 py-2 text-sm text-ink-primary placeholder-ink-muted
            transition-colors duration-150 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500
            ${Icon ? 'pl-10' : ''}
            ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      {helperText && !error && <p className="mt-1 text-xs text-ink-muted">{helperText}</p>}
    </div>
  );
}

export function Textarea({ label, error, helperText, rows = 4, className = '', ...props }) {
  return (
    <div className="w-full">
      {label && <label className="block text-xs font-medium text-ink-secondary mb-1.5">{label}</label>}
      <textarea
        rows={rows}
        className={`
          w-full bg-white border border-border-subtle rounded-lg px-3.5 py-2.5 text-sm text-ink-primary placeholder-ink-muted
          transition-colors duration-150 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500
          ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}
          ${className}
        `}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      {helperText && !error && <p className="mt-1 text-xs text-ink-muted">{helperText}</p>}
    </div>
  );
}

export function Select({ label, options = [], error, className = '', ...props }) {
  return (
    <div className="w-full">
      {label && <label className="block text-xs font-medium text-ink-secondary mb-1.5">{label}</label>}
      <select
        className={`
          w-full bg-white border border-border-subtle rounded-lg px-3.5 py-2 text-sm text-ink-primary
          transition-colors duration-150 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500
          ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}
          ${className}
        `}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
