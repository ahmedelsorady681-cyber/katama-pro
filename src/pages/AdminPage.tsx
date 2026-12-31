import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, Loader2, Check, X, Star, StarOff, BadgeCheck, ClipboardList, Info, Gem } from 'lucide-react';
import type { Vendor, CustomOrder, VipRequest } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { fetchCustomOrders, fetchMatchedVipRequests } from '@/lib/api';
import { navigate } from '@/lib/router';
import { roleLabel } from '@/lib/categories';

const VIP_PROJECT_LABELS: Record<string, string> = {
  villa: 'تأثيث فيلا / شقة كاملة',
  bedroom: 'غرفة نوم',
  salon: 'صالون / أنتريه',
  kitchen: 'مطبخ / دريسنج',
  custom: 'تنفيذ تصميم هندسي خاص',
};

export function AdminPage() {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-walnut-500" /></div>;
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <ShieldCheck className="mx-auto h-10 w-10 text-walnut-600" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">لوحة تحكم الإدارة</h1>
          <p className="mt-2 text-sm text-slate-mid">هذه الصفحة مخصصة لإدارة سوق كتامة فقط. سجل دخولك بحساب الإدارة.</p>
          <button onClick={() => navigate('login')} className="btn-primary mt-6 w-full py-3">تسجيل الدخول</button>
        </div>
      </div>
    );
  }

  return <AdminInner />;
}

