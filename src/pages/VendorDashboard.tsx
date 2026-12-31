import { useCallback, useEffect, useState } from 'react';
import { Loader2, PackagePlus, Pencil, Trash2, Store, Clock, X, Info } from 'lucide-react';
import type { Product } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { fetchProductsByVendor, uploadImage } from '@/lib/api';
import { navigate } from '@/lib/router';
import { ProductCard, EmptyState } from '@/components/ui';

export function VendorDashboard() {
  const { user, vendor, loading: authLoading } = useAuth();

  if (authLoading) {
    return <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-walnut-500" /></div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <Info className="mx-auto h-10 w-10 text-walnut-600" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">سجل دخولك أولاً</h1>
          <button onClick={() => navigate('login')} className="btn-primary mt-6 w-full py-3">تسجيل الدخول</button>
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <Store className="mx-auto h-10 w-10 text-walnut-600" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">لم تسجل متجرك بعد</h1>
          <button onClick={() => navigate('register')} className="btn-primary mt-6 w-full py-3">سجل متجرك الآن</button>
        </div>
      </div>
    );
  }

  if (vendor.status === 'pending') {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <Clock className="mx-auto h-12 w-12 text-gold-500" />
          <h1 className="mt-4 text-xl font-black text-walnut-950">متجرك في انتظار الموافقة</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-mid">
            طلب تسجيل «{vendor.name}» تحت المراجعة من إدارة سوق كتامة. بمجرد الموافقة ستتمكن من إضافة منتجاتك.
          </p>
          <button onClick={() => navigate('home')} className="btn-primary mt-6 w-full py-3">العودة للرئيسية</button>
        </div>
      </div>
    );
  }

  return <DashboardInner vendorId={vendor.id} />;
}

function DashboardInner({ vendorId }: { vendorId: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setProducts(await fetchProductsByVendor(vendorId));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id: string) {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج نهائياً؟')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      alert('تعذر حذف المنتج، حاول مرة أخرى');
      return;
    }
    load();
  }

  if (showForm || editing) {
    return (
      <ProductForm
        vendorId={vendorId}
        product={editing}
        onDone={() => {
          setShowForm(false);
          setEditing(null);
          load();
        }}
        onCancel={() => {
          setShowForm(false);
          setEditing(null);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pb-[154px] pt-6 md:pb-12">
      <div className="flex items-center justify-between">
        <h1 className="section-title">لوحة تحكم التاجر</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-whatsapp px-4 py-2.5 text-sm"
        >
          <PackagePlus className="h-5 w-5" />
          إضافة منتج / شغل جديد
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-walnut-500" /></div>
      ) : products.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={PackagePlus} title="لم تضف أي منتجات بعد" hint="ابدأ بإضافة أول منتج أو شغل ليظهر للعملاء" />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {products.map((p) => (
            <div key={p.id} className="relative">
              <ProductCard product={p} />
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button onClick={() => setEditing(p)} className="btn-outline py-2 text-xs">
                  <Pencil className="h-3.5 w-3.5" /> تعديل
                </button>
                <button onClick={() => remove(p.id)} className="btn py-2 text-xs bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100">
                  <Trash2 className="h-3.5 w-3.5" /> حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductForm({
  vendorId,
  product,
  onDone,
  onCancel,
}: {
  vendorId: string;
  product: Product | null;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(product?.title ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState(product?.price?.toString() ?? '');
  const [onContact, setOnContact] = useState(product?.price_on_contact ?? false);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(product?.image_url ?? null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function pickImage(f: File | null) {
    setImage(f);
    setPreview(f ? URL.createObjectURL(f) : product?.image_url ?? null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      let imageUrl = product?.image_url ?? '';
      if (image) imageUrl = await uploadImage(image, vendorId);
      if (!imageUrl) {
        setError('من فضلك اختر صورة للمنتج');
        setBusy(false);
        return;
      }

      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        price: onContact ? null : price ? Number(price) : null,
        price_on_contact: onContact || (!price && !product),
        image_url: imageUrl,
        vendor_id: vendorId,
      };

      const { error: err } = product
        ? await supabase.from('products').update(payload).eq('id', product.id)
        : await supabase.from('products').insert(payload);
      if (err) throw err;
      onDone();
    } catch (err: any) {
      setError(err?.message ?? 'حدث خطأ غير متوقع، حاول مرة أخرى');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-[154px] pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="section-title">{product ? 'تعديل المنتج' : 'إضافة منتج / شغل جديد'}</h1>
        <button onClick={onCancel} className="btn-ghost p-2" aria-label="إلغاء">
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={submit} className="card space-y-4 p-5">
        <div>
          <label className="field-label">صورة المنتج</label>
          <input
            type="file"
            accept="image/*"
            required={!product}
            onChange={(e) => pickImage(e.target.files?.[0] ?? null)}
            className="w-full rounded-xl border border-dashed border-walnut-300 bg-cream-200/60 px-4 py-3 text-sm text-slate-mid file:ml-3 file:rounded-lg file:border-0 file:bg-walnut-800 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-cream-100"
          />
          {preview && <img src={preview} alt="معاينة" className="mt-3 h-36 w-full rounded-xl object-cover" />}
        </div>

        <div>
          <label className="field-label">اسم المنتج / الشغل</label>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} className="field" placeholder="مثال: غرفة نوم كلاسيك" />
        </div>

        <div>
          <label className="field-label">السعر (جنيه)</label>
          <div className="flex items-center justify-between rounded-xl bg-cream-200/60 px-4 py-3">
            <span className="text-sm font-bold text-walnut-900">السعر عند التواصل</span>
            <button
              type="button"
              onClick={() => setOnContact(!onContact)}
              className={`relative h-7 w-12 rounded-full transition-colors ${onContact ? 'bg-wagreen-500' : 'bg-slate-light'}`}
              aria-pressed={onContact}
            >
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${onContact ? 'right-1' : 'right-6'}`} />
            </button>
          </div>
          {!onContact && (
            <input
              type="number"
              min="0"
              step="any"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="field mt-2"
              placeholder="مثال: 15000"
            />
          )}
        </div>

        <div>
          <label className="field-label">وصف قصير (اختياري)</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="field" placeholder="اكتب تفاصيل المنتج، المقاسات، الخامات..." />
        </div>

        {error && <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="btn-primary flex-1 py-3">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : product ? 'حفظ التعديلات' : 'نشر المنتج'}
          </button>
          <button type="button" onClick={onCancel} className="btn-ghost px-5">إلغاء</button>
        </div>
      </form>
    </div>
  );
}
