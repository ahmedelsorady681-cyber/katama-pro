import { useState } from 'react';
import { Search, LogIn, LogOut, ShieldCheck, LayoutDashboard, ClipboardList, Menu, X, UserRound, Store, Gem } from 'lucide-react';
import { navigate } from '@/lib/router';
import { useAuth } from '@/lib/auth';

export function Header({ onSearch }: { onSearch: (term: string) => void }) {
  const [term, setTerm] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, vendor, isAdmin, signOut } = useAuth();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (term.trim()) {
      onSearch(term.trim());
      setMenuOpen(false);
    }
  }

  function go(p: Parameters<typeof navigate>[0]) {
    setMenuOpen(false);
    navigate(p);
  }

  const loggedIn = user && vendor;

  return (
    <header className="sticky top-0 z-50 border-b border-cream-300/70 bg-[#F8F6F2]/85 text-royal-950 backdrop-blur-md shadow-soft">
      {/* Row 1: logo right, actions left */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-3 sm:px-6 lg:px-8">
        <button onClick={() => go('home')} className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-wood-500 ring-1 ring-bronze-400/60">
            <ShieldCheck className="h-6 w-6 text-gold-400" />
          </div>
          <div className="text-right leading-tight">
            <div className="text-lg font-semibold text-royal-950">سوق كتامة</div>
            <div className="text-[10px] font-medium text-bronze-500">الأثاث الفاخر والتصنيع الحصري</div>
          </div>
        </button>

        {/* Compact actions: single button on mobile */}
        <div className="flex items-center gap-2">
          {isAdmin ? (
            <button onClick={() => go('admin')} className="btn-gold-outline px-3.5 py-2 text-xs md:hidden">
              <ShieldCheck className="h-4 w-4" />
              لوحة الإدارة
            </button>
          ) : loggedIn ? (
            <button onClick={() => go('dashboard')} className="btn-gold-outline px-3.5 py-2 text-xs md:hidden">
              <LayoutDashboard className="h-4 w-4" />
              لوحتي
            </button>
          ) : (
            <button onClick={() => go('register')} className="btn-gold-outline px-3.5 py-2 text-xs md:hidden">
              <LogIn className="h-4 w-4" />
              دخول / تسجيل
            </button>
          )}

          <button
            className="btn p-2 text-royal-950 hover:bg-cream-200 md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="القائمة"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <button className="text-slate-dark transition hover:text-bronze-500" onClick={() => go('categories')}>الأقسام</button>
            <button className="text-slate-dark transition hover:text-bronze-500" onClick={() => go('custom-orders')}>اطلبها عمولة</button>
            <button className="text-slate-dark transition hover:text-bronze-500" onClick={() => go('vip-request')}>تسعير VIP</button>
            {user && !isAdmin && (
              <button className="text-slate-dark transition hover:text-bronze-500" onClick={() => go('my-requests')}>طلباتي</button>
            )}
            {isAdmin && <button className="flex items-center gap-1 text-bronze-500 transition hover:text-bronze-600" onClick={() => go('admin')}>لوحة الإدارة</button>}
            {loggedIn ? (
              <button className="text-slate-dark transition hover:text-bronze-500" onClick={() => go('dashboard')}>لوحة التاجر</button>
            ) : (
              <button className="text-slate-dark transition hover:text-bronze-500" onClick={() => go('login')}>تسجيل الدخول</button>
            )}
            <button onClick={() => go('register')} className="btn-gold-outline px-4 py-2 text-sm">
              سجل متجرك أو ورشتك
            </button>
          </nav>
        </div>
      </div>

      {/* Row 2: clean full-width search bar */}
      <div className="mx-auto max-w-7xl px-4 pb-3 pt-2.5 sm:px-6 lg:px-8">
        <form onSubmit={submit} className="relative">
          <Search className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-mid" />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="ابحث عن غرفة نوم ملكية، صالون مودرن كلاسيك، أو تصميم خاص..."
            className="w-full rounded-lg border border-cream-300 bg-white py-2.5 pr-10 pl-3 text-sm text-royal-950 placeholder:text-slate-mid/70 focus:border-bronze-400 focus:outline-none focus:ring-2 focus:ring-bronze-400/30"
          />
        </form>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="border-t border-cream-300 bg-cream-100 px-4 pb-4 md:hidden">
          <div className="flex flex-col divide-y divide-cream-300 text-sm font-medium text-royal-950">
            <button className="py-3 text-right" onClick={() => go('categories')}>الأقسام</button>
            <button className="py-3 text-right" onClick={() => go('custom-orders')}>اطلبها عمولة</button>
            <button className="py-3 text-right" onClick={() => go('vip-request')}>تسعير VIP — تصميمك الخاص</button>
            {user && !isAdmin && (
              <button className="flex items-center gap-2 py-3" onClick={() => go('my-requests')}>
                <Gem className="h-4 w-4 text-bronze-500" /> طلباتي (مقارنة العروض)
              </button>
            )}
            {isAdmin && (
              <button className="flex items-center gap-2 py-3 text-bronze-500" onClick={() => go('admin')}>
                <ShieldCheck className="h-4 w-4" /> لوحة الإدارة
              </button>
            )}
            {loggedIn ? (
              <button className="flex items-center gap-2 py-3" onClick={() => go('dashboard')}>
                <LayoutDashboard className="h-4 w-4" /> لوحة تحكم التاجر
              </button>
            ) : (
              <button className="flex items-center gap-2 py-3" onClick={() => go('login')}>
                <LogIn className="h-4 w-4" /> تسجيل الدخول
              </button>
            )}
            {!loggedIn && (
              <button className="flex items-center gap-2 py-3" onClick={() => go('register')}>
                <UserRound className="h-4 w-4" /> سجل متجرك أو ورشتك
              </button>
            )}
            {loggedIn && (
              <button className="flex items-center gap-2 py-3" onClick={() => go('register')}>
                <Store className="h-4 w-4" /> بيانات متجري
              </button>
            )}
            {user && (
              <button className="flex items-center gap-2 py-3 text-red-700" onClick={() => { setMenuOpen(false); signOut(); }}>
                <LogOut className="h-4 w-4" /> تسجيل الخروج
              </button>
            )}
          </div>
          <button onClick={() => go('custom-orders')} className="btn-gold mt-3 w-full py-2.5 text-sm">
            <ClipboardList className="h-4 w-4" /> اطلبها عمولة من الورش
          </button>
        </div>
      )}
    </header>
  );
}
