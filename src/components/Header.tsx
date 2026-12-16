import { Plus } from 'lucide-react';
import { AppView } from '../types/kitchen';

interface HeaderProps {
  activeView: AppView;
  savedCount: number;
  onNavigate: (view: AppView) => void;
  onOpenComposer: () => void;
}

export function Header({
  activeView,
  savedCount,
  onNavigate,
  onOpenComposer,
}: HeaderProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'discover', label: 'Discover' },
    { id: 'guide', label: 'Dietary Guide' },
    { id: 'cooks', label: 'Home Cooks' },
    { id: 'saved', label: `Saved Box (${savedCount})` },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#f7f7f4]/95 backdrop-blur-sm border-b border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 rounded-sm"
        >
          Kindred Kitchen
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 ${
                  isActive
                    ? 'text-zinc-900 border-emerald-800'
                    : 'text-zinc-600 border-transparent hover:text-zinc-900 hover:border-zinc-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenComposer}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-emerald-900 rounded-lg hover:bg-emerald-800 active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>Share Recipe</span>
          </button>
        </div>
      </div>

      {/* Mobile compact secondary strip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-zinc-200/70 px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto text-xs font-medium"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2 py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                isActive
                  ? 'text-zinc-900 border-emerald-800'
                  : 'text-zinc-600 border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
