import { DataCenterTabItem } from './types';

interface DataCenterTabsProps {
  items: DataCenterTabItem[];
  activeKey: DataCenterTabItem['key'];
  onChange: (key: DataCenterTabItem['key']) => void;
}

export function DataCenterTabs({ items, activeKey, onChange }: DataCenterTabsProps) {
  return (
    <div className="overflow-x-auto">
      <div className="inline-flex min-w-full gap-3 rounded-[28px] border border-white/50 bg-white/55 p-2 backdrop-blur-xl">
        {items.map((item) => {
          const isActive = item.key === activeKey;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onChange(item.key)}
              className={`flex min-w-[180px] flex-1 flex-col rounded-[22px] px-4 py-3 text-left transition-all duration-300 ${
                isActive
                  ? 'bg-primary-500 text-white shadow-[0_18px_36px_rgba(139,111,202,0.24)]'
                  : 'bg-white/65 text-gray-600 hover:bg-white/90 hover:text-primary-700'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium">{item.label}</span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-primary-50 text-primary-700'
                  }`}
                >
                  {item.count}
                </span>
              </div>
              <p className={`mt-2 text-xs leading-6 ${isActive ? 'text-white/85' : 'text-gray-500'}`}>
                {item.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
