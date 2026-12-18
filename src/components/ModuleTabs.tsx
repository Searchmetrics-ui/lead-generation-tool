"use client";

interface ModuleTabsProps<T extends string> {
  tabs: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
}

export function ModuleTabs<T extends string>({
  tabs,
  active,
  onChange,
}: ModuleTabsProps<T>) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-[14px] border border-[#E3E9F7] bg-white p-1.5 shadow-xs">
      {tabs.map((t) => {
        const isActive = active === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-xs font-semibold transition ${
              isActive
                ? "bg-[#1D4ED8] text-white"
                : "text-[#3B4763] hover:bg-[#F1F5FF] hover:text-[#1D4ED8]"
            }`}
          >
            <span>{t.label}</span>
            {t.count !== undefined && (
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                  isActive
                    ? "bg-[#FACC15] text-[#0F1B3D]"
                    : "bg-[#FEF6C7] text-[#854D0E]"
                }`}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
