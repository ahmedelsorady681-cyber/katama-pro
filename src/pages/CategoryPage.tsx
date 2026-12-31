import { useEffect, useState } from 'react';
import { Armchair, Hammer, TreePine, Wrench, ChevronLeft, Loader2, Search } from 'lucide-react';
import { CATEGORIES, categoryMeta } from '@/lib/categories';
import type { Vendor, Product, VendorRole } from '@/lib/types';
import { fetchVendors, fetchSearchProducts } from '@/lib/api';
import { navigate } from '@/lib/router';
import { StoreCard, ProductCard, EmptyState } from '@/components/ui';

export function CategoryPage({ role }: { role: VendorRole }) {
  const meta = categoryMeta(role);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [sub, setSub] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSub(null);
    setLoading(true);
    fetchVendors({ role })
      .then(setVendors)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [role]);

  const filtered = sub ? vendors.filter((v) => v.subcategory === sub) : vendors;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-[154px] pt-5 md:pb-12">
      <button onClick={() => navigate('home')} className="mb-4 flex items-center gap-1 text-sm font-bold text-slate-mid hover:text-walnut-800">
        <ChevronLeft className="h-4 w-4" /> الرئيسية
      </button>

      <div
        className="relative min-h-[150px] overflow-hidden rounded-2xl px-5 py-8 text-cream-100 shadow-soft md:min-h-[190px] md:px-8 md:py-12"
        style={{ backgroundImage: `linear-gradient(to left, rgba(27,15,13,0.92), rgba(62,39,35,0.65)), url(${meta.image})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <span className="badge bg-gold-400/20 text-gold-300 ring-1 ring-gold-400/40">قسم</span>
        <h1 className="mt-2 text-2xl font-black md:text-4xl">{meta.label}</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-cream-100/85">{meta.description}</p>
      </div>

      {meta.subcategories.length > 0 && (
        <div className="no-scrollbar mt-5 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          <button
            onClick={() => setSub(null)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ring-1 transition ${
              sub === null ? 'bg-walnut-800 text-cream-100 ring-walnut-800' : 'bg-white text-walnut-800 ring-cream-300 hover:bg-cream-200/60'
            }`}
          >
            الكل
          </button>
          {meta.subcategories.map((s) => (
            <button
              key={s}
              onClick={() => setSub(s === sub ? null : s)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ring-1 transition ${
                sub === s ? 'bg-walnut-800 text-cream-100 ring-walnut-800' : 'bg-white text-walnut-800 ring-cream-300 hover:bg-cream-200/60'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-gold-500" /></div>
      ) : filtered.length === 0 ? (
        <div className="mt-6"><EmptyState icon={Armchair} title="لا توجد نتائج في هذا القسم بعد" hint="كن أول من يسجل في هذا القسم!" /></div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((v) => <StoreCard key={v.id} vendor={v} />)}
        </div>
      )}
    </div>
  );
}

export function CategoriesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-[154px] pt-6 md:pb-12">
      <h1 className="section-title gold-divider">أقسام سوق كتامة</h1>
      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {CATEGORIES.map((cat) => {
          const Icon = { Armchair, Hammer, TreePine, Wrench }[cat.icon as 'Armchair' | 'Hammer' | 'TreePine' | 'Wrench'];
          return (
            <button
              key={cat.role}
              onClick={() => navigate({ category: cat.role })}
              className="card group relative overflow-hidden text-right transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative h-44 w-full overflow-hidden">
                <img src={cat.image} alt={cat.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-walnut-950/70 via-walnut-950/20 to-transparent" />
              </div>
              <div className="p-4">
                <h3 className="flex items-center gap-2 text-lg font-extrabold text-walnut-950">
                  <Icon className="h-5 w-5 text-gold-500" />
                  {cat.label}
                </h3>
                <p className="mt-1 text-sm text-slate-mid">{cat.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {cat.subcategories.map((s) => (
                    <span key={s} className="badge bg-cream-200 text-walnut-800 ring-1 ring-cream-300">{s}</span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SearchPage({ term }: { term: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchSearchProducts(term), fetchVendors({ search: term })])
      .then(([p, v]) => {
        setProducts(p);
        setVendors(v);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [term]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-[154px] pt-5 md:pb-12">
      <h1 className="section-title gold-divider">نتائج البحث عن: «{term}»</h1>
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-gold-500" /></div>
      ) : (
        <>
          {vendors.length > 0 && (
            <section className="mt-6">
              <h2 className="text-lg font-extrabold text-walnut-900">المعارض والورش</h2>
              <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {vendors.map((v) => <StoreCard key={v.id} vendor={v} />)}
              </div>
            </section>
          )}
          {products.length > 0 && (
            <section className="mt-8">
              <h2 className="text-lg font-extrabold text-walnut-900">المنتجات</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
                {products.map((p: any) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    vendorName={p.vendor?.name}
                    onStoreClick={() => p.vendor && navigate({ store: p.vendor.id })}
                  />
                ))}
              </div>
            </section>
          )}
          {vendors.length === 0 && products.length === 0 && (
            <div className="mt-6">
              <EmptyState icon={Search} title="لا توجد نتائج مطابقة" hint="جرب كلمة بحث أخرى مثل: نوم، بويات، نجار..." />
            </div>
          )}
        </>
      )}
    </div>
  );
}
