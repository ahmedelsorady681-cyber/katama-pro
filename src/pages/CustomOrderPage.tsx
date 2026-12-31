import { useEffect, useState } from 'react';
import { ClipboardList, Loader2, CheckCircle2, Phone, Clock, Wrench } from 'lucide-react';
import type { CustomOrder } from '@/lib/types';
import { submitCustomOrder, fetchCustomOrders, uploadImage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/router';
import { EmptyState } from '@/components/ui';

export function CustomOrderPage() {
  const { user, vendor } = useAuth();
  const isWorkshop = vendor?.role === 'workshop' && vendor.status === 'approved';

  return isWorkshop ? <WorkshopOrders /> : <CustomerOrderForm />;
}

function CustomerOrderForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      let imageUrl: string | null = null;
      if (image) imageUrl = await uploadImage(image, 'custom-orders');
      await submitCustomOrder({
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        image_url: imageUrl,
        dimensions: dimensions.trim() || null,
        notes: notes.trim() || null,
      });
      setDone(true);
    } catch (err: any) {
      setError(err?.message ?? 'حدث خطأ غير متوقع، حاول مرة أخرى');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <CheckCircle2 className="mx-auto h-12 w-12 text-wagreen-500" />
          <h1 className="mt-4 text-xl font-black text-walnut-950">تم إرسال طلبك بنجاح</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-mid">
            طلب العمولة وصل لورش كتامة المسجلة عندنا، وأقرب ورشة تناسب طلبك هتتواصل معاك قريباً.
          </p>
          <button onClick={() => navigate('home')} className="btn-primary mt-6 w-full py-3">العودة للرئيسية</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-[154px] pt-8">
      <div className="card p-6 md:p-8">
        <div className="text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-walnut-600" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">اطلبها عمولة من الورش</h1>
          <p className="mt-1 text-sm text-slate-mid">ارفع صورة القطعة المطلوبة واكتب المقاسات، والورش هترد عليك</p>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="field-label">صورة القطعة المطلوبة (اختياري)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-dashed border-walnut-300 bg-cream-200/60 px-4 py-3 text-sm text-slate-mid file:ml-3 file:rounded-lg file:border-0 file:bg-walnut-800 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-cream-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label">اسمك</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className="field" placeholder="الاسم بالكامل" />
            </div>
            <div>
              <label className="field-label">رقم الموبايل / واتساب</label>
              <input required type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} className="field text-right" placeholder="01xxxxxxxxx" />
            </div>
          </div>

          <div>
            <label className="field-label">المقاسات المطلوبة</label>
            <input value={dimensions} onChange={(e) => setDimensions(e.target.value)} className="field" placeholder="مثال: 2م × 1.5م" />
          </div>

          <div>
            <label className="field-label">تفاصيل وملاحظات</label>
            <textarea required rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="field" placeholder="اكتب تفاصيل القطعة: النوع، اللون، الخامة، أي تفاصيل مهمة..." />
          </div>

          {error && <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700">{error}</p>}

          <button type="submit" disabled={busy} className="btn-primary w-full py-3.5 text-base">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : 'إرسال الطلب للورش'}
          </button>
        </form>
      </div>
    </div>
  );
}

function WorkshopOrders() {
  const [orders, setOrders] = useState<CustomOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCustomOrders()
      .then(setOrders)
      .catch(() => setError('تعذر تحميل الطلبات، تأكد من أن ورشتك موافق عليها من الإدارة'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-[154px] pt-6">
      <h1 className="section-title">طلبات العمولة</h1>
      <p className="mt-1 text-sm text-slate-mid">طلبات العملاء المرسلة لورشتكم — تواصل معهم مباشرة</p>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-walnut-500" /></div>
      ) : error ? (
        <div className="mt-6"><EmptyState icon={Wrench} title="تعذر تحميل الطلبات" hint={error} /></div>
      ) : orders.length === 0 ? (
        <div className="mt-6"><EmptyState icon={ClipboardList} title="لا توجد طلبات عمولة حالياً" hint="ستظهر هنا طلبات العملاء الجديدة فور وصولها" /></div>
      ) : (
        <div className="mt-5 space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="card flex gap-4 overflow-hidden p-4">
              {o.image_url && (
                <img src={o.image_url} alt="صورة الطلب" className="h-24 w-24 shrink-0 rounded-xl object-cover" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold text-walnut-950">{o.customer_name}</h3>
                  <StatusBadge status={o.status} />
                </div>
                {o.dimensions && <p className="mt-1 text-sm font-bold text-walnut-800">المقاسات: {o.dimensions}</p>}
                {o.notes && <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-slate-mid">{o.notes}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <a
                    href={`https://wa.me/${o.customer_phone.replace(/^0/, '20')}?text=${encodeURIComponent(`مرحباً ${o.customer_name}، بخصوص طلب العمولة من سوق كتامة`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp px-3 py-1.5 text-xs"
                  >
                    واتساب
                  </a>
                  <a href={`tel:${o.customer_phone}`} className="btn-outline px-3 py-1.5 text-xs">
                    <Phone className="h-3.5 w-3.5" /> اتصال
                  </a>
                  <span className="flex items-center gap-1 text-xs text-slate-mid">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(o.created_at).toLocaleDateString('ar-EG')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: CustomOrder['status'] }) {
  const map = {
    new: { label: 'جديد', cls: 'bg-wagreen-50 text-wagreen-700 ring-1 ring-wagreen-100' },
    contacted: { label: 'تم التواصل', cls: 'bg-gold-400/15 text-gold-600 ring-1 ring-gold-400/40' },
    closed: { label: 'مغلق', cls: 'bg-slate-light text-slate-mid' },
  } as const;
  const s = map[status];
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}
