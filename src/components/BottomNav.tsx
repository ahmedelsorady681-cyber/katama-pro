import { Home, Hash, LayoutDashboard, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { navigate, pageToHash, type Page } from '@/lib/router';

export function BottomNav({
  current,
  onNavigate,
}: {
  current: Page;
  onNavigate: (p: Page) => void;
}) {
  const { user, vendor, isAdmin } = useAuth();

  const items: { page: Page; label: string; icon: typeof Home }[] = [
    { page: 'home', label: 'الرئيسية', icon: Home },
    { page: 'categories', label: 'الأقسام', icon: Hash },
  ];
  if (isAdmin) {
    items.push({ page: 'admin', label: 'الإدارة', icon: ShieldCheck });
  } else if (user && vendor) {
    items.push({ page: 'dashboard', label: 'لوحتي', icon: LayoutDashboard });
  } else {
    items.push({ page: 'login', label: 'دخول', icon: LogIn });
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-cream-300 bg-cream-50/95 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 pb-[env(safe-area-inset-bottom)]">
        {items.map(({ page, label, icon: Icon }) => {
          const active = current === page || (page === 'categories' && typeof current !== 'string');
          return (
            <button
              key={pageToHash(page)}
              type="button"
              onClick={() => onNavigate(page)}
              className={`relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
                active ? 'text-wood-600' : 'text-slate-mid'
              }`}
            >
              {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-bronze-500" />}
              <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
