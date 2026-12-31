import { useCallback, useEffect, useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { AuthProvider, useAuth } from '@/lib/auth';
import { useHashNav, navigate, hashToPage, type Page } from '@/lib/router';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { HomePage } from '@/pages/HomePage';
import { CategoryPage, CategoriesPage, SearchPage } from '@/pages/CategoryPage';
import { StorePage } from '@/pages/StorePage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { VendorDashboard } from '@/pages/VendorDashboard';
import { CustomOrderPage } from '@/pages/CustomOrderPage';
import { AdminPage } from '@/pages/AdminPage';
import { FeedPage } from '@/pages/FeedPage';
import { VipRequestPage } from '@/pages/VipRequestPage';
import { MyRequestsPage } from '@/pages/MyRequestsPage';
import type { VendorRole } from '@/lib/types';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

function Shell() {
  const { loading } = useAuth();
  const [page, setPage] = useState<Page>(() => hashToPage(window.location.hash));
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine);

  const handlePage = useCallback((p: Page) => setPage(p), []);
  useHashNav(handlePage);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 3000);
  }

  function search(term: string) {
    setSearchTerm(term);
    navigate('search');
  }

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
      setShowInstall(true);
    };
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (!isStandalone && isIos) setShowInstall(true);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  async function installApp() {
    if (installEvent) {
      await installEvent.prompt();
      setInstallEvent(null);
      setShowInstall(false);
      return;
    }
    setShowIosGuide(true);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-100">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-walnut-800 ring-2 ring-gold-400/50" />
          <p className="font-extrabold text-walnut-900">سوق كتامة</p>
        </div>
      </div>
    );
  }

  const current = typeof page === 'string' ? page : 'categories';

  return (
    <div className="min-h-screen bg-cream-100">
      <Header onSearch={search} />
      <main>
        {page === 'home' && <HomePage onToast={showToast} />}
        {page === 'feed' && <FeedPage onToast={showToast} />}
        {page === 'categories' && <CategoriesPage />}
        {typeof page === 'object' && 'category' in page && <CategoryPage role={page.category as VendorRole} />}
        {typeof page === 'object' && 'store' in page && <StorePage vendorId={page.store} onToast={showToast} />}
        {page === 'search' && <SearchPage term={searchTerm} />}
        {page === 'register' && <RegisterPage />}
        {page === 'login' && <LoginPage />}
        {page === 'dashboard' && <VendorDashboard />}
        {page === 'add-product' && <VendorDashboard />}
        {page === 'custom-orders' && <CustomOrderPage />}
        {page === 'vip-request' && <VipRequestPage onToast={showToast} />}
        {page === 'my-requests' && <MyRequestsPage onToast={showToast} />}
        {page === 'admin' && <AdminPage />}
      </main>
      <footer className="mt-16 hidden bg-walnut-900 py-16 text-center text-sm text-cream-100/70 md:block">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 sm:px-6 lg:px-8">
          <span className="text-base font-semibold tracking-wide text-gold-400">سوق كتامة</span>
          <span className="leading-relaxed">الوجهة الأولى للأثاث الفاخر والتصنيع الحصري · جميع الحقوق محفوظة {new Date().getFullYear()}</span>
        </div>
      </footer>
      <BottomNav current={current} onNavigate={navigate} />
      {toast && (
        <div className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm rounded-lg bg-royal-950 px-4 py-3 text-center text-sm font-medium text-cream-50 shadow-lift md:bottom-8">
          {toast}
        </div>
      )}
      {offline && (
        <div className="fixed inset-x-3 bottom-24 z-[60] mx-auto flex max-w-sm items-center gap-3 rounded-2xl border border-gold-500/30 bg-royal-950 px-4 py-3 text-cream-100 shadow-lift" role="status">
          <WifiOff className="h-5 w-5 shrink-0 text-gold-500" />
          <div className="min-w-0">
            <p className="text-sm font-black">أنت تعمل دون اتصال</p>
            <p className="mt-0.5 text-xs text-cream-100/70">المحتوى المحفوظ ما زال متاحاً، وسنحدّث البيانات عند عودة الإنترنت.</p>
          </div>
        </div>
      )}
      {showInstall && !showIosGuide && (
        <div className="fixed inset-x-3 bottom-20 z-50 mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-gold-500/30 bg-royal-950 px-4 py-3 text-cream-100 shadow-lift md:bottom-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-500 text-royal-950">
            <Download className="h-5 w-5" />
          </div>
          <p className="min-w-0 flex-1 text-sm font-bold">ثبّت تطبيق سوق كتامة الرسمي على هاتفك</p>
          <button onClick={installApp} className="btn-gold shrink-0 px-3 py-2 text-xs">تثبيت الآن</button>
          <button onClick={() => setShowInstall(false)} className="p-1 text-cream-100/60 hover:text-cream-100" aria-label="إغلاق"><X className="h-4 w-4" /></button>
        </div>
      )}
      {showIosGuide && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-royal-950/70 p-4 sm:items-center">
          <div className="card relative w-full max-w-sm p-6 text-center">
            <button onClick={() => { setShowIosGuide(false); setShowInstall(false); }} className="absolute left-4 top-4 p-1 text-slate-mid" aria-label="إغلاق"><X className="h-5 w-5" /></button>
            <Share className="mx-auto h-10 w-10 text-gold-500" />
            <h2 className="mt-4 text-lg font-black text-walnut-950">ثبّت سوق كتامة على iPhone</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-mid">اضغط زر المشاركة في Safari، ثم اختر «إضافة إلى الشاشة الرئيسية» لتثبيت التطبيق وفتحه مثل أي تطبيق هاتف.</p>
            <button onClick={() => { setShowIosGuide(false); setShowInstall(false); }} className="btn-primary mt-5 w-full py-3">فهمت</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
