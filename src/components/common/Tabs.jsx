import React from 'react';

export default function Tabs({ tabs, activeTab, onChange, variant = 'underline', className = '' }) {
  if (variant === 'segmented') {
    return (
      <div className={`flex items-center gap-1 p-1 bg-surface-secondary border border-border-subtle rounded-xl ${className}`}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`
                flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all duration-200
                ${isActive ? 'bg-brand-500 text-white font-semibold shadow-sm' : 'text-ink-secondary hover:text-ink-primary hover:bg-white'}
              `}
            >
              {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-surface-secondary text-ink-secondary'}`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 border-b border-border-subtle overflow-x-auto scrollbar-none ${className}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`
              flex items-center gap-2 py-3 px-3 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap
              ${isActive ? 'border-brand-500 text-brand-500 font-medium' : 'border-transparent text-ink-muted hover:text-ink-primary hover:border-gray-300'}
            `}
          >
            {Icon && <Icon className="w-4 h-4 shrink-0" />}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span className={`text-xs px-2 py-0.5 rounded-full ${isActive ? 'bg-brand-50 text-brand-500' : 'bg-surface-secondary text-ink-muted'}`}>
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