function AdminInner() {
  const [tab, setTab] = useState<'pending' | 'vendors' | 'orders' | 'vip'>('pending');
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [orders, setOrders] = useState<CustomOrder[]>([]);
  const [vip, setVip] = useState<VipRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [v, o, vipR] = await Promise.all([
        supabase.from('vendors').select('*').order('created_at', { ascending: false }),
        fetchCustomOrders(),
        fetchMatchedVipRequests().catch(() => []),
      ]);
      if (v.error) throw v.error;
      setVendors((v.data ?? []) as Vendor[]);
      setOrders(o);
      setVip(vipR);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function approve(v: Vendor) {
    const { error } = await supabase.from('vendors').update({ status: 'approved' }).eq('id', v.id);
    if (error) alert('تعذر تنفيذ العملية');
    else load();
  }

  async function reject(v: Vendor) {
    if (!confirm(`حذف طلب تسجيل «${v.name}» نهائياً؟`)) return;
    const { error } = await supabase.from('vendors').delete().eq('id', v.id);
    if (error) alert('تعذر تنفيذ العملية');
    else load();
  }

  async function toggleField(v: Vendor, field: 'is_verified' | 'is_featured') {
    const { error } = await supabase
      .from('vendors')
      .update({ [field]: !v[field] })
      .eq('id', v.id);
    if (error) alert('تعذر تنفيذ العملية');
    else load();
  }

  const pending = vendors.filter((v) => v.status === 'pending');
  const approved = vendors.filter((v) => v.status === 'approved');

  return (
    <div className="mx-auto max-w-4xl px-4 pb-[154px] pt-6 md:pb-12">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-walnut-700" />
        <h1 className="section-title">لوحة تحكم الإدارة</h1>
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto [scrollbar-width:none]">
        {([
          ['pending', `طلبات التسجيل (${pending.length})`],
          ['vendors', `المتاجر (${approved.length})`],
          ['orders', `طلبات العمولة (${orders.length})`],
          ['vip', `طلبات تسعير VIP (${vip.length})`],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ring-1 transition ${
              tab === key ? 'bg-walnut-800 text-cream-100 ring-walnut-800' : 'bg-white text-walnut-800 ring-cream-300 hover:bg-cream-200/60'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-walnut-500" /></div>
      ) : (
        <div className="mt-6">
          {tab === 'pending' && (
            pending.length === 0 ? (
              <EmptyRow icon={Check} title="لا توجد طلبات تسجيل معلقة" hint="كل الطلبات تمت مراجعتها" />
            ) : (
              <div className="space-y-3">
                {pending.map((v) => (
                  <VendorRow key={v.id} v={v}>
                    <button onClick={() => approve(v)} className="btn-whatsapp px-4 py-2 text-xs">
                      <Check className="h-4 w-4" /> موافقة ونشر
                    </button>
                    <button onClick={() => reject(v)} className="btn px-4 py-2 text-xs bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100">
                      <X className="h-4 w-4" /> رفض
                    </button>
                  </VendorRow>
                ))}
              </div>
            )
          )}

          {tab === 'vendors' && (
            <div className="space-y-3">
              {approved.map((v) => (
                <VendorRow key={v.id} v={v}>
                  <button
                    onClick={() => toggleField(v, 'is_verified')}
                    className={`btn px-3 py-2 text-xs ${v.is_verified ? 'bg-gold-400/20 text-gold-600 ring-1 ring-gold-400/50' : 'bg-white text-slate-mid ring-1 ring-cream-300 hover:bg-cream-200/60'}`}
                  >
                    <BadgeCheck className="h-4 w-4" />
                    {v.is_verified ? 'إلغاء التوثيق' : 'توثيق موثق ✓'}
                  </button>
                  <button
                    onClick={() => toggleField(v, 'is_featured')}
                    className={`btn px-3 py-2 text-xs ${v.is_featured ? 'bg-walnut-800 text-cream-100' : 'bg-white text-slate-mid ring-1 ring-cream-300 hover:bg-cream-200/60'}`}
                  >
                    {v.is_featured ? <StarOff className="h-4 w-4" /> : <Star className="h-4 w-4" />}
                    {v.is_featured ? 'إلغاء التمييز' : 'تمييز في الرئيسية'}
                  </button>
                </VendorRow>
              ))}
            </div>
          )}

          {tab === 'vip' && (
            vip.length === 0 ? (
              <EmptyRow icon={Gem} title="لا توجد طلبات تسعير VIP بعد" />
            ) : (
              <div className="space-y-3">
                {vip.map((r) => (
                  <div key={r.id} className="card flex flex-wrap items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold text-walnut-950">{VIP_PROJECT_LABELS[r.project_type]}</p>
                      <p className="mt-0.5 text-xs text-slate-mid">
                        {r.country === 'egypt' ? 'مصر' : 'الخليج'}{r.city ? ` — ${r.city}` : ''}
                        {r.budget ? ` · الميزانية: ${r.budget}` : ''}
                      </p>
                      {r.description && <p className="truncate text-xs text-slate-mid">{r.description}</p>}
                      <p dir="ltr" className="mt-1 text-right text-xs font-bold text-gold-500">{r.phone}</p>
                    </div>
                    <span className={`badge ${r.status === 'open' ? 'bg-gold-400/15 text-gold-600 ring-1 ring-gold-400/40' : 'bg-cream-200 text-slate-mid'}`}>
                      {r.status === 'open' ? 'مفتوح' : 'مغلق'}
                    </span>
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'orders' && (
            orders.length === 0 ? (
              <EmptyRow icon={ClipboardList} title="لا توجد طلبات عمولة" />
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div key={o.id} className="card flex flex-wrap items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold text-walnut-950">{o.customer_name}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-mid">{o.notes}</p>
                      <p dir="ltr" className="mt-1 text-right text-xs font-bold text-gold-500">{o.customer_phone}</p>
                    </div>
                    <select
                      value={o.status}
                      onChange={async (e) => {
                        const { error } = await supabase
                          .from('custom_orders')
                          .update({ status: e.target.value })
                          .eq('id', o.id);
                        if (error) alert('تعذر تحديث الحالة');
                        else load();
                      }}
                      className="rounded-lg border border-cream-300 bg-white px-3 py-2 text-xs font-bold"
                    >
                      <option value="new">جديد</option>
                      <option value="contacted">تم التواصل</option>
                      <option value="closed">مغلق</option>
                    </select>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

function VendorRow({ v, children }: { v: Vendor; children: React.ReactNode }) {
  return (
    <div className="card flex flex-wrap items-center gap-3 p-4">
      {v.image_url && <img src={v.image_url} alt={v.name} className="h-14 w-14 shrink-0 rounded-xl object-cover" />}
      <div className="min-w-0 flex-1">
        <p className="font-extrabold text-walnut-950">{v.name}</p>
        <p className="mt-0.5 text-xs text-slate-mid">
          {roleLabel(v.role)} {v.subcategory && `· ${v.subcategory}`} · {v.phone}
        </p>
        <p className="truncate text-xs text-slate-mid">{v.address}</p>
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function EmptyRow({ icon: Icon, title, hint }: { icon: typeof Info; title: string; hint?: string }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
      <Icon className="h-8 w-8 text-walnut-300" />
      <p className="font-extrabold text-walnut-900">{title}</p>
      {hint && <p className="text-sm text-slate-mid">{hint}</p>}
    </div>
  );
}
