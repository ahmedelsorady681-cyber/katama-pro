import { useEffect, useState } from 'react';
import {
  Armchair,
  Hammer,
  TreePine,
  Wrench,
  ChevronLeft,
  Sparkles,
  ClipboardList,
  Loader2,
  BadgeCheck,
} from 'lucide-react';
import { CATEGORIES, HERO_IMAGE } from '@/lib/categories';
import { Ruler, Truck, Gem } from 'lucide-react';
import type { Vendor, Product } from '@/lib/types';
import { fetchVendors, fetchLatestProducts } from '@/lib/api';
import { navigate } from '@/lib/router';
import { StoreCard, ProductCard, VerifiedBadge, EmptyState } from '@/components/ui';
import { FeedPage } from '@/pages/FeedPage';

const ICONS = { Armchair, Hammer, TreePine, Wrench } as const;

export function HomePage({ onToast }: { onToast: (msg: string) => void }) {
  const [featured, setFeatured] = useState<Vendor[]>([]);
  const [latest, setLatest] = useState<(Product & { vendor: { id: string; name: string } })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [v, p] = await Promise.all([fetchVendors({ featured: true }), fetchLatestProducts(12)]);
        setFeatured(v);
        setLatest(p);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="pb-[154px] md:pb-12">
      {/* Full-width luxury hero */}
      <section className="relative flex min-h-[380px] items-center overflow-hidden md:min-h-[460px]">
        <img
          src={HERO_IMAGE}
          alt="أثاث فاخر من كتامة"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(26,20,16,0.75), rgba(26,20,16,0.85))' }} />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-16 text-cream-100 sm:px-6 md:py-24 lg:px-8">
          <span className="badge bg-gold-500/15 text-gold-200 ring-1 ring-gold-500/50">
            <Gem className="h-3.5 w-3.5" />
            الوجهة الأولى للأثاث الفاخر والتصنيع الحصري
          </span>
          <h1 className="mt-5 max-w-2xl text-3xl font-semibold leading-[1.35] md:text-5xl md:leading-[1.3]">
            فخامة الأثاث المصنوع خصيصاً لك..
            <span className="text-gold-400"> من كتامة إلى أرقى القصور والفيلات</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-cream-100/85 md:text-lg">
            نخبة مصانع ومعارض الأثاث، وتنفيذ التصميمات المعمارية بالعمولة بأجود الأخشاب الطبيعية، مع خدمات التغليف والشحن لكافة محافظات مصر ودول الخليج.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => navigate('vip-request')} className="btn-gold w-full px-8 py-3.5 text-base tracking-wide sm:w-auto">
              اطلب تصميمك الخاص / تسعير VIP
            </button>
            <button onClick={() => navigate('register')} className="btn-gold-outline w-full px-8 py-3.5 text-base tracking-wide sm:w-auto">
              <ClipboardList className="h-5 w-5" />
              انضم كمعرض أو مصنع معتمد
            </button>
          </div>

          {/* Luxury trust bar */}
          <div className="mt-9 grid grid-cols-1 gap-3 border-t border-gold-500/25 pt-6 sm:grid-cols-3">
            {[
              { icon: TreePine, label: 'أخشاب طبيعية 100%' },
              { icon: Ruler, label: 'تنفيذ حسب التصميم (Custom-Made)' },
              { icon: Truck, label: 'شحن وتصدير لمصر والخليج' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center justify-center gap-2.5 text-sm font-bold text-cream-100/90">
                <Icon className="h-5 w-5 shrink-0 text-gold-500" strokeWidth={1.5} />
                {label}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Categories with image backgrounds */}
        <section className="mt-16 md:mt-20">
          <h2 className="section-title gold-divider">تسوق حسب القسم</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {CATEGORIES.map((cat) => {
              const Icon = ICONS[cat.icon as keyof typeof ICONS];
              return (
                <button
                  key={cat.role}
                  onClick={() => navigate({ category: cat.role })}
                  className="group relative h-36 overflow-hidden rounded-2xl text-right shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift md:h-48"
                >
                  <img src={cat.image} alt={cat.label} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-walnut-950/90 via-walnut-950/35 to-transparent transition-colors group-hover:from-walnut-950/95" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 md:p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-royal-950 text-gold-500 shadow-soft ring-1 ring-gold-500/40">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-cream-100 md:text-base">{cat.label}</h3>
                    <p className="mt-0.5 hidden text-[11px] leading-relaxed text-cream-100/70 md:block">{cat.description}</p>
                  </div>
                  <ChevronLeft className="absolute left-3 top-3 h-5 w-5 text-gold-400 opacity-0 transition-all group-hover:left-2 group-hover:opacity-100" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Featured & verified */}
        <section className="mt-16 md:mt-24">
          <div className="flex items-center justify-between">
            <h2 className="section-title gold-divider">الموثقون في كتامة</h2>
            <VerifiedBadge small />
          </div>
          {loading ? (
            <div className="flex justify-center py-14"><Loader2 className="h-8 w-8 animate-spin text-gold-500" /></div>
          ) : featured.length === 0 ? (
            <div className="mt-5"><EmptyState icon={BadgeCheck} title="لا يوجد معارض موثقة بعد" /></div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((v) => <StoreCard key={v.id} vendor={v} />)}
            </div>
          )}
        </section>

        {/* Latest additions */}
        <section className="mt-16 md:mt-24">
          <h2 className="section-title gold-divider">أحدث الإضافات</h2>
          {loading ? (
            <div className="flex justify-center py-14"><Loader2 className="h-8 w-8 animate-spin text-gold-500" /></div>
          ) : latest.length === 0 ? (
            <div className="mt-5"><EmptyState icon={Armchair} title="لا توجد منتجات بعد" /></div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
              {latest.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  vendorName={p.vendor.name}
                  onStoreClick={() => navigate({ store: p.vendor.id })}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Main public feed (social marketplace) */}
      <section className="mt-16 border-t border-cream-300 bg-cream-200/40 pt-12 md:mt-24 md:pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="section-title gold-divider">منشورات السوق</h2>
          <p className="mt-1 text-sm text-slate-mid">آخر أخبار وأعمال المعارض والورش والصنايعية وتجار الخامات</p>
        </div>
        <div className="mt-6">
          <FeedPage onToast={onToast} />
        </div>
      </section>
    </div>
  );
}
